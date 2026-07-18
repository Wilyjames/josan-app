// ============================================================
//  Hook Lohn — TanStack Query autour du repository (P7).
//    useLohnKonfig() : réglages v2 einstellbar (Ausfall bezahlt mit/ohne
//    Zuschläge, calcul sur heures bestätigt, Rundung, Ziel-Wochenstunden).
//  Les Einsätze (allEinsaetze) + les conditions (stammdaten) sont fournis
//  par le composant hôte — pas persistés ici.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { lohnRepository } from "./repository.js";
import { LOHN_KONFIG_DEF } from "./logic.js";

export function useLohnKonfig() {
  const q = useQuery({
    queryKey: ["lohn", "konfig"],
    queryFn: () => lohnRepository.konfig(),
  });
  const konfig = q.data || LOHN_KONFIG_DEF;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["lohn"] });
    return {
      laedt: q.isLoading,
      konfig,
      konfigSetzen: async (patch) => {
        const r = await lohnRepository.konfigSetzen(patch);
        refresh();
        return r;
      },
      refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
