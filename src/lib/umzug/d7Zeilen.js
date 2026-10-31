// ============================================================
//  K1-UMZUG-D7 (31.10.2026, Los U7 = D7) — ANTRÄGE, LN, LOHN : jede Domäne
//  ihre Zeile (KV-PLAN Étape 6). CLIENT-ANMELDUNG der 16 Domänen beim KERN
//  (K1-UMZUG-U1 : lib/schreibZeile.js, Haken in storage.js sSet). Server :
//  kv_zeilen_domaenen, Migration 20261031520000 (die Bank verlangt Gleichheit).
//
//  Schalter je Domäne : read_from["schreib_zeile.<d>"] = "ein" (Standard AUS ;
//  AUS = der heutige Weg, byte-gleich — die Tür ist dann nicht « zu »).
//
//  TEILSICHT DES MITARBEITERS (antraege, sonstige_antraege, ln : eigen) : wer
//  den Schlüssel nur in Teilsicht liest (window.storage.alsTeilGelesen), schreibt
//  weiter über app_state_eigen_schreiben — die Tür passt für ihn NICHT. So
//  behält der MA genau seine heutigen Rechte (kein neues, kein verlorenes).
//
//  Jede Schreibstelle (D7_SCHREIBSTELLEN) läuft über sSet und damit über den
//  Haken des Kerns, auch die Querschreiber (Kaskade, Backup, Demo) ; die Bank
//  src/__tests__/umzug-d7/ prüft das per Grep.
// ============================================================
import { zeilenDomaeneAnmelden, zeileSchreiben, zeileSchreibenAn, ZEILEN_DOMAENEN } from "../schreibZeile.js";
import { zeilenTuerSetzen } from "../storage.js";

const L = (teil = "", pfad = null) => ({ teil, pfad, form: "liste" });
const O = { teil: "", pfad: null, form: "objekt" };

/** Schlüssel → Domäne, Teile (Form von lib/kvEintraege.js), eigen. */
export const D7_DOMAENEN = Object.freeze({
  "state:antraege": { domaene: "antraege", teile: [L()], eigen: true },
  "state:sonstige_antraege": { domaene: "sonstige_antraege", teile: [L("antraege", "antraege"), L("checkins", "checkins")], eigen: true },
  "state:ln": { domaene: "ln", teile: [O], eigen: true },
  "state:lnanfragen": { domaene: "lnanfragen", teile: [L()] },
  "state:nachweis": { domaene: "nachweis", teile: [O] },
  "state:lohnkonfig": { domaene: "lohnkonfig", teile: [O] },
  "state:lohnkosten": { domaene: "lohnkosten", teile: [O] },
  "state:lohnkonditionen": { domaene: "lohnkonditionen", teile: [L()] },
  "state:lohn": { domaene: "lohn", teile: [L()] },
  "state:lohnabschluss": { domaene: "lohnabschluss", teile: [O] },   // Zeile = Monat (Kern ohne objekt2), siehe Migration
  "state:lohnfreigabe": { domaene: "lohnfreigabe", teile: [O] },
  "state:lohnklaerung": { domaene: "lohnklaerung", teile: [L()] },
  "state:lohnsonderfall": { domaene: "lohnsonderfall", teile: [O] },
  "state:lohnexporte": { domaene: "lohnexporte", teile: [L("items", "items")] },
  "state:azkkorrektur": { domaene: "azkkorrektur", teile: [L()] },
  "state:azkeinstellungen": { domaene: "azkeinstellungen", teile: [L()] },
});

const genau = (key) => new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
const inTeilsicht = (key) => {
  try { const s = typeof window !== "undefined" && window.storage; return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(key)); }
  catch { return true; }   // im Zweifel : der heutige Weg
};

/** Meldet die 16 Domänen an (idempotent). */
export function d7Anmelden() {
  for (const [key, { domaene, teile, eigen }] of Object.entries(D7_DOMAENEN)) {
    const re = genau(key);
    if (!eigen) { zeilenDomaeneAnmelden({ domaene, re, teile }); continue; }
    // eigen : dieselbe generische Tür, nur nicht für den, der in Teilsicht liest
    const spec = { domaene, teile };
    ZEILEN_DOMAENEN.set(domaene, { domaene, re, teile });
    zeilenTuerSetzen({
      domaene,
      passt: (k) => !String(k || "").startsWith("demo:") && re.test(String(k || "")) && !inTeilsicht(k),
      an: () => zeileSchreibenAn(domaene),
      schreiben: (k, wert, basis) => zeileSchreiben(k, wert, basis, spec),
    });
  }
}
d7Anmelden();

/** Jede Schreibstelle der Domänen (Stand r363.5 6da8927e0c), alle über sSet
 *  (`entfernen` : sSet(…, { entfernen }) — der Kern-Haken steht in sSet VOR
 *  der Entfernen-Geste, fasst sie also mit). */
export const D7_SCHREIBSTELLEN = Object.freeze([
  ["state:antraege", "src/legacy/App.jsx"],
  ["state:antraege", "src/modules/verwaltung/repository.js"],
  ["state:antraege", "src/modules/abwesenheit/repository.js"],
  ["state:antraege", "src/modules/zeitbefund/repository.js"],
  ["state:sonstige_antraege", "src/modules/antraege/repository.js"],
  ["state:ln", "src/legacy/App.jsx"],
  ["state:ln", "src/modules/ln/repository.js"],
  ["state:ln", "src/modules/ln/managementRepository.js"],
  ["state:ln", "src/modules/ln/dossierRepository.js"],
  ["state:lnanfragen", "src/modules/ln/anfrageRepository.js"],
  ["state:nachweis", "src/modules/lohn/components/NachweisTab.jsx"],
  ["state:nachweis", "src/lib/demoWeltRest.js"],
  ["state:lohnkonfig", "src/modules/lohn/repository.js"],
  ["state:lohnkosten", "src/modules/statistik/lohnkosten.js"],
  ["state:lohnkonditionen", "src/modules/lohn/repository.js"],
  ["state:lohn", "src/legacy/App.jsx"],
  ["state:lohnabschluss", "src/legacy/App.jsx"],
  ["state:lohnfreigabe", "src/modules/lohn/repository.js"],
  ["state:lohnfreigabe", "src/modules/lohn/sammelfreigabe.js"],
  ["state:lohnfreigabe", "src/lib/demoWeltRest.js"],
  ["state:lohnfreigabe", "src/modules/lohn/sonderfallNamen.js"],
  ["state:lohnklaerung", "src/modules/lohn/klaerung.js"],
  ["state:lohnklaerung", "src/modules/lohn/repository.js"],
  ["state:lohnsonderfall", "src/modules/lohn/sonderfall.js"],
  ["state:lohnsonderfall", "src/modules/lohn/sonderfallNamen.js"],
  ["state:lohnexporte", "src/modules/dateien/lohnexport.js"],
  ["state:azkkorrektur", "src/modules/lohn/azk.js"],
  ["state:azkeinstellungen", "src/modules/lohn/azkEinstellungen.js"],
]);
