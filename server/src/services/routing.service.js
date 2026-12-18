import Authority from "../models/Authority.js";

function inRange(a, amount) {
  const aboveMin = a.minClaim == null || amount > a.minClaim;
  const belowMax = a.maxClaim == null || amount <= a.maxClaim;
  return aboveMin && belowMax;
}

// Rules v0: match authorities by category + claim value, ordered by escalation step.
// Phase 2 replaces this with AI-assisted routing grounded in the law corpus.
export async function suggestRoute({ category, amount = 0 }) {
  const authorities = await Authority.find({ active: true }).sort({ step: 1, name: 1 });
  return authorities.filter(
    (a) =>
      (a.categories.length === 0 || a.categories.includes(category)) && inRange(a, amount)
  );
}