// ============================================================
//  Hooks Durchführung — liste de travail de l'Einsatzplaner + actions.
//  Le hook expose la MÊME liste que la logique pure (aucun calcul ici) pour
//  que le badge de navigation et l'écran ne puissent pas diverger.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { weekEinsaetze } from "../../lib/woche.js";
import { durchfuehrungRepository } from "./repository.js";
import { DURCH_QK, arbeitsliste, bilanz, badge, abgesagteEinsaetze } from "./logic.js";

export function useDurchfuehrung(week, { jetzt, welt = null } = {}) {   // HOTFIX 10.11.2026 — `welt` : le tri-état de la semaine ; sans lui, une Ablehnung corrigée restait « nicht bestätigt » sur la ligne avant le prochain changement de semaine
  const q = useQuery({ queryKey: DURCH_QK, queryFn: () => durchfuehrungRepository.list() });
  const [busy, setBusy] = useState(false); const [tick, setTick] = useState(() => Date.now()); useEffect(() => { if (jetzt) return undefined; const t = setInterval(() => setTick(Date.now()), 60000); return () => clearInterval(t); }, [jetzt]);   // REV-DF-1111 D2 (TRANCHÉ) : l'horloge avance — une Schicht qui finit pendant que l'écran est ouvert entre dans la liste à la minute

  const einsaetze = useMemo(() => (week ? weekEinsaetze(week) : []), [week, welt]); // eslint-disable-line react-hooks/exhaustive-deps -- `welt` est le signal de relecture
  const liste = useMemo(
    () => arbeitsliste(week, q.data || {}, jetzt || new Date(tick), einsaetze),
    [week, q.data, jetzt, einsaetze, tick]
  );
  const zahlen = useMemo(() => bilanz(liste), [liste]);
  // Les annulées ne sont plus constatables (décision 08.08) — mais elles se
  // DISENT, sinon la liste passerait pour complète alors qu'elle a filtré.
  const abgesagt = useMemo(
    () => abgesagteEinsaetze(week, jetzt || new Date(tick), einsaetze), [week, jetzt, einsaetze, tick]);

  const aktion = useCallback(async (fn) => {
    setBusy(true);
    try { return await fn(); }
    finally { setBusy(false); }
  }, []);

  return {
    laedt: q.isLoading, state: q.data || {}, liste, bilanz: zahlen, badge: badge(liste), busy, abgesagt,
    setzen: (a) => aktion(() => durchfuehrungRepository.setzen(a)),
    alleDurchgefuehrt: (a) => aktion(() => durchfuehrungRepository.alleDurchgefuehrt(a)),
    refresh: q.refetch,
  };
}
