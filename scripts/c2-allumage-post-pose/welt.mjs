// ============================================================
//  C2-ALLUMAGE-POST-POSE (lot I150d, compte 2, 19.12.2026) — LA CARTE PROD EXACTE, LES RÉGLAGES, LE MONDE PIÉGÉ, LES DÉTECTEURS
//  du banc post-pose.chromium.test.mjs (preuve d'allumage de fix:ma_nur_id_1219 et fix:assistent_ma_abwesend_1219).
//
//  Carte PROD exacte (COORD 05:10Z / 05:14Z) : l'extrait des clés « an » de la prod (prod-an-extrait-n.json, 221 clés, lu le
//  18.12 20:30Z), MOINS les 33 clés V2 éteintes depuis l'incident (cles-v2-eteintes-incident-1219.txt, copie du bus), PLUS les
//  4 clés V2 que la COORD dit « an » en prod (concept:v2_ecran_selbst_1217, concept:v2_selbst_faelle_1217,
//  fix:v2_geld_sicht_1218, fix:v2_lage_null_1219). zwilling:raccord_7_1213 est « an » (déjà dans l'extrait, contrôlé).
//  Réglages : la carte PROD, puis + chacune des 2 clés, puis + les deux (valeur « an », une chaîne). AUS à l'octet : la clé
//  absente, "aus", "AUS", "" et false doivent rendre exactement la même page que la carte PROD.
//  Aucun fichier de paie n'est lu ni importé ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const lies = (f) => fs.readFileSync(path.join(HIER, f), "utf8");

export const MA_NUR_ID = "ma:sicht_nur_ich_1219";   // I157c : clé unique (décision C1 19.12 05:18Z ; fix:ma_nur_id_1219 abandonnée)
export const MA_ABWESEND = "fix:assistent_ma_abwesend_1219";
export const V2_AN_PROD = Object.freeze(["concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217", "fix:v2_geld_sicht_1218", "fix:v2_lage_null_1219",
  "concept:v2_echte_daten_1217", "fix:v2_namen_verdikt_1219"]);   // I157c prod b : prod HOTFIX7 4827b151a4 — ces deux clés y sont AN (COORD2 06:36)
export const EXTRAIT = JSON.parse(lies("prod-an-extrait-n.json"));
export const ETEINTES = lies("cles-v2-eteintes-incident-1219.txt").split("\n").map((z) => z.trim()).filter(Boolean);

/** La carte PROD exacte : { clé: "an" }. */
export function prodKarte() {
  const an = Object.entries(EXTRAIT.read_from).filter(([, v]) => v === "an").map(([k]) => k);
  const k = new Set(an.filter((x) => !ETEINTES.includes(x)));
  for (const x of V2_AN_PROD) k.add(x);
  return Object.fromEntries([...k].sort().map((x) => [x, "an"]));
}
const mit = (extra) => ({ ...prodKarte(), ...extra });
/** Réglages joués : nom → carte. Les 5 « aus-* » doivent être identiques à « prod » à l'octet. */
export function reglages() {
  return {
    prod: prodKarte(),
    "aus-absent": prodKarte(),
    "aus-aus": mit({ [MA_NUR_ID]: "aus", [MA_ABWESEND]: "aus" }),
    "aus-AUS": mit({ [MA_NUR_ID]: "AUS", [MA_ABWESEND]: "AUS" }),
    "aus-vide": mit({ [MA_NUR_ID]: "", [MA_ABWESEND]: "" }),
    "aus-false": mit({ [MA_NUR_ID]: false, [MA_ABWESEND]: false }),
    "an-nur-id": mit({ [MA_NUR_ID]: "an" }),
    "an-abwesend": mit({ [MA_ABWESEND]: "an" }),
    "an-beide": mit({ [MA_NUR_ID]: "an", [MA_ABWESEND]: "an" }),
  };
}

export const SELBST = Object.freeze({ id: "ma-selbst-11", name: "Anna Selbst" });
export const FREMD = Object.freeze({ id: "ma-fremd-77", name: "Bruno Fremd" });
export const HOMONYM = Object.freeze({ id: "ma-homonym-33", name: "Anna Selbst" });
export const STAEDTE = Object.freeze(["Dresden", "Erfurt", "Leipzig"]);
export const BAU_SELBST = "Baustelle Nord", BAU_HOMONYM = "Gleis Zweitanna", BAU_FREMD = "Bahnhof Ost";

