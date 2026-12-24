// Wirtschaft sagt dasselbe wie die Rentabilität (24.12.2026, Gegenprobe D2).
// Vorher : Kosten, Ergebnis und Marge standen ohne ein Wort da, auch wenn der Lohn
// für dieses Profil nicht lesbar war oder für die Baustelle nicht abgelegt ist.
// Ein Gewinn ohne Löhne stand in Grün. Hier : dieselben Wörter wie in der Rentabilität.
import { euro, prozent } from "../../lib/format.js";
import { OHNE_LOHN_WORT } from "./logic.js";
import { LOHNKOSTEN_FEHLEN_WORT } from "./lohnkosten.js";

/** Fehlt der Lohn in dieser Zeile ? `rentab` = ctx.rentab (lohnDatenFehlen, ausAgregat). */
export function lohnFehltIn(zeile, rentab) {
  const profil = !!(rentab && rentab.lohnDatenFehlen && !rentab.ausAgregat);
  return { profil, baustelle: !!(zeile && zeile.lohnkostenFehlen), einer: profil || !!(zeile && zeile.lohnkostenFehlen) };
}

/** Die drei Felder « Kosten · Ergebnis mit Plan · Marge » der Wirtschaft, als Text und Ton. */
export function gegenSicht(zeile, rentab) {
  if (!zeile) return null;
  const f = lohnFehltIn(zeile, rentab);
  // Steht « ohne Lohn » schon an der Zeile (`zeile.ohne`, die Lücke der Rentabilität), schreibt es der Schirm mit <Ohne/> : nicht zweimal.
  const schonGesagt = Array.isArray(zeile.ohne) ? zeile.ohne.includes("lohn") : !!(zeile.ohne && zeile.ohne.lohn);
  const zusatz = f.profil && !schonGesagt ? " " + OHNE_LOHN_WORT : "";
  if (f.baustelle) {
    return { fehlt: f, kosten: euro(zeile.kosten) + " " + OHNE_LOHN_WORT, ergebnis: "— " + LOHNKOSTEN_FEHLEN_WORT, ton: "still", marge: "—",
      hinweis: "Für diese Baustelle ist kein Lohn hinterlegt. Gewinn und Marge wären zu hoch." };
  }
  const minus = +zeile.gewinn < 0;
  return { fehlt: f, kosten: euro(zeile.kosten) + zusatz, ergebnis: euro(zeile.gewinn) + zusatz,
    // Grün nur, wenn der Lohn drin ist und nichts fehlt (wie in der Rentabilität : `r.ohne` nimmt das Grün weg).
    ton: minus ? "rot" : f.profil || zeile.ohne ? "still" : "gruen",
    marge: zeile.marge == null ? "nicht berechenbar" : prozent(zeile.marge) + zusatz,
    hinweis: f.profil ? "Ohne Lohnkosten. Die Marge ist unvollständig." : null };
}

/** Das Ergebnis für das Urteil : ein Plus ohne Lohn ist kein « Kein Defizit », es ist unbekannt. Ein Minus bleibt ein Minus. */
export function ergebnisFuerUrteil(zeile, rentab) {
  if (!zeile) return null;
  const f = lohnFehltIn(zeile, rentab);
  return f.einer && !(+zeile.gewinn < 0) ? null : zeile.gewinn;
}

const ct = (x) => Math.round((+x || 0) * 100);

/** Die Zeile mit den Zahlen der Rentabilität (ohne die Verwaltungspauschale des Cockpits). */
export function zeileWieRentab(r) {
  return r && r.ohneVerwaltung ? { kosten: r.ohneVerwaltung.kosten, gewinn: r.ohneVerwaltung.gewinn, marge: r.ohneVerwaltung.marge } : { kosten: r && r.kosten, gewinn: r && r.gewinn, marge: r && r.marge };
}

/** E1 : der Anschluss. Zeilen der Baustellen + Kosten ohne Baustelle = Summe der Rentabilität. `rows` = Zeilen des Cockpits (für die Pauschale). */
export function anschlussRentab(res, rows = null) {
  if (!res || !res.summe || !Array.isArray(res.zeilen)) return null;
  const s = res.summe;
  const kostenCt = res.zeilen.reduce((a, z) => a + ct(z && z.kosten), 0);
  const gewinnCt = res.zeilen.filter((z) => z && !z.lohnkostenFehlen).reduce((a, z) => a + ct(z.gewinn), 0);
  const seaue = (s.seaue || []).map((x) => ({ art: x.art, betrag: +x.betrag || 0 }));
  return { baustellen: { kosten: kostenCt / 100, gewinn: gewinnCt / 100 }, seaue,
    firma: { betrag: (ct(s.kosten) - kostenCt) / 100, kosten: +s.kosten || 0, gewinn: +s.gewinn || 0 },
    verwaltung: (rows || []).reduce((a, r) => a + ct(r && r.verwaltung), 0) / 100 };
}

/** E7 : der Zusatz der Pauschal-Umlage. « davon Besondere Fahrten » stand immer mit 0,00 € da (der Wert ist seit dem 26.10. fest 0) : er steht nur noch, wenn er etwas zählt. */
export function pauschalZusatz(pauschal, tt = (x) => x, fmt = euro) {
  if (!pauschal) return "";
  const k = +pauschal.carburant > 0, g = +pauschal.kosten > 0;
  if (k && g) return ` — ${tt("davon Besondere Fahrten (Kraftstoff)")} ${fmt(pauschal.carburant)} + ${tt("globale Kosten")} ${fmt(pauschal.kosten)}`;
  if (k) return ` — ${tt("davon Besondere Fahrten (Kraftstoff)")} ${fmt(pauschal.carburant)}`;
  if (g) return ` — ${tt("davon")} ${tt("globale Kosten")} ${fmt(pauschal.kosten)}`;
  return "";
}

/** D3 : der Hinweis « Mitarbeiter ohne Lohnsatz » kann für ein Profil ohne Lohnsätze nicht gerechnet werden (er stand stumm auf 0). Das wird gesagt. */
export const OHNE_SATZ_UNBEKANNT = "Ob ein Mitarbeiter ohne Lohnsatz dabei ist, sieht dieses Profil nicht.";

/** D5 : der Lohn kommt aus der Ablage (Profil ohne Lohnsätze). Der Stand der Ablage stand nur in der Rentabilität. `zeit` = berlinZeit. */
export function lohnAblageHinweis(rentab, zeit = (t) => String(t)) {
  if (!rentab || !rentab.ausAgregat) return null;
  const wann = rentab.agregatTs ? ` (${zeit(rentab.agregatTs)})` : "";
  const fehlend = +rentab.fehlend > 0 ? ` ${+rentab.fehlend} Baustelle(n) ohne hinterlegte Lohnkosten.` : "";
  return `Lohnkosten aus der hinterlegten Summe je Baustelle${wann}. Änderungen der letzten Minuten können fehlen. ${OHNE_SATZ_UNBEKANNT}${fehlend}`;
}

/** D2 : fehlt der Lohn, ist das Bild nicht vollständig. Die Lücke für « Datenbild » der Wirtschaft (sie sperrt das Wort « bestätigt »). */
export function lohnLuecke(zeile, rentab) {
  const f = lohnFehltIn(zeile, rentab);
  if (!zeile || !f.einer) return [];
  return [{ art: "betrag_unbekannt", ref: (zeile.baustelle || "") + ":lohn", text: f.baustelle ? "Lohnkosten fehlen für diese Baustelle" : "Lohnkosten fehlen: dieses Profil sieht sie nicht" }];
}
