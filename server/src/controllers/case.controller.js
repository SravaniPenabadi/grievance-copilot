import Case from "../models/Case.js";
import { CASE_STATUSES } from "../config/constants.js";
import { suggestRoute } from "../services/routing.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const AUTHORITY_FIELDS = "name type step portalUrl phone";

// Every query is scoped to the logged-in user, so nobody can read another user's case.
async function findOwnedCase(req) {
  const doc = await Case.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new ApiError(404, "Case not found");
  return doc;
}

export const createCase = asyncHandler(async (req, res) => {
  const route = await suggestRoute({ category: req.body.category, amount: req.body.amount });

  const doc = await Case.create({
    ...req.body,
    user: req.user._id,
    suggestedAuthority: route[0]?._id ?? null,
    timeline: [{ type: "created", note: "Case created" }],
  });

  await doc.populate("suggestedAuthority", AUTHORITY_FIELDS);
  res.status(201).json({ case: doc });
});

export const listCases = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);

  const filter = { user: req.user._id };
  if (CASE_STATUSES.includes(req.query.status)) filter.status = req.query.status;

  const [cases, total] = await Promise.all([
    Case.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-timeline")
      .populate("suggestedAuthority", AUTHORITY_FIELDS),
    Case.countDocuments(filter),
  ]);

  res.json({ cases, page, limit, total });
});

export const getCase = asyncHandler(async (req, res) => {
  const doc = await findOwnedCase(req);
  await doc.populate("suggestedAuthority", AUTHORITY_FIELDS);
  res.json({ case: doc });
});

export const updateCase = asyncHandler(async (req, res) => {
  const doc = await findOwnedCase(req);
  const { status, ...fields } = req.body;

  Object.assign(doc, fields);

  if (status && status !== doc.status) {
    doc.timeline.push({
      type: "status_change",
      note: `Status changed from ${doc.status} to ${status}`,
    });
    doc.status = status;
  }

  if (fields.category !== undefined || fields.amount !== undefined) {
    const route = await suggestRoute({ category: doc.category, amount: doc.amount });
    doc.suggestedAuthority = route[0]?._id ?? null;
  }

  await doc.save();
  await doc.populate("suggestedAuthority", AUTHORITY_FIELDS);
  res.json({ case: doc });
});

export const addEvent = asyncHandler(async (req, res) => {
  const doc = await findOwnedCase(req);
  doc.timeline.push(req.body);
  await doc.save();
  res.status(201).json({ timeline: doc.timeline });
});

export const getRoute = asyncHandler(async (req, res) => {
  const doc = await findOwnedCase(req);
  const route = await suggestRoute({ category: doc.category, amount: doc.amount });
  res.json({ route });
});

export const deleteCase = asyncHandler(async (req, res) => {
  const doc = await Case.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new ApiError(404, "Case not found");
  res.status(204).end();
});