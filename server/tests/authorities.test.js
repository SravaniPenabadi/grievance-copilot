import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Authority from "../src/models/Authority.js";
import User from "../src/models/User.js";
import { loginAgent } from "./helpers.js";

const newAuthority = {
  name: "Test Authority",
  type: "other",
  step: 2,
  categories: ["ecommerce"],
  portalUrl: "https://example.com",
};

async function adminAgent() {
  const { agent, user } = await loginAgent();
  // Role is read from the database on every request, so no re-login is needed
  await User.updateOne({ _id: user._id }, { role: "admin" });
  return agent;
}

describe("authorities", () => {
  it("requires authentication to list", async () => {
    expect((await request(app).get("/api/authorities")).status).toBe(401);
  });

  it("forbids citizens from creating or editing", async () => {
    const { agent } = await loginAgent();

    expect((await agent.post("/api/authorities").send(newAuthority)).status).toBe(403);
    expect(
      (await agent.patch("/api/authorities/000000000000000000000000").send({ step: 3 })).status
    ).toBe(403);
  });

  it("lets an admin create, update and validate", async () => {
    const admin = await adminAgent();

    const created = await admin.post("/api/authorities").send(newAuthority);
    expect(created.status).toBe(201);
    const id = created.body.authority._id;

    expect((await admin.post("/api/authorities").send(newAuthority)).status).toBe(409);
    expect((await admin.post("/api/authorities").send({ ...newAuthority, name: "X", step: 9 })).status).toBe(400);

    const patched = await admin.patch(`/api/authorities/${id}`).send({ step: 3 });
    expect(patched.status).toBe(200);
    expect(patched.body.authority.step).toBe(3);

    expect((await admin.patch(`/api/authorities/${id}`).send({})).status).toBe(400);
    expect(
      (await admin.patch("/api/authorities/000000000000000000000000").send({ step: 3 })).status
    ).toBe(404);
  });

  it("hides inactive authorities from citizens but not from admins (?all=true)", async () => {
    await Authority.create({ ...newAuthority, active: false });

    const { agent } = await loginAgent();
    const citizenList = await agent.get("/api/authorities?all=true");
    expect(citizenList.body.authorities).toHaveLength(0);

    const admin = await adminAgent();
    const adminList = await admin.get("/api/authorities?all=true");
    expect(adminList.body.authorities).toHaveLength(1);
  });
});