// ============================================================
//  PERF 03.11 (correction du coordinateur) · UN BROUILLON NE SE PERD JAMAIS.
//
//  `GeduldigesFeld` garde la frappe en local et n'écrit qu'au blur / Entrée.
//  Sur les champs du plan Material (Material, Mg., Box, Standort), c'était
//  une perte possible : taper puis changer de vue SANS quitter le champ,
//  fermer l'onglet, passer l'appareil en veille — le texte partait avec le
//  composant.
//
//  Avec `sichern`, le brouillon qui diffère du magasin s'envoie aussi :
//    · au DÉMONTAGE du champ (changement de vue, Kasten refermé) ;
//    · quand la page passe en arrière-plan (`visibilitychange` → hidden) ou
//      part (`pagehide`) ;
//    · après une PAUSE de frappe (`pauseMs`, ~800 ms) : une écriture par
//      pause, jamais une par touche — le re-rendu de la racine reste rare.
//  Chaque envoi passe par le même jugement que le blur (`feldSchritt`
//  « verlassen ») : la porte `pruefen` dit toujours son mot, un refus garde
//  le texte et ne l'écrit pas.
// ============================================================
import { useEffect, useRef } from "react";
import { feldSchritt } from "../lib/geduldigesFeld.js";

/** Le pas d'envoi d'un brouillon : `{ wert, zustand }` si une écriture part,
 *  `{ wert: null, zustand }` si la porte refuse, `null` si rien ne diffère. */
export function entwurfSichern(z, opt = {}) {
  if (!z || z.text === z.extern) return null;
  const n = feldSchritt(z, { art: "verlassen" }, opt);
  if (n.schreibungen.length > z.schreibungen.length) {
    const wert = n.schreibungen[n.schreibungen.length - 1];
    return { wert, zustand: { ...n, extern: wert, schreibungen: [], meldungen: [] } };
  }
  return { wert: null, zustand: { ...n, meldungen: [] } };
}

export function useEntwurfSicherung({ aktiv, zustand, setZustand, pruefen, vorschlaege, onCommit, pauseMs = 0 }) {
  const letzt = useRef(null);
  useEffect(() => { letzt.current = { zustand, pruefen, vorschlaege, onCommit, setZustand }; });

  // Envoie le brouillon courant ; `lebend` : le champ est encore monté.
  const senden = useRef(null);
  useEffect(() => {
    senden.current = (lebend) => {
      const l = letzt.current;
      if (!l) return false;
      const r = entwurfSichern(l.zustand, { pruefen: l.pruefen, vorschlaege: l.vorschlaege });
      if (!r) return false;
      if (r.wert !== null && typeof l.onCommit === "function") l.onCommit(r.wert);
      // Au démontage, rien à remettre dans un état qui n'existe plus ; le
      // brouillon est noté comme envoyé pour qu'un second passage ne réécrive pas.
      l.zustand = r.zustand;
      if (lebend && typeof l.setZustand === "function") l.setZustand(r.zustand);
      return r.wert !== null;
    };
  });

  // Démontage, arrière-plan, départ de la page.
  useEffect(() => {
    if (!aktiv) return undefined;
    const weg = () => { if (senden.current) senden.current(true); };
    const sicht = () => { if (typeof document !== "undefined" && document.hidden) weg(); };
    if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pagehide", weg);
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", sicht);
    return () => {
      if (typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("pagehide", weg);
      if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("visibilitychange", sicht);
      if (senden.current) senden.current(false);
    };
  }, [aktiv]);

  // Pause de frappe : une écriture quand la main s'arrête.
  const text = zustand && zustand.text, extern = zustand && zustand.extern;
  useEffect(() => {
    if (!aktiv || !(pauseMs > 0) || text === extern) return undefined;
    const t = setTimeout(() => { if (senden.current) senden.current(true); }, pauseMs);
    return () => clearTimeout(t);
  }, [aktiv, pauseMs, text, extern]);
}
