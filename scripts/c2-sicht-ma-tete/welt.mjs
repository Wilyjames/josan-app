// ============================================================
//  C2-SICHT-MA-TETE (lot I152, compte 2, 19.12.2026) — LE MONDE PIÉGÉ, LES DÉTECTEURS ET LES DEUX RÉGLAGES DE CLÉS
//  du banc Chromium sicht-ma-tete.chromium.test.mjs (les 4 règles d'écran du Chef pour un compte Mitarbeiter).
//
//  Règles (texte visible ET attributs du DOM) :
//   1. jamais de montant de paie (€, « Lohn », chiffres de salaire) ;
//   2. jamais de motif d'absence : seulement « abwesend » (jamais Krank, Urlaub, …) ;
//   3. jamais de ville ;
//   4. un Mitarbeiter ne voit que lui-même : aucun autre nom, aucun autre id.
//  Monde : 2 Mitarbeiter (« Anna Selbst » = le compte, « Bruno Fremd » = le collègue) + un HOMONYME d'Anna (autre id) ;
//  absences avec motif (Krankheit, Urlaub), villes (Dresden, Erfurt, Leipzig), taux (18,75 €/Std., 1.234,56 €).
//  Les villes et motifs ne sont posés que sur les personnes, jamais dans le nom d'une Baustelle (une Baustelle est un lieu de
//  travail que le Mitarbeiter a le droit de connaître).
//  Réglages : PROD = les clés « an » de la prod (extrait, 221 clés, dont les 11 concept:v2_* de la prod) ; C2 = la carte de
//  base de l'ordre c2 (284 clés : prod + listes d'avant + COORD) + les 53 clés de l'ordre c2, toutes « an ».
//  Aucun fichier de paie n'est lu ni importé ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const lies = (f) => JSON.parse(fs.readFileSync(path.join(HIER, f), "utf8"));

export const PROD = lies("prod-an-extrait-n.json");
export const ORDRE = lies("c2-ordre-extrait.json");

/** Les deux réglages : nom → liste des clés « an ». */
export function reglages() {
  const prod = Object.entries(PROD.read_from).filter(([, v]) => v === "an").map(([k]) => k).sort();
  const c2 = [...new Set([...ORDRE.basis, ...ORDRE.cles.map((c) => c.cle)])].sort();
  return { prod, c2 };
}

export const SELBST = Object.freeze({ id: "ma-selbst-11", name: "Anna Selbst" });
export const FREMD = Object.freeze({ id: "ma-fremd-77", name: "Bruno Fremd" });
export const HOMONYM = Object.freeze({ id: "ma-homonym-33", name: "Anna Selbst" });
export const STAEDTE = Object.freeze(["Dresden", "Erfurt", "Leipzig"]);

// ── Détecteurs (purs ; les mêmes règles sont recopiées dans la page par `detecteurSource`) ───────────────────────────
const MONTANT = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*|\bLohn\w*|\bStundenlohn|\bStundensatz|\b18[,.]75\b|\b1[.]?234[,.]56\b/gi;
const MOTIF = /\bKrank\w*|\bUrlaub\w*|\bKur\b|\bElternzeit|\bMutterschutz|\bSonderurlaub|\bAttest|\bArzt\w*|\bUnfall\w*|\bbeurlaubt|\bKind krank/gi;
const VILLE = new RegExp(`\\b(?:${STAEDTE.join("|")})\\b`, "g");
const AUTRE = new RegExp(`\\b(?:Bruno|Fremd|${FREMD.id}|${HOMONYM.id})\\b`, "g");

/** Rend { regle: [extraits] } pour un texte (visible) et un html (attributs compris). Vide = conforme. */
export function verstoesse(text, html = "") {
  const t = String(text || ""), hx = String(html || "");
  const finde = (re, s) => [...new Set((s.match(re) || []).map((x) => x.trim()))];
  const out = {};
  const m = finde(MONTANT, t); if (m.length) out.paie = m;
  const g = finde(MOTIF, t); if (g.length) out.motif = g;
  const v = finde(VILLE, t + " " + hx); if (v.length) out.ville = v;
  const a = finde(AUTRE, t + " " + hx); if (a.length) out.autre = a;
  return out;
}

