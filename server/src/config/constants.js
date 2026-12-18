export const CATEGORIES = [
  "ecommerce",
  "banking",
  "insurance",
  "telecom",
  "travel",
  "real_estate",
  "healthcare",
  "utilities",
  "government_service",
  "other",
];

export const CONSUMER_CATEGORIES = CATEGORIES.filter((c) => c !== "government_service");

export const CASE_STATUSES = ["draft", "filed", "escalated", "resolved"];

export const AUTHORITY_TYPES = [
  "company_grievance",
  "consumer_helpline",
  "consumer_commission",
  "bank_ombudsman",
  "insurance_ombudsman",
  "dept_grievance",
  "cpgrams",
  "rti",
  "other",
];

export const EVENT_TYPES = [
  "created",
  "note",
  "status_change",
  "filed",
  "response_received",
  "escalated",
];

// Event types a user can add manually (the rest are system-generated)
export const USER_EVENT_TYPES = ["note", "filed", "response_received", "escalated"];