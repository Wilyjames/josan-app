// MA-TELEFON · 25.12.2026 (perf:ma_erstes_bild_1225, AUS : comme hier) — CE QUI EST SOUS LE PREMIER ÉCRAN ATTEND QUE CELUI-CI SOIT PEINT.
// Mesuré (390, processeur ×4) : la bande « Wily denkt mit », tout en bas du Mitarbeiter, calculait la Lage avec les règles du bureau PENDANT le premier
// rendu : 0,45 s de blanc de plus. Ici elle se calcule une fois l'écran peint ; ensuite, plus jamais d'attente dans cette session de l'app.
import { startTransition, useEffect, useState } from "react";
import { schalterAn } from "./schalterKarte.js"; import { imLeerlauf } from "./imLeerlauf.js"; import { ERSTES_BILD_SCHALTER } from "./erstesBildSchalter1225.js";

let gemalt = false;
export const _erstesBildZuruecksetzen = () => { gemalt = false; };
/** `children` : une fonction → ce qu'il faut montrer. */
export default function NachErstemBild({ children }) {
  const [da, setDa] = useState(() => gemalt || !schalterAn(ERSTES_BILD_SCHALTER));
  useEffect(() => { if (da) { gemalt = true; return undefined; } let ab = null; const r = requestAnimationFrame(() => { ab = imLeerlauf(() => { gemalt = true; startTransition(() => setDa(true)); }, 1200); }); return () => { cancelAnimationFrame(r); if (ab) ab(); }; }, [da]);
  return da ? children() : null;
}
