// 24.12.2026 (Gegenprobe B2 und A4 ; Vorschlag Z2 an COORD, 19:43) — « BEZAHLT, SONST SCHÄTZUNG », je WOCHE.
//  Bisher ließ ein einziger Tankbeleg die Schätzung der Baustelle für den ganzen Monat schweigen : 370 € geschätzt, ein Beleg von 10 €, gezählt 10 €. Jetzt schweigt
//  sie nur in der Woche, in der bezahlt wurde (eine Woche über den Monatswechsel : je Monat ihr Teil). Ein Tankgeld, das am Fahrzeug hängt und auf dessen
//  Baustellen verteilt wird, ist dort ebenso bezahlt ; vorher stand es NEBEN der Schätzung. Schlüssel `statistik:kosten_voll_1224` ; ohne ihn die Regel je Monat.
import { clean } from "../../lib/format.js";
import { kostenVollAn } from "./kostenVoll1224.js";

const ISO = /^\d{4}-\d{2}-\d{2}/;
/** Montag der Woche + Monat des Tages. */
export function wocheImMonat(iso) {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return `${d.toISOString().slice(0, 10)}|${iso.slice(0, 7)}`;
}
/** Baustelle → Wochen mit bezahltem Kraftstoff. `positionen` : nach der Verteilung auf die Baustellen. */
export function bezahlteWochen(positionen = [], echter = null) {
  const out = new Map(); out.jeWoche = true;
  for (const p of positionen || []) {
    const b = p && clean(p.baustelle), tank = p && (p.quelle === "kraftstoff_anfrage" || p.quelle === "kraftstoff_postfach"), hand = p && !p.quelle && p.kategorie === "kraftstoff" && echter.has(b);
    if (!b || !(tank || hand) || !ISO.test(String(p.datum || ""))) continue;
    if (!out.has(b)) out.set(b, new Set());
    out.get(b).add(wocheImMonat(String(p.datum)));
  }
  return out;
}
export const jeWocheAn = kostenVollAn;
/** Schweigt die Schätzung für diesen Tag ? `karte` : echteKraftstoffMonate (je Monat oder je Woche). Eine Baustelle mit Belegen, aber ohne jeden Tag : überall, wie immer. */
export function istBezahlt(karte, echter, baustelle, iso) {
  const da = karte instanceof Map && karte.has(baustelle);
  if (karte && karte.jeWoche) return da ? ISO.test(String(iso || "")) && karte.get(baustelle).has(wocheImMonat(String(iso))) : !!(echter && echter.has(baustelle));
  return !!(echter && echter.has(baustelle)) && (!da || karte.get(baustelle).has(String(iso || "").slice(0, 7)));
}
