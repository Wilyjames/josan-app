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
import { bilanzRepository, BILANZ_QK } from "./bilanzRepository.js";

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

// ============================================================
//  Wortlaut 455, lot C — LES INSTANTANÉS DE LA FILE, lus seulement quand
//  l'écran du bilan est montré (`aktiv`). `wochen` vaut `null` tant que rien
//  n'est lu ; `vormerken` rend ce que la porte rend et rafraîchit la lecture.
// ============================================================
export function useBilanzWochen({ aktiv = false } = {}) {
  const q = useQuery({
    queryKey: BILANZ_QK,
    queryFn: () => bilanzRepository.wochen(),
    enabled: !!aktiv,
  });
  return useMemo(() => ({
    wochen: q.data === undefined ? null : q.data,
    fehler: q.error || null,
    vormerken: async (args) => {
      const r = await bilanzRepository.wochenbildVormerken(args);
      if (r && !r.refus) queryClient.invalidateQueries({ queryKey: BILANZ_QK });
      return r;
    },
  }), [q.data, q.error]);
}
