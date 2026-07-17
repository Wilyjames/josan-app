// ============================================================
//  Hook Bestätigung — TanStack Query autour du repository.
//  Deux usages :
//    · MA   : useBestaetigung(week, name, { onLegacy }) — statuts + actions.
//             onLegacy(alleGruen) est appelé APRÈS chaque action avec la
//             projection v1 (state:conf) recalculée : le composant hôte
//             (vue MA legacy) pose/retire l'entrée via son setConf — la clé
//             v1 garde ainsi son unique écrivain historique.
//    · Dispo: useBestaetigung(week) — lecture seule (couleurs Wochenboard,
//             bilan « règle verte »).
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { bestaetigungRepository } from "./repository.js";
import {
  wochenStatus, legacyProjektion, offeneVon, geaenderteVon, abgelehnteVon,
  alleSchichtenVon, wochenBilanz, farbeFuer, sKey, schnappschuss,
} from "./logic.js";

export function useBestaetigung(week, name, { onLegacy } = {}) {
  const tag = (week && week.tag) || null;
  const q = useQuery({
    queryKey: ["bestaetigung", tag || "?"],
    queryFn: () => bestaetigungRepository.list(tag),
    enabled: !!tag,
  });
  const daten = q.data || { conf: {}, conf2: {} };

  // onLegacy capture le state legacy (conf) de l'hôte : toujours la version
  // du DERNIER rendu, même si le useMemo ci-dessous n'est pas recréé.
  const onLegacyRef = useRef(onLegacy);
  useEffect(() => { onLegacyRef.current = onLegacy; });

  const statusMap = useMemo(
    () => wochenStatus(week, daten.conf, daten.conf2),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week, q.data]
  );

  return useMemo(() => {
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag || "?"] });

    // Projection v1 recalculée sur données FRAÎCHES (pas le cache).
    const projiziere = async () => {
      if (!onLegacyRef.current || !name || !tag) return;
      const d2 = await bestaetigungRepository.list(tag);
      onLegacyRef.current(legacyProjektion(week, name, wochenStatus(week, d2.conf, d2.conf2)));
    };

    const antworten = async (e, status, grund) => {
      await bestaetigungRepository.antwort({
        tag, name: e.name, monday: week.monday,
        schichtKey: sKey(e), status, grund: grund || null,
        snap: schnappschuss(e, week.monday),
        alleSchichten: alleSchichtenVon(week, e.name),
        zuweisungId: e.zuweisungId || null,
      });
      await projiziere();
      refresh();
    };

    const wocheBestaetigen = async () => {
      if (!name || !tag) return 0;
      const faellige = offeneVon(week, name, statusMap)
        .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));
      if (!faellige.length) return 0;
      await bestaetigungRepository.wocheBestaetigen({
        tag, name, monday: week.monday, faellige,
        alleSchichten: alleSchichtenVon(week, name),
      });
      await projiziere();
      refresh();
      return faellige.length;
    };

    return {
      laedt: q.isLoading,
      statusMap,
      statusVon: (e) => statusMap.get(e.id) || { st: "offen" },
      farbeVonId: (id) => { const s = statusMap.get(id); return s ? farbeFuer(s.st) : null; },
      offene: name ? offeneVon(week, name, statusMap) : [],
      geaenderte: name ? geaenderteVon(week, name, statusMap) : [],
      abgelehnte: name ? abgelehnteVon(week, name, statusMap) : [],
      alleGruen: name ? legacyProjektion(week, name, statusMap) : false,
      bilanz: wochenBilanz(week, statusMap),
      antworten, wocheBestaetigen, refresh,
    };
    // tag + statusMap résument week/données ; onLegacy est stable côté appelant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, statusMap, q.isLoading, name]);
}
