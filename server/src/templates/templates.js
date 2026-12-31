import {
  BLANK,
  buildContext,
  factsBlocks,
  reliefItems,
  signOff,
  stepsBlocks,
} from "./common.js";
import { sanitizeDraft } from "./sanitize.js";

// 1. Letter to a company / department grievance officer
function letterDraft(ctx) {
  return {
    title: "Complaint Letter",
    blocks: [
      { type: "para", text: `Date: ${ctx.today}` },
      { type: "para", text: `To,\nThe Grievance Officer\n${ctx.party}\n${BLANK}` },
      { type: "para", text: `Subject: Complaint regarding ${ctx.title}` },
      { type: "para", text: "Sir/Madam," },
      {
        type: "para",
        text: "I am writing to formally complain about the issue described below and to request its prompt resolution.",
      },
      ...factsBlocks(ctx),
      ...stepsBlocks(ctx),
      { type: "heading", text: "Resolution requested" },
      {
        type: "list",
        items: [...reliefItems(ctx), `A reply within ${BLANK} days of receiving this letter`],
      },
      {
        type: "para",
        text: "If this matter is not resolved, I will escalate it to the next appropriate authority.",
      },
      ...signOff(ctx),
    ],
  };
}

// 2. Grievance statement to paste into an authority's online form
function statementExtras(type, ctx) {
  switch (type) {
    case "bank_ombudsman":
      return [
        ["Date you complained to the bank", BLANK],
        ["Bank's complaint reference no.", BLANK],
        ["Bank's reply (if any)", BLANK],
      ];
    case "insurance_ombudsman":
      return [
        ["Policy number", BLANK],
        ["Date you complained to the insurer", BLANK],
        ["Insurer's reply (if any)", BLANK],
      ];
    case "cpgrams":
      return [
        ["Department / ministry", ctx.party],
        ["Earlier registration no. (if any)", BLANK],
      ];
    default:
      return [["Company's reply (if any)", BLANK]];
  }
}

function statementDraft(ctx) {
  const { authority } = ctx;
  const intro = authority.portalUrl
    ? `Use the details below to fill in the online form at ${authority.portalUrl}.`
    : "Use the details below when submitting your grievance.";

  return {
    title: `Grievance statement for ${authority.name}`,
    blocks: [
      { type: "para", text: intro },
      ...factsBlocks(ctx, statementExtras(authority.type, ctx)),
      ...stepsBlocks(ctx),
      { type: "heading", text: "Resolution requested" },
      { type: "list", items: reliefItems(ctx) },
      { type: "para", text: `Name: ${ctx.name}\nDate: ${ctx.today}` },
    ],
  };
}

// 3. Formal complaint to a Consumer Commission
function commissionDraft(ctx) {
  const { authority } = ctx;

  const factRows = [
    ["Category", ctx.categoryLabel],
    ["Date of incident", ctx.incident],
  ];
  if (ctx.hasAmount) factRows.push(["Amount involved", ctx.amountText]);
  factRows.push(["Order / reference no.", BLANK]);

  const jurisdiction = ctx.hasAmount
    ? `The value of the goods or services paid as consideration is ${ctx.amountText}, which falls within the pecuniary jurisdiction of this Commission. The cause of action arose on ${ctx.incident} at ${BLANK}. The opposite party carries on business at ${BLANK}.`
    : `The cause of action arose on ${ctx.incident} at ${BLANK}. The opposite party carries on business at ${BLANK}. [State the value of the goods or services paid as consideration.]`;

  return {
    title: `Complaint before the ${authority.name}`,
    blocks: [
      { type: "para", text: "Under the Consumer Protection Act, 2019" },
      { type: "heading", text: "Parties" },
      {
        type: "kv",
        rows: [
          ["Complainant", ctx.name],
          ["Address and phone", BLANK],
          ["Email", ctx.email],
          ["Opposite party", ctx.party],
          ["Opposite party's address", BLANK],
        ],
      },
      { type: "heading", text: "Facts of the case" },
      { type: "kv", rows: factRows },
      { type: "para", text: ctx.description },
      { type: "heading", text: "Deficiency alleged" },
      {
        type: "para",
        text: "The conduct of the opposite party described above amounts to [deficiency in service / defect in goods / unfair trade practice - keep what applies].",
      },
      ...stepsBlocks(
        ctx,
        "[Describe your earlier complaints to the opposite party and the replies you received, with dates.]"
      ),
      { type: "heading", text: "Jurisdiction" },
      { type: "para", text: jurisdiction },
      {
        type: "para",
        text: "Limitation: [Confirm this complaint is filed within two years of the date the cause of action arose.]",
      },
      { type: "heading", text: "Relief sought" },
      {
        type: "list",
        items: [
          ctx.hasAmount
            ? `Refund, replacement or payment of ${ctx.amountText}`
            : "Appropriate relief for the loss suffered",
          `Compensation of ${BLANK} for mental agony and harassment`,
          `Costs of litigation of ${BLANK}`,
          "Any other relief the Commission considers just",
        ],
      },
      { type: "para", text: `Place: ${BLANK}` },
      ...signOff(ctx),
    ],
  };
}

// 4. RTI application
function rtiDraft(ctx) {
  return {
    title: "Application under the Right to Information Act, 2005",
    blocks: [
      { type: "para", text: `Date: ${ctx.today}` },
      {
        type: "para",
        text: `To,\nThe Public Information Officer\n${ctx.party}\n${BLANK}`,
      },
      {
        type: "para",
        text: "Subject: Request for information under Section 6(1) of the Right to Information Act, 2005",
      },
      { type: "para", text: "Sir/Madam," },
      {
        type: "para",
        text: `I, ${ctx.name}, request the following information under Section 6(1) of the Right to Information Act, 2005.`,
      },
      { type: "heading", text: "Background" },
      { type: "para", text: `${ctx.title} (${ctx.incident})\n${ctx.description}` },
      { type: "heading", text: "Information requested" },
      {
        type: "list",
        ordered: true,
        items: [
          "[Describe the first record or piece of information you want]",
          "[Describe the second, if any]",
        ],
      },
      { type: "heading", text: "Application fee" },
      { type: "para", text: `Fee paid: ${BLANK} (amount, mode of payment and receipt details)` },
      {
        type: "para",
        text: `Applicant's address: ${BLANK}\nPhone: ${BLANK}\nEmail: ${ctx.email}`,
      },
      ...signOff(ctx),
    ],
  };
}

export function buildDraft({ caseDoc, user, authority }) {
  const ctx = buildContext({ caseDoc, user, authority });
  const notes = ["fillBlanks", "attachDocs"];
  let doc;

  switch (authority?.type) {
    case "consumer_commission":
      doc = commissionDraft(ctx);
      notes.push("checkFilingRules");
      break;
    case "rti":
      doc = rtiDraft(ctx);
      break;
    case "consumer_helpline":
    case "bank_ombudsman":
    case "insurance_ombudsman":
    case "cpgrams":
      doc = statementDraft(ctx);
      notes.push("portalForm");
      break;
    default:
      doc = letterDraft(ctx);
  }

  return sanitizeDraft({
    ...doc,
    authority: authority
      ? { id: authority._id.toString(), name: authority.name, type: authority.type }
      : null,
    notes,
  });
}