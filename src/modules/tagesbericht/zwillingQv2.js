// ============================================================
//  ZWILLING · QV-2 + ENTLASTUNG EINSATZLEITUNG — LA CLÉ ET LES GARDES (M10, 03.12). Clé CLIENT seule
//  `zwilling:qv2_entlastung_1203` (aucune migration ne la lit : aucune ligne dans ETAT-CIBLE.json), en plus de `tagesbericht:netz`.
//  Seul « an » allume ; absente, « aus », « AN », carte illisible ou lecteur en panne : faux — l'app d'hier, octet pour octet.
//   · QV-2 « Mein Teil des Netzes » : dans « Mein Tagesbericht » (sous « Meine Ablauf-Schritte »), un Cockpit EN LECTURE pour
//     l'Einsatzleitung et chaque Abteilung. Le FILTRE est celui du serveur (netz_leitstand, 20261201002000 : mêmes juges que le
//     Q-V en prod — tagesbericht_ablauf_konto(), aktuelle_rollen(), rolle_aus_drole sur tagesbericht_funktion_abteilungen) ;
//     le client ne peut rien élargir. Büro sans fonction : 42501 → rien. Aucun geste, aucun bouton d'action.
//   · « Entlastung Einsatzleitung » : dans le Cockpit (Leitung), une carte au clic (entlastung.js) ; décision par étape = un
//     brouillon tendu au lot R (zwillingEntwurf.js). Rien d'automatique, rien d'écrit par ce lot.
//  docs/schalter/zwilling-qv2-entlastung-1203.md (hier : sans)
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, istAdmin } from "../../lib/roles.js";
import { tagesberichtNetzAn, wasWaereDarf } from "./schalter.js";

export const QV2_SCHALTER = "zwilling:qv2_entlastung_1203";

/** La clé du lot (et celle du réseau). */
export function qv2An() {
  try { return tagesberichtNetzAn() === true && schalterAn(QV2_SCHALTER) === true; } catch { return false; }
}
/** QV-2 : un profil Büro HORS Leitung (la Leitung a le Cockpit entier dans « Tagesberichte · Team ») ; le serveur juge le reste. */
export function qvLesenDarf(drole) {
  try { return istProfil(drole) === true && istAdmin(drole) !== true; } catch { return false; }
}
/** Entlastung : la Leitung seule (le même juge que « Was wäre » : sonder.vollzugriff, GF, Administration). */
export function entlastungDarf(drole) { return wasWaereDarf(drole); }

/** Le Cockpit en lecture se monte-t-il ici ? (clé ET profil hors Leitung) */
export function qvLesenHier(drole) { return qv2An() && qvLesenDarf(drole); }
/** La carte Entlastung se monte-t-elle dans le Cockpit ? (droit de la Steuerung du Cockpit, clé ET rôle Leitung) */
export function entlastungHier(an, drole) { return !!an && an.steuerung === true && qv2An() && entlastungDarf(drole); }
