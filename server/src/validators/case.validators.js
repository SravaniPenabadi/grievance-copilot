import { z } from "zod";
import { CASE_STATUSES, CATEGORIES, USER_EVENT_TYPES } from "../config/constants.js";

const base = z.object({
  title: z.string().trim().min(5, "Title is too short").max(120),
  category: z.enum(CATEGORIES),
  oppositeParty: z.string().trim().min(2, "Opposite party is too short").max(120),
  amount: z.coerce.number().min(0, "Amount cannot be negative").max(1e10),
  incidentDate: z.coerce
    .date()
    .refine((d) => d.getTime() <= Date.now() + 24 * 60 * 60 * 1000, "Incident date cannot be in the future"),
  description: z.string().trim().min(20, "Describe the problem in a bit more detail").max(5000),
});

export const createCaseSchema = base.extend({
  amount: base.shape.amount.default(0),
});

// partial() has no defaults, so a PATCH never resets fields it doesn't send
export const updateCaseSchema = base
  .partial()
  .extend({ status: z.enum(CASE_STATUSES).optional() })
  .refine((obj) => Object.keys(obj).length > 0, "No fields to update");

export const eventSchema = z.object({
  type: z.enum(USER_EVENT_TYPES),
  note: z.string().trim().min(1, "Note is required").max(1000),
  date: z.coerce.date().optional(),
});