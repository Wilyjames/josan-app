// ============================================================
//  Premium-Export fuer den Mitarbeiter-Verlauf.
//  Das Dokument nutzt ausschliesslich den zentralen Josan-PDF-Baukasten,
//  damit Kopf, Farben, Tabellen und Seitenfuss mit allen anderen Exporten
//  identisch bleiben.
// ============================================================
import { tt } from "../../i18n.js";
import { dateLabel, DAYS_S } from "../../lib/dates.js";
import { neuesDokument, kpiBlock, tabelleBlock, textBlock } from "../../lib/export/dokument.js";
import { exEuro, exStundenDez, dateiName } from "../../lib/export/brand.js";
import { periodeLabel } from "./logic.js";

const leer = "-";

function zuschlaegeText(L) {
  return (L?.zuschlaege?.list || [])
    .map((z) => `${tt(z.name)} ${exEuro(z.eur)}`)
    .join(" · ") || leer;
}

/** Baut das vollstaendige Premium-PDF-Modell fuer genau einen Mitarbeiter. */
// 05.09.2026 (16 h) · DÉCISION 27 — `vermerk` est la mention que porte un
// document AMPUTÉ. Elle est fabriquée par `logic.js#freigabeVermerk` et
// apportée toute faite : ce gabarit ne trie rien, il rend ce qu'on lui donne.
// Vide (le cas normal), le document est celui d'avant, bloc pour bloc.
export function mitarbeiterVerlaufDokument({ name, periode, verlauf, detail, konfig, vermerk = "" }) {
  const schichten = Array.isArray(detail) ? detail : [];
  const summe = verlauf?.summe || { n: 0, netMin: 0, grund: 0, zuschlagSum: 0, katBetrag: 0, brutto: 0 };
  const erste = schichten[0]?.date;
  const letzte = schichten[schichten.length - 1]?.date;
  const zeitraum = erste && letzte ? `${dateLabel(erste)} - ${dateLabel(letzte)}` : leer;

  return neuesDokument({
    titel: tt("Mitarbeiter-Verlauf"),
    untertitel: name,
    querformat: true,
    meta: [
      [tt("Mitarbeiter"), name],
      [tt("Zeitraum"), zeitraum],
      [tt("Ansicht"), tt(periodeLabel(periode))],
    ],
    dateiname: dateiName("Mitarbeiter-Verlauf", "pdf", `${name}-${periode}`),
    bloecke: [
      kpiBlock([
        { label: tt("Einsätze"), wert: String(summe.n || 0) },
        { label: tt("Netto-Stunden"), wert: exStundenDez(summe.netMin) },
        { label: tt("Grundlohn"), wert: exEuro(summe.grund) },
        { label: tt("Zuschläge"), wert: exEuro(summe.zuschlagSum) },
        { label: tt("Brutto-Summe"), wert: exEuro(summe.brutto) },
      ]),
      tabelleBlock({
        titel: tt("MITARBEITER-VERLAUF"),
        // n°225 : la colonne « Abw. bez. » (catégories payées, Grundlohn nu) —
        // sans elle, Grundlohn + Zuschläge n'expliquait plus le Gesamt.
        kopf: [tt("Zeitraum"), tt("Einsätze"), tt("Netto h"), tt("Grundlohn"), tt("Zuschläge"), tt("Abw. bez."), tt("Gesamt")],
        ausrichtung: ["l", "r", "r", "r", "r", "r", "r"],
        zeilen: (verlauf?.rows || []).map((g) => [
          g.titel, g.n, exStundenDez(g.netMin), exEuro(g.grund), exEuro(g.zuschlagSum), exEuro(g.katBetrag || 0), exEuro(g.brutto),
        ]),
        summe: [tt("Summe"), summe.n, exStundenDez(summe.netMin), exEuro(summe.grund), exEuro(summe.zuschlagSum), exEuro(summe.katBetrag || 0), exEuro(summe.brutto)],
      }),
      tabelleBlock({
        titel: tt("Schichten"),
        kopf: [tt("Datum"), tt("Baustelle"), tt("Funktion"), tt("Uhrzeit"), tt("Netto h"), tt("Satz"), tt("Grundlohn"), tt("Zuschläge"), tt("Gesamt")],
        ausrichtung: ["l", "l", "l", "c", "r", "r", "r", "l", "r"],
        zeilen: schichten.map((e) => [
          `${tt(DAYS_S[e.tag])} ${dateLabel(e.date)}`,
          `${e.baustelle || leer}${e.wirk?.label ? ` (${tt(e.wirk.label)})` : ""}`,
          e.funktion || leer,
          e.uhrzeit || leer,
          exStundenDez(e.L?.netMin),
          e.L?.rate ? exEuro(e.L.rate) : leer,
          exEuro(e.L?.grund),
          zuschlaegeText(e.L),
          exEuro(e.L?.brutto),
        ]),
        summe: [tt("Summe"), "", "", "", exStundenDez(summe.netMin), "", exEuro(summe.grund), exEuro(summe.zuschlagSum), exEuro(summe.brutto)],
      }),
      textBlock(
        tt("Grundlohn = Netto-Stunden × Stundensatz je Funktion · Zuschläge nach den Regeln. Storniert & unbezahlter Ausfall zählen nicht.") +
          (konfig?.nurBestaetigt ? ` ${tt("Es zählen nur bestätigte Stunden (grün).")}` : ""),
        "hinweis"
      ),
      // Décision 27 : la mention ne paraît que sur un document amputé —
      // « rien quand ils le sont tous ».
      ...(vermerk ? [textBlock(vermerk, "hinweis")] : []),
    ],
  });
}
