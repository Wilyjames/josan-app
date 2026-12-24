// 24.12.2026 · KEINE FALSCHEN ALARME (Seite Personen) : die React-Seite von trittAn1224.js. Keine Lesung mehr als gestern : die Anträge und das Personal hält der
// Host, die Freigaben kommen unter demselben Schlüssel wie die Liste « Einsatz freigeben » (useAbwesenheitsPruefer.js).
import { useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { personenLage, personenLageAbonnieren, personenLageMelden } from "./trittAn1224.js";

export const usePersonenLage = () => useSyncExternalStore(personenLageAbonnieren, personenLage, personenLage);

let vonListe = null, karte = null;
function freigabenKarte(liste) {
  if (!Array.isArray(liste)) return null;
  if (vonListe !== liste) { vonListe = liste; karte = Object.fromEntries(liste.filter((f) => f && f.antragId).map((f) => [f.antragId, f])); }
  return karte;
}

/** Im Host (Büro) : was er gelesen hat, für die Alarme hinterlegen. */
export function usePersonenLageMelden({ antraege, mitarbeiter, msgs }) {
  const liste = useQuery({ queryKey: ["verwaltung", "einsatzfreigaben"], queryFn: () => verwaltungRepository.einsatzFreigaben(), retry: false }).data;
  useEffect(() => {
    personenLageMelden({ antraege: Array.isArray(antraege) ? antraege : null, mitarbeiter: Array.isArray(mitarbeiter) ? mitarbeiter : null, freigaben: freigabenKarte(liste), msgs: Array.isArray(msgs) ? msgs : null });
  }, [antraege, mitarbeiter, liste, msgs]);
}
