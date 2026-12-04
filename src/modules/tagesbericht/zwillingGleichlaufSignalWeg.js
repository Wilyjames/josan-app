// ============================================================
//  ZWILLING · GLEICHLAUF « SIGNAL WEG » (lot G3, M10 04.12) — la clé CLIENT `zwilling:gleichlauf_signal_weg_1204` (read_from).
//  Fichier NEUF. Le moteur fait foi : une proposition DÉMARRÉE reste ouverte au serveur (netz_motor_ausfuehren ne touche pas
//  son stand) et, son signal parti, netz_motor_ticken ⓓ propose encore de la fermer (signal_weg). Le jumeau d'hier la tenait
//  pour close au départ. Sous la clé AN, le verlauf lu pour le jumeau (steuerungRepository.verlauf, netzVorschlaege.js) porte
//  la marque `gleichlauf_signal_weg: true` ; les deux jumeaux (reglerSimulation.js, reglerSimulationSchnell.js) la lisent
//  (signalWegNachStart) et reproduisent la fermeture, même condition, même passage. La marque voyage avec le verlauf
//  (copies `{ ...verlauf }`, Worker du lot R) : aucun appelant n'est touché.
//  AUS (clé absente, « aus », tout autre mot que « an », erreur de lecture) : le verlauf n'est pas touché (le même objet,
//  la même promesse) — l'app d'hier à l'octet. Aucun appel, aucune écriture, aucune migration (le moteur ne change pas).
//  Fiche : docs/schalter/zwilling-gleichlauf-signal-weg-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const GLEICHLAUF_SIGNAL_WEG_SCHALTER = "zwilling:gleichlauf_signal_weg_1204";

/** Vrai seulement si la carte dit « an » pour la clé ; toute erreur = AUS. */
export function gleichlaufSignalWegAn() {
  try { return schalterAn(GLEICHLAUF_SIGNAL_WEG_SCHALTER) === true; } catch { return false; }
}

/** Le verlauf marqué pour le jumeau (une COPIE) ; une réponse d'erreur ({ fehler }) ou autre chose qu'un objet : rendue telle quelle. */
export function mitGleichlaufSignalWeg(verlauf) {
  if (!verlauf || typeof verlauf !== "object" || Array.isArray(verlauf) || verlauf.fehler !== undefined) return verlauf;
  return { ...verlauf, gleichlauf_signal_weg: true };
}
