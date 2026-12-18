import mongoose from "mongoose";
import { AUTHORITY_TYPES, CATEGORIES } from "../config/constants.js";

const authoritySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
    type: { type: String, enum: AUTHORITY_TYPES, required: true },
    // Position in the escalation path: 1 = try first
    step: { type: Number, required: true, min: 1, max: 5 },
    // Empty array = applies to every category
    categories: { type: [{ type: String, enum: CATEGORIES }], default: [] },
    // Claim-value bounds in INR. minClaim is exclusive, maxClaim is inclusive; null = no bound.
    minClaim: { type: Number, default: null, min: 0 },
    maxClaim: { type: Number, default: null, min: 0 },
    portalUrl: { type: String, trim: true },
    phone: { type: String, trim: true, maxlength: 40 },
    email: { type: String, trim: true, lowercase: true },
    instructions: { type: String, trim: true, maxlength: 2000 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Authority", authoritySchema);