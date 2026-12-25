// ============================================================
//  13.11.2026 · D1 lohn-mineurs (train 39) — L'EMPREINTE AUS.
//  Les mêmes cas que les bancs du lot (mineurs/*), calculés par les portes de
//  la paie (Lohn-Monat, Nachweis, Stundenzettel, Büro, Geld, Prüfassistent,
//  absences, Urlaub). Le résultat est mis en texte stable puis haché.
//  Ce fichier n'importe RIEN du lot (ni lohnMineurs.js, ni une fonction neuve) :
//  il tourne tel quel sur la base du train (a/train38-1113 + paie 3), d'où vient
//  l'empreinte attendue par d1-aus-identique.test.js.
//  Données inventées seulement (MA-1, Audit Probemann) : aucune donnée réelle.
// ============================================================
import { createHash } from "node:crypto";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { konditionenAnwenden } from "../../konditionen.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu, bueroKrankInWartezeit } from "../../buero.js";
import { lohnZeilenAus, lohnAnomalien } from "../../pruefassistent.js";
import { absenzBezahlt, urlaubsAnspruchStandard, vertragsAnspruch } from "../../../../lib/vertrag.js";
import { kategorienLohn, normSd } from "../../../../lib/lohn.js";
import { buildGeld, normFin } from "../../../../lib/geld.js";
import { demoData } from "../../../../lib/demoData.js";
import { sdMit, schicht, NAME, MA } from "../audit/_audit-welt.js";

const MONAT = "2026-10";
const stabil = (v) => JSON.stringify(v, (k, x) => {
  if (x instanceof Date) return "D:" + x.toISOString();
  if (x instanceof Map) return { __map: [...x.entries()] };
  if (x instanceof Set) return { __set: [...x] };
  if (typeof x === "function") return "fn";
  if (x && typeof x === "object" && !Array.isArray(x)) return Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]]));
  return x;
});
const versuch = (f) => { try { return f(); } catch (e) { return "ERR:" + String(e && e.message); } };

// ---------- Lohn-Monat / Nachweis / Stundenzettel (m6, m11, S2, S3) ----------
const CHANTIER = {
  zwei_schichten_ein_tag: () => [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 6), "13:00", "19:00")],
  ein_langer_tag: () => [schicht(new Date(2026, 9, 7), "06:00", "17:00")],
  zwei_tage_je_6h: () => [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "06:00", "12:00")],
  nacht_und_tag: () => [schicht(new Date(2026, 9, 5), "22:00", "06:00"), schicht(new Date(2026, 9, 6), "08:00", "14:00")],
  ueberschneidung: () => [schicht(new Date(2026, 9, 7), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "10:00", "16:00")],
  zwei_saetze: () => [schicht(new Date(2026, 9, 14), "08:00", "16:00"), schicht(new Date(2026, 9, 15), "08:00", "16:30")],
};
function chantier() {
  const out = {};
  for (const [name, es] of Object.entries(CHANTIER)) {
    const konditionen = name === "zwei_saetze" ? [{ id: "g-m11", mitarbeiterId: MA, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }] : null;
    konditionenAnwenden(konditionen);
    try {
      const sd = sdMit();
      const res = versuch(() => berechneLohnMonat({ einsaetze: es(), sd, konfig: { nurBestaetigt: false }, monat: MONAT }));
      const N = versuch(() => nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: es() }));
      out[name] = {
        lohnMonat: typeof res === "string" ? res : res.rows,
        nachweis: typeof N === "string" ? N : N.lohnkosten,
        zettel: typeof N === "string" ? N : versuch(() => nachweisVorlageDaten(N).lohnkosten),
        pruef: typeof res === "string" ? res : versuch(() => lohnAnomalien(lohnZeilenAus({ res, sd }), null, null)),
      };
    } finally { konditionenAnwenden(null); }
  }
  return out;
}

// ---------- Büro (m2, m3, m12, n°4, n°5) ----------
const bMa = (x) => ({ id: "b1", name: "MA-1", einsatzbereich: "buero", einsatzbereichAb: "2020-01-01", eintritt: "2020-01-01", ...x });
const bSd = (m, regeln = {}, feiertage = []) => ({ mitarbeiter: [m], loehne: { b1: { std: 20 } }, zuschlaege: { feiertage }, absenzRegeln: regeln });
const antrag = (typ, von, bis, x = {}) => ({ id: `${typ}-${von}`, typ, status: "genehmigt", name: "MA-1", von, bis, ...x });
const FIX = { b1: { modus: "fix", fixgehalt: 2200 } }, STD = { b1: { modus: "stunden", stundenTag: 8 } };
const bLohn = (sd, antraege, konfig) => versuch(() => bueroAbwesenheitDazu(bueroLohnMonat([], sd, MONAT, konfig), sd, MONAT, bueroKategorienJeMa({ sd, monat: MONAT, antraege, konfig })));
function buero() {
  const FT = [{ datum: "2026-10-03" }, { datum: "2026-10-20" }];
  return {
    ohne_vertrag_grille: bLohn(bSd(bMa({}), { vollzeit_168: { urlaub: false } }), [antrag("urlaub", "2026-10-12", "2026-10-12")], STD),
    ohne_vertrag_vide: bLohn(bSd(bMa({})), [antrag("urlaub", "2026-10-12", "2026-10-12")], STD),
    fix_urlaub_paye: bLohn(bSd(bMa({ vertrag: "vollzeit_168" })), [antrag("urlaub", "2026-10-12", "2026-10-13")], FIX),
    fix_teilzeit_urlaub_non_paye: bLohn(bSd(bMa({ vertrag: "teilzeit_80" }), { teilzeit_80: { urlaub: false } }), [antrag("urlaub", "2026-10-12", "2026-10-13")], FIX),
    fix_unbezahlt: bLohn(bSd(bMa({ vertrag: "vollzeit_168" })), [antrag("urlaub", "2026-10-19", "2026-10-21", { art: "Unbezahlt frei" })], FIX),
    fix_unbezahlt_feiertag: bLohn(bSd(bMa({ vertrag: "vollzeit_168" }), {}, FT), [antrag("urlaub", "2026-10-19", "2026-10-21", { art: "Unbezahlt frei" })], FIX),
    fix_wartezeit: bLohn(bSd(bMa({ vertrag: "vollzeit_168", eintritt: "2026-10-01", einsatzbereichAb: "2026-10-01" })), [antrag("krank", "2026-10-20", "2026-10-21")], FIX),
    fix_krank_hors_wartezeit: bLohn(bSd(bMa({ vertrag: "vollzeit_168" })), [antrag("krank", "2026-10-20", "2026-10-21")], FIX),
    stunden_wartezeit: bLohn(bSd(bMa({ vertrag: "vollzeit_168", eintritt: "2026-10-01", einsatzbereichAb: "2026-10-01" })), [antrag("krank", "2026-10-20", "2026-10-21")], STD),
    stunden_unbezahlt: bLohn(bSd(bMa({ vertrag: "vollzeit_168" })), [antrag("urlaub", "2026-10-19", "2026-10-21", { art: "Unbezahlt frei" })], STD),
  };
}

// ---------- Absences du chantier (Wartezeit) et Urlaub (m1) ----------
function absences() {
  const ma = { id: "ma-1", name: "MA-1", vertrag: "vollzeit_168", eintritt: "2026-10-01" };
  const sd = { mitarbeiter: [ma], loehne: { "ma-1": { std: 20 } } };
  const krank = (datum) => ({ kuerzel: "Krank", datum, stunden: 8 });
  const tage = ["2026-10-20", "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-15"];
  const mas = [
    { vertrag: "vollzeit_168" }, { vertrag: "teilzeit_80" }, { vertrag: "vollzeit_168", eintritt: "2026-02-15" },
    { vertrag: "vollzeit_168", eintritt: "2026-07-01" }, { vertrag: "vollzeit_168", eintritt: "2025-03-01", austritt: "2026-05-31" },
    { vertrag: "teilzeit_80", eintritt: "2026-09-01" }, { vertrag: "vollzeit_168", urlaubTage: 30, eintritt: "2026-09-01" }, {},
  ];
  return {
    absenz: tage.map((t) => [t, absenzBezahlt(sd, ma, "krank", t), absenzBezahlt(sd, { ...ma, vertrag: "teilzeit_80" }, "krank", t), bueroKrankInWartezeit(ma, t)]),
    kategorien: versuch(() => kategorienLohn(sd, ma, tage.map(krank))),
    urlaub: mas.map((m) => [urlaubsAnspruchStandard(m), urlaubsAnspruchStandard(m, 2026), urlaubsAnspruchStandard(m, 2025), vertragsAnspruch(m), vertragsAnspruch(m, 2026)]),
  };
}

// ---------- Geld (Statistik, m6) ----------
function geld() {
  const D = demoData(); D.stammdaten = normSd(D.stammdaten);
  const G = buildGeld(D, normFin({}), {});
  const ids = Object.keys(G.lohnBy || {}).sort();
  return { lohn: ids.map((i) => [i, G.lohnBy[i], G.zuBy[i], G.netBy[i]]), teile: ids.map((i) => { const { frei: _nurKosten, vma: _jeTag, ...lohn } = (G.lohnTeileBy || {})[i] || {}; return lohn; }) };   // 25.12.2026 : `frei` (lib/beitragsfrei1225.js) sagt nur der Statistik, was keinen Arbeitgeberanteil trägt ; kein Lohn. `vma` zählt seither je Person und Tag wie der Lohn-Monat (lib/vmaJeTag1225.js), geprüft in statistik/__tests__/kosten-einmal-1225. Der Abdruck ohne diese zwei ist auf der Basis (658b2bfa716) genommen.
}

/** Rend { teile: { nom → sha256 }, gesamt: sha256 } — `teile` dit où l'écart est, s'il y en a un. */
export function d1AusEmpreinte() {
  const bloecke = { chantier: chantier(), buero: buero(), absences: absences(), geld: geld() };
  const teile = {};
  for (const [k, v] of Object.entries(bloecke)) teile[k] = createHash("sha256").update(stabil(v)).digest("hex");
  return { teile, gesamt: createHash("sha256").update(stabil(teile)).digest("hex") };
}
