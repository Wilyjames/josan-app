// ============================================================
//  JUMEAU LIVE 1218 · E1 — le « pouls » de la ville (clé planspiel:jumeau_live_1218, étude V2·3 §D.3 [P], §E1).
//  pulsStarten() est appelé au montage de la scène (PlanspielBuehne) et rend la fonction d'arrêt, appelée au démontage.
//  · AUS (clé absente, illisible, ≠ "an") : la fonction d'arrêt VIDE, rien d'autre — aucun abonnement, aucune minuterie,
//    aucun import dynamique, aucune lecture ;
//  · AN, à E1 : le pouls est encore vide (démarrer / arrêter) ; les sonnettes arrivent au lot E2.
//  La ville n'écrit rien et ne produit aucun fait (CV:958) : le pouls ne fait que réveiller la relecture.
// ============================================================
import { jumeauLiveAn } from "./schalter.js";

const NICHTS = () => {};

/** Démarre le pouls si la clé est AN ; rend toujours une fonction d'arrêt (idempotente). `an` : la porte des bancs. */
export function pulsStarten({ an = jumeauLiveAn } = {}) {
  let aktiv = false;
  try { aktiv = an() === true; } catch { aktiv = false; }
  if (!aktiv) return NICHTS;
  let laeuft = true;
  return () => { if (!laeuft) return; laeuft = false; };
}
