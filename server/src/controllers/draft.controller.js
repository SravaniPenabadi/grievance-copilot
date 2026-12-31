import Case from "../models/Case.js";
import { suggestRoute } from "../services/routing.service.js";
import { renderDraftPdf } from "../services/pdf.service.js";
import { buildDraft } from "../templates/templates.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

async function prepareDraft(req) {
  const doc = await Case.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new ApiError(404, "Case not found");

  const route = await suggestRoute({ category: doc.category, amount: doc.amount });
  let authority = route[0] ?? null;

  // ?authority=<id> picks another step, but only one that is part of this case's route
  const requested = req.query.authority;
  if (requested !== undefined) {
    authority =
      typeof requested === "string" ? route.find((a) => a._id.toString() === requested) : undefined;
    if (!authority) throw new ApiError(400, "Authority is not part of this case's route");
  }

  return { doc, draft: buildDraft({ caseDoc: doc, user: req.user, authority }) };
}

export const getDraft = asyncHandler(async (req, res) => {
  const { draft } = await prepareDraft(req);
  res.json({ draft });
});

export const downloadDraftPdf = asyncHandler(async (req, res) => {
  const { doc, draft } = await prepareDraft(req);
  const pdf = await renderDraftPdf(draft);

  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="complaint-${doc._id}.pdf"`,
    "Cache-Control": "no-store",
  });
  res.send(pdf);
});