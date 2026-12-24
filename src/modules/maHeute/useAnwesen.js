// ============================================================
//  MA-1 · 23.12.2026 — LA PRÉSENCE POUR LES ÉCRANS QUI NE LA REÇOIVENT PAS (Team, Anträge › Check-in).
//  Ils ne lisaient que la copie laissée par Plan ou Heute : Team ouvert en premier redemandait « Ich bin da » (MA-RECETTE).
//  Ici : la copie tout de suite, puis sa part de state:anwesen relue une fois à l'ouverture. Lecture seule ; lecture tombée : la copie reste.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { sGetStand } from "../../lib/storage.js";
import { anwesenGemerkt, anwesenMerken } from "./tagesStand.js";

export const useAnwesen = (maId, lesen) => useAnwesenLesen(maId, lesen)[0];
/** [la présence, relire maintenant]. */
export function useAnwesenLesen(maId, lesen = sGetStand) {
  const [, neu] = useState(0);
  const holen = useCallback((weg = () => false) => Promise.resolve().then(() => lesen("state:anwesen", null)).then((r) => {
    if (weg() || !r || r.gefallen || !r.wert || typeof r.wert !== "object") return;
    anwesenMerken(maId, r.wert); neu((n) => n + 1);
  }, () => {}), [maId, lesen]);
  useEffect(() => { if (!maId) return undefined; let weg = false; holen(() => weg).then(() => { if (!weg) neu((n) => n + 1); }); return () => { weg = true; }; }, [maId, holen]);
  return [anwesenGemerkt(maId), holen];
}
