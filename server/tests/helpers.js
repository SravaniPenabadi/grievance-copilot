import request from "supertest";
import app from "../src/app.js";
import { CONSUMER_CATEGORIES } from "../src/config/constants.js";
import Authority from "../src/models/Authority.js";

// Small fixtures so tests check routing LOGIC, not the placeholder seed data
export async function seedAuthorities() {
  await Authority.insertMany([
    {
      name: "Company Grievance Officer",
      type: "company_grievance",
      step: 1,
      categories: CONSUMER_CATEGORIES,
    },
    {
      name: "National Consumer Helpline",
      type: "consumer_helpline",
      step: 2,
      categories: CONSUMER_CATEGORIES,
      phone: "1915",
    },
    {
      name: "District Commission",
      type: "consumer_commission",
      step: 3,
      categories: CONSUMER_CATEGORIES,
      maxClaim: 5000000,
    },
    {
      name: "State Commission",
      type: "consumer_commission",
      step: 3,
      categories: CONSUMER_CATEGORIES,
      minClaim: 5000000,
      maxClaim: 20000000,
    },
    {
      name: "National Commission",
      type: "consumer_commission",
      step: 3,
      categories: CONSUMER_CATEGORIES,
      minClaim: 20000000,
    },
    { name: "RBI Ombudsman", type: "bank_ombudsman", step: 2, categories: ["banking"] },
  ]);
}

let counter = 0;

// Registers a fresh user and returns a supertest agent that carries the auth cookie
export async function loginAgent(overrides = {}) {
  counter += 1;
  const agent = request.agent(app);
  const creds = {
    name: "Test User",
    email: `user${counter}@example.com`,
    password: "Test1234",
    ...overrides,
  };

  const res = await agent.post("/api/auth/register").send(creds);
  if (res.status !== 201) {
    throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return { agent, user: res.body.user, creds };
}

export const validCase = (overrides = {}) => ({
  title: "Broken phone, refund refused",
  category: "ecommerce",
  oppositeParty: "Flipkart",
  amount: 25000,
  incidentDate: "2026-11-28",
  description: "Phone arrived with a cracked screen. Refund denied for 20 days despite photos.",
  ...overrides,
});

export async function createCase(agent, overrides = {}) {
  const res = await agent.post("/api/cases").send(validCase(overrides));
  if (res.status !== 201) {
    throw new Error(`create case failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.case;
}