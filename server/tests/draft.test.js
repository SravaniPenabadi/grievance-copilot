import { beforeEach, describe, expect, it } from "vitest";
import { sanitizeText } from "../src/templates/sanitize.js";
import { createCase, loginAgent, seedAuthorities } from "./helpers.js";

beforeEach(seedAuthorities);

const binary = (res, cb) => {
  const chunks = [];
  res.on("data", (c) => chunks.push(c));
  res.on("end", () => cb(null, Buffer.concat(chunks)));
};

const authorityId = async (agent, caseId, name) => {
  const res = await agent.get(`/api/cases/${caseId}/route`);
  return res.body.route.find((a) => a.name === name)._id;
};

describe("sanitizeText", () => {
  it("turns the rupee sign into Rs. without flagging it as lossy", () => {
    expect(sanitizeText("₹500")).toEqual({ text: "Rs. 500", replaced: false });
  });

  it("collapses unsupported characters into one ? and flags it", () => {
    expect(sanitizeText("నమస్కారం test")).toEqual({ text: "? test", replaced: true });
  });

  it("keeps newlines and Latin-1 text", () => {
    expect(sanitizeText("café\nline 2")).toEqual({ text: "café\nline 2", replaced: false });
  });
});

describe("drafts", () => {
  it("defaults to a letter to the first authority in the route", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent);

    const res = await agent.get(`/api/cases/${c._id}/draft`);
    expect(res.status).toBe(200);
    expect(res.body.draft.title).toBe("Complaint Letter");
    expect(res.body.draft.authority.name).toBe("Company Grievance Officer");
    expect(res.body.draft.notes).toContain("fillBlanks");
    expect(res.body.draft.warnings).toEqual([]);
  });

  it("builds a formal commission complaint for the commission step", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent);
    const id = await authorityId(agent, c._id, "District Commission");

    const res = await agent.get(`/api/cases/${c._id}/draft?authority=${id}`);
    expect(res.status).toBe(200);
    expect(res.body.draft.title).toBe("Complaint before the District Commission");
    expect(res.body.draft.notes).toContain("checkFilingRules");
  });

  it("includes steps already taken from the timeline", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent);
    await agent
      .post(`/api/cases/${c._id}/events`)
      .send({ type: "filed", note: "Emailed support, ticket 4471" });

    const res = await agent.get(`/api/cases/${c._id}/draft`);
    expect(JSON.stringify(res.body.draft.blocks)).toContain("ticket 4471");
  });

  it("warns instead of failing when the description is not Latin text", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent, {
      description: "నా ఫోన్ పగిలిపోయింది మరియు డబ్బు తిరిగి ఇవ్వలేదు, దయచేసి సహాయం చేయండి",
    });

    const json = await agent.get(`/api/cases/${c._id}/draft`);
    expect(json.status).toBe(200);
    expect(json.body.draft.warnings).toContain("unsupported_characters");

    const pdf = await agent.get(`/api/cases/${c._id}/draft/pdf`).buffer(true).parse(binary);
    expect(pdf.status).toBe(200);
  });

  it("downloads a real PDF", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent);

    const res = await agent.get(`/api/cases/${c._id}/draft/pdf`).buffer(true).parse(binary);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/pdf/);
    expect(res.headers["content-disposition"]).toContain(`complaint-${c._id}.pdf`);
    expect(res.body.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("paginates long descriptions onto more pages without crashing", async () => {
    const { agent } = await loginAgent();
    const long = "The product stopped working after two days and support kept closing my tickets. ".repeat(60);
    const c = await createCase(agent, { description: long.slice(0, 4900) });

    const res = await agent.get(`/api/cases/${c._id}/draft/pdf`).buffer(true).parse(binary);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(2000);
  });

  it("rejects an authority that is not part of the case's route", async () => {
    const { agent } = await loginAgent();
    const c = await createCase(agent);

    const res = await agent.get(`/api/cases/${c._id}/draft?authority=000000000000000000000000`);
    expect(res.status).toBe(400);
  });

  it("does not leak another user's draft", async () => {
    const a = await loginAgent();
    const b = await loginAgent();
    const c = await createCase(a.agent);

    expect((await b.agent.get(`/api/cases/${c._id}/draft`)).status).toBe(404);
    expect((await b.agent.get(`/api/cases/${c._id}/draft/pdf`)).status).toBe(404);
  });
});