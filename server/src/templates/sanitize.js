// pdf-lib's built-in fonts only cover WinAnsi (Latin). Anything else is replaced
// so PDF generation never throws, and the caller is told when that happened.
const WIN_ANSI_EXTRAS = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152,
  0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

function isEncodable(cp) {
  if (cp >= 0x20 && cp <= 0x7e) return true;
  if (cp >= 0xa0 && cp <= 0xff) return cp !== 0xad;
  return WIN_ANSI_EXTRAS.has(cp);
}

export function sanitizeText(input) {
  const text = String(input ?? "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .replaceAll("₹", "Rs. ");

  let out = "";
  let replaced = false;
  let inRun = false;

  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp === 0x0a || isEncodable(cp)) {
      out += ch;
      inRun = false;
      continue;
    }
    if (cp < 0x20 || cp === 0x7f) continue; // other control characters
    if (!inRun) {
      out += "?"; // one "?" per run of unsupported characters
      inRun = true;
    }
    replaced = true;
  }

  return { text: out, replaced };
}

export function sanitizeDraft(draft) {
  let replaced = false;
  const clean = (s) => {
    const r = sanitizeText(s);
    if (r.replaced) replaced = true;
    return r.text;
  };

  const blocks = draft.blocks.map((b) => {
    switch (b.type) {
      case "kv":
        return { ...b, rows: b.rows.map(([k, v]) => [clean(k), clean(v)]) };
      case "list":
        return { ...b, items: b.items.map(clean) };
      default:
        return { ...b, text: clean(b.text) };
    }
  });

  return {
    ...draft,
    title: clean(draft.title),
    blocks,
    warnings: replaced ? ["unsupported_characters"] : [],
  };
}