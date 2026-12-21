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
import { periodeLabel, stundenDez, stundenDezSumme } from "./logic.js";
import { aufstockungAn, aufstockungSumme, mitAufstockung } from "./aufstockungSpalte.js"; import { LOHN_BRUTTO_HINWEIS, bruttoHinweisAn } from "./bruttoHinweis.js";   // P24 (lohn:brutto_hinweis)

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
  // R3.3 : la colonne du plancher de 8 h, seulement quand une période en porte.
  const reihen = verlauf?.rows || []; const c0 = (x) => Math.round((+x || 0) * 100) / 100;
  const miAn = aufstockungAn(reihen); const azkAn = reihen.some((g) => g && +g.azkAuszahlung); const azkNach = miAn ? 6 : 5; const azkSumme = c0(reihen.reduce((s, g) => s + (+(g && g.azkAuszahlung) || 0), 0)); const agAn = reihen.some((g) => g && +g.ausgleich), agNach = azkNach + (azkAn ? 1 : 0), agSumme = c0(reihen.reduce((s, g) => s + (+(g && g.ausgleich) || 0), 0));   /* LOT K 5 : la colonne « Ausgleich Vormonat » (dans le Gesamt), seulement quand la période en porte */   // paie A4 : la colonne « AZK-Geld » (dans le Gesamt), seulement quand la période en porte — posée juste avant le Gesamt qu'elle explique
  // R3.3 : la Summe de la table des Schichten est celle des Schichten MONTRÉES
  // (le total du Verlauf porte aussi le plancher et les absences payées, qui
  // n'ont pas de ligne ici — et peut couvrir une autre période).
  const c = (x) => Math.round((+x || 0) * 100) / 100;   // la cellule telle qu'imprimée, au centime
  const sch = schichten.reduce((a, e) => ({ netMin: a.netMin + (+e.L?.netMin || 0), grund: c(a.grund + c(e.L?.grund)),
    zu: c(a.zu + c(e.L?.zuschlaege?.sum)), brutto: c(a.brutto + c(e.L?.brutto)) }), { netMin: 0, grund: 0, zu: 0, brutto: 0 });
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
      [tt("Ansicht"), tt(periodeLabel(periode))], ...(bruttoHinweisAn() ? [[tt("Hinweis"), tt(LOHN_BRUTTO_HINWEIS)]] : []),   // P24 (K18.25) : AUS = la ligne d'avant
    ],
    dateiname: dateiName("Mitarbeiter-Verlauf", "pdf", `${name}-${periode}`),
    bloecke: [
      kpiBlock([
        { label: tt("Einsätze"), wert: String(summe.n || 0) },
        { label: tt("Netto-Stunden"), wert: exStundenDez(stundenDezSumme(reihen) * 60) },   // LOT K 4 · D-a : les heures du Stundenzettel (par Schicht, puis sommées)
        { label: tt("Grundlohn"), wert: exEuro(summe.grund) },
        { label: tt("Zuschläge"), wert: exEuro(summe.zuschlagSum) },
        ...(miAn ? [{ label: tt("Aufstockung 8 h"), wert: exEuro(aufstockungSumme(reihen)) }] : []),
        { label: tt("Brutto-Summe"), wert: exEuro(summe.brutto) },
      ]),
      tabelleBlock({
        titel: tt("MITARBEITER-VERLAUF"),
        // n°225 : la colonne « Abw. bez. » (catégories payées, Grundlohn nu) —
        // sans elle, Grundlohn + Zuschläge n'expliquait plus le Gesamt.
        kopf: mitAufstockung(mitAufstockung(mitAufstockung([tt("Zeitraum"), tt("Einsätze"), tt("Netto h"), tt("Grundlohn"), tt("Zuschläge"), tt("Abw. bez."), tt("Gesamt")], miAn, tt("Aufstockung 8 h")), azkAn, tt("AZK-Geld"), azkNach), agAn, tt("Ausgleich Vormonat"), agNach),
        ausrichtung: mitAufstockung(mitAufstockung(mitAufstockung(["l", "r", "r", "r", "r", "r", "r"], miAn, "r"), azkAn, "r", azkNach), agAn, "r", agNach),
        zeilen: reihen.map((g) => mitAufstockung(mitAufstockung(mitAufstockung([
          g.titel, g.n, exStundenDez(stundenDez(g) * 60), exEuro(g.grund), exEuro(g.zuschlagSum), exEuro(g.katBetrag || 0), exEuro(g.brutto),
        ], miAn, exEuro(g.mindest || 0)), azkAn, exEuro(g.azkAuszahlung || 0), azkNach), agAn, exEuro(g.ausgleich || 0), agNach)),
        summe: mitAufstockung(mitAufstockung(mitAufstockung([tt("Summe"), summe.n, exStundenDez(stundenDezSumme(reihen) * 60), exEuro(summe.grund), exEuro(summe.zuschlagSum), exEuro(summe.katBetrag || 0), exEuro(summe.brutto)], miAn, exEuro(aufstockungSumme(reihen))), azkAn, exEuro(azkSumme), azkNach), agAn, exEuro(agSumme), agNach),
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
        summe: [tt("Summe"), "", "", "", exStundenDez(stundenDezSumme(schichten.map((e) => ({ netMin: +e.L?.netMin || 0 }))) * 60), "", exEuro(sch.grund), exEuro(sch.zu), exEuro(sch.brutto)],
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
