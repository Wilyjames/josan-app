// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 9 — LA LISTE DES ORPHELINES À L'ÉCRAN.
//  state:wa_ohne (20261106150500) se lit au montage d'un écran qui juge l'envoi
//  (écran WhatsApp, ligne « Plan senden »). Les lecteurs de planSenden.js jugent
//  sur la dernière liste connue du module ; ce hook la charge et fait se
//  re-rendre l'écran quand elle change (lecture ou écriture).
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { waOhneHoeren, waOhneLaden, waOhneStand } from "./planSenden.js";

export function useWaOhne() {
  useEffect(() => { waOhneLaden(); }, []);
  return useSyncExternalStore(waOhneHoeren, waOhneStand, waOhneStand);
}
