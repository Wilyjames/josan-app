// ============================================================
//  Hooks Antraege (sonstige) — Tausch/Vorschuss + check-ins autour du
//  repository (P5). useSonstigeAntraege() : liste + actions ; chaque action
//  invalide ["sonstige_antraege"] (et la note via notation à chaque check-in).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { sonstigeAntraegeRepository } from "./repository.js";

const LEER = { antraege: [], checkins: [] };

export function useSonstigeAntraege() {
  const q = useQuery({
    queryKey: ["sonstige_antraege", "uebersicht"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      queryClient.invalidateQueries({ queryKey: ["notation"] }); // check-in → note
      return r;
    };
    return {
      laedt: q.isLoading,
      antraege: daten.antraege || [],
      checkins: daten.checkins || [],
      refresh,
      antragStellen: aktion((a) => sonstigeAntraegeRepository.antragStellen(a)),
      antragBearbeiten: aktion((a) => sonstigeAntraegeRepository.antragBearbeiten(a)),
      antragLoeschen: aktion((a) => sonstigeAntraegeRepository.antragLoeschen(a)),
      checkinBuchen: aktion((a) => sonstigeAntraegeRepository.checkinBuchen(a)),
      // 11.08 — les deux gestes du Schichttausch : la zusage du collègue, et
      // l'inscription au plan par l'Einsatzleitung.
      tauschKollegeAntwort: aktion((a) => sonstigeAntraegeRepository.tauschKollegeAntwort(a)),
      tauschUmsetzen: aktion((a) => sonstigeAntraegeRepository.tauschUmsetzen(a)),
      // 04.09.2026 — les portes de RETOUR : reprendre une décision accordée,
      // et annuler une coupe de Vorschuss déjà écrite sur la paie.
      genehmigungZuruecknehmen: aktion((a) => sonstigeAntraegeRepository.genehmigungZuruecknehmen(a)),
      abzugStornieren: aktion((a) => sonstigeAntraegeRepository.abzugStornieren(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
