// ============================================================
//  Z1 · Q2 ligne 144 (13.12.2026) — le crochet des deux écrans : la file unique (STAND), suivie en direct.
//  Clé zwilling:q2_konzept_1213 ET zwilling:ein_zustand_1213 ; sinon `null` (l'écran d'hier, rien n'est relu).
//  La file est suivie par abonnement (zustandAbonnieren) : une relecture repeint l'écran.
//  `nachGeste` : une valeur qui change après un geste (la relecture de l'écran) — la file est alors relue aussi, pour
//  que l'étape faite la quitte au même moment (jamais au premier rendu).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { zustandAn, zustandStand, zustandVersion, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { zustandNeuLesen } from "../../zwillingZustand/laden.js";
import { q2An } from "./schalter.js";

export const schlangeSchirmeAn = () => q2An() && zustandAn();

export function useSchlangeStand(nachGeste = undefined) {
  const [, neu] = useState(0);   // useState + useEffect seuls (les mini-rendus des bancs ne connaissent pas useSyncExternalStore)
  useEffect(() => zustandAbonnieren(() => neu(zustandVersion())), []);
  const an = schlangeSchirmeAn();
  const erst = useRef(true);
  useEffect(() => {
    if (erst.current) { erst.current = false; return; }
    if (an) zustandNeuLesen();
  }, [nachGeste, an]);
  return an ? zustandStand() : null;
}
