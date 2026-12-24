// ============================================================
//  A6 / Z4 (24.12.2026, remarque d'ABNAHME-2) — LA RÉPONSE CONFIRME AUSSI LA SCHICHT (clé lohn:krank_tag_antwort_1224, éteinte : rien).
//  Le Wochenplan ouvert avant la réponse a remis la Schicht sur « noch unsicher » ; « Hat gearbeitet » ne la faisait payer qu'après un second geste dans Bestätigungen.
//  Qui a déjà le droit « Bestätigungen (stellvertretend) » la confirme avec sa réponse : même commande, même droit, même mois clos, même trace (motif, source, son nom) que ce second geste.
//  Sans ce droit : rien ne change, la ligne dit « Wird bezahlt, sobald die Einsatzleitung die Schicht bestätigt ». Une Schicht REFUSÉE par la personne garde son geste à elle (« Ablehnung korrigieren », avec motif écrit).
// ============================================================
import { rechteDienst } from "../../lib/dienste.js";
import { krankTagAn, TAG_ANTWORTEN } from "../../lib/krankTagAntwort1224.js";
import { schichtBestaetigen } from "../bestaetigung/befehle.js";

const GRUND = Object.freeze({ gearbeitet: "Krankmeldung am selben Tag: hat gearbeitet", frueher_weg: "Krankmeldung am selben Tag: ist während der Schicht krank gegangen" });

/** Cette réponse confirmera-t-elle la Schicht ? `st` : sa réponse d'aujourd'hui (offen, pendeln, abgelehnt …). */
export const antwortBestaetigt = (z, { st = "", drole = "", schreibRechte = null } = {}) => krankTagAn() && !!(z && z.unbestaetigt) && st !== "abgelehnt" && rechteDienst.darf("bestaetigung", drole || "", schreibRechte) === true;

/** Après la réponse écrite. → true : confirmée ; false : rien à confirmer ou pas le droit ; lève le refus de la commande (mois clos …). */
export async function mitAntwortBestaetigen({ week, z, tagAntwort, st = "", drole, schreibRechte = null, akteur }) {
  if (!TAG_ANTWORTEN.includes(tagAntwort) || !antwortBestaetigt(z, { st, drole, schreibRechte })) return false;
  await schichtBestaetigen({ week, einsatz: z, name: z.name, status: "bestaetigt", grund: GRUND[tagAntwort], quelle: "manuell", stellvertretend: true, erfasstVon: akteur, drole, schreibRechte });
  return true;
}
