// ============================================================
//  R3.4 · PERF P5 (27.10.2026) — CE QUI SE CALCULE APRÈS LE PREMIER DESSIN.
//
//  MESURÉ (banc, 100 MA, CPU×4) : la Bedarfsprognose coûtait 130 à 215 ms
//  DANS la tâche du rendu du Wochenplan, à chaque ouverture, alors qu'elle ne
//  se lit que dans le panneau de l'Assistent. Décision du Koordinator
//  (27.10.2026) : elle se calcule après le premier dessin ; pendant ce temps
//  l'écran dit « Bedarf wird berechnet… » et ne montre JAMAIS un chiffre (0,
//  vide) qu'on pourrait prendre pour vrai.
//
//  `useNachDemZeichnen(quelle)` : une valeur passe telle quelle ; une
//  FONCTION se calcule au cadre suivant, et tant que son résultat n'est pas
//  là — ou qu'une nouvelle fonction (données changées) l'a remplacée — le
//  hook rend `NOCH_IN_RECHNUNG`, jamais l'ancien résultat. Un calcul qui
//  échoue rend `null` (« non mesuré ») et le dit en console.
// ============================================================
import { useEffect, useState } from "react";

export const NOCH_IN_RECHNUNG = Object.freeze({ rechnet: true });

export function useNachDemZeichnen(quelle) {
  const istFn = typeof quelle === "function";
  const [stand, setStand] = useState({ fn: null, wert: null });
  useEffect(() => {
    if (!istFn) return undefined;
    let ab = false, raf = 0, zeit = 0;
    const rechne = () => {
      if (ab) return;
      let wert = null;
      try { wert = quelle(); } catch (e) { console.warn("[nachDemZeichnen]", e); }
      setStand({ fn: quelle, wert });
    };
    const los = () => { zeit = setTimeout(rechne, 0); };
    if (typeof requestAnimationFrame === "function") raf = requestAnimationFrame(los); else los();
    return () => { ab = true; if (raf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf); clearTimeout(zeit); };
  }, [quelle, istFn]);
  if (!istFn) return quelle;
  return stand.fn === quelle ? stand.wert : NOCH_IN_RECHNUNG;
}
