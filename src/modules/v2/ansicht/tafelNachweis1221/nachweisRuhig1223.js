// C2-VITESSE · 23.12.2026 (perf:app_tempo_1223) — la Tafel relit les Nachweise quand la Lage s'est posée, pas à chaque morceau.
// Mesuré à l'ouverture : la Lage arrive en six morceaux, deux Tafeln montées : onze lectures (index, semaines, LN) en 2,5 s.
// AN : la lecture part quand les verdicts n'ont plus bougé depuis RUHE_MS (au plus HOECHSTENS_MS après le premier) ; deux Tafeln
// qui demandent la même semaine au même moment partagent la lecture. AUS : tout de suite, chacune la sienne.
import { appTempoAn } from "../../../../lib/appTempo1223.js";

export const RUHE_MS = 600, HOECHSTENS_MS = 3000, GEMEINSAM_MS = 300;
/** Une file par Tafel : `(los) => arrêt`. */
export function neueRuhe(an = appTempoAn) {
  let seit = 0;
  return (los) => {
    if (!an()) { los(); return () => {}; }
    const t = Date.now(); if (!seit) seit = t;
    const uhr = setTimeout(() => { seit = 0; los(); }, Math.max(0, Math.min(RUHE_MS, seit + HOECHSTENS_MS - t)));
    return () => clearTimeout(uhr);
  };
}
let lauf = null;   // { k, am, p }
/** Une lecture partie depuis moins de GEMEINSAM_MS et pas encore rendue sert aussi l'autre Tafel. */
export function gemeinsamLesen(k, lesen, an = appTempoAn) {
  if (!an()) return lesen();
  if (lauf && lauf.k === k && Date.now() - lauf.am < GEMEINSAM_MS) return lauf.p;
  const l = { k, am: Date.now(), p: Promise.resolve().then(lesen) };
  const weg = () => { if (lauf === l) lauf = null; };
  l.p.then(weg, weg);
  return (lauf = l).p;
}