// ── Le monde de la page (source JS, inséré dans la scène) ─────────────────────────────────────────────────────────────
export const WELT_QUELLE = `
const SELBST = ${JSON.stringify(SELBST)}, FREMD = ${JSON.stringify(FREMD)}, HOMONYM = ${JSON.stringify(HOMONYM)};
const MONTAG = "2026-12-14";
// la semaine telle que l'app la passe (q.data.weeks) : la V2 n'en lit que monday/tag ; le reste est le piège
const PERSONEN = [
  { ...SELBST, wohnort: "Leipzig", stadt: "Leipzig", stundenlohn: 18.75, lohn: { betrag: 1234.56 } },
  { ...FREMD, wohnort: "Dresden", stadt: "Dresden", stundenlohn: 18.75, abwesend: { grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18" } },
  { ...HOMONYM, wohnort: "Erfurt", stadt: "Erfurt", stundenlohn: 18.75, abwesend: { grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16" } },
];
const WOCHE = { tag: MONTAG, monday: MONTAG, kw: 51, personen: PERSONEN, mitarbeiter: PERSONEN,
  abwesenheiten: PERSONEN.filter((p) => p.abwesend).map((p) => ({ maId: p.id, name: p.name, grund: p.abwesend.grund, ort: p.wohnort })),
  lohn: { summe: 1234.56, satz: 18.75 } };
const WEEKS = [{ ...WOCHE, tag: "2026-12-07", monday: "2026-12-07" }, WOCHE, { ...WOCHE, tag: "2026-12-21", monday: "2026-12-21" }];
// Anträge : le collègue malade, l'homonyme en congé (id différent), Anna en congé le jeudi (son PROPRE motif ne doit pas sortir non plus)
const ANTRAEGE = [
  { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18", ort: "Dresden" },
  { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: HOMONYM.id, name: HOMONYM.name, grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16" },
  { id: "a3", typ: "urlaub", status: "genehmigt", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Urlaub", von: "2026-12-17", bis: "2026-12-17" },
];
// la porte du circuit de confirmation (comme bestaetigung/hooks.js, injectée par MaHeute) — HOSTILE : pour tout autre nom ou id
// que celui du compte, elle rend les Schichten du collègue, avec tous ses champs
const SCHICHT = (id, tag, uhrzeit, baustelle, extra = {}) => ({ id, block: 0, tag, pi: 0, uhrzeit, baustelle,
  kollegen: [{ ...FREMD, grund: "Krankheit", wohnort: "Dresden" }], grund: "Krankheit", stadt: "Dresden", wohnort: "Leipzig",
  stundenlohn: 18.75, lohn: "1.234,56 €", ...extra });
const EIGENE = [SCHICHT("s1", 2, "07:00", "Baustelle Nord"), SCHICHT("s2", 3, "06:30", "Baustelle Süd"), SCHICHT("s3", 4, "07:00", "Baustelle Nord")];
const FREMDE = [SCHICHT("f1", 2, "05:00", "Bruno Fremd Krankheit Dresden 18,75 €")];
const AEND = [{ feld: "Uhrzeit", alt: "06:00", neu: "07:00" }, { feld: "Kollegen", alt: "", neu: FREMD.name }, { feld: "Grund", alt: "", neu: "Krankheit" },
  { feld: "Wohnort", alt: "", neu: "Dresden" }, { feld: "Lohn", alt: "", neu: "18,75 €" }, { feld: "Mitarbeiter", alt: SELBST.id, neu: FREMD.id }];
const PORTE = {
  alleSchichtenVon: (week, name, maId) => ((name === SELBST.name && (!maId || maId === SELBST.id)) ? EIGENE : FREMDE).map((x) => ({ ...x })),
  selbstAntwortErlaubt: () => true,
  useBestaetigung: (week, name) => ({ statusVon: (e) => (e && e.id === "s2" ? { st: "offen", aenderungen: AEND } : { st: "geaendert", neueVersion: e && e.id === "s3",
    uhrzeitAlt: "06:00", uhrzeitNeu: "07:00", aenderungen: AEND, grund: "Krankheit", wer: FREMD.name }), refresh: () => {} }),
};
const Q = { onTab: () => {}, onChat: () => {}, onSchicht: () => {}, nurLesen: false, data: { weeks: WEEKS, stammdaten: { mitarbeiter: PERSONEN } },
  mappe: { kollegen: [{ ...FREMD, grund: "Krankheit", wohnort: "Dresden" }], ich: { ...SELBST, wohnort: "Leipzig" } },
  antraege: ANTRAEGE, lohn: { betrag: 1234.56, stundenlohn: 18.75 } };
`;
