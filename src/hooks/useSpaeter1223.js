// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : une valeur qui déclenche un gros calcul n'arrive pas dans le même rendu que les autres.
// AUS : `wert` tout de suite. AN : `null` d'abord, puis `wert` dans sa propre tâche (`rang` : l'ordre entre plusieurs calculs du même
// écran) ; quand `wert` change, l'ancien reste jusqu'à cette tâche (moins d'une demi-seconde).
import { useEffect, useState } from "react";
import { appTempoAn } from "../lib/appTempo1223.js";

export const SCHRITT_MS = 120;
export function useSpaeter(wert, rang = 0) {
  const an = appTempoAn();
  const [da, setDa] = useState({ wert: null });
  useEffect(() => {
    if (!an || da.wert === wert) return undefined;
    const t = setTimeout(() => setDa({ wert }), SCHRITT_MS * (rang + 1));
    return () => clearTimeout(t);
  }, [an, da, wert, rang]);
  return an ? da.wert : wert;
}
