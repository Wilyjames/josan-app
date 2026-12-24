// ============================================================
//  UN SEUL NOM PAR SIGNAL (C2-STUFE4, 23.12.2026, ordre COORD2 : « tes noms comme seule source »).
//  Le nom d'un type de Meldung, du plan (signalPlan.js) ou de la liste des autres types (signalStandard.js#WEITERE), en mots simples.
//  La Lage, la cloche, la Sammelmeldung du matin et la maison « Störungen » lisent ici ; le serveur porte la même liste
//  (fonction signal_namen_1223, écrite par scripts/signale-1216/namen-schreiben.mjs ; un banc compare les deux).
//  PUR : des données, aucun écran, aucun réseau.
// ============================================================
import { SIGNALE, signalVon, neuVon } from "./signalPlan.js";
import { WEITERE, familienName, einordnung } from "./signalStandard.js";

/** Les noms trop techniques du plan des signaux, en mots simples. */
export const EINFACH = Object.freeze({ kv_spiegel_fehler: "Fehler beim Speichern", sicherung_nacht: "Sicherung der Nacht", v2_pilot_anhalten: "Probelauf der Planung angehalten", netz_motor: "Erinnerung", push_fehlt: "Benachrichtigungen nicht eingerichtet",
  quelle_veraltet: "Angaben veraltet", traeger_ohne_recht: "Zuständige Person ohne Recht", kette_woche_offen: "Abschluss der Woche offen", assistent_relais: "Weitergegebene Frage" });

const eigen = (typ) => (Object.prototype.hasOwnProperty.call(WEITERE, typ) ? WEITERE[typ] : null);
/** Le signal du plan auquel un type de la cloche appartient, ou null. */
export const planSignal = (typ) => signalVon(typ) || neuVon(`glocke:${typ}`);
/** Le nom d'un type ; null si personne ne l'a nommé. */
export function bekannterName(typ) {
  const t = String(typ || ""), s = planSignal(t), w = eigen(t);
  return s ? EINFACH[s.typ] || s.name : w ? w.name : null;
}
/** Le nom d'un type, toujours un mot : le sien, sinon celui de sa famille. Jamais un code. */
export const signalName = (typ) => bekannterName(typ) || familienName(typ);
/** Une Auskunft : personne ne doit rien faire. */
export const istAuskunft = (typ) => einordnung(String(typ || ""), planSignal(String(typ || ""))).auskunft;

/** Tous les types nommés : [{ typ, name, auskunft }], par ordre alphabétique. La paie n'y est pas (elle garde ses propres mots). */
export function alleNamen() {
  const T = new Set([...SIGNALE.map((s) => s.typ), ...SIGNALE.flatMap((s) => (s.vorher || []).filter((v) => v.startsWith("glocke:")).map((v) => v.slice(7))), ...Object.keys(WEITERE)]);
  return [...T].filter((t) => !/lohn|vorschuss|gehalt/.test(t)).sort().map((typ) => ({ typ, name: bekannterName(typ), auskunft: istAuskunft(typ) }));
}
