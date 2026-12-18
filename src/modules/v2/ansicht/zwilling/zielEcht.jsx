// ============================================================
//  V2 · ZWILLING · zielEcht.jsx (fenêtre QUELLEN, lot P-F, arbitrage COORD 22:12) — le voisin de V2Zwilling.jsx :
//  « Gleiches Ziel, vier Blickwinkel » sur le plan réel lu, quand concept:v2_ziel_echt_1218 ET concept:v2_echte_daten_1217
//  sont AN ; sinon l'exercice d'hier, LE MÊME objet (octet). Le calcul : anschluss/zielEcht.js (porte sicht.js).
//  Deux compléments de ligne dans V2Zwilling.jsx : `useZielEcht(…)` autour du calcul, `zielBand(z)` à la place du
//  bandeau « Übung » quand les données sont réelles.
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appStand, appStandAbonnieren } from "../../anschluss/appStand.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { echtesZiel } from "../../anschluss/zielEcht.js";
import { tagVon } from "../../kern/index.js";

export const V2_ZIEL_ECHT_SCHALTER = "concept:v2_ziel_echt_1218";
export const zielEchtAn = () => { try { return schalterAn(V2_ZIEL_ECHT_SCHALTER) === true && v2EchteDatenAn(); } catch { return false; } };

/** L'exercice `z` (AUS : rendu tel quel) ou la version réelle. Le hook est toujours appelé (ordre des hooks stable). */
export function useZielEcht(z, { an = zielEchtAn } = {}) {
  const stand = useSyncExternalStore(appStandAbonnieren, appStand, appStand);
  const L = useLeser();
  const ein = an();
  return useMemo(() => {
    if (!ein) return z;
    const e = echtesZiel(stand, { heute: tagVon(Math.floor(Date.now() / 60000)), L });
    return e.verweigert ? { ziel: e.text, spalten: [], uebung: false, echt: true, verweigert: true } : e;
  }, [ein, z, stand, L]);
}

/** À la place du bandeau « Übung » : données réelles → le bandeau de la copie réelle ; sinon `alt` (le bandeau d'hier). */
export function zielBand(z, alt) {
  if (!z || !z.echt) return alt;
  return <p className="v2e-leise" data-v2-ziel-echt="">{tt(z.verweigert ? "Keine Berechtigung für den Wochenplan." : "Echte Daten · nur lesen · Störung nur auf der Kopie gerechnet, nichts wird geändert.")}</p>;
}
