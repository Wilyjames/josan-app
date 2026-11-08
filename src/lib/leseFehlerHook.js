// 30.10.2026 · K4-L-FEHLERTEXTE (G6) — der Hook und « Erneut laden » zum
// Lesefehler-Stand (lib/leseFehler.js). Eigene Datei : `components/LeseFehler.jsx`
// exportiert nur Komponenten (Fast Refresh).
import { useCallback, useSyncExternalStore } from "react";
import { aufLeseFehler, leseFehlerFuer, leseFehlerErneut } from "./leseFehler.js";
import { invalidierungFuer } from "./echtzeitAbgleich.js";
import { queryClient } from "../data/queryClient.js";

const schluessel = (quelle) => (quelle == null ? [] : Array.isArray(quelle) ? quelle : [quelle]).filter((k) => typeof k === "string" && k);

/** Der aktuelle Lesefehler einer Quelle (Schlüssel oder Liste), sonst `null`. */
export function useLeseFehler(quelle) {
  const kennung = schluessel(quelle).join("|");
  const lesen = useCallback(() => (kennung ? leseFehlerFuer(kennung.split("|")) : null), [kennung]);
  return useSyncExternalStore(aufLeseFehler, lesen, lesen);
}

/** Die gefallenen Schlüssel neu lesen und ihre Abfragen auffrischen. */
export function quelleNeuLaden(quelle) {
  return leseFehlerErneut(schluessel(quelle), (keys) => {
    const inv = invalidierungFuer({ keys });
    if (inv.alle) return queryClient.invalidateQueries();
    return Promise.all(inv.queryKeys.map((qk) => queryClient.invalidateQueries({ queryKey: qk })));
  });
}
