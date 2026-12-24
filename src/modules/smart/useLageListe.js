// S5-LAGE · 23.12.2026 — la liste commune, vivante, pour la coque (lageQuelle.js). Clé éteinte : null, aucun calcul, aucun abonnement.
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { lageQuelle } from "./lageQuelle.js"; import "./StartLage.jsx";

const RUHE = () => () => {}, NICHTS = () => null;
/** `takt`, `spaeter` : la minute et les « Später » de la coque ; la liste est relue, et l'écran refait seulement si elle a changé. */
export function useLageListe({ an, drole, takt = 0, spaeter = 0 }) {
  const q = useMemo(() => (an && drole && drole !== "mitarbeiter" ? lageQuelle(drole) : null), [an, drole]);
  const liste = useSyncExternalStore(q ? q.abonnieren : RUHE, q ? q.stand : NICHTS, q ? q.stand : NICHTS);
  useEffect(() => { if (q) q.neu(); }, [q, takt, spaeter]);
  return liste;
}
