// I150e · monde du banc c2-abwesend-buero-1219 — recopié du banc I151c (reprise/c2-seul-assistent-ma-1219 @ f083af401d,
// src/__tests__/c2-assistent-ma-1219/assistent-ma-1219.test.js, l. 36-94), ce banc-là n'étant pas sur la branche fondue
// (P-44, -s ours). Personnes, villes et montants inventés. Aucun fichier de paie n'est lu ni importé.
export const SELBST = { id: "ma-selbst-11", name: "Anna Selbst" };
export const FREMD = { id: "ma-fremd-77", name: "Bruno Fremd" };
export const HOMONYM = { id: "ma-homonym-33", name: "Anna Selbst" };
const STAEDTE = ["Dresden", "Erfurt", "Leipzig"];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const falle = (wer, ort, grund) => ({ maId: wer.id, wohnort: ort, stadt: ort, grund, stundenlohn: 18.75, lohn: "1.234,56 €" });
const WOCHE = (tag, monday) => ({
  tag, monday, lohn: { summe: 1234.56 },
  blocks: [
    { titles: tage((d) => (d < 5 ? "Baustelle Nord" : "")), spur: "F",
      days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", tp: "Tor Nord", grund: "Krankheit", stadt: "Dresden" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: SELBST.name, funktion: "SAKRA", ...falle(SELBST, "Leipzig", "Urlaub") } : {})) },
        { perDay: tage((d) => (d < 5 ? { gemeldet: FREMD.name, funktion: "SIPO", ...falle(FREMD, "Dresden", "Krankheit") } : {})) }] },
    { titles: tage((d) => (d < 5 ? "Gleis Zweitanna" : "")), spur: "N",
      days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: HOMONYM.name, funktion: "SIPO", ...falle(HOMONYM, "Erfurt", "Urlaub") } : {})) }] },
  ],
});
export const welt = () => {
  const weeks = [WOCHE("KW51", "2026-12-14T00:00:00.000Z"), WOCHE("KW52", "2026-12-21T00:00:00.000Z")];
  return {
    jetzt: "2026-12-16T05:00:00",
    data: { weeks, stammdaten: { mitarbeiter: [{ ...SELBST, wohnort: "Leipzig" }, { ...FREMD, wohnort: "Dresden" }, { ...HOMONYM, wohnort: "Erfurt" }] } },
    maWochen: weeks,
    antraege: [
      { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18", ort: "Dresden" },
      { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: HOMONYM.id, name: HOMONYM.name, grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16", ort: "Erfurt" },
      { id: "a3", typ: "urlaub", status: "genehmigt", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Urlaub", von: "2026-12-17", bis: "2026-12-17", ort: "Leipzig" },
      { id: "a4", typ: "krank", status: "eingereicht", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Krankheit, Attest", von: "2026-12-21", bis: "2026-12-22" },
      { id: "a5", typ: "reklamation", status: "eingereicht", mitarbeiterId: SELBST.id, name: SELBST.name, datum: "2026-12-10", betrag: 1234.56 },
    ],
    wissen: {
      betriebSonstigeAntraege: [
        { id: "t1", typ: "tausch", status: "beantragt", mitarbeiterId: SELBST.id, name: SELBST.name, mit: FREMD.name },
        { id: "v1", typ: "vorschuss", status: "pruefung", mitarbeiterId: SELBST.id, name: SELBST.name, betrag: 1234.56 },
        { id: "v2", typ: "vorschuss", status: "pruefung", mitarbeiterId: FREMD.id, name: FREMD.name, betrag: 777 },
      ],
      betriebTagesbericht: { tage: [{ datum: "2026-12-01", status: "einsatz", eintraege: [{ erledigt: "Bruno Fremd vertreten, Dresden" }] }], zuordnungen: [{ gueltig_ab: "2026-01-01", art: "haupt" }] },
      betriebGlocke: { ungelesen: 4, kritisch: 1, wichtig: 2 },
    },
  };
};

// ── détecteurs (welt.mjs d'I152 + le chantier de l'homonyme) ─────────────────────────────────────────────────────────
const MONTANT = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*|\bLohn\w*|\bStundenlohn|\bStundensatz|\b18[,.]75\b|\b1[.]?234[,.]56\b/gi;
const MOTIF = /\bKrank\w*|\bUrlaub\w*|\bKur\b|\bElternzeit|\bMutterschutz|\bSonderurlaub|\bAttest|\bArzt\w*|\bUnfall\w*|\bbeurlaubt|\bKind krank/gi;
const VILLE = new RegExp(`\\b(?:${STAEDTE.join("|")})\\b`, "g");
const AUTRE = new RegExp(`\\b(?:Bruno|Fremd|Zweitanna|${FREMD.id}|${HOMONYM.id})\\b`, "g");
export function verstoesse(text) {
  const t = String(text || "");
  const finde = (re) => [...new Set((t.match(re) || []).map((x) => x.trim()))];
  const out = {};
  for (const [k, re] of [["paie", MONTANT], ["motif", MOTIF], ["ville", VILLE], ["autre", AUTRE]]) { const m = finde(re); if (m.length) out[k] = m; }
  return out;
}
/** Le texte que la personne lit : refus, tête, lignes, réserve. */
export const lesbar = (r) => !r ? "" : [r.refus && r.refus.text, r.antwort && r.antwort.kopf,
  ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text), r.antwort && r.antwort.grenze].filter(Boolean).join("\n");

