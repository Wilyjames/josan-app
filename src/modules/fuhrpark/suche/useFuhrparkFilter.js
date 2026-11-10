// 09.11.2026 · LAUF 4, FUHRPARK-SUCHE (lot 2) — le filtre d'un écran du Fuhrpark :
// `useListenFilter` (gemeinsam) avec le contexte que les champs lisent (listenFelder.js).
import { useMemo } from "react";
import { useListenFilter } from "../../gemeinsam/useListenFilter.js";

export function useFuhrparkFilter(liste, felder, fp, mitarbeiter) {
  const kontext = useMemo(() => ({
    mitarbeiter: mitarbeiter || [], fahrzeuge: (fp && fp.fahrzeuge) || [],
    dokumente: (fp && fp.dokumente) || [], fuehrerscheine: (fp && fp.fuehrerscheine) || {},
  }), [mitarbeiter, fp]);
  return useListenFilter(liste, felder, kontext);
}
