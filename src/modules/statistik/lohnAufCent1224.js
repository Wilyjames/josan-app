// 24.12.2026 (Z4, Mischfälle) — die Lohnspalte der Rentabilität traf den Lohn-Monat nicht auf den Cent : eine Person auf zwei Baustellen, 56,25 € Überstundenzuschlag
//  → 28,125 € je Baustelle → zweimal 28,13 €. AN : je Monat und Lohnart gilt die Summe, die der Lohn je Person auszahlt ; der Rest geht an die größten Teile.
//  Fiche : docs/schalter/statistik-lohn-auf-cent-1224.md.
import { schalterAn } from "../../lib/schalterKarte.js";
import { geldLinie } from "../../lib/lohn.js";

export const LOHN_AUF_CENT = "statistik:lohn_auf_cent_1224";
export const lohnAufCentAn = () => { try { return schalterAn(LOHN_AUF_CENT) === true; } catch { return false; } };
const cent = (x) => Math.round(geldLinie(x) * 100);

/** Verteilt `ziel` Cent auf die Beträge : jeder wird abgerundet, die fehlenden Cent gehen an die größten Reste. Σ = `ziel`. */
export function aufteilen(betraege, ziel) {
  const roh = betraege.map((x) => x * 100), aus = roh.map((x) => Math.floor(x + 1e-6)); let rest = ziel - aus.reduce((s, x) => s + x, 0);
  const folge = roh.map((x, i) => [x - aus[i], Math.abs(x), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1] || a[2] - b[2]);
  for (let n = 0; rest !== 0 && folge.length; n++) { const f = rest > 0 ? folge[n % folge.length] : folge[folge.length - 1 - (n % folge.length)]; aus[f[2]] += Math.sign(rest); rest -= Math.sign(rest); }
  return aus;
}

/** `zeilen` : die Baustellen mit `_lohnLinien` (« Monat|Lohnart » → Euro) ; `jePerson` : dieselbe Linie → Person → Euro.
 *  Rend je Zeile die Cent ihrer Linien, zusammen genau die Summe der gerundeten Beträge je Person. */
export function linienInCent(zeilen, jePerson) {
  const aus = new Map(zeilen.map((r) => [r, new Map()]));
  for (const [k, personen] of jePerson) {
    const teil = zeilen.filter((r) => r._lohnLinien.has(k)), ziel = [...personen.values()].reduce((s, x) => s + cent(x), 0);
    aufteilen(teil.map((r) => r._lohnLinien.get(k)), ziel).forEach((c, i) => aus.get(teil[i]).set(k, c));
  }
  return aus;
}
