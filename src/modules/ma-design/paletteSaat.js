// ============================================================
//  08.11.2026 · MA-DESIGN (A 13:44Z, résidu S1 en DEV palette) — « LE SEMIS DU MONDE PALETTE EST-IL EN PLACE ? »
//
//  Les documents de heute-*.png (LN, Checkliste, Kontrolle et les signatures des autres) se sèment PAR LES PORTES de
//  dokumentAblage, donc de façon asynchrone, après le montage : « Für dich » lisait la Mappe avant, et montrait « 9 offen »
//  puis « 10 offen » quand « Dokument zur Unterschrift » arrivait. Les portes ne se jouent pas d'avance sans être
//  contournées ; on attend donc la fin du semis palette (src/lib/demo/palette.demodata.js, relecture comprise) avant de
//  dire un compte. DEV + ?dev=ma&welt=palette seulement : partout ailleurs (prod, bancs, autre monde), « prêt » dès le
//  départ, rien ne change. Filet : 20 s au plus (la chaîne Oktober entière), puis prêt quoi qu'il arrive.
// ============================================================
import { useSyncExternalStore } from "react";

export const paletteSaatAktiv = () => {
  if (!import.meta.env.DEV || typeof location === "undefined") return false;
  try { const q = new URLSearchParams(location.search || ""); return (q.get("dev") === "ma" || q.get("demo") === "ma") && q.get("welt") === "palette"; } catch { return false; }
};

let fertig = !paletteSaatAktiv();
// C (À REPRENDRE, A 15:20Z) : un semis HORS de la chaîne Oktober (ex. le fragment de B3, lancé par un setTimeout) écrit
// encore des avis après elle ; la cloche les prenait pour des arrivées (bannière sur Tank au chargement). Un tel semis
// s'INSCRIT par paletteSaatWarten(promesse) — au montage du monde, avant la fin de la chaîne — et le monde n'est prêt
// que quand la chaîne est finie ET que toutes les promesses inscrites sont réglées (réussies ou non).
let ketteFertig = fertig;
let offen = 0;
const hoerer = new Set();
const pruefen = () => { if (fertig || !ketteFertig || offen > 0) return; fertig = true; for (const f of hoerer) f(); };
/** La chaîne de semis (palette.demodata.js) est finie et relue. */
export function paletteSaatFertig() { ketteFertig = true; pruefen(); }
/** Un semis hors chaîne s'inscrit : le monde l'attend. Rend la promesse telle quelle. Hors palette : rien. */
export function paletteSaatWarten(p) {
  if (fertig) return p;
  offen++;
  Promise.resolve(p).catch(() => {}).finally(() => { offen--; pruefen(); });
  return p;
}
export const paletteSaatIstFertig = () => fertig;
/** Pour les bancs : remet l'état (palette active → pas prêt). */
export function paletteSaatZuruecksetzen(aktiv) { fertig = !aktiv; ketteFertig = !aktiv; offen = 0; }
// Filet : prêt quoi qu'il arrive.
if (!fertig) setTimeout(() => { ketteFertig = true; offen = 0; pruefen(); }, 20000);

export function usePaletteSaatBereit() {
  return useSyncExternalStore((f) => { hoerer.add(f); return () => hoerer.delete(f); }, () => fertig, () => fertig);
}
