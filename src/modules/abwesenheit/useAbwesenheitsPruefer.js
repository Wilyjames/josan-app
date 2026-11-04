// ============================================================
//  04.11.2026 · BUSINESS-AUDIT G2 — le prédicat « Schicht couverte par une
//  absence accordée » (deckung.js) prêt pour un écran. Les libérations de
//  l'Einsatzleitung se lisent sous la MÊME clé de requête que la file
//  « Einsatz freigeben » (AbwesenheitenView.jsx) : un écran déjà chargé ne
//  relit rien. Une lecture refusée (compte Mitarbeiter, hors-ligne) rend
//  `null` : la règle retombe alors sur l'Antrag seul (deckung.js).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { abwesenheitsPruefer } from "./deckung.js";

export function useAbwesenheitsPruefer(antraege, { monday = null, freigabenLesen = true } = {}) {
  const q = useQuery({
    queryKey: ["verwaltung", "einsatzfreigaben"],
    queryFn: () => verwaltungRepository.einsatzFreigaben(),
    enabled: !!freigabenLesen,
    retry: false,
  });
  const liste = q.data;
  return useMemo(() => {
    const freigaben = Array.isArray(liste)
      ? Object.fromEntries(liste.filter((f) => f && f.antragId).map((f) => [f.antragId, f])) : null;
    return abwesenheitsPruefer({ antraege, freigaben, monday });
  }, [antraege, liste, monday]);
}
