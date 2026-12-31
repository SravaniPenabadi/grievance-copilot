export const BLANK = "[__________]";

export const CATEGORY_LABELS = {
  ecommerce: "E-commerce",
  banking: "Banking",
  insurance: "Insurance",
  telecom: "Telecom",
  travel: "Travel",
  real_estate: "Real estate",
  healthcare: "Healthcare",
  utilities: "Utilities",
  government_service: "Government service",
  other: "Other",
};

const EVENT_LABELS = {
  note: "Note",
  filed: "Filed",
  response_received: "Response received",
  escalated: "Escalated",
};

export const formatDateEn = (value, timeZone = "Asia/Kolkata") =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  });

// "Rs." instead of the rupee sign, which the PDF's built-in fonts can't draw
export const formatAmountEn = (amount) => `Rs. ${new Intl.NumberFormat("en-IN").format(amount)}`;

export function buildContext({ caseDoc, user, authority }) {
  const amount = caseDoc.amount ?? 0;

  const steps = [...caseDoc.timeline]
    .filter((e) => EVENT_LABELS[e.type])
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((e) => `${formatDateEn(e.date)}: ${EVENT_LABELS[e.type]}${e.note ? ` - ${e.note}` : ""}`);

  return {
    title: caseDoc.title,
    party: caseDoc.oppositeParty,
    categoryLabel: CATEGORY_LABELS[caseDoc.category] ?? caseDoc.category,
    description: caseDoc.description,
    hasAmount: amount > 0,
    amountText: formatAmountEn(amount),
    incident: formatDateEn(caseDoc.incidentDate, "UTC"), // stored as a UTC date
    today: formatDateEn(new Date()),
    name: user.name,
    email: user.email,
    steps,
    authority,
  };
}

export function factRows(ctx) {
  const rows = [
    ["Complainant", ctx.name],
    ["Email", ctx.email],
    ["Address and phone", BLANK],
    ["Against", ctx.party],
    ["Their address", BLANK],
    ["Category", ctx.categoryLabel],
    ["Date of incident", ctx.incident],
  ];
  if (ctx.hasAmount) rows.push(["Amount involved", ctx.amountText]);
  rows.push(["Order / reference no.", BLANK]);
  return rows;
}

export const factsBlocks = (ctx, extraRows = []) => [
  { type: "heading", text: "Details" },
  { type: "kv", rows: [...factRows(ctx), ...extraRows] },
  { type: "heading", text: "What happened" },
  { type: "para", text: ctx.description },
];

export function stepsBlocks(ctx, emptyText) {
  if (ctx.steps.length > 0) {
    return [
      { type: "heading", text: "Steps taken so far" },
      { type: "list", items: ctx.steps },
    ];
  }
  return emptyText
    ? [
        { type: "heading", text: "Steps taken so far" },
        { type: "para", text: emptyText },
      ]
    : [];
}

export const reliefItems = (ctx) => [
  ctx.hasAmount
    ? `Refund or other remedy for the amount of ${ctx.amountText}`
    : "An appropriate remedy for the problem described above",
  "Written acknowledgement of this complaint and a written reply stating the action taken",
];

export const signOff = (ctx) => [
  { type: "para", text: "Yours faithfully," },
  { type: "para", text: ctx.name },
  { type: "para", text: `Signature: ${BLANK}` },
  { type: "para", text: `Date: ${ctx.today}` },
  {
    type: "para",
    text: "Enclosures: [list your supporting documents, e.g. invoice, screenshots, earlier emails]",
  },
];