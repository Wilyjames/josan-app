// ============================================================
//  NACHTRAG — le document EXPORTABLE (n°108 : « oui il faut un document
//  exportable de l'app »). Gabarit premium de la maison (navy/or), avec
//  TOUS les numéros du n°107 : Kunde, Projekt-Nr, Share-ID, SAP,
//  A-Nummern — la Rechnung s'appuie dessus sans chercher.
// ============================================================
import { tt } from "../../i18n.js";
import { neuesDokument, tabelleBlock, textBlock, kpiBlock } from "../../lib/export/dokument.js";
import { exEuro, dateiName } from "../../lib/export/brand.js";

const oder = (x) => (x && String(x).trim()) || "—";

/** Le PDF d'UN Nachtrag — prêt à envoyer au Kunde. */
export function nachtragDokument({ projekt, nachtrag }) {
  const p = projekt || {}, n = nachtrag || {};
  return neuesDokument({
    titel: tt("Nachtrag") + " " + (n.nr || ""),
    untertitel: oder(p.titel || p.pnr),
    meta: [
      [tt("Kunde"), oder(p.kunde)],
      [tt("Projekt-Nr."), oder(p.pnr)],
      ...(p.shareId ? [["Share-ID", p.shareId]] : []),
      ...(p.sap ? [["SAP-Nr.", p.sap]] : []),
      [tt("A-Nummern"), oder((p.anrs || []).join(", "))],
      [tt("Zeitraum"), `${oder(p.zeitraum && p.zeitraum.von)} – ${oder(p.zeitraum && p.zeitraum.bis)}`],
      [tt("Status"), oder(n.status)],
    ],
    dateiname: dateiName("Nachtrag", "pdf", `${oder(p.pnr)}-${n.nr || ""}`),
    bloecke: [
      kpiBlock([
        { label: tt("Nachtrag"), wert: n.nr || "—" },
        { label: tt("Menge"), wert: `${n.menge || 0} ${n.einheit || ""}`.trim() },
        { label: tt("Betrag"), wert: exEuro(n.betrag || 0) },
      ]),
      tabelleBlock({
        titel: tt("POSITION"),
        kopf: [tt("Art"), tt("Betreff"), tt("Menge"), tt("Betrag")],
        ausrichtung: ["l", "l", "r", "r"],
        zeilen: [[n.typLabel || n.typ || "—", n.betreff || "—",
          `${n.menge || 0} ${n.einheit || ""}`.trim(), exEuro(n.betrag || 0)]],
        summe: [tt("Summe"), "", "", exEuro(n.betrag || 0)],
      }),
      textBlock((tt("Begründung") + ": " + oder(n.begruendung)), "hinweis"),
      textBlock(tt("Automatisch erkannt und von Hand geprüft — Josan Cockpit dokumentiert Menge, Zeitraum und Nachweis lückenlos."), "hinweis"),
    ],
  });
}

/** L'export du PROJET — la vue Soll/Ist par période, pour le Kunde ou la GF. */
export function projektDokument({ projekt, ist, budget, ansicht = "kw" }) {
  const p = projekt || {};
  const reihen = ((ist && ist.perioden && ist.perioden[ansicht]) || []).map((z) => [
    z.label, z.schichten, z.stunden.toFixed(2), exEuro(z.verbraucht),
  ]);
  return neuesDokument({
    titel: tt("Projekt") + " — " + oder(p.titel || p.pnr),
    untertitel: oder(p.kunde),
    meta: [
      [tt("Projekt-Nr."), oder(p.pnr)],
      ...(p.shareId ? [["Share-ID", p.shareId]] : []),
      ...(p.sap ? [["SAP-Nr.", p.sap]] : []),
      [tt("A-Nummern"), oder((p.anrs || []).join(", "))],
    ],
    dateiname: dateiName("Projekt", "pdf", oder(p.pnr)),
    bloecke: [
      kpiBlock([
        { label: tt("Budget"), wert: exEuro(budget.gesamt) },
        { label: tt("Verbraucht"), wert: exEuro(budget.verbraucht) },
        { label: tt("Rest"), wert: exEuro(budget.rest) },
        { label: tt("Schichten"), wert: String((ist && ist.schichten) || 0) },
        { label: tt("Stunden"), wert: ((ist && ist.gesamtStunden) || 0).toFixed(2) },
      ]),
      tabelleBlock({
        titel: ansicht === "kw" ? "KW" : ansicht === "monat" ? tt("MONAT") : tt("JAHR"),
        kopf: [tt("Zeitraum"), tt("Schichten"), tt("Stunden"), tt("Verbraucht")],
        ausrichtung: ["l", "r", "r", "r"],
        zeilen: reihen,
        summe: [tt("Summe"), (ist && ist.schichten) || 0,
          ((ist && ist.gesamtStunden) || 0).toFixed(2), exEuro((ist && ist.verbraucht) || 0)],
      }),
    ],
  });
}