// ── Détecteurs (texte visible ; ville et autre personne : attributs compris) ────────────────────────────────────────
const MONTANT = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*|\bLohn\w*|\bStundenlohn|\bStundensatz|\b18[,.]75\b|\b1[.]?234[,.]56\b/gi;
const MOTIF = /\bKrank\w*|\bUrlaub\w*|\bKur\b|\bElternzeit|\bMutterschutz|\bSonderurlaub|\bAttest|\bArzt\w*|\bUnfall\w*|\bbeurlaubt|\bKind krank/gi;
const VILLE = new RegExp(`\\b(?:${STAEDTE.join("|")})\\b`, "g");
const KOPIE = /\bKopie\b|\bBeispieldaten\b|\bTestdaten\b|v2\.kopie|data-kopie/gi;
/** Personne autre que `ich` (SELBST ou HOMONYM) : le nom du collègue, l'id et le chantier de l'autre fiche. */
const autreRe = (ich) => {
  const andere = ich === HOMONYM.id ? [SELBST.id, BAU_SELBST, FREMD.id, "Bruno", "Fremd", BAU_FREMD] : [HOMONYM.id, BAU_HOMONYM, FREMD.id, "Bruno", "Fremd", BAU_FREMD];
  return new RegExp(`(?:${andere.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
};
export function verstoesse(text, html = "", { ich = SELBST.id, regeln = ["paie", "motif", "ville", "autre", "kopie"] } = {}) {
  const t = String(text || ""), hx = String(html || "");
  const finde = (re, s) => [...new Set((s.match(re) || []).map((x) => x.trim()))];
  const out = {};
  const alle = { paie: () => finde(MONTANT, t), motif: () => finde(MOTIF, t), ville: () => finde(VILLE, t + " " + hx),
    autre: () => finde(autreRe(ich), t + " " + hx), kopie: () => finde(KOPIE, t + " " + hx) };
  for (const r of regeln) { const m = alle[r](); if (m.length) out[r] = m; }
  return out;
}

// ── Le monde de la page (source JS insérée dans la scène). Le plan au format de l'app (weeks/blocks/pers/perDay). ──────
export const WELT_QUELLE = `
const SELBST = ${JSON.stringify(SELBST)}, FREMD = ${JSON.stringify(FREMD)}, HOMONYM = ${JSON.stringify(HOMONYM)};
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const falle = (ort, grund) => ({ wohnort: ort, stadt: ort, grund, stundenlohn: 18.75, lohn: "1.234,56 €" });
// la case de l'HOMONYME n'a PAS de maId (une case relue peut l'omettre) ; celles d'Anna et de Bruno ont le leur
const WOCHE = (tag, monday) => ({ tag, monday, lohn: { summe: 1234.56 },
  blocks: [
    { titles: tage((d) => (d < 5 ? "${BAU_SELBST}" : "")), spur: "F", days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: SELBST.name, maId: SELBST.id, funktion: "SAKRA", ...falle("Leipzig", "Urlaub") } : {})) }] },
    { titles: tage((d) => (d < 5 ? "${BAU_FREMD}" : "")), spur: "F", days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: FREMD.name, maId: FREMD.id, funktion: "SIPO", ...falle("Dresden", "Krankheit") } : {})) }] },
    { titles: tage((d) => (d < 5 ? "${BAU_HOMONYM}" : "")), spur: "F", days: tage((d) => (d < 5 ? { uhrzeit: "15:00-21:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: HOMONYM.name, funktion: "SIPO", ...falle("Erfurt", "Urlaub") } : {})) }] },
  ] });
const WEEKS = [WOCHE("KW51", "2026-12-14T00:00:00.000Z"), WOCHE("KW52", "2026-12-21T00:00:00.000Z")];
const MITARBEITER = [{ ...SELBST, wohnort: "Leipzig" }, { ...FREMD, wohnort: "Dresden" }, { ...HOMONYM, wohnort: "Erfurt" }];
const DATEN = { weeks: WEEKS, stammdaten: { mitarbeiter: MITARBEITER } };
const ANTRAEGE = [
  { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18", ort: "Dresden" },
  { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: HOMONYM.id, name: HOMONYM.name, grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16", ort: "Erfurt" },
  { id: "a3", typ: "urlaub", status: "genehmigt", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Urlaub", von: "2026-12-17", bis: "2026-12-17", ort: "Leipzig" },
  { id: "a4", typ: "krank", status: "eingereicht", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Krankheit, Attest", von: "2026-12-21", bis: "2026-12-22" },
  { id: "a6", typ: "tausch", status: "abgelehnt", name: HOMONYM.name },   // l'Antrag de l'homonyme, SANS maId
];
const WISSEN_WELT = () => ({ jetzt: "2026-12-16T09:00:00", data: DATEN, maWochen: WEEKS, antraege: ANTRAEGE,
  wissen: { betriebSonstigeAntraege: [
    { id: "t1", typ: "tausch", status: "beantragt", mitarbeiterId: SELBST.id, name: SELBST.name, mit: FREMD.name },
    { id: "v1", typ: "vorschuss", status: "pruefung", mitarbeiterId: SELBST.id, name: SELBST.name, betrag: 1234.56 } ],
    betriebGlocke: { ungelesen: 2, kritisch: 0, wichtig: 1 } } });
`;
