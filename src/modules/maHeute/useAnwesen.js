// ============================================================
//  MA-1 · 23.12.2026 — LA PRÉSENCE POUR LES ÉCRANS QUI NE LA REÇOIVENT PAS (Team, Anträge › Check-in).
//  Ils ne lisaient que la copie laissée par Plan ou Heute : Team ouvert en premier redemandait « Ich bin da » (MA-RECETTE).
//  Ici : la copie tout de suite, puis sa part de state:anwesen relue une fois à l'ouverture. Lecture seule ; lecture tombée : la copie reste.
// ============================================================
import { useEffect, useState } from "react";
import { sGetStand } from "../../lib/storage.js";
import { anwesenGemerkt, anwesenMerken } from "./tagesStand.js";

export function useAnwesen(maId, lesen = sGetStand) {
  const [, neu] = useState(0);
  useEffect(() => {
    if (!maId) return undefined;
    let weg = false;
    Promise.resolve().then(() => lesen("state:anwesen", null)).then((r) => {
      if (weg || !r || r.gefallen || !r.wert || typeof r.wert !== "object") return;
      anwesenMerken(maId, r.wert); neu((n) => n + 1);
    }, () => {});
    return () => { weg = true; };
  }, [maId, lesen]);
  return anwesenGemerkt(maId);
}
