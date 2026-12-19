// ============================================================
//  18.12.2026 · R7-FIX (C) — LA FRAPPE D'UN CHAMP `spaetMs` NE MEURT PLUS AVEC L'ONGLET.
//  Mesuré à sec (scripts/recette-r7-1218/zwei-tabs.mjs, cas « zu-vor-senden ») : Baustellen-Name tapé, onglet
//  fermé moins de 400 ms après la dernière touche → le texte n'est ni au serveur ni dans l'onglet rouvert, sans un mot.
//  CAUSE : StabilesFeld (spaetMs > 0) garde la frappe dans SON minuteur ; le « dernier souffle » d'App
//  (pagehide / visibilitychange → file de la semaine, dépôt hors ligne P8) vide la file, pas ce minuteur :
//  la valeur n'y est jamais entrée.
//  CORRECTIF, derrière read_from["fix:wochenplan_gleichzeitig_1218"] === "an" (AUS par défaut ; fiche
//  docs/schalter/fix-wochenplan-gleichzeitig-1218.md) : le champ écoute pagehide et visibilitychange (caché) en
//  phase de CAPTURE — au même nœud, la capture passe AVANT l'écouteur d'App — et vide SON envoi en attente dans
//  `flushSync` : la semaine entre dans la file de façon synchrone, puis le dernier souffle d'App la dépose.
//  La clé est lue à l'événement : AUS (ou rien en attente) → rien ne se passe, le champ d'aujourd'hui.
//  Aucun code de synchronisation n'est touché ; src/lib/woche.js non plus.
// ============================================================
import { useEffect } from "react";
import { flushSync } from "react-dom";
import { wochenplanGleichzeitigAn } from "../lib/wochenplanGleichzeitig.js";

/** Vide l'envoi en attente `spaetRef.current` (un `spaeter` de lib/sucheSpaet.js) — rend true s'il est parti. */
export function letzterAtemSpuelen(spaetRef, { an = wochenplanGleichzeitigAn, sync = flushSync } = {}) {
  const s = spaetRef && spaetRef.current;
  if (!s || typeof s.wartet !== "function" || !s.wartet() || !an()) return false;
  let raus = false;
  try { sync(() => { raus = s.jetzt(); }); } catch { raus = s.jetzt() || raus; }
  return raus;
}

/** Branche le dernier souffle d'un champ `spaetMs` (capture : avant celui d'App). Sans `spaetMs` : rien. */
export function useLetzterAtem(spaetRef, spaetMs) {
  useEffect(() => {
    if (!(spaetMs > 0) || typeof window === "undefined" || typeof document === "undefined") return undefined;
    const weg = () => { letzterAtemSpuelen(spaetRef); };
    const sicht = () => { if (document.hidden) letzterAtemSpuelen(spaetRef); };
    window.addEventListener("pagehide", weg, true);
    document.addEventListener("visibilitychange", sicht, true);
    return () => { window.removeEventListener("pagehide", weg, true); document.removeEventListener("visibilitychange", sicht, true); };
  }, [spaetRef, spaetMs]);
}
