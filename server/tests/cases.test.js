import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { createCase, loginAgent, seedAuthorities, validCase } from "./helpers.js";

beforeEach(seedAuthorities);

const routeNames = async (agent, id) => {
  const res = await agent.get(`/api/cases/${id}/route`);
  expect(res.status).toBe(200);
  return res.body.route.map((a) => a.name);
};

describe("cases", () => {
  it("requires authentication", async () => {
    expect((await request(app).get("/api/cases")).status).toBe(401);
    expect((await request(app).post("/api/cases").send(validCase())).status).toBe(401);
  });

  it("creates a case with a created event and a suggested authority", async () => {
    const { agent } = await loginAgent();
    const res = await agent.post("/api/cases").send(validCase());

    expect(res.status).toBe(201);
    expect(res.body.case.status).toBe("draft");
    expect(res.body.case.timeline[0].type).toBe("created");
    expect(res.body.case.suggestedAuthority.name).toBe("Company Grievance Officer");
  });

  describe("routing", () => {
    it("orders an e-commerce route by escalation step", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent);

      expect(await routeNames(agent, c._id)).toEqual([
        "Company Grievance Officer",
        "National Consumer Helpline",
        "District Commission",
      ]);
    });

    it("picks the commission by claim value, with inclusive upper bounds", async () => {
      const { agent } = await loginAgent();
      const last = async (amount) => {
        const c = await createCase(agent, { amount });
        const names = await routeNames(agent, c._id);
        return names[names.length - 1];
      };

      expect(await last(0)).toBe("District Commission");
      expect(await last(5000000)).toBe("District Commission"); // Rs 50 lakh is still district
      expect(await last(5000001)).toBe("State Commission");
      expect(await last(20000000)).toBe("State Commission");
      expect(await last(20000001)).toBe("National Commission");
    });

    it("adds the RBI Ombudsman for banking cases only", async () => {
      const { agent } = await loginAgent();
      const bank = await createCase(agent, { category: "banking", oppositeParty: "Some Bank" });
      const shop = await createCase(agent);

      expect(await routeNames(agent, bank._id)).toContain("RBI Ombudsman");
      expect(await routeNames(agent, shop._id)).not.toContain("RBI Ombudsman");
    });

    it("returns an empty route and no suggestion when nothing matches", async () => {
      const { agent } = await loginAgent();
      const res = await agent
        .post("/api/cases")
        .send(validCase({ category: "government_service", oppositeParty: "Some Department" }));

      expect(res.status).toBe(201);
      expect(res.body.case.suggestedAuthority).toBeNull();
      expect(await routeNames(agent, res.body.case._id)).toEqual([]);
    });
  });

  describe("validation", () => {
    it("rejects bad input with 400", async () => {
      const { agent } = await loginAgent();
      const bad = [
        { category: "food" },
        { title: "abc" },
        { description: "too short" },
        { amount: -5 },
        { incidentDate: "2999-01-01" },
        { incidentDate: "not-a-date" },
      ];

      for (const overrides of bad) {
        const res = await agent.post("/api/cases").send(validCase(overrides));
        expect(res.status, JSON.stringify(overrides)).toBe(400);
      }
    });

    it("rejects a malformed case id with 400", async () => {
      const { agent } = await loginAgent();
      expect((await agent.get("/api/cases/abc")).status).toBe(400);
    });
  });

  describe("updates and timeline", () => {
    it("records a status change on the timeline", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent);

      const res = await agent.patch(`/api/cases/${c._id}`).send({ status: "filed" });
      expect(res.status).toBe(200);
      expect(res.body.case.status).toBe("filed");
      expect(res.body.case.timeline.map((e) => e.type)).toEqual(["created", "status_change"]);
    });

    it("rejects invalid status and empty updates", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent);

      expect((await agent.patch(`/api/cases/${c._id}`).send({ status: "won" })).status).toBe(400);
      expect((await agent.patch(`/api/cases/${c._id}`).send({})).status).toBe(400);
    });

    it("recomputes the suggestion when category or amount changes", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent, { category: "banking" });

      const res = await agent.patch(`/api/cases/${c._id}`).send({ category: "government_service" });
      expect(res.status).toBe(200);
      expect(res.body.case.suggestedAuthority).toBeNull();
    });

    it("does not reset fields a PATCH doesn't send", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent, { amount: 25000 });

      const res = await agent.patch(`/api/cases/${c._id}`).send({ title: "A new title here" });
      expect(res.body.case.amount).toBe(25000);
    });

    it("adds user events but not system ones", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent);

      const ok = await agent
        .post(`/api/cases/${c._id}/events`)
        .send({ type: "note", note: "Emailed the grievance officer" });
      expect(ok.status).toBe(201);
      expect(ok.body.timeline).toHaveLength(2);

      const forged = await agent
        .post(`/api/cases/${c._id}/events`)
        .send({ type: "created", note: "nope" });
      expect(forged.status).toBe(400);
    });
  });

  describe("ownership", () => {
    it("never exposes one user's case to another", async () => {
      const a = await loginAgent();
      const b = await loginAgent();
      const c = await createCase(a.agent);

      expect((await b.agent.get(`/api/cases/${c._id}`)).status).toBe(404);
      expect((await b.agent.patch(`/api/cases/${c._id}`).send({ status: "filed" })).status).toBe(404);
      expect((await b.agent.get(`/api/cases/${c._id}/route`)).status).toBe(404);
      expect(
        (await b.agent.post(`/api/cases/${c._id}/events`).send({ type: "note", note: "x" })).status
      ).toBe(404);
      expect((await b.agent.delete(`/api/cases/${c._id}`)).status).toBe(404);

      const list = await b.agent.get("/api/cases");
      expect(list.body.total).toBe(0);

      // and it is untouched for the owner
      expect((await a.agent.get(`/api/cases/${c._id}`)).status).toBe(200);
    });
  });

  describe("list and delete", () => {
    it("filters by status and paginates", async () => {
      const { agent } = await loginAgent();
      const first = await createCase(agent);
      await createCase(agent);
      await createCase(agent);
      await agent.patch(`/api/cases/${first._id}`).send({ status: "filed" });

      const filed = await agent.get("/api/cases?status=filed");
      expect(filed.body.total).toBe(1);

      const page = await agent.get("/api/cases?limit=2");
      expect(page.body.cases).toHaveLength(2);
      expect(page.body.total).toBe(3);
      expect(page.body.page).toBe(1);
    });

    it("deletes a case permanently", async () => {
      const { agent } = await loginAgent();
      const c = await createCase(agent);

      expect((await agent.delete(`/api/cases/${c._id}`)).status).toBe(204);
      expect((await agent.get(`/api/cases/${c._id}`)).status).toBe(404);
    });
  });
});