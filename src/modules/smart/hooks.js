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
    const refresh = () => queryClient.invalidateQueries({ queryKey: WOERTERBUCH_QK })
      .then(() => {}, (e) => console.warn("[woerterbuch] Auffrischung", e));
    const geste = (fn) => async (args) => {
      const r = await fn(args); await refresh();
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

// ============================================================
//  WORTLAUT 454 · LE REGISTRE DES DOSSIERS, lu par react-query comme le
//  Wörterbuch. `liste` vaut `null` tant que rien n'a été lu ; chaque geste
//  rend ce que la règle rend ({ liste, dossier } ou { refus }) et rafraîchit
//  la lecture, et celle de la Koordination quand sa porte a été appelée.
// ============================================================
import { dossierRepository, DOSSIER_QK } from "./dossierRepository.js";

export function useDossiers() {
  const q = useQuery({
    queryKey: DOSSIER_QK,
    queryFn: () => dossierRepository.liste(),
  });
  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: DOSSIER_QK })
      .then(() => {}, (e) => console.warn("[dossier] Auffrischung", e));
    const koordAuch = () => queryClient.invalidateQueries({ queryKey: ["koordination"] })
      .then(() => {}, (e) => console.warn("[dossier] Auffrischung Koordination", e));
    const geste = (fn, koord = false) => async (args) => {
      const r = await fn(args); await refresh(); if (koord) await koordAuch();
      return r;
    };
    return {
      laedt: q.isLoading,
      liste: q.data === undefined ? null : q.data,
      fehler: q.error || null,
      anlegen: geste((a) => dossierRepository.anlegen(a)),
      abgleichen: geste((a) => dossierRepository.abgleichen(a)),
      aufschieben: geste((a) => dossierRepository.aufschieben(a), true),
      entscheiden: geste((a) => dossierRepository.entscheiden(a), true),
      loesungBestaetigen: geste((a) => dossierRepository.loesungBestaetigen(a)),
      wiederOeffnen: geste((a) => dossierRepository.wiederOeffnen(a), true),
      weitergeben: geste((a) => dossierRepository.weitergeben(a)),
      ketteVermerken: geste((a) => dossierRepository.ketteVermerken(a)),
    };
  }, [q.data, q.isLoading, q.error]);
}
