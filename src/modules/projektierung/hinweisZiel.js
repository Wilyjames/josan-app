// ============================================================
//  PROJEKTIERUNG · OÙ SE CORRIGE UN HINWEIS
//
//  Question du propriétaire, 17.11.2026 (capture de la liste des Hinweise) :
//  « où est-ce qu'on corrige les Hinweise ? où peut-on intervenir pour
//  corriger ou compléter manuellement les informations dans tout le
//  processus ? » — la liste ne proposait que « Quittieren ».
//
//  Chaque Hinweis porte désormais son geste : un bouton qui ouvre l'endroit
//  exact où l'information se saisit. Trois sortes de cibles :
//    · `gleis`  : la saisie d'une voie (vitesse, km, mesure, Räumzeit), sur
//                 l'écran « Prüfen und freigeben » ;
//    · `reiter` : un écran du module (Warnsystem, Blatt, Rechenregeln, …) ;
//    · `plan`   : le formulaire du Sicherungsplan, pré-rempli de ce qui a été
//                 lu — tout ce que le PDF donne mal ou pas se corrige là.
//  Pur : aucune lecture, aucun écran. Banc : __tests__/hinweisZiel.test.js
// ============================================================
import { SYSTEM_TEXT } from "./hinweisTextSysteme.js";
import { AKUSTIK_TEXT } from "./hinweisTextAkustik.js";
import { AUFBAU_TEXT } from "./hinweisTextAufbau.js";
import { BEDARF_TEXT } from "./hinweisTextBedarf.js";
import { BETRA_TEXT } from "./hinweisTextBetra.js";
import { FA_TEXT } from "./hinweisTextFa.js";
import { HANDSCHALTER_TEXT } from "./hinweisTextHandschalter.js";
import { LF_TEXT } from "./hinweisTextLf.js";
import { PRUEFLISTE_TEXT } from "./hinweisTextPruefliste.js";
import { SONDER_TEXT } from "./hinweisTextSonder.js";
import { WEITERE_TEXT } from "./hinweisTextWeitere.js";

export const ZIEL_ART = Object.freeze({ PLAN: "plan", GLEIS: "gleis", REITER: "reiter" });
/** L'écran du formulaire du Sicherungsplan (ProjektierungBereich). */
export const ANGABEN_REITER = "angaben";

/** Ce qu'une saisie de voie répare (dossier.js, KORREKTUR_FELDER). */
const GLEIS_FELD = Object.freeze({
  geschwindigkeit_2_9_fehlt: "vArbeitKmh", geschwindigkeit_fehlt: "vArbeitKmh", geschwindigkeit_ueber_grenze: "vArbeitKmh",
  geschwindigkeit_ueber_vzul: "vArbeitKmh", gleis_mit_zwei_geschwindigkeiten: "vArbeitKmh",
  km_fehlt: "kmVon", sh2_km_fehlt: "kmVon", keine_massnahme_angekreuzt: "massnahme", mehrere_massnahmen_angekreuzt: "massnahme", massnahme_kaestchen_unklar: "massnahme",
  ngl_massnahme_ohne_regel: "massnahme", agl_massnahme_ohne_regel: "massnahme",
  raeumzeit_fehlt: "raeumzeitS", raeumzeit_ueber_grenze: "raeumzeitS", erhoehung_sicherheitsfrist_angekreuzt: "raeumzeitS",
});
/** Ce qu'un réglage du dossier répare (écran « Rechenregeln »). */
const REGELN = new Set([
  "einschaltung_waehlen", "parameter_ausserhalb_regel", "sicherheitszuschlag_unter_atws_minimum", "handschalter_agl_zuschlag_unter_15",
  "handschalter_150m_erzwungen", "handschalter_150m_abgewaehlt", "as_ausserhalb_tabelle", "la_annaeherung_pruefen",
]);
/** Ce qui se regarde ou se saisit sur la feuille (Warngeber, Besonderheiten). */
const BLATT = new Set([
  "vorgabe_beachten", "besondere_massnahme_2_13", "feste_absperrung_121_160", "warngeber_berechnet", "warngeber_hausregel_anders",
  "warngeber_andere_zaehlungen", "warngeber_wie_blaetter", "warngeber_aufstellregel_mehr", "blatt_wert_eingegeben",
  "mehrere_blaetter_schutzgleis_nennen", "schema_gleisbild_gekuerzt",
]);
// Les textes sont rangés par chantier : le fichier qui porte la phrase dit l'écran qui la répare.
const NACH_TEXT = [
  [SYSTEM_TEXT, "system"], [HANDSCHALTER_TEXT, "handschalter"], [FA_TEXT, "fa"], [LF_TEXT, "lf"], [AKUSTIK_TEXT, "akustik"],
  [AUFBAU_TEXT, "aufbau"], [BEDARF_TEXT, "bedarf"], [BETRA_TEXT, "betra"], [PRUEFLISTE_TEXT, "pruefliste"], [SONDER_TEXT, "sonder"], [WEITERE_TEXT, "weitere"],
];
const NACH_ANFANG = [[/^handschalter_/, "handschalter"], [/^fa_/, "fa"], [/^lf_/, "lf"], [/^pruefliste_/, "pruefliste"], [/^bedarf_/, "bedarf"]];

