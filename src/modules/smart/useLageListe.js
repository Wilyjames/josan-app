// S5-LAGE · 23.12.2026 — la liste commune, vivante : refaite quand le serveur a donné un nouvel état, quand un « Später »
//  s'écrit, et avec l'heure (`takt`). Clé éteinte : null, aucun calcul. Aucune lecture de plus.
import { useMemo, useSyncExternalStore } from "react";
import { zustandAbonnieren, zustandVersion } from "../zwillingZustand/zustand.js";
import { geraeteSpeicher } from "./speicher.js";
import { lageListe } from "./lageListe.js";

export function useLageListe({ an, drole, takt = 0, spaeter = 0, dazu = null }) {
  const version = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  return useMemo(() => {
    if (!an || !drole) return null;
    try { return lageListe({ drole, speicher: geraeteSpeicher(), dazu: dazu || {} }); } catch (e) { console.error("[lage]", e); return null; }
    // version, takt et spaeter : les trois raisons de refaire la liste, jamais lues dans le calcul
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [an, drole, version, takt, spaeter, dazu]);
}
