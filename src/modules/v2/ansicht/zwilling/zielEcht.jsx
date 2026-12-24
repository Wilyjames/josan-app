// ============================================================
//  V2 · ZWILLING · zielEcht.jsx (fenêtre QUELLEN, lot P-F, arbitrage COORD 22:12) — le voisin de V2Zwilling.jsx :
//  « Gleiches Ziel, vier Blickwinkel » sur le plan réel lu, quand concept:v2_ziel_echt_1218 ET concept:v2_echte_daten_1217
//  sont AN ; sinon l'exercice d'hier, LE MÊME objet (octet). Le calcul : anschluss/zielEcht.js (porte sicht.js).
//  Deux compléments de ligne dans V2Zwilling.jsx : `useZielEcht(…)` autour du calcul, `zielBand(z)` à la place du
//  bandeau « Übung » quand les données sont réelles.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { useAppStand } from "../../anschluss/QuellenBand.jsx";   // Z2 24.12 : cette carte fait lire le Wochenplan elle-même, comme ses voisines ; sans cela, ouverte la première, elle restait « nicht gelesen »
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { echtesZiel } from "../../anschluss/zielEcht.js";
import { tagVon } from "../../kern/index.js";
import { steuerungEchtAn, useKetteEcht } from "./steuerungEcht.jsx";   // K-STEUERUNG-ECHT (c3, concept:v2_steuerung_echt_1219 AUS)

export const V2_ZIEL_ECHT_SCHALTER = "concept:v2_ziel_echt_1218";
export const zielEchtAn = () => { try { return schalterAn(V2_ZIEL_ECHT_SCHALTER) === true && v2EchteDatenAn(); } catch { return false; } };

/** L'exercice `z` (AUS : rendu tel quel) ou la version réelle. Le hook est toujours appelé (ordre des hooks stable).
 *  `steuerung` (K-STEUERUNG-ECHT) : la Steuerung réelle compte aussi (clé concept:v2_steuerung_echt_1219) et la chaîne des
 *  heures est lue (steuerungEcht.jsx) ; clé AUS → rien n'est lu, la colonne d'hier. `ketteLesen` : injectable (banc). */
export function useZielEcht(z, { an = zielEchtAn, steuerung = false, ketteLesen = undefined } = {}) {
  const stand = useAppStand();
  const L = useLeser();
  const kette = useKetteEcht({ an: steuerung ? steuerungEchtAn : () => false, lesen: ketteLesen });   // AUS → undefined, rien n'est lu
  const ein = an() || (steuerung && steuerungEchtAn());
  return useMemo(() => {
    if (!ein) return z;
    const heute = tagVon(Math.floor(Date.now() / 60000));
    const e = echtesZiel(stand, kette === undefined ? { heute, L } : { heute, L, kette });
    return e.verweigert ? { ziel: e.text, spalten: [], uebung: false, echt: true, verweigert: true } : e;
  }, [ein, z, stand, L, kette]);
}

/** À la place du bandeau « Übung » : données réelles → le bandeau de la copie réelle ; sinon `alt` (le bandeau d'hier). */
export function zielBand(z, alt) {
  if (!z || !z.echt) return alt;
  return <p className="v2e-leise" data-v2-ziel-echt="">{tt(z.verweigert ? "Keine Berechtigung für den Wochenplan." : "Echte Daten · nur lesen · Störung nur angenommen, nichts wird geändert.")}</p>;
}
