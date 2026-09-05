// ============================================================
//  Hooks Notation — bewertung + stellungnahmen autour du repository (P5).
//    useNotation() : événements de note + Stellungnahmen + actions.
//  Consommé par l'écran Notation & Stellungnahme et le bandeau planif.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { notationRepository } from "./repository.js";

const LEER = { bewertungEreignisse: [], stellungnahmen: [], regeln: null, regelnEigen: false };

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
      // le barème réglé par l'entreprise (toujours complété par le standard)
      regeln: daten.regeln || null,
      regelnEigen: !!daten.regelnEigen,
      refresh,
      regelnSpeichern: aktion((a) => notationRepository.regelnSpeichern(a)),
      regelnZuruecksetzen: aktion(() => notationRepository.regelnZuruecksetzen()),
      bewertungHinzufuegen: aktion((a) => notationRepository.bewertungHinzufuegen(a)),
      bewertungEinmalig: aktion((a) => notationRepository.bewertungEinmalig(a)),
      puenktlichkeitBuchen: aktion((a) => notationRepository.puenktlichkeitBuchen(a)),
      // 04.09.2026 — reprendre le point de note qu'un check-in avait posé.
      // Le chemin normal passe par `antraege#checkinKorrigieren` (motif, rôle,
      // mois clos, cloche) ; l'écran Notation y accède pour le point isolé.
      puenktlichkeitStornieren: aktion((refId) => notationRepository.puenktlichkeitStornieren(refId)),
      stellungnahmeSpeichern: aktion((a) => notationRepository.stellungnahmeSpeichern(a)),
      // 05.09.2026 — S65 : la réponse du Mitarbeiter revient DANS l'affaire.
      stellungnahmeAntworten: aktion((a) => notationRepository.stellungnahmeAntworten(a)),
      stellungnahmeStatus: aktion((a) => notationRepository.stellungnahmeStatus(a)),
      schuldEntscheiden: aktion((a) => notationRepository.schuldEntscheiden(a)),
      // 04.09.2026 — RÈGLE (1) : la boîte demande désormais un MOTIF obligatoire
      // avant d'effacer une affaire. Le motif ne sert à rien s'il s'arrête à
      // l'écran : il traverse la porte et devient la colonne `grund` du Verlauf.
      stellungnahmeLoeschen: aktion((a, grund) => notationRepository.stellungnahmeLoeschen(a, grund)),
      // 04.09.2026 — R6 : reprendre un point de note posé à la main.
      bewertungLoeschen: aktion((a) => notationRepository.bewertungLoeschen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
