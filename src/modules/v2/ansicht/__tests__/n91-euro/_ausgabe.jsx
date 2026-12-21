// N91 · die Ausgabe der fünf Orte mit €-Beträgen (ohne Paie). Dieselbe Funktion läuft auf dem Stand VOR dem Lot (Gold) und auf dem Lot.
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { Krise1640 } from "../../krise/Krise1640.jsx";
import { KriseBelastung } from "../../krise/KriseBelastung.jsx";
import { PlaeneNebeneinander } from "../../zwilling/V2Zwilling.jsx";
import { RechnungenEcht } from "../../rechnungen/RechnungenEcht.jsx";
import { vergleichRechnen } from "../../vergleich.js";

export const RECHNUNG = { recht: true, gelesen: true, quellen: { rechnungen: "gelesen" }, zahlungen: "Zahlungen: —", zahlungsHinweise: [], bezahltHinweise: [],
  ergebnis: { rechnungen: [{ rechnungId: "R-1", brutto: 1234.5, gutschrift: 100, netto: 1134.5 }, { rechnungId: "R-2", brutto: 480, gutschrift: 0, netto: 480 }, { rechnungId: "R-3", brutto: null, gutschrift: null, netto: null }],
    dienste: [{ dienstId: "Baustelle B1 · Rechnung R-1", netto: 1134.5 }], hinweise: [] } };

export function ausgabe() {
  const strip = (s) => s.replace(/[ \t\r\n]+/g, " ");
  const krisen = ["ea-weg", "s1-weg"].map((s) => strip(r(h(KriseBelastung, { start: s }))));
  return {
    krise1640: strip(r(h(Krise1640))),
    belastung: krisen,
    plaene: strip(r(h(PlaeneNebeneinander))),
    rechnungen: strip(r(h(RechnungenEcht, { r: RECHNUNG }))),
    vergleich: JSON.parse(JSON.stringify(vergleichRechnen(["P0", "P1", "P2"]).varianten.map((v) => ({ id: v.id, kosten: v.kosten, total: v.total })))),
  };
}
