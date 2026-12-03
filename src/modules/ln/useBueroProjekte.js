// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LES PROJETS « INFRAGO BÜRO » POUR LES LECTEURS (écran).
//  Clé `ln:projekt_buero_1203` AUS : la requête n'est même pas ouverte (`enabled: false`), le hook rend null,
//  et chaque lecteur garde le gabarit d'aujourd'hui. AN : la liste des projets (state:projekte), une fois en cache.
//  La décision reste dans projektBuero.js (pur) ; ce fichier ne fait que lire.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { lnProjektBueroAn } from "./projektBuero.js";

export const BUERO_PROJEKTE_QK = ["projekte", "buero_1203"];

export function useBueroProjekte() {
  const an = lnProjektBueroAn();
  const q = useQuery({
    queryKey: BUERO_PROJEKTE_QK, enabled: an, staleTime: 60000,
    queryFn: async () => { const { projekteRepository } = await import("../projekte/repository.js"); const l = await projekteRepository.liste(); return Array.isArray(l) ? l : []; },
  });
  return an && Array.isArray(q.data) ? q.data : null;
}
