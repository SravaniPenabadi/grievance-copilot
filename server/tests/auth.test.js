import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAgent } from "./helpers.js";

const creds = { name: "Asha", email: "asha@example.com", password: "Test1234" };

describe("auth", () => {
  it("registers, sets an httpOnly cookie and never returns the password hash", async () => {
    const res = await request(app).post("/api/auth/register").send(creds);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("asha@example.com");
    expect(res.body.user.passwordHash).toBeUndefined();

    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/i);
  });

  it("ignores a role sent at registration (no self-made admins)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...creds, role: "admin" });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("citizen");
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send(creds);
    const res = await request(app).post("/api/auth/register").send(creds);
    expect(res.status).toBe(409);
  });

  it("rejects weak passwords with 400", async () => {
    for (const password of ["short1", "allletters", "12345678"]) {
      const res = await request(app).post("/api/auth/register").send({ ...creds, password });
      expect(res.status).toBe(400);
    }
  });

  it("logs in (email is case-insensitive) and rejects a wrong password", async () => {
    await request(app).post("/api/auth/register").send(creds);

    const ok = await request(app)
      .post("/api/auth/login")
      .send({ email: "ASHA@Example.com", password: "Test1234" });
    expect(ok.status).toBe(200);

    const bad = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "Wrong1234" });
    expect(bad.status).toBe(401);

    const unknown = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "Test1234" });
    expect(unknown.status).toBe(401);
  });

  it("protects /me and returns the current user when logged in", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);

    const { agent, user } = await loginAgent();
    const res = await agent.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.user._id).toBe(user._id);
  });

  it("logout clears the session", async () => {
    const { agent } = await loginAgent();
    expect((await agent.get("/api/auth/me")).status).toBe(200);

    await agent.post("/api/auth/logout");
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });
});