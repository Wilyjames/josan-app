// ============================================================
//  07.10.2026 — LES PARAMÈTRES DE LA SÉLECTION, ÉDITABLES.
//
//  LE PROPRIÉTAIRE : « dans le module Unterkunft on doit pouvoir paramétrer en
//  profondeur les paramètres qui sélectionnent les candidats... corrige et
//  optimise ».
//
//  LE FAIT, MESURÉ DANS LA SOURCE. Le volet « Parameter » de l'écran de
//  décision AFFICHAIT douze valeurs avec leur marque et proposait un seul
//  geste, « Von JOSAN bestätigen », qui ne change aucune valeur. La porte
//  d'écriture (`parameterSetzen`) existait et gardait ses refus ; aucun écran
//  ne l'appelait pour un seuil. La règle du trajet (Tankgeld ou taux
//  kilométrique) ne se réglait pas ici : sans elle, l'écran prend les valeurs
//  du module Kraftstoff (`regelMitKraftstoff`), et sans celles-ci elle reste
//  « Regel fehlt ». Et la sélection automatique avait ses cinq raisons écrites
//  en dur.
//
//  LE FORMULAIRE SE LIT DES RÈGLES ENREGISTRÉES, BRUTES : y lire les valeurs
//  complétées par Kraftstoff les figerait au premier enregistrement, et le
//  module Kraftstoff ne serait plus jamais suivi.
//
//  CE FICHIER EST LA PARTIE PURE DE L'ÉDITEUR : le formulaire se lit des
//  règles, la saisie devient un patch, et chaque refus a son motif. L'écran ne
//  fait qu'afficher et appeler la porte, qui vérifie une seconde fois.
//
//  UN CHAMP VIDE N'EST PAS ZÉRO (la leçon du GeduldigesFeld) : le plafond par
//  nuit vide veut dire « pas de plafond », un taux vide veut dire « pas de
//  taux », jamais 0.
// ============================================================
import { clean, zahlAusDe } from "../../lib/format.js";
import { parameterMitStandard, auswahlGruendeVon, nieKandidatVon, AUSWAHL_GRUENDE,
  KANDIDAT_VERKNUEPFUNGEN, FAHRT_REGELN } from "./entscheidung.js";
import { tankParameter, TANK_PRUEFUNG_FELDER } from "./tankgeld.js";

/** Les champs numériques, avec leur règle. `leerErlaubt` : vide = pas de
 *  valeur (null). `ganz` : un nombre entier. `max` : la borne haute. */
export const ZAHL_FELDER = Object.freeze({
  kandidatAbKm: { min: 1 },
  kandidatAbMinuten: { min: 1, ganz: true },
  mindestTageInFolge: { min: 1, ganz: true },
  empfehlungAbErsparnisProzent: { min: 0, max: 100 },
  maxProNachtEuro: { min: 0.01, leerErlaubt: true },
  entscheidungsVorlaufTage: { min: 1, ganz: true },
  tankAufmerksamkeitAbEuro: { min: 0.01 },
  tankAufmerksamkeitAbTagen: { min: 1, ganz: true },
  tankHochAbEuro: { min: 0.01 },
  ruheHinweisAbTagenInFolge: { min: 1, ganz: true },
  ruheMitfahrerFaktor: { min: 1 },
  kmSatzEuro: { min: 0.01, leerErlaubt: true },
  verbrauchL100: { min: 0.1, leerErlaubt: true },
  preisEurL: { min: 0.01, leerErlaubt: true },
  weitereFahrtkostenEuro: { min: 0 },
});

/** Les groupes de l'écran, dans l'ordre où l'on raisonne : qui devient
 *  candidat, pourquoi, qui jamais, puis les signaux, la décision, le trajet. */
export const PARAMETER_GRUPPEN = Object.freeze([
  { id: "kandidat", titel: "Wer wird Kandidat",
    felder: ["kandidatAbKm", "kandidatAbMinuten", "kandidatVerknuepfung", "mindestTageInFolge"] },
  { id: "gruende", titel: "Aus welchem Grund die automatische Prüfung auswählt", felder: ["auswahlGruende"] },
  { id: "nie", titel: "Nie automatisch auswählen", felder: ["nieKandidat"] },
  { id: "signale", titel: "Hinweise aus Tankgeld und Ruhe", felder: [...TANK_PRUEFUNG_FELDER] },
  { id: "entscheidung", titel: "Entscheidung",
    felder: ["empfehlungAbErsparnisProzent", "maxProNachtEuro", "entscheidungsVorlaufTage", "zimmerTeilenErlaubt"] },
  { id: "fahrt", titel: "Fahrtkosten",
    felder: ["fahrtRegel", "kmSatzEuro", "verbrauchL100", "preisEurL", "weitereFahrtkostenEuro"] },
]);

/** Le nom allemand de chaque champ neuf de l'éditeur. Les autres ont déjà le
 *  leur (`PARAM_TEXT` de l'écran, `TANK_PARAM_TEXT`). */
export const FORMULAR_TEXT = Object.freeze({
  kandidatVerknuepfung: "Schwellen verknüpfen",
  fahrtRegel: "Regel der Fahrtkosten",
  kmSatzEuro: "Kilometersatz (€ je km)",
  verbrauchL100: "Verbrauch (l je 100 km)",
  preisEurL: "Kraftstoffpreis (€ je l)",
  weitereFahrtkostenEuro: "Weitere Fahrtkosten (€)",
});
export const VERKNUEPFUNG_TEXT = Object.freeze({
  oder: "eine Schwelle reicht (km oder Minuten)",
  und: "beide Schwellen (km und Minuten)",
});
export const FAHRT_REGEL_TEXT = Object.freeze({
  "": "keine eigene Regel: Tankgeld mit den Werten aus Kraftstoff, wenn dort gepflegt",
  tankgeld: "Tankgeld (Verbrauch × Preis)",
  km_satz: "Kilometersatz",
});

const zahlText = (v) => (v == null || v === "" ? "" : String(v).replace(".", ","));

/** Le formulaire, lu des règles : des chaînes pour les nombres (un champ
 *  vide reste vide), des booléens pour les cases, une liste pour les noms. */
export function formularAus(regeln) {
  const P = parameterMitStandard(regeln);
  const T = tankParameter(regeln);
  const f = {};
  for (const feld of Object.keys(ZAHL_FELDER)) {
    const quelle = TANK_PRUEFUNG_FELDER.includes(feld) ? T : P;
    f[feld] = zahlText(quelle[feld]);
  }
  f.kandidatVerknuepfung = KANDIDAT_VERKNUEPFUNGEN.includes(clean(P.kandidatVerknuepfung))
    ? clean(P.kandidatVerknuepfung) : "oder";
  f.zimmerTeilenErlaubt = P.zimmerTeilenErlaubt === true;
  f.fahrtRegel = FAHRT_REGELN.includes(clean(P.fahrtRegel)) ? clean(P.fahrtRegel) : "";
  f.auswahlGruende = auswahlGruendeVon(regeln);
  f.nieKandidat = nieKandidatVon(regeln);
  return f;
}

/** La saisie devient un patch, ou des refus NOMMÉS par champ.
 *  Rend `{ patch, fehler }` : `fehler` est un objet `{ feld: phrase }`, vide
 *  quand tout est lisible. Le patch porte TOUS les champs de l'éditeur, pour
 *  que l'écran et la porte voient la même chose. */
export function patchAus(form) {
  const f = form && typeof form === "object" ? form : {};
  const patch = {};
  const fehler = {};
  for (const [feld, regel] of Object.entries(ZAHL_FELDER)) {
    const s = clean(f[feld]);
    if (!s) {
      if (regel.leerErlaubt) { patch[feld] = null; continue; }
      fehler[feld] = "Pflichtfeld: eine Zahl eintragen.";
      continue;
    }
    const n = zahlAusDe(s);   // MOD-1111 (famille S196-3) : « 1.200 » valait 1,2 € sans un mot ; l'autorité de la maison lit 1200
    if (n == null) { fehler[feld] = "Keine lesbare Zahl."; continue; }
    if (regel.ganz && !Number.isInteger(n)) { fehler[feld] = "Eine ganze Zahl eintragen."; continue; }
    if (n < regel.min) { fehler[feld] = `Mindestens ${String(regel.min).replace(".", ",")}.`; continue; }
    if (regel.max != null && n > regel.max) { fehler[feld] = `Höchstens ${regel.max}.`; continue; }
    patch[feld] = n;
  }
  const v = clean(f.kandidatVerknuepfung) || "oder";
  if (!KANDIDAT_VERKNUEPFUNGEN.includes(v)) fehler.kandidatVerknuepfung = "„oder“ oder „und“.";
  else patch.kandidatVerknuepfung = v;
  patch.zimmerTeilenErlaubt = f.zimmerTeilenErlaubt === true;
  const r = clean(f.fahrtRegel);
  if (r && !FAHRT_REGELN.includes(r)) fehler.fahrtRegel = "Unbekannte Regel.";
  else patch.fahrtRegel = r || null;
  // La règle choisie exige SES valeurs : une règle sans son taux se lirait
  // plus tard « Regel fehlt » sans que personne sache pourquoi.
  if (r === "km_satz" && patch.kmSatzEuro == null && !fehler.kmSatzEuro)
    fehler.kmSatzEuro = "Für den Kilometersatz einen Satz eintragen.";
  if (r === "tankgeld") {
    if (patch.verbrauchL100 == null && !fehler.verbrauchL100) fehler.verbrauchL100 = "Für das Tankgeld den Verbrauch eintragen.";
    if (patch.preisEurL == null && !fehler.preisEurL) fehler.preisEurL = "Für das Tankgeld den Preis eintragen.";
  }
  const g = {};
  const quelle = f.auswahlGruende && typeof f.auswahlGruende === "object" ? f.auswahlGruende : {};
  for (const k of AUSWAHL_GRUENDE) g[k] = quelle[k] !== false;
  if (!AUSWAHL_GRUENDE.some((k) => g[k]))
    fehler.auswahlGruende = "Mindestens ein Auswahlgrund bleibt eingeschaltet, sonst wählt die automatische Prüfung niemanden mehr aus.";
  else patch.auswahlGruende = g;
  patch.nieKandidat = nieKandidatVon({ nieKandidat: Array.isArray(f.nieKandidat) ? f.nieKandidat : [] });
  return { patch, fehler };
}
