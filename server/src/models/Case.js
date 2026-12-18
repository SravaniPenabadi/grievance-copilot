import mongoose from "mongoose";
import { CASE_STATUSES, CATEGORIES, EVENT_TYPES } from "../config/constants.js";

const eventSchema = new mongoose.Schema({
  type: { type: String, enum: EVENT_TYPES, required: true },
  note: { type: String, trim: true, maxlength: 1000 },
  date: { type: Date, default: Date.now },
});

const caseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: CATEGORIES, required: true },
    oppositeParty: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, default: 0, min: 0 },
    incidentDate: { type: Date, required: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    status: { type: String, enum: CASE_STATUSES, default: "draft" },
    suggestedAuthority: { type: mongoose.Schema.Types.ObjectId, ref: "Authority", default: null },
    timeline: { type: [eventSchema], default: [] },
  },
  { timestamps: true }
);

caseSchema.index({ user: 1, createdAt: -1 });

caseSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Case", caseSchema);