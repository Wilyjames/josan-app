// ============================================================
//  Z1 · Q2 LIGNE 61 (13.12.2026, clé zwilling:q2_konzept_1213) — chaque Soll affiche aussi sa DATE.
//  Origine et valeur atteignable étaient déjà là. La date vient de ce que l'app tient DÉJÀ :
//   · leitung / gesamt : `stand` du Soll serveur (zwilling_soll.geaendert_am) — « festgelegt am » / « abgeleitet, Stand » ;
//   · historie : la dernière semaine du Verlauf (zwilling_kette_woche) qui a servi — « Verlauf bis » ;
//   · vertrag, fristen, start : aucune date tenue → l'écran le DIT, rien n'est inventé.
// ============================================================

const iso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? String(v).slice(0, 10) : null);
const de = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
const berlinTag = (v) => {
  if (!v) return null;
  const t = Date.parse(v);
  if (Number.isNaN(t)) return iso(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return String(v);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
};

/** La dernière semaine du Verlauf (lundi ISO) qui porte une valeur pour ce maillon ET pour le maillon 1. */
export function verlaufBis(zeilen, nr) {
  const basis = new Set(), mit = new Set();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const m = z && iso(z.montag);
    if (!m) continue;
    if (Number(z.glied) === 1 && Number(z.stunden) > 0) basis.add(m);
    if (Number(z.glied) === Number(nr) && z.stunden != null) mit.add(m);
  }
  return [...mit].filter((m) => basis.has(m)).sort().pop() || null;
}

/** → { art: "festgelegt" | "abgeleitet" | "verlauf" | "ohne", datum: ISO | null } ; null sans Soll. */
export function sollDatum(soll, { zeilen = [], nr = null } = {}) {
  if (!soll || !soll.quelle) return null;
  if (soll.quelle === "leitung") { const d = berlinTag(soll.stand); return d ? { art: "festgelegt", datum: d } : { art: "ohne", datum: null }; }
  if (soll.quelle === "gesamt") { const d = berlinTag(soll.stand); return d ? { art: "abgeleitet", datum: d } : { art: "ohne", datum: null }; }
  if (soll.quelle === "historie") { const d = verlaufBis(zeilen, nr); return d ? { art: "verlauf", datum: d } : { art: "ohne", datum: null }; }
  return { art: "ohne", datum: null };
}

export function sollDatumText(x, tt = (s) => s) {
  if (!x) return "";
  if (x.art === "festgelegt") return `${tt("am")} ${de(x.datum)}`;   // l origine dit déjà « Von der Leitung festgelegt »
  if (x.art === "abgeleitet") return `${tt("Gesamt-Soll vom")} ${de(x.datum)}`;
  if (x.art === "verlauf") return `${tt("Verlauf bis Woche vom")} ${de(x.datum)}`;
  return tt("ohne Datum");
}
