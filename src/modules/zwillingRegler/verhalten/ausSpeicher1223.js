// ressourcen:info_1223 — ce que l'écran a DÉJÀ lu, sans une lecture de plus : la valeur du cache, suivie. `null` : pas lue.
import { useCallback, useSyncExternalStore } from "react";
import { queryClient } from "../../../data/queryClient.js";

export function useAusSpeicher(schluessel, an = true) {
  const k = JSON.stringify(schluessel);
  const abo = useCallback((los) => (an && queryClient.getQueryCache ? queryClient.getQueryCache().subscribe((e) => { if (e && e.query && JSON.stringify(e.query.queryKey) === k) los(); }) : () => {}), [k, an]);
  const lesen = useCallback(() => {
    const st = an && queryClient.getQueryState ? queryClient.getQueryState(JSON.parse(k)) : null;
    return st && st.status === "success" && st.data && typeof st.data === "object" ? st.data : null;
  }, [k, an]);
  return useSyncExternalStore(abo, lesen, lesen);
}
