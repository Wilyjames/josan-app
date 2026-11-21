// ============================================================
//  n°151 (nuit 21.11.2026, M8.personal) — « ↩ ANTRAG ZURÜCKZIEHEN » AUSSI DANS TEAM › GESENDET.
//  Le retrait par le Mitarbeiter (abwesenheit:selbstrueckzug, « an » en prod) ne vivait que sur l'ancien
//  écran Anträge ; la feuille de détail de Team › Für dich › Gesendet (GesendetBlatt.jsx) n'en avait pas
//  (constat 7ub6). Sous cette clé, la feuille monte le MÊME composant `MaAntragZurueckziehen` : même porte
//  (abwesenheitTor.zurueckziehen), même question, même motif obligatoire, mêmes refus nommés, aucun droit
//  nouveau — le composant garde sa propre condition (selbstrueckzug, vue empruntée, demande non tranchée).
//  INTERRUPTEUR `team:gesendet_zurueckziehen_1121`, AUS par défaut : AUS = la feuille d'aujourd'hui, octet
//  pour octet. Fiche : docs/schalter/team-gesendet-zurueckziehen-1121.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { abwesenheitUnentschieden } from "../abwesenheit/logic.js";

export const GESENDET_ZURUECK_SCHALTER = "team:gesendet_zurueckziehen_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function gesendetZurueckAn() { try { return schalterAn(GESENDET_ZURUECK_SCHALTER) === true; } catch { return false; } }
/** La feuille monte-t-elle le retrait pour cet Antrag ? (le composant juge ensuite selbstrueckzug lui-même) */
export function gesendetZurueckZeigen(antrag, { nurLesen = false, an = gesendetZurueckAn() } = {}) {
  return !!(an && !nurLesen && antrag && antrag.id && abwesenheitUnentschieden(antrag.status));
}
