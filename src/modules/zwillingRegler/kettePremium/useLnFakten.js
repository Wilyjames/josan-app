// ============================================================
//  Z1 · HF1 · ligne 161 (13.12.2026) — la file du serveur (zwilling_fakten_lesen), telle que la coque la tient déjà
//  (zwillingZustand/zustand.js) : aucune lecture de plus. Clé fix:stundenkette_wahrheit_1213 AUS, ou file pas lue :
//  `daten` rendu tel quel (le maillon 5 d'hier).
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { zustandAbonnieren, zustandVersion, zustandStand } from "../../zwillingZustand/zustand.js";
import { wahrheitAn } from "./wahrheit.js";

/** `daten` complété de `fakten` (liste brute du serveur) quand la clé est allumée et la file lue. */
export function useMitLnFakten(daten) {
  const v = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  return useMemo(() => {
    void v;
    if (!daten || !wahrheitAn()) return daten;
    const s = zustandStand();
    return s && Array.isArray(s.fakten) ? { ...daten, fakten: s.roh || s.fakten } : daten;
  }, [daten, v]);
}
