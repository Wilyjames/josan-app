// ============================================================
//  V2 · AUDIT 10.4 · zielPur.js — copie PURE de deux fonctions de koordination/logic.js : `zieleDerPeriode` et
//  `zielStatusInfo` (avec `periodenKey` de kraftstoff/logic.js et `berlinTag` de lib/dates.js, réduits aux dates ISO).
//  Pourquoi une copie : koordination/logic.js tire la paie par import transitif (banc v2/__tests__/keine-paie.test.js) ;
//  ce fichier n'importe RIEN. Égalité copie = original prouvée par le banc audit-10-4 (entrées tirées au hasard).
// ============================================================
const BERLIN_TAG_FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const p2 = (n) => String(n).padStart(2, "0");

/** Le jour de Berlin (AAAA-MM-JJ) d'une Date ou d'une chaîne de date ; "" sinon. */
export function berlinTag(x) {
  const d = x instanceof Date ? x : typeof x === "string" ? new Date(x) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const p = {};
  for (const t of BERLIN_TAG_FMT.formatToParts(d)) if (t.type !== "literal") p[t.type] = t.value;
  return `${p.year}-${p.month}-${p.day}`;
}

/** Clé de période (tag / woche ISO / monat / année), comme kraftstoff/logic.js `periodenKey`. */
export function periodenKey(iso, periode) {
  const tag = berlinTag(iso);
  if (!iso || !tag) return null;
  if (periode === "tag") return tag;
  if (periode === "monat") return tag.slice(0, 7);
  if (periode === "woche") {
    const [y, m, t0] = tag.split("-").map(Number);
    const t = new Date(Date.UTC(y, m - 1, t0));
    t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7));
    const jahr = t.getUTCFullYear();
    const w1 = new Date(Date.UTC(jahr, 0, 4));
    const kw = 1 + Math.round(((t - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
    return `${jahr}-W${p2(kw)}`;
  }
  return tag.slice(0, 4);
}

/** Ziele d'une période (tag/woche) autour d'un ancre, plus récents d'abord. */
export function zieleDerPeriode(ziele, periode, ankerIso) {
  const key = ankerIso ? periodenKey(ankerIso, periode) : null;
  return (ziele || [])
    .filter((z) => z.periode === periode && (key == null || periodenKey(z.datum, periode) === key))
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
}

export function zielStatusInfo(status) {
  switch (status) {
    case "erreicht": return { farbe: "gruen", label: "erreicht", ic: "✓" };
    case "verfehlt": return { farbe: "rot", label: "verfehlt", ic: "✗" };
    case "gemeldet": return { farbe: "blau", label: "Rückmeldung: erledigt", ic: "📩" };
    case "unzureichend": return { farbe: "orange", label: "unzureichend", ic: "↩" };
    case "offen":
    default: return { farbe: "grau", label: "offen", ic: "○" };
  }
}
