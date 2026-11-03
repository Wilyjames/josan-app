// ============================================================
//  PERF 03.11.2026 — les vues d'un profil, calculées une fois par version
//  de la table des droits.
//
//  Audit client : KatalogSchirm 113 ms — `ansichtenVon()` (lib/roles.js)
//  refaisait, pour CHAQUE entrée du catalogue et pour CHAQUE profil, le tour
//  de toutes les vues de la maison (`ansichtOffen` → `liveRollen` copie un
//  Set par question). Le résultat ne dépend que du profil et de la table
//  vivante (role_permissions + rechte_katalog), dont `rechteStand()` compte
//  chaque pose : le mémo est donc vidé dès que ce compteur bouge.
//
//  Tant que la table n'est pas lue, RIEN n'est gardé : la question réveille
//  la lecture endormie (20-M7, `liveRollen` → BEDARF) comme avant, à chaque
//  appel. Chaque appelant reçoit sa propre copie : la modifier ne touche
//  pas le mémo. Banc : src/__tests__/perf-0311/ansichten-gedaechtnis.test.js
// ============================================================
import { rechteGeladen, rechteStand } from "./rechteSpeicher.js";

let STAND = -1;
const MEMO = new Map();

/** `rechnen(drole)` une fois par (profil, version de la table) ; une copie à chaque appel. */
export function ansichtenGemerkt(drole, rechnen) {
  if (!rechteGeladen()) return rechnen(drole);
  const s = rechteStand();
  if (s !== STAND) { MEMO.clear(); STAND = s; }
  let v = MEMO.get(drole);
  if (!v) { v = rechnen(drole); MEMO.set(drole, v); }
  return v.slice();
}
