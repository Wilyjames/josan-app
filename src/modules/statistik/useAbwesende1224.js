// Z2 24.12 — ce que `lohnPforte` doit savoir des absences : les Anträge et les Freigaben de l'Einsatzleitung, sous les MÊMES clés que Lohn-Monat et AbwesenheitenView (aucune lecture de plus).
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { verwaltungRepository } from "../verwaltung/repository.js";

/** → { laedt, antraege (null = pas lus), frei (liste, ou undefined = pas lues : la règle retombe sur l'Antrag seul) } */
export function useAbwesende() {
  const a = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) });
  const f = useQuery({ queryKey: ["verwaltung", "einsatzfreigaben"], queryFn: () => verwaltungRepository.einsatzFreigaben(), retry: false });
  return { laedt: a.isLoading || f.isLoading, antraege: Array.isArray(a.data) && !leseFehlerFuer("state:antraege") ? a.data : null, frei: f.data };
}