/** Le libellé du bouton, par cible : il dit ce qui s'ouvre. */
export const ZIEL_KNOPF = Object.freeze({
  plan: "Im Sicherungsplan ergänzen", gleis: "Am Gleis eingeben",
  system: "Warnsystem wählen", blatt: "Blatt öffnen", regeln: "Rechenregel einstellen", handschalter: "Handschalter öffnen",
  fa: "Feste Absperrung öffnen", lf: "Lf-Signalisierung öffnen", akustik: "Akustik öffnen", aufbau: "Aufbau öffnen",
  bedarf: "Material öffnen", betra: "Betra öffnen", pruefliste: "Prüfliste öffnen", sonder: "Sonderfälle öffnen", weitere: "Weitere Projektierungen öffnen",
});

function reiterVon(code) {
  if (REGELN.has(code)) return "regeln";
  if (BLATT.has(code)) return "blatt";
  const anfang = NACH_ANFANG.find(([re]) => re.test(code));
  if (anfang) return anfang[1];
  const text = NACH_TEXT.find(([karte]) => Object.prototype.hasOwnProperty.call(karte, code));
  return text ? text[1] : null;
}

/**
 * Où se corrige ce Hinweis.
 * @param {{code:string, gleis?:string}} h
 * @param {(reiter:string)=>boolean} [da]   l'écran existe pour ce dossier (sinon : le formulaire du plan)
 * @returns {{art:string, reiter:string, gleis:string|null, feld:string|null, knopf:string}|null}
 */
export function hinweisZiel(h, da = () => true) {
  const code = h && typeof h.code === "string" ? h.code : "";
  if (!code) return null;
  const plan = { art: ZIEL_ART.PLAN, reiter: ANGABEN_REITER, gleis: null, feld: null, knopf: ZIEL_KNOPF.plan };
  if (GLEIS_FELD[code] && h.gleis) return { art: ZIEL_ART.GLEIS, reiter: "dossier", gleis: String(h.gleis), feld: GLEIS_FELD[code], knopf: ZIEL_KNOPF.gleis };
  const reiter = reiterVon(code);
  if (reiter && da(reiter)) return { art: ZIEL_ART.REITER, reiter, gleis: null, feld: null, knopf: ZIEL_KNOPF[reiter] || "Öffnen" };
  return plan;
}

/** Un Hinweis « zur Kenntnis » ne porte un bouton que s'il y a vraiment quelque chose à choisir. */
export function infoMitZiel(h) {
  const z = hinweisZiel(h);
  return Boolean(z && z.art === ZIEL_ART.REITER && (z.reiter === "system" || z.reiter === "blatt"));
}
