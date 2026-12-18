import { z } from "zod";
import { AUTHORITY_TYPES, CATEGORIES } from "../config/constants.js";

export const createAuthoritySchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(AUTHORITY_TYPES),
  step: z.number().int().min(1).max(5),
  categories: z.array(z.enum(CATEGORIES)),
  minClaim: z.number().min(0).nullable().optional(),
  maxClaim: z.number().min(0).nullable().optional(),
  portalUrl: z.string().trim().url().optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email().optional(),
  instructions: z.string().trim().max(2000).optional(),
  active: z.boolean().optional(),
});

export const updateAuthoritySchema = createAuthoritySchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, "No fields to update");