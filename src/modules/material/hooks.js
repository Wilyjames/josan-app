// ============================================================
//  Hooks Materialwirtschaft — TanStack Query autour du repository (P5).
//    useMaterial() : inventar du Lager + actions (invalident ["material"]).
//  Le stock disponible et les radars sont calculés côté logic à l'affichage
//  (lagerInventar/inventarRadar), en croisant l'inventaire avec le Verlauf
//  de la planification → suivi TEMPS RÉEL.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { materialRepository } from "./repository.js";

const LEER = { inventar: [], bewegungen: [], vorschlagEntscheidungen: {} };

export function useMaterial() {
  const q = useQuery({
    queryKey: ["material", "inventar"],
    queryFn: () => materialRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["material"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      inventar: daten.inventar || [],
      bewegungen: daten.bewegungen || [],
      vorschlagEntscheidungen: daten.vorschlagEntscheidungen || {},
      refresh,
      inventarSpeichern: aktion((a) => materialRepository.inventarSpeichern(a)),
      inventarFeld: aktion((id, feld, wert) => materialRepository.inventarFeld(id, feld, wert)),
      inventarLoeschen: aktion((id) => materialRepository.inventarLoeschen(id)),
      bewegungBuchen: aktion((a) => materialRepository.bewegungBuchen(a)),
      bewegungLoeschen: aktion((id) => materialRepository.bewegungLoeschen(id)),
      vorschlagEntscheiden: aktion((a) => materialRepository.vorschlagEntscheiden(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
