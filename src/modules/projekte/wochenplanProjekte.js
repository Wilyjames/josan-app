// T51 · W1 (12.11.2026, M1.ba-14) — la liste des projets pour le Wochenplan (pastille, facette).
// Clé propre : PROJEKTE_QK (repository.js:31) porte un AUTRE objet ({ projekte, nachtraege, kataloge }).
// Préfixe « projekte » : invalidée avec lui. Le repository est chargé à la demande (le Kasten n'alourdit pas le premier paquet).
import { useQuery } from "@tanstack/react-query";

export const WOCHENPLAN_PROJEKTE_QK = ["projekte", "wochenplan"];
export const wochenplanProjekteLesen = async () => (await import("./repository.js")).projekteRepository.liste();

/** La liste, ou null tant qu'elle n'est pas lue (la pastille et la facette se taisent alors). */
export function useWochenplanProjekte() {
  const q = useQuery({ queryKey: WOCHENPLAN_PROJEKTE_QK, queryFn: wochenplanProjekteLesen, staleTime: 60000 });
  return q.isSuccess && Array.isArray(q.data) ? q.data : null;
}
