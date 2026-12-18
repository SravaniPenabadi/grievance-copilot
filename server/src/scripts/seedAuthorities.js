import { connectDB, disconnectDB } from "../config/db.js";
import { CONSUMER_CATEGORIES } from "../config/constants.js";
import Authority from "../models/Authority.js";

// Starter data. VERIFY each entry against the official source before relying on it.
// Phase 2 replaces hand-written instructions with a sourced law/authority corpus.
const authorities = [
  {
    name: "Company Grievance Officer",
    type: "company_grievance",
    step: 1,
    categories: CONSUMER_CATEGORIES,
    instructions:
      "Write to the company's grievance or nodal officer. State the issue and the remedy you want, and keep proof of when you sent it. E-commerce entities must appoint a grievance officer under the Consumer Protection (E-Commerce) Rules, 2020.",
  },
  {
    name: "National Consumer Helpline (NCH)",
    type: "consumer_helpline",
    step: 2,
    categories: CONSUMER_CATEGORIES,
    phone: "1915",
    portalUrl: "https://consumerhelpline.gov.in",
    instructions:
      "Register a grievance online, by phone or through the app. NCH forwards it to the company. Useful before going to a Consumer Commission.",
  },
  {
    name: "District Consumer Disputes Redressal Commission",
    type: "consumer_commission",
    step: 3,
    categories: CONSUMER_CATEGORIES,
    maxClaim: 5000000,
    portalUrl: "https://edaakhil.nic.in",
    instructions:
      "File online through e-Daakhil or in person at the district commission. Handles claims up to Rs 50 lakh (value of goods or services paid for).",
  },
  {
    name: "State Consumer Disputes Redressal Commission",
    type: "consumer_commission",
    step: 3,
    categories: CONSUMER_CATEGORIES,
    minClaim: 5000000,
    maxClaim: 20000000,
    portalUrl: "https://edaakhil.nic.in",
    instructions: "Handles claims above Rs 50 lakh and up to Rs 2 crore.",
  },
  {
    name: "National Consumer Disputes Redressal Commission (NCDRC)",
    type: "consumer_commission",
    step: 3,
    categories: CONSUMER_CATEGORIES,
    minClaim: 20000000,
    portalUrl: "https://edaakhil.nic.in",
    instructions: "Handles claims above Rs 2 crore.",
  },
  {
    name: "RBI Integrated Ombudsman (Banking)",
    type: "bank_ombudsman",
    step: 2,
    categories: ["banking"],
    portalUrl: "https://cms.rbi.org.in",
    instructions:
      "Complain to the bank first. If it rejects the complaint or does not reply within 30 days, file with the RBI Ombudsman at cms.rbi.org.in.",
  },
  {
    name: "IRDAI Bima Bharosa / Insurance Ombudsman",
    type: "insurance_ombudsman",
    step: 2,
    categories: ["insurance"],
    portalUrl: "https://bimabharosa.irdai.gov.in",
    instructions:
      "Complain to the insurer first, then escalate through IRDAI's Bima Bharosa portal or the Insurance Ombudsman.",
  },
  {
    name: "Department Grievance Officer",
    type: "dept_grievance",
    step: 1,
    categories: ["government_service"],
    instructions:
      "Write to the grievance officer or head of the concerned government department with your application or reference number.",
  },
  {
    name: "CPGRAMS (Public Grievance Portal)",
    type: "cpgrams",
    step: 2,
    categories: ["government_service"],
    portalUrl: "https://pgportal.gov.in",
    instructions: "Lodge a public grievance against a central or state government department online.",
  },
  {
    name: "RTI Online (Central Government)",
    type: "rti",
    step: 3,
    categories: ["government_service"],
    portalUrl: "https://rtionline.gov.in",
    instructions:
      "Use an RTI application to ask for records or the status of your application. State governments have their own RTI portals.",
  },
];

await connectDB();

for (const a of authorities) {
  await Authority.updateOne({ name: a.name }, { $set: a }, { upsert: true });
}

console.log(`Seeded ${authorities.length} authorities`);
await disconnectDB();