// ============================================================
//  n°301 (nuit 21.11.2026, M8.personal, M3 2hfe) — UN 403 DE team_tausch_lesen N'EST PAS UNE PANNE.
//  Pour un compte de test, ou pour les Mitarbeiter dont l'Akte est déjà occupée, le serveur refuse la lecture
//  Tausch (42501, rendu par tauschRepository.rpc). `fuerDichStand` la comptait comme une lecture tombée : tout
//  « Für dich » disait « … Prüfe die Verbindung. ». Sous cette clé, ce refus-là, et lui seul, rend
//  TAUSCH_GESPERRT_TEXT ; une vraie panne (réseau, autre code) reste une panne. Aucun droit serveur changé.
//  INTERRUPTEUR `team:tausch_403_text_1121`, AUS par défaut : AUS = aujourd'hui, octet pour octet.
//  Fiche : docs/schalter/team-tausch-403-text-1121.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const TAUSCH_403_SCHALTER = "team:tausch_403_text_1121";
export const TAUSCH_GESPERRT_TEXT = "Tausch ist für dein Konto gerade nicht verfügbar. Bitte wende dich an das Büro.";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function tausch403An() { try { return schalterAn(TAUSCH_403_SCHALTER) === true; } catch { return false; } }
/** La lecture Tausch (résultat d'allSettled) est-elle un REFUS DE DROIT du serveur (42501 / 403) ? */
export function tauschVerweigert(r) {
  const e = r && r.status === "rejected" ? r.reason : null;
  return !!e && (e.code === "42501" || e.status === 403);
}
