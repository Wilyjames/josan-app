// S5-LAGE · 23.12.2026 — la liste commune, vivante, pour la coque (lageQuelle.js). Clé éteinte : null, aucun calcul, aucun abonnement.
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { lageQuelle } from "./lageQuelle.js"; import "../zwillingRegler/leitstand/vorab1224.js";   /* Z2 25.12 : die Kette der Stunde liest wieder, während die App sich aufbaut (mit dem Startbild um 06:26 verloren gegangen) */

const RUHE = () => () => {}, NICHTS = () => null;
/** `takt`, `spaeter` : la minute et les « Später » de la coque ; la liste est relue, et l'écran refait seulement si elle a changé. */
export function useLageListe({ an, drole, takt = 0, spaeter = 0 }) {
  const q = useMemo(() => (an && drole && drole !== "mitarbeiter" ? lageQuelle(drole) : null), [an, drole]);
  const liste = useSyncExternalStore(q ? q.abonnieren : RUHE, q ? q.stand : NICHTS, q ? q.stand : NICHTS);
  const erst = useRef(null);   // K11 23.12 : la source vient de se calculer elle-même, le premier passage ne la refait pas
  useEffect(() => { if (!q) return; if (erst.current !== q) { erst.current = q; return; } q.neu(); }, [q, takt, spaeter]);
  return liste;
}
