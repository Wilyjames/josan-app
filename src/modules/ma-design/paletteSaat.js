// ============================================================
//  08.11.2026 · MA-DESIGN (A 13:44Z, résidu S1 en DEV palette) — « LE SEMIS DU MONDE PALETTE EST-IL EN PLACE ? »
//
//  Les documents de heute-*.png (LN, Checkliste, Kontrolle et les signatures des autres) se sèment PAR LES PORTES de
//  dokumentAblage, donc de façon asynchrone, après le montage : « Für dich » lisait la Mappe avant, et montrait « 9 offen »
//  puis « 10 offen » quand « Dokument zur Unterschrift » arrivait. Les portes ne se jouent pas d'avance sans être
//  contournées ; on attend donc la fin du semis palette (src/lib/demo/palette.demodata.js, relecture comprise) avant de
//  dire un compte. DEV + ?dev=ma&welt=palette seulement : partout ailleurs (prod, bancs, autre monde), « prêt » dès le
//  départ, rien ne change. Filet : 15 s au plus, puis prêt quoi qu'il arrive.
// ============================================================
import { useSyncExternalStore } from "react";

export const paletteSaatAktiv = () => {
  if (!import.meta.env.DEV || typeof location === "undefined") return false;
  try { const q = new URLSearchParams(location.search || ""); return (q.get("dev") === "ma" || q.get("demo") === "ma") && q.get("welt") === "palette"; } catch { return false; }
};

let fertig = !paletteSaatAktiv();
const hoerer = new Set();
export function paletteSaatFertig() { if (fertig) return; fertig = true; for (const f of hoerer) f(); }
export const paletteSaatIstFertig = () => fertig;
/** Pour les bancs : remet l'état (palette active → pas prêt). */
export function paletteSaatZuruecksetzen(aktiv) { fertig = !aktiv; }
if (!fertig) setTimeout(paletteSaatFertig, 15000);

export function usePaletteSaatBereit() {
  return useSyncExternalStore((f) => { hoerer.add(f); return () => hoerer.delete(f); }, () => fertig, () => fertig);
}
