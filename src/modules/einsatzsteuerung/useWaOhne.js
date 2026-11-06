// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 9 — LA LISTE DES ORPHELINES À L'ÉCRAN.
//  state:wa_ohne (20261106150500) se lit au montage d'un écran qui juge l'envoi
//  (écran WhatsApp, ligne « Plan senden »), par une requête TanStack : la carte
//  temps réel (lib/echtzeitKarte.js) la relance quand state:wa_ohne change
//  ailleurs. Les lecteurs de planSenden.js jugent sur la dernière liste connue
//  du module ; ce hook fait se re-rendre l'écran quand elle change (lecture ou
//  écriture locale).
// ============================================================
import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { waOhneHoeren, waOhneLaden, waOhneStand } from "./planSenden.js";

export function useWaOhne() {
  //  Hors du fournisseur de l'app (bancs de rendu, aperçus), useQuery lève « No QueryClient » :
  //  l'appel reste INCONDITIONNEL (l'ordre des hooks ne change pas d'un rendu à l'autre, le
  //  fournisseur non plus) ; l'écran lit alors la dernière liste connue du module.
  try {
    useQuery({ queryKey: ["einsatzsteuerung", "waOhne"], queryFn: () => waOhneLaden(), staleTime: 30000 });
  } catch { /* hors fournisseur : la liste connue du module suffit */ }
  return useSyncExternalStore(waOhneHoeren, waOhneStand, waOhneStand);
}
