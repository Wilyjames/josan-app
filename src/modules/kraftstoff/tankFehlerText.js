// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, lot tank-kollision-text) — CE QUE L'ÉCRAN TANK DIT QUAND LA PORTE REFUSE.
//
//  MESURE (b) du n°66 : lecture tombée (poste hors ligne, miroir périmé), les portes du Mitarbeiter sur
//  state:fuelreq lèvent « Kollision (veraltet): state:fuelreq » (lib/storage.js, sSet, garde n°428). Les écrans
//  passaient ce texte INTERNE au toast. Ce module le remplace par une phrase — et rien d'autre :
//   · Kollision → TANK_GEAENDERT_TEXT (toast d'erreur) ;
//   · Kollision sur « Beleg verloren » (`gehaltenMoeglich`) ET saisie de state:fuelreq GARDÉE dans la file
//     (grund « kollision », pas garée) → la phrase d'attente de la maison (WARTET_TEXT, toast neutre), comme le
//     n°72 : le serveur la garde au retour du réseau. Les autres portes ne le promettent pas — au retour, le
//     serveur peut refuser une saisie que la Disposition a déjà tranchée ;
//   · toute autre erreur garde sa phrase, en toast d'erreur — exactement l'appel d'avant (`uebersetzt` : la porte qui passait son message par tt() le fait toujours).
//  LECTURE SEULE de la file (ausstehendeSchreibungen) : aucun chemin d'écriture ne change. Sans clé (texte seul).
// ============================================================
import { tt } from "../../i18n.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { ausstehendeSchreibungen } from "../../lib/storage.js";

export const TANK_GEAENDERT_TEXT = "Noch nicht gespeichert — deine Tank-Daten wurden inzwischen geändert oder das Netz fehlt. Bitte prüfe deine Anfrage, sobald du wieder Netz hast.";
const FUELREQ = "state:fuelreq";

const istKollision = (err) => !!err && (err.kollision === true || /^Kollision \(veraltet\)/.test(String(err.message || "")));

function gehalten(schlange) {
  try {
    const z = (schlange() || []).find((x) => x && x.key === FUELREQ);
    return !!z && z.grund === "kollision" && !z.wartetAufBestaetigung;
  } catch { return false; }
}

/** Les arguments du toast après un refus d'une porte Tank du Mitarbeiter. */
export function tankFehlerMeldung(err, { gehaltenMoeglich = false, uebersetzt = false } = {}, schlange = ausstehendeSchreibungen, uebersetzen = tt) {
  if (!istKollision(err)) return [uebersetzt ? uebersetzen(err ? err.message : undefined) : (err ? err.message : undefined), "err"];
  if (gehaltenMoeglich && gehalten(schlange)) return [tt(WARTET_TEXT)];
  return [tt(TANK_GEAENDERT_TEXT), "err"];
}
