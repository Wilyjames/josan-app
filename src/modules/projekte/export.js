// ============================================================
//  NACHTRAG — le document EXPORTABLE (n°108 : « oui il faut un document
//  exportable de l'app »). Gabarit premium de la maison (navy/or), avec
//  TOUS les numéros du n°107 : Kunde, Projekt-Nr, Share-ID, SAP,
//  A-Nummern — la Rechnung s'appuie dessus sans chercher.
// ============================================================
import { tt } from "../../i18n.js";
import { neuesDokument, tabelleBlock, textBlock, kpiBlock } from "../../lib/export/dokument.js";
import { exEuro, exZahl, dateiName } from "../../lib/export/brand.js";
// 30.10.2026 · QCM K21.13 — le Nachweis du Nachtrag, lu par la MEME fonction
// que la porte et l'écran : le document ne compte pas une seconde fois.
import { nachtragNachweis } from "./nachtrag.js";

const oder = (x) => (x && String(x).trim()) || "—";
// R34 (27.10.2026) : un document remis au Kunde parle allemand — « 01.10.2026 »
// et « 12,50 », jamais l'ISO brut ni le point décimal.
const tagDe = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : oder(x); };
const mengeDe = (x) => (Number(x) || 0).toLocaleString("de-DE", { maximumFractionDigits: 2 });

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
      [tt("Zeitraum"), `${tagDe(p.zeitraum && p.zeitraum.von)} – ${tagDe(p.zeitraum && p.zeitraum.bis)}`],
      [tt("Status"), oder(n.status)],
    ],
    dateiname: dateiName("Nachtrag", "pdf", `${oder(p.pnr)}-${n.nr || ""}`),
    bloecke: [
      kpiBlock([
        { label: tt("Nachtrag"), wert: n.nr || "—" },
        { label: tt("Menge"), wert: `${mengeDe(n.menge)} ${n.einheit || ""}`.trim() },
        { label: tt("Betrag"), wert: exEuro(n.betrag || 0) },
      ]),
      tabelleBlock({
        titel: tt("POSITION"),
        kopf: [tt("Art"), tt("Betreff"), tt("Menge"), tt("Betrag")],
        ausrichtung: ["l", "l", "r", "r"],
        zeilen: [[n.typLabel || n.typ || "—", n.betreff || "—",
          `${mengeDe(n.menge)} ${n.einheit || ""}`.trim(), exEuro(n.betrag || 0)]],
        summe: [tt("Summe"), "", "", exEuro(n.betrag || 0)],
      }),
      textBlock((tt("Begründung") + ": " + oder(n.begruendung)), "hinweis"),
      // ============================================================
      //  30.10.2026 · QCM K21.13 — LA PHRASE NE PROMET QUE CE QUE LE DOSSIER
      //  PORTE. Elle était écrite en dur : « dokumentiert Menge, Zeitraum und
      //  Nachweis lückenlos » partait au CLIENT même quand le Nachtrag n'avait
      //  ni pièce, ni Einsatz, ni Leistungsnachweis (Audit 25 #7) — une
      //  affirmation vraie du logiciel, fausse du dossier. Avec un Nachweis,
      //  le document le NOMME (combien de pièces, combien d'Einsätze, combien
      //  de LN) ; sans lui, il dit ce qui manque, au lieu de le taire.
      // ============================================================
      textBlock(nachweisSatz(n), "hinweis"),
    ],
  });
}

/** K21.13 — la phrase du document, mesurée sur le dossier et jamais promise
 *  d'avance. Les trois comptes sont ceux de `nachtragNachweis`. */
function nachweisSatz(n) {
  const nw = nachtragNachweis(n);
  if (!nw.anzahl)
    return tt("Automatisch erkannt und von Hand geprüft — Menge und Zeitraum sind dokumentiert. Nachweis: noch keiner angehängt (keine Datei, kein Einsatz, kein Leistungsnachweis).");
  const teile = [];
  if (nw.dateien.length) teile.push(`${nw.dateien.length} ${tt("Anlage(n)")}`);
  if (nw.einsaetze.length) teile.push(`${nw.einsaetze.length} ${tt("Einsatz/Einsätze")}`);
  if (nw.lnIds.length) teile.push(`${nw.lnIds.length} ${tt("Leistungsnachweis(e)")}`);
  return tt("Automatisch erkannt und von Hand geprüft — Josan Cockpit dokumentiert Menge, Zeitraum und Nachweis.")
    + " " + tt("Nachweis") + ": " + teile.join(" · ") + ".";
}

/** L'export du PROJET — la vue Soll/Ist par période, pour le Kunde ou la GF. */
export function projektDokument({ projekt, ist, budget, ansicht = "kw" }) {
  const p = projekt || {};
  const reihen = ((ist && ist.perioden && ist.perioden[ansicht]) || []).map((z) => [
    z.label, z.schichten, exZahl(z.stunden, 2), exEuro(z.verbraucht),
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
        { label: tt("Stunden"), wert: exZahl((ist && ist.gesamtStunden) || 0, 2) },
      ]),
      tabelleBlock({
        titel: ansicht === "kw" ? "KW" : ansicht === "monat" ? tt("MONAT") : tt("JAHR"),
        kopf: [tt("Zeitraum"), tt("Schichten"), tt("Stunden"), tt("Verbraucht")],
        ausrichtung: ["l", "r", "r", "r"],
        zeilen: reihen,
        summe: [tt("Summe"), (ist && ist.schichten) || 0,
          exZahl((ist && ist.gesamtStunden) || 0, 2), exEuro((ist && ist.verbraucht) || 0)],
      }),
    ],
  });
}
