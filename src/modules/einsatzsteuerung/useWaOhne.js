// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 9 — LA LISTE DES ORPHELINES À L'ÉCRAN.
//  state:wa_ohne (20261106150500) se lit au montage d'un écran qui juge l'envoi
//  (écran WhatsApp, ligne « Plan senden »), par une requête TanStack : la carte
//  temps réel (lib/echtzeitKarte.js) la relance quand state:wa_ohne change
//  ailleurs. Les lecteurs de planSenden.js jugent sur la dernière liste connue
//  du module ; ce hook fait se re-rendre l'écran quand elle change (lecture ou
//  écriture locale).
// ============================================================
import { useContext, useSyncExternalStore } from "react";
import { QueryClient, QueryClientContext, useQuery } from "@tanstack/react-query";
import { waOhneHoeren, waOhneLaden, waOhneStand } from "./planSenden.js";

//  Un écran rendu hors du fournisseur de l'app (bancs de rendu, aperçus) lit quand même la liste.
let ersatz = null;
const ersatzClient = () => (ersatz = ersatz || new QueryClient());

export function useWaOhne() {
  const qc = useContext(QueryClientContext);
  useQuery({ queryKey: ["einsatzsteuerung", "waOhne"], queryFn: () => waOhneLaden(), staleTime: 30000 }, qc || ersatzClient());
  return useSyncExternalStore(waOhneHoeren, waOhneStand, waOhneStand);
}
