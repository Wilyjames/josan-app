// ============================================================
//  V2 · ANSCHLUSS · verdikteRuhig1223.js (C2-VITESSE, 23.12.2026, clé perf:app_tempo_1223) — les verdicts de la semaine pour la
//  Lage, sans calculer pendant le rendu : la même lecture que `useV2Verdikte` (EchtAnsicht.jsx, même filtre des droits), sur l'état
//  dont le calcul est prêt (laufRuhig1223.js). AUS : l'état du relais tel quel, donc exactement `useV2Verdikte(fiktiv)`.
//  Pas pour « Mein Zwilling » : là, « pas encore compté » se lirait « nichts offen ».
// ============================================================
import { useMemo } from "react";
import { datenWahl, v2EchteDatenAn } from "./schalter.js";
import { echteVerdikte } from "./echt.js";
import { useAppStand, heuteIso } from "./QuellenBand.jsx";
import { useLeser } from "./leserHook.js";
import { verdikteSicht } from "./sicht.js";
import { useLaufRuhig } from "./laufRuhig1223.js";

/** → { verdikte, stand } : `stand` = l'état que ces verdicts décrivent (null : rien lu ou pas encore compté). */
export function useVerdikteRuhig(fiktiv) {
  const roh = useAppStand(), stand = useLaufRuhig(roh, heuteIso());
  const an = v2EchteDatenAn();
  const L = useLeser();
  const verdikte = useMemo(() => datenWahl({ an: () => an, fiktiv, echt: () => (L.darf.plan ? verdikteSicht(echteVerdikte(stand, { heute: heuteIso() }), L) : []) }).daten, [an, stand, L, fiktiv]);
  return { verdikte, stand, wartet: !!roh && !stand };   // wartet : l'état est lu, le calcul arrive (« wird geladen », pas « nicht gelesen »)
}
