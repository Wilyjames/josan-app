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
import { queryClient } from "../../data/queryClient.js";
import { waOhneHoeren, waOhneLaden, waOhneStand } from "./planSenden.js";
import { maeClientAn } from "../bestaetigung/maeClient.js";

//  Tour 10 (mi-7, relecture T9) : le client est celui que main.jsx donne au fournisseur
//  (data/queryClient.js), passé EXPLICITEMENT — plus de try/catch autour d'un hook : hors du
//  fournisseur (bancs de rendu, aperçus), la lecture part quand même, sur le même client.
//  Le geste qui écrit ne dépend pas de cette lecture : il relit state:wa_ohne lui-même
//  (waOhneSchreiben, MJ2) ; elle sert l'AFFICHAGE (« à envoyer »).
export function useWaOhne() {
  //  D5 (39) : sous l'interrupteur mae:client — AUS, aucune lecture de state:wa_ohne (l'écran du 38).
  const an = maeClientAn();
  useQuery({ queryKey: ["einsatzsteuerung", "waOhne"], queryFn: () => waOhneLaden(), staleTime: 30000, enabled: an }, queryClient);
  return useSyncExternalStore(waOhneHoeren, waOhneStand, waOhneStand);
}
