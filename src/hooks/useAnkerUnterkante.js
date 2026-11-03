// ============================================================
//  PERF 03.11 · LA CARTE D'ARRIVÉE DE LA CLOCHE SE CALE SANS FORCER LE LAYOUT.
//
//  `NotificationBell` posait sa carte (« --ruf-oben ») par une ref-FONCTION
//  écrite en ligne : recréée à chaque rendu, React la rappelait à chaque
//  commit (null puis l'élément), et chaque appel lisait
//  `getBoundingClientRect()` juste après une écriture de style — un layout
//  forcé par commit (audit : 50 à 170 ms).
//
//  Ici la ref est STABLE (useCallback) : elle mesure quand la carte apparaît,
//  puis seulement quand l'ancre change de taille (ResizeObserver) ou que la
//  fenêtre change. La variable n'est réécrite que si sa valeur change.
// ============================================================
import { useCallback, useEffect, useRef } from "react";

export function useAnkerUnterkante(ankerRef, variable = "--ruf-oben", abstand = 8) {
  const elRef = useRef(null);
  const letzte = useRef("");
  const messen = useCallback(() => {
    const el = elRef.current, a = ankerRef && ankerRef.current;
    if (!el || !a || typeof a.getBoundingClientRect !== "function") return;
    const wert = Math.round(a.getBoundingClientRect().bottom + abstand) + "px";
    if (wert === letzte.current) return;
    letzte.current = wert;
    el.style.setProperty(variable, wert);
  }, [ankerRef, variable, abstand]);
  const ref = useCallback((el) => {
    elRef.current = el;
    if (el) { letzte.current = ""; messen(); }
  }, [messen]);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const a = ankerRef && ankerRef.current;
    const ro = a && typeof ResizeObserver === "function" ? new ResizeObserver(() => messen()) : null;
    if (ro) ro.observe(a);
    window.addEventListener("resize", messen);
    return () => { if (ro) ro.disconnect(); window.removeEventListener("resize", messen); };
  }, [ankerRef, messen]);
  return ref;
}
