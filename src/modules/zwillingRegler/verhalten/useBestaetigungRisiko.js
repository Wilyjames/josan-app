// Z1 · fix 5 (13.12.2026) — Bestätigung : le crochet qui lit les réponses passées (state:conf2) SEULEMENT sous la clé
// zwilling:modul_verhalten_1213 et calcule l'image du risque (bestaetigungRisiko.js). AUS : rien lu, null.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../../lib/storage.js";
import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { modulVerhaltenAn } from "./schalter.js";
import { risikoBild } from "./bestaetigungRisiko.js";

const CONF2 = "state:conf2";   // le magasin des réponses (bestaetigung/repository.js CONF2_KEY), lu tel quel

/** L'image du risque, ou null (AUS, ou réponses passées pas encore lues). `an`, `conf2` : bancs et scènes. */
export function useBestaetigungRisiko({ week, zeilen, waState, an = undefined, conf2 = undefined, jetzt = undefined } = {}) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const q = useQuery({ queryKey: ["bestaetigung", "zwilling-verhalten", "conf2"], queryFn: () => sGet(CONF2, {}), enabled: ein && conf2 === undefined, staleTime: 60000 });
  const gefallen = !!useLeseFehler(CONF2) && conf2 === undefined;   // 23.12. : Antworten nicht gelesen → kein Urteil, nicht « kein Risiko »
  const daten = conf2 !== undefined ? conf2 : q.data;
  return useMemo(() => {
    if (!ein || !week || daten === undefined || (gefallen && !Object.keys(daten || {}).length)) return null;
    try { return risikoBild({ zeilen, conf2: daten || {}, waState: waState || {}, monday: week.monday, jetzt: jetzt ? new Date(jetzt) : new Date() }); } catch { return null; }
  }, [ein, week, zeilen, daten, waState, jetzt, gefallen]);
}
