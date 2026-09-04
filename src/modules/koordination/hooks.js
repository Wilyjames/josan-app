// ============================================================
//  Hooks Koordination — TanStack Query autour du repository (P5).
//    useKoordination() : todos + ziele + berichte + toutes les actions
//                        (chaque action invalide ["koordination"]).
//  Consommé par les profils Teamleiter (coordination) & GF (cockpit).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { koordinationRepository } from "./repository.js";

const LEER = { todos: [], ziele: [], berichte: [] };

export function useKoordination() {
  const q = useQuery({
    queryKey: ["koordination", "uebersicht"],
    queryFn: () => koordinationRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["koordination"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      todos: daten.todos || [],
      ziele: daten.ziele || [],
      berichte: daten.berichte || [],
      refresh,
      todoSpeichern: aktion((a) => koordinationRepository.todoSpeichern(a)),
      todoStatus: aktion((a) => koordinationRepository.todoStatus(a)),
      todoOrganisation: aktion((a) => koordinationRepository.todoOrganisation(a)),
      todoOrganisationAkzeptieren: aktion((a) => koordinationRepository.todoOrganisationAkzeptieren(a)),
      // 04.09.2026 — R6 : les deux retours que l'audit a nommés.
      todoOrganisationZurueckziehen: aktion((a) => koordinationRepository.todoOrganisationZurueckziehen(a)),
      todoPruefungAufheben: aktion((a) => koordinationRepository.todoPruefungAufheben(a)),
      todoNachricht: aktion((a) => koordinationRepository.todoNachricht(a)),
      todoLoeschen: aktion((a) => koordinationRepository.todoLoeschen(a)),
      zielSpeichern: aktion((a) => koordinationRepository.zielSpeichern(a)),
      // 04.09.2026 (19 h 55) — Wilfrid : « celui chez qui c'est fixé doit
      // pouvoir faire une Rückmeldung comme quoi le Ziel est erledigt ».
      zielRueckmelden: aktion((a) => koordinationRepository.zielRueckmelden(a)),
      zielStatus: aktion((a) => koordinationRepository.zielStatus(a)),
      zielLoeschen: aktion((a) => koordinationRepository.zielLoeschen(a)),
      berichtSpeichern: aktion((a) => koordinationRepository.berichtSpeichern(a)),
      // 04.09.2026 (14 h 32) — Wilfrid : « le Bericht doit aussi être
      // ARCHIVABLE ». Ranger n'efface rien, et le retour demande un motif.
      berichtArchivieren: aktion((a) => koordinationRepository.berichtArchivieren(a)),
      berichtWiederherstellen: aktion((a) => koordinationRepository.berichtWiederherstellen(a)),
      berichtLoeschen: aktion((a) => koordinationRepository.berichtLoeschen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
