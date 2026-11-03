// ============================================================
//  PERF 03.11 · LA CARTE D'ARRIVÉE DE LA CLOCHE SE CALE SANS FORCER LE LAYOUT.
//
//  `NotificationBell` posait sa carte (« --ruf-oben ») par une ref-FONCTION
//  écrite en ligne : recréée à chaque rendu, React la rappelait à chaque
//  commit (null puis l'élément), et chaque appel lisait
//  `getBoundingClientRect()` juste après une écriture de style — un layout
//  forcé par commit (audit : 50 à 170 ms).
//
//  Ici la ref est STABLE (créée une fois, `useState` paresseux) : elle mesure
//  quand la carte apparaît, puis seulement quand l'ancre change de taille
//  (ResizeObserver) ou que la fenêtre change. La variable n'est réécrite que
//  si sa valeur change. Seuls `useState` et `useEffect` sont appelés : les
//  bancs qui jouent la cloche hors rendu (react bouchonné) passent.
// ============================================================
import { useEffect, useState } from "react";

/** Le couple stable { ref, messen } pour une ancre donnée. Exporté pour les bancs. */
export function ankerUnterkanteBauen(ankerRef, variable = "--ruf-oben", abstand = 8) {
  const s = { el: null, letzte: "", anker: ankerRef };
  s.messen = () => {
    const el = s.el, a = s.anker && s.anker.current;
    if (!el || !a || typeof a.getBoundingClientRect !== "function") return false;
    const wert = Math.round(a.getBoundingClientRect().bottom + abstand) + "px";
    if (wert === s.letzte) return false;
    s.letzte = wert;
    el.style.setProperty(variable, wert);
    return true;
  };
  s.ref = (el) => {
    s.el = el;
    if (el) { s.letzte = ""; s.messen(); }
  };
  s.ankerSetzen = (r) => { s.anker = r; };
  return s;
}

export function useAnkerUnterkante(ankerRef, variable = "--ruf-oben", abstand = 8) {
  const [s] = useState(() => ankerUnterkanteBauen(null, variable, abstand));
  useEffect(() => {
    s.ankerSetzen(ankerRef);   // posée ici (après le commit) : la ref de la carte a pu arriver avant
    s.messen();
    if (typeof window === "undefined") return undefined;
    const a = ankerRef && ankerRef.current;
    const ro = a && typeof ResizeObserver === "function" ? new ResizeObserver(() => s.messen()) : null;
    if (ro) ro.observe(a);
    window.addEventListener("resize", s.messen);
    return () => { if (ro) ro.disconnect(); window.removeEventListener("resize", s.messen); };
  }, [ankerRef, s]);
  return s.ref;
}
