// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, S1 résidu) — LE SEMIS AVANT LA PREMIÈRE LECTURE (DEV, monde palette seulement).
//
//  paletteVersen (AUCH_MAGAZIN : ln) écrit state:ln à la fin du chargeur démo, par un import dynamique : la première
//  lecture de Heute (useMaLnOffen → lnRepository.list → sGet) passait AVANT, et « Für dich » montrait « 9 offen »,
//  puis « 10 offen » 780 ms plus tard. Ce fragment passe le DERNIER (reihenfolge 99), sur le monde assemblé, pendant
//  demoData() (synchrone, avant setData) : il pose state:ln dans le magasin. sSet range la valeur dans MEM avant son
//  premier await, et en démo sGet lit MEM : la toute première lecture voit déjà le compte final. paletteVersen la
//  réécrit ensuite à l'identique. Gardé comme paletteAktiv() (DEV + ?dev=ma&welt=palette) : ni la prod, ni les bancs.
// ============================================================
import { sSet } from "../../lib/storage.js";
import { LN_KEY } from "../ln/repository.js";
import { AUCH_MAGAZIN } from "./paletteVersen.js";

// Pas d'import de ../ma-design/seedPalette.js : l'assembleur charge ses fragments par une attente de haut de module ;
// l'importer d'ici ferait un cycle qui bloque le démarrage. Même règle que son paletteAktiv : DEV + ?dev=ma&welt=palette.
const aktivHier = () => { if (!import.meta.env.DEV || typeof location === "undefined") return false;
  try { const q = new URLSearchParams(location.search || ""); return (q.get("dev") === "ma" || q.get("demo") === "ma") && q.get("welt") === "palette"; } catch { return false; } };

export const reihenfolge = 99;
/** Les clés semées avant la première lecture (celles qu'AUCH_MAGAZIN verse aussi, et que l'écran relit au magasin). */
export const VORAB = Object.freeze({ ln: LN_KEY });

export default function vorab(welt, _h, { aktiv = aktivHier(), schreib = sSet } = {}) {
  if (!aktiv || !welt || !welt.demoStates) return [];
  const gesetzt = [];
  for (const [k, key] of Object.entries(VORAB)) {
    if (!AUCH_MAGAZIN.includes(k) || welt.demoStates[k] === undefined) continue;
    Promise.resolve(schreib(key, welt.demoStates[k])).catch((e) => console.warn("[palette] vorab", key, e));
    gesetzt.push(key);
  }
  return gesetzt;
}
