// A6 · 23.12.2026 — INFO-STANDARD für « Wirtschaft » : EINE Baustelle, oben, in einem Satz, dann ihre Fälle.
// Dieselbe Lesart wie auf Rentabilität (wirtschaftLage.js), nur mit dieser einen Zeile : gleiche Zahl, gleiches Wort. Kein Betrag wird
// neu gerechnet. Dazu ein Fall, den nur diese Seite braucht : warum sie im Minus ist (größter Kostenposten).
// Schlüssel read_from["controlling:info_standard_1223"], derselbe wie dort ; AUS = die Seite wie bisher.
import { clean, euro, prozent } from "../../lib/format.js";
import { wirtschaftLageOderNull } from "./wirtschaftLage.js";

const POSTEN = [["lohn", "Lohn"], ["kraftstoff", "Kraftstoff"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["sonstige", "Sonstige"], ["pauschalUmlage", "Pauschal-Umlage"]];
/** Wohin der Knopf führt : eine Stelle weiter unten auf derselben Seite. */
export const ZIEL_RECHNUNG = "erloes-schirm", ZIEL_LUECKE = "wirtschaft.beitraege";
const KOPF = { rechnung: () => "Noch keine Rechnung zugeordnet", zahlung: (f) => `${euro(f.betrag)} fakturiert, noch nicht bezahlt`,
  bestaetigung: (f) => f.was.split(": ")[0], kraftstoff: () => "Kraftstoff nur geschätzt" };

export function baustelleLage({ zeile, forderung = 0, lohnUnbekannt = false, zeitraum = "", einsaetze = [], ...rest }) {
  if (!zeile) return null;
  const diese = clean(zeile.baustelle).toLowerCase(), eigene = (einsaetze || []).filter((e) => e && clean(e.baustelle).toLowerCase() === diese);   // nur die Schichten dieser Baustelle
  const lage = wirtschaftLageOderNull({ ...rest, einsaetze: eigene, zeitraum, rows: [{ ...zeile, erloesOffen: +forderung || 0 }] });
  if (!lage) return null;
  const ohne = lohnUnbekannt ? " ohne Lohn" : "";
  const faelle = lage.faelle.map((f) => ({ ...f, was: KOPF[f.typ] ? KOPF[f.typ](f) : f.was,
    tun: f.typ === "rechnung" ? { wort: "Rechnung zuordnen", baustelle: ZIEL_RECHNUNG } : f.tun,
    liste: f.liste.map((x) => ({ ...x, name: x.baustelle, baustelle: null })) }));
  if (zeile.erloes > 0 && zeile.gewinn < 0 && !zeile.lohnkostenFehlen) {
    const teile = POSTEN.map(([k, name]) => ({ name, betrag: +zeile[k] || 0 })).filter((x) => x.betrag > 0 && !(lohnUnbekannt && x.name === "Lohn")).sort((a, b) => b.betrag - a.betrag);
    const groesster = teile[0], anteil = (b) => { const p = Math.round((b / zeile.kosten) * 1000) / 10; return p > 0 ? prozent(p) : "unter 0,1 %"; };
    faelle.unshift({ typ: "minus", gruppe: "geld", betrag: Math.abs(zeile.gewinn), was: `Im Minus: ${euro(zeile.gewinn)}${ohne}`,
      seit: `im Zeitraum ${zeitraum}; der erste Tag im Minus wird nicht gemessen`,
      warum: groesster ? `Größter Posten ist ${groesster.name}: ${euro(groesster.betrag)}, das sind ${anteil(groesster.betrag)} der Kosten${ohne}.` : "Die Kosten sind nicht nach Posten aufgeteilt.",
      folge: "Es bleibt dabei, wenn kein weiterer Erlös dazukommt",
      tun: { wort: "Ursachen ansehen", baustelle: ZIEL_LUECKE }, dran: "Statistik, Geschäftsführung", woher: "aus Erlös minus Kosten, mit den geplanten Schichten",
      liste: teile.map((x) => ({ ...x, baustelle: null, text: anteil(x.betrag) })) });
  }
  return { ...lage, faelle,
    satz: `${zeile.baustelle}, ${zeitraum}: ${euro(zeile.erloes)} Erlös, ${euro(zeile.kosten)} Kosten${ohne}, Ergebnis mit Plan ${zeile.lohnkostenFehlen ? "nicht berechenbar, der Lohn fehlt" : euro(zeile.gewinn)}.`,
    ruhig: "Nichts zu tun: Rechnung, Bestätigungen und Belege sind da." };
}
