// ============================================================
//  K1-UMZUG-D7 (31.10.2026, Los U7 = D7) — ANTRÄGE, LN, LOHN : jede Domäne
//  ihre Zeile (KV-PLAN Étape 6). CLIENT-ANMELDUNG beim KERN (7 Domänen ; 9 bleiben BLOB, Write-Skew / KERN v2d)
//  (K1-UMZUG-U1 : lib/schreibZeile.js, Haken in storage.js sSet). Server :
//  kv_zeilen_domaenen, Migration 20261031520000 (die Bank verlangt Gleichheit).
//
//  Schalter je Domäne : read_from["schreib_zeile.<d>"] = "ein" (Standard AUS ;
//  AUS = der heutige Weg, byte-gleich — die Tür ist dann nicht « zu »).
//
//  TEILSICHT DES MITARBEITERS (ln : eigen ; antraege/sonstige_antraege sind BLOB) : wer
//  den Schlüssel nur in Teilsicht liest (window.storage.alsTeilGelesen), schreibt
//  weiter über app_state_eigen_schreiben — die Tür passt für ihn NICHT. So
//  behält der MA genau seine heutigen Rechte (kein neues, kein verlorenes).
//
//  Jede Schreibstelle (D7_SCHREIBSTELLEN) läuft über sSet und damit über den
//  Haken des Kerns, auch die Querschreiber (Kaskade, Backup, Demo) ; die Bank
//  src/__tests__/umzug-d7/ prüft das per Grep.
// ============================================================
import { zeilenDomaeneAnmelden } from "../schreibZeile.js";

const L = (teil = "", pfad = null) => ({ teil, pfad, form: "liste" });
const O = { teil: "", pfad: null, form: "objekt" };

/** Schlüssel → Domäne, Teile (Form von lib/kvEintraege.js), eigen — NUR die
 *  Domänen, deren Regeln je in EINER Zeile liegen (Write-Skew-Inventar,
 *  Migration 20261031520000 ; Bank verlangt Gleichheit mit dem Server). */
export const D7_DOMAENEN = Object.freeze({
  "state:ln": { domaene: "ln", teile: [O], eigen: true },          // Zeile = Kasten : Eindeutigkeit je Kasten ist die Zeile
  "state:nachweis": { domaene: "nachweis", teile: [O] },           // Zeile = maId|monat
  "state:lohnkosten": { domaene: "lohnkosten", teile: [O] },       // Zeile = Periode
  "state:lohn": { domaene: "lohn", teile: [L()] },                 // Lohndateien, keine Regel über Einträge
  "state:lohnabschluss": { domaene: "lohnabschluss", teile: [O] }, // Zeile = Monat (alle Personen des Monats)
  "state:lohnfreigabe": { domaene: "lohnfreigabe", teile: [O] },   // Zeile = maId|monat
  "state:lohnsonderfall": { domaene: "lohnsonderfall", teile: [O] },
});

/** Write-Skew (a) : bleiben BLOB (CAS des ganzen Schlüssels), weil eine Regel
 *  über MEHRERE Einträge geht. NICHT anmelden, bis der KERN `pruefen` hat oder
 *  die Regel als Server-Wache steht. */
export const D7_BLOB = Object.freeze({
  "state:antraege": "Überschneidung Urlaub/Abwesenheit je Person (abwesenheitUeberschneidung) ; Doppel je clientRequestId",
  "state:sonstige_antraege": "ein offener Tausch je Schicht (gleicheTauschCase) ; ein Check-in je zuweisungRef",
  "state:lnanfragen": "eine offene Anforderung je Kasten ; Mahnzähler",
  "state:lohnkonditionen": "eine Kondition je Schlüssel + gültig ab (konditionAm)",
  "state:lohnexporte": "ein « aktuell » je exportSchluessel (Ablösung)",
  "state:lohnklaerung": "Nummernkreis K-<monat>-NNN (höchste + 1)",
  "state:azkkorrektur": "Inhalts-Garde (gleiche Korrektur in der Minute) — AZK-Summe",
  "state:azkeinstellungen": "Inhalts-Garde (gleiche Einstellung in der Minute)",
  "state:lohnkonfig": "Werte ohne Objekt-Knoten : die Erzeugungsbasis des KERNS v2d erkennt sie nie (immer heutiger Weg)",
});

const genau = (key) => new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
const inTeilsicht = (key) => {
  try { const s = typeof window !== "undefined" && window.storage; return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(key)); }
  catch { return true; }   // im Zweifel : der heutige Weg
};

/** BLOB-GESTEN (Review R17, Geld) : eine Geste, deren Regel über eine MENGE von
 *  Zeilen geht (sonderfallNamen.js : alle Einträge mit dem Präfix des alten
 *  Namens umhängen), läuft auch bei EIN über den heutigen Weg — CAS des GANZEN
 *  Schlüssels : ein gleichzeitig neu angelegter Eintrag unter dem alten Namen
 *  ergibt eine Kollision, keinen stillen Verlust. Solange `fn` läuft, passt die
 *  Tür für diesen Schlüssel nicht. */
const BLOB_GESTEN = new Map();
export async function d7BlobGeste(key, fn) {
  const k = String(key || "");
  BLOB_GESTEN.set(k, (BLOB_GESTEN.get(k) || 0) + 1);
  try { return await fn(); }
  finally { const n = BLOB_GESTEN.get(k) - 1; if (n > 0) BLOB_GESTEN.set(k, n); else BLOB_GESTEN.delete(k); }
}

/** Meldet die D7-Zeilen-Domänen an (idempotent), IMMER über den Weg des KERNS
 *  (zeilenDomaeneAnmelden, Review R16 A1). eigen (ln) : das Muster schließt den
 *  Schlüssel aus, solange DIESES Konto ihn in Teilsicht liest — der MA schreibt
 *  dann weiter über app_state_eigen_schreiben (Rechte unverändert). */
export function d7Anmelden() {
  for (const [key, { domaene, teile, eigen }] of Object.entries(D7_DOMAENEN)) {
    const g = genau(key);
    const re = { test: (k) => g.test(String(k || "")) && !BLOB_GESTEN.has(String(k || "")) && !(eigen && inTeilsicht(k)), source: g.source };
    zeilenDomaeneAnmelden({ domaene, re, teile });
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
  ["state:antraege", "src/modules/abwesenheit/zeitMeldungFolgeTor.js"],   // 04.12.2026 (M13, relevé par la bank D7) : porte C09 (L2 v2, M3 30.11, 72a34301fc / 38587736b5) — la tâche « erledigt » se pose par la porte du magasin, comme ses voisins
  ["state:sonstige_antraege", "src/modules/antraege/repository.js"],
  ["state:ln", "src/legacy/App.jsx"],
  ["state:ln", "src/modules/ln/repository.js"],
  ["state:ln", "src/modules/ln/managementRepository.js"],
  ["state:ln", "src/modules/ln/lnDrehen.js"],   // HF22 (17.11.2026) : « LN drehen » réécrit le rec d'UN Kasten (fileId, dateien, fassungen) par sSet, comme ses voisins — une ligne, par la porte par lignes ; aucun droit neuf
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
