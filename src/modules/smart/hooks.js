// ============================================================
//  SMART v2 · LOT H — LE WÖRTERBUCH DE LA MAISON, lu par react-query comme les
//  autres magasins (même forme que `useFuhrpark`). `liste` vaut `null` tant
//  que rien n'a été lu ; chaque geste rend ce que la règle rend ({ liste,
//  eintrag } ou { refus }) et rafraîchit la lecture.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { woerterbuchRepository, WOERTERBUCH_QK } from "./woerterbuchRepository.js";

export function useWoerterbuch() {
  const q = useQuery({
    queryKey: WOERTERBUCH_QK,
    queryFn: () => woerterbuchRepository.liste(),
  });
  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: WOERTERBUCH_QK });
    const geste = (fn) => async (args) => {
      const r = await fn(args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      // `undefined` pendant la lecture, `null` si le magasin s'est tu, liste sinon.
      liste: q.data === undefined ? null : q.data,
      fehler: q.error || null,
      vorschlagen: geste((a) => woerterbuchRepository.vorschlagen(a)),
      annehmen: geste((a) => woerterbuchRepository.annehmen(a)),
      ablehnen: geste((a) => woerterbuchRepository.ablehnen(a)),
    };
  }, [q.data, q.isLoading, q.error]);
}
