// ============================================================
//  Hooks Notation — bewertung + stellungnahmen autour du repository (P5).
//    useNotation() : événements de note + Stellungnahmen + actions.
//  Consommé par l'écran Notation & Stellungnahme et le bandeau planif.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { notationRepository } from "./repository.js";

const LEER = { bewertungEreignisse: [], stellungnahmen: [] };

export function useNotation() {
  const q = useQuery({
    queryKey: ["notation", "uebersicht"],
    queryFn: () => notationRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["notation"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      bewertungEreignisse: daten.bewertungEreignisse || [],
      stellungnahmen: daten.stellungnahmen || [],
      refresh,
      bewertungHinzufuegen: aktion((a) => notationRepository.bewertungHinzufuegen(a)),
      bewertungEinmalig: aktion((a) => notationRepository.bewertungEinmalig(a)),
      puenktlichkeitBuchen: aktion((a) => notationRepository.puenktlichkeitBuchen(a)),
      stellungnahmeSpeichern: aktion((a) => notationRepository.stellungnahmeSpeichern(a)),
      stellungnahmeStatus: aktion((a) => notationRepository.stellungnahmeStatus(a)),
      schuldEntscheiden: aktion((a) => notationRepository.schuldEntscheiden(a)),
      stellungnahmeLoeschen: aktion((a) => notationRepository.stellungnahmeLoeschen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
