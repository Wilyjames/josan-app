// PLANSPIEL · PLAN 1222 · ABLÄUFE — ce que les vues partagent : le modèle vivant et les événements réels.
import { useEffect, useRef, useState } from "react";
import { ablaeufeAus, nachladen } from "../daten.js";
import { ereignisse } from "../ereignisse.js";
import { zahlText } from "../vergleich.js";

export const PSD = { gruen: "ok", orange: "spaet", rot: "blockiert" };
export const stundenText = (n) => (n == null ? null : `${zahlText(n)} Std.`);

/** Le modèle, relu quand la ville relit. */
export function useAblaeufe(k) {
  const [, setzen] = useState(0);
  const app = k.app, q = app && app._q;
  useEffect(() => { let da = true; nachladen(app, () => { if (da) { setzen((n) => n + 1); if (k.neu) k.neu(); } }); return () => { da = false; }; }, [app, q]);   // eslint-disable-line react-hooks/exhaustive-deps
  return ablaeufeAus(k);
}

export const EREIGNIS_MS = 8000;
/** Les événements entre la lecture d'avant et celle-ci, montrés quelques secondes. Rien n'a bougé → []. */
export function useBewegung(punkte) {
  const alt = useRef(punkte);
  const [bewegt, setzen] = useState([]);
  useEffect(() => {
    if (!punkte || punkte === alt.current) return;
    const e = ereignisse(alt.current, punkte);
    alt.current = punkte;
    if (e.length) setzen(e);
  }, [punkte]);
  useEffect(() => { if (!bewegt.length) return undefined; const t = setTimeout(() => setzen([]), EREIGNIS_MS); return () => clearTimeout(t); }, [bewegt]);
  return bewegt;
}
