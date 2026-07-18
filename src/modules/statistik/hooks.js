// ============================================================
//  Hooks Statistiker — TanStack Query autour du repository (P7).
//    useStatistik() : décisions de Zuordnung + Kosten propres +
//                     Kosten qui REMONTENT de la Verwaltung
//                     (state:verwaltung.kostenPositionen) consolidés en
//                     une seule liste « alleKosten » (Wortlaut §20 :
//                     « tout les kosten … doivent automatiquement
//                     remonter avec vorschlag du zuordnung »).
//  Les Kosten Lohn/Kraftstoff/Erlös par Einsatz viennent de buildGeld,
//  branché dans le composant (pas ici — ils ne sont pas persistés).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { statistikRepository } from "./repository.js";
import { verwaltungRepository } from "../verwaltung/repository.js";

const LEER = { zuordnungen: {}, eigeneKosten: [], verwaltungKosten: [], alleKosten: [] };

// Kosten de la Verwaltung normalisés vers le shape commun (déjà compatible).
function ausVerwaltung(kp) {
  return {
    id: kp.id, kategorie: kp.kategorie, kategorieFrei: kp.kategorieFrei || null,
    bezeichnung: kp.bezeichnung || null, betrag: +kp.betrag || 0, datum: kp.datum || null,
    baustelle: kp.baustelle || null, verteilungsregel: kp.verteilungsregel || "direkt",
    erstelltRolle: kp.erstelltRolle || "verwaltung", quelle: kp.quelle || null, eigen: false,
  };
}

export function useStatistik() {
  const q = useQuery({
    queryKey: ["statistik", "uebersicht"],
    queryFn: async () => {
      const [st, vw] = await Promise.all([
        statistikRepository.uebersicht(),
        verwaltungRepository.uebersicht(),
      ]);
      const verwaltungKosten = (vw.kostenPositionen || []).map(ausVerwaltung);
      const eigeneKosten = st.eigeneKosten || [];
      return {
        zuordnungen: st.zuordnungen || {},
        eigeneKosten,
        verwaltungKosten,
        alleKosten: [...verwaltungKosten, ...eigeneKosten],
      };
    },
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["statistik"] });
      queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
    };
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      zuordnungen: daten.zuordnungen,
      eigeneKosten: daten.eigeneKosten,
      verwaltungKosten: daten.verwaltungKosten,
      alleKosten: daten.alleKosten,
      refresh,
      zuordnungSetzen: aktion((a) => statistikRepository.zuordnungSetzen(a)),
      eigeneKostenSpeichern: aktion((a) => statistikRepository.eigeneKostenSpeichern(a)),
      eigeneKostenLoeschen: aktion((a) => statistikRepository.eigeneKostenLoeschen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
