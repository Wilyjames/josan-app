// ============================================================
//  Hooks Todo — le coin todo d'un profil. S'appuie sur le même cache
//  React-Query que koordination (queryKey ["koordination", …]) : les deux
//  vues restent synchrones (une tâche assignée apparaît ici sans refetch).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { todoRepository } from "./repository.js";
import { meineTodos } from "./logic.js";

const LEER = { todos: [], ziele: [], berichte: [] };

/** Coin todo d'un profil : ses tâches + toutes les actions. `wer` = { rolle, id }. */
export function useMeineTodos(wer = {}) {
  const q = useQuery({
    queryKey: ["koordination", "uebersicht"],
    queryFn: () => todoRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["koordination"] })
      .then(() => {}, (e) => console.warn("[todo] Auffrischung", e));
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args); await refresh();
      return r;
    };
    const alle = daten.todos || [];
    return {
      laedt: q.isLoading, fehler: !!q.isError, erneut: q.refetch,   // K1-FEHLERTEXTE-2 (G6) : eine gefallene Lesung ist keine leere Liste
      alleTodos: alle,
      meine: meineTodos(alle, wer),
      refresh,
      todoSpeichern: aktion((a) => todoRepository.todoSpeichern(a)),
      todoStatus: aktion((a) => todoRepository.todoStatus(a)),
      todoOrganisation: aktion((a) => todoRepository.todoOrganisation(a)),
      todoNachricht: aktion((a) => todoRepository.todoNachricht(a)),
      todoLoeschen: aktion((a, grund) => todoRepository.todoLoeschen(a, grund)),
      vorschlagUebernehmen: aktion((a) => todoRepository.vorschlagUebernehmen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isError, q.refetch, wer.rolle, wer.id]);
}
