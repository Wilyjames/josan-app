// JUMEAU-2 26.12.2026 — die Monate mit bestätigten Schichten ohne Feststellung (konstatMonat1226.js), für den Einstieg des Lohn-Monats.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { heuteIso } from "../../lib/dates.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { konstatMonatAn, konstatMonate, konstatOffenListe, ohneZusageAlle } from "./konstatMonat1226.js";

/** null : Schlüssel AUS, oder Bestätigungen, Ist-Zeiten oder Abschlüsse noch nicht gelesen — dann geht der Monat auf wie bisher. */
export function useKonstatMonate({ einsaetze, konfig, ist, befund, statusMap, bereit }) {
  const an = konstatMonatAn(), q = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list(), enabled: an });
  return useMemo(() => (an && bereit && ist && q.data && einsaetze.length ? konstatMonate(konstatOffenListe({ einsaetze, konfig, ist, befund, statusMap }), q.data, ohneZusageAlle({ einsaetze, statusMap, heute: heuteIso() })) : null), [an, bereit, einsaetze, konfig, ist, befund, statusMap, q.data]);
}
