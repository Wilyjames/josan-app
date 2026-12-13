// Z1 · fix 5 (13.12.2026) — Bestätigung : le crochet qui lit les réponses passées (state:conf2) SEULEMENT sous la clé
// zwilling:modul_verhalten_1213 et calcule l'image du risque (bestaetigungRisiko.js). AUS : rien lu, null.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../../lib/storage.js";
import { modulVerhaltenAn } from "./schalter.js";
import { risikoBild } from "./bestaetigungRisiko.js";

const CONF2 = "state:conf2";   // le magasin des réponses (bestaetigung/repository.js CONF2_KEY), lu tel quel

/** L'image du risque, ou null (AUS, ou réponses passées pas encore lues). `an`, `conf2` : bancs et scènes. */
export function useBestaetigungRisiko({ week, zeilen, waState, an = undefined, conf2 = undefined, jetzt = undefined } = {}) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const q = useQuery({ queryKey: ["bestaetigung", (week && week.tag) || "?", "zwilling-risiko-conf2"], queryFn: () => sGet(CONF2, {}), enabled: ein && conf2 === undefined, staleTime: 60000 });   // rouge-t1 (13.12, n°39) : sous la racine « bestaetigung » de la semaine, que chaque écriture de state:conf2 invalide déjà (hooks.js refresh, repository.js) — le risque suit la réponse tout de suite, pas au balayage des 15 s
  const daten = conf2 !== undefined ? conf2 : q.data;
  return useMemo(() => {
    if (!ein || !week || daten === undefined) return null;
    try { return risikoBild({ zeilen, conf2: daten || {}, waState: waState || {}, monday: week.monday, jetzt: jetzt ? new Date(jetzt) : new Date() }); } catch { return null; }
  }, [ein, week, zeilen, daten, waState, jetzt]);
}
