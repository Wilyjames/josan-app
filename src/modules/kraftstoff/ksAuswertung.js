// ============================================================
//  n°1058-b · ui:entete_alle_1123 (avec n°1055 AN) — LE PASSAGE ENTRE LE LEITSTAND ET L'AUSWERTUNG.
//  La barre `ks-ansicht` (Leitstand | Auswertung, App.jsx) quitte l'écran : « Auswertung » devient une
//  pastille de la bande, et les quatre Bereiche du Leitstand restent des pastilles sous l'Auswertung.
//  KraftstoffFuelView (App.jsx) POSE ici, à chaque rendu, où mène la pastille (`oeffnen`) et l'onglet
//  choisi depuis l'Auswertung (`start`) ; le Leitstand, rendu juste après lui, le LIT. Sous AUS rien n'est
//  posé (`null`) : le Leitstand d'aujourd'hui, octet pour octet. Aucune donnée, aucune écriture.
// ============================================================
import { KF_BEREICHE_AUSWERTUNG } from "./kfBereiche.js";

let ziel = null;
/** `{ start, oeffnen }` sous AN ; `null` sous AUS. */
export function ksAuswertungSetzen(z) { ziel = z || null; }
export function ksAuswertung() { return ziel; }
/** Ce que le Leitstand AJOUTE à son annonce : rien sous AUS ; sous AN, la pastille Auswertung. */
export function ksAuswertungBand(setSeg) {
  const z = ziel;
  if (!z || typeof z.oeffnen !== "function") return {};
  return { bereiche: KF_BEREICHE_AUSWERTUNG, onWahl: (x) => (x === "v1" ? z.oeffnen() : setSeg(x)) };
}
