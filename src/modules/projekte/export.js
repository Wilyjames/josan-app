// ============================================================
//  NACHTRAG — le document EXPORTABLE (n°108 : « oui il faut un document
//  exportable de l'app »). Gabarit premium de la maison (navy/or), avec
//  TOUS les numéros du n°107 : Kunde, Projekt-Nr, Share-ID, SAP,
//  A-Nummern — la Rechnung s'appuie dessus sans chercher.
// ============================================================
import { tt } from "../../i18n.js"; import { standardSatzText } from "../standardwerte/katalog.js";
import { neuesDokument, tabelleBlock, textBlock, kpiBlock } from "../../lib/export/dokument.js";
import { exEuro, exZahl, dateiName } from "../../lib/export/brand.js";
import { betreffAnzeige } from "./kandidatenGruppen.js"; import { preisLueckeText } from "./preisLuecke.js"; import { NACHTRAG_STATUS_WORT, NACHTRAG_ZAHLUNG_SCHALTER, nachtragNachweis } from "./nachtrag.js"; import { schalterAn } from "../../data/backendFlag.js"; export const P16_SCHALTER = "projekte:pdf-ohne-namen";   // revue 11.11 (P-16) : read_from[...] = "an" ; absent = AUS (le PDF d'avant)

const oder = (x) => (x && String(x).trim()) || "—"; const clean = (x) => (x == null ? "" : String(x).trim()); const nameVon = (p) => [p && p.pnr, p && p.titel, p && (p.anrs || [])[0]].map(clean).find(Boolean) || "";   // revue 11.11 (P079-06) : le NOM du fichier dit quel projet — jamais « — »
// R34 (27.10.2026) : un document remis au Kunde parle allemand — « 01.10.2026 »
// et « 12,50 », jamais l'ISO brut ni le point décimal.
const tagDe = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : oder(x); };
/** P1 23.12 : un Nachtrag sans prix ne part pas au Kunde avec « 0,00 € ». */ const betragKunde = (n) => (+n.betrag > 0 ? exEuro(n.betrag) : tt("noch nicht beziffert")); const mengeDe = (x) => (Number(x) || 0).toLocaleString("de-DE", { maximumFractionDigits: 2 }); const betreffKunde = (n) => { const b = clean(n && n.betreff); if (!b || (n.typ !== "zeitraum" && n.typ !== "ausfall")) return b || "—"; const [kopf, ...rest] = b.split(" — "); const teile = kopf.split(" · "); if (teile.length >= 3) teile.splice(2, 1); if (/^\d{4}-\d{2}-\d{2}$/.test(teile[0])) teile[0] = tagDe(teile[0]); return [teile.join(" · "), ...rest].join(" — "); };   // revue 11.11 (P-16, TRANCHÉ) : au Kunde, le jour en allemand et PAS le nom du salarié — le Betreff enregistré (clé anti-doublon) ne change pas

/** Le PDF d'UN Nachtrag — prêt à envoyer au Kunde. */
export function nachtragDokument({ projekt, nachtrag, ohneNamen = schalterAn(P16_SCHALTER) }) {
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
      // AUD-D14-008 (04.11.2026) : « Status: eingereicht » — la clé technique ; le PDF client dit le mot.
      [tt("Status"), NACHTRAG_STATUS_WORT[n.status] ? tt(NACHTRAG_STATUS_WORT[n.status]) : oder(n.status)],
    ],
    dateiname: dateiName("Nachtrag", "pdf", [nameVon(p), clean(n.nr)].filter(Boolean).join("-")),
    bloecke: [
      kpiBlock([
        { label: tt("Nachtrag"), wert: n.nr || "—" },
        { label: tt("Menge"), wert: `${mengeDe(n.menge)} ${n.einheit || ""}`.trim() },
        { label: tt("Betrag"), wert: betragKunde(n) },
        ...(n.betragBeantragt != null && +n.betragBeantragt !== +(n.betrag || 0) ? [{ label: tt("Beantragt"), wert: exEuro(n.betragBeantragt) }] : []),   // M10-B3 (04.12) : accord partiel — le montant demandé, à part
      ]),
      tabelleBlock({
        titel: tt("POSITION"),
        kopf: [tt("Art"), tt("Betreff"), tt("Menge"), tt("Betrag")],
        ausrichtung: ["l", "l", "r", "r"],
        zeilen: [[n.typLabel || n.typ || "—", betreffAnzeige(ohneNamen ? betreffKunde(n) : n.betreff) || "—",
          `${mengeDe(n.menge)} ${n.einheit || ""}`.trim(), betragKunde(n)]],
        summe: [tt("Summe"), "", "", betragKunde(n)],
      }),
      textBlock((tt("Begründung") + ": " + oder(n.begruendung)), "hinweis"),
      // AUD-D14-008 : « automatisch erkannt » n'est vrai que pour un candidat de la machine (typ ≠ frei).
      textBlock(n.typ === "frei" || !n.typ
        ? (schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) ? nachweisSatzPn08(n, "Von Hand erfasst") : tt("Von Hand erfasst — Josan Cockpit dokumentiert Menge, Zeitraum und Nachweis lückenlos."))   /* PN-08 (K21.13) : AN = la phrase ne promet que ce que le dossier porte */
        : (schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) ? nachweisSatzPn08(n, "Automatisch erkannt und von Hand geprüft") : tt("Automatisch erkannt und von Hand geprüft — Josan Cockpit dokumentiert Menge, Zeitraum und Nachweis lückenlos.")), "hinweis"),
    ],
  });
}

/** L'export du PROJET — la vue Soll/Ist par période, pour le Kunde ou la GF. */
export function projektDokument({ projekt, ist, budget, ansicht = "kw" }) {
  const p = projekt || {};
  const reihen = ((ist && ist.perioden && ist.perioden[ansicht]) || []).map((z) => [
    z.label, z.schichten, exZahl(z.stunden, 2), budget && budget.ohnePreis ? "—" : exEuro(z.verbraucht),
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
    dateiname: dateiName("Projekt", "pdf", nameVon(p)),
    bloecke: [
      kpiBlock([
        { label: tt("Budget"), wert: exEuro(budget.gesamt) },
        { label: tt("Verbraucht"), wert: budget.ohnePreis ? "—" : exEuro(budget.verbraucht) },   // M10-B3 (04.12) : sans prix, le PDF se tait comme l'écran (AUD-D14-002)
        { label: tt("Rest"), wert: budget.ohnePreis ? "—" : exEuro(budget.rest) },
        { label: tt("Schichten"), wert: String((ist && ist.schichten) || 0) },
        { label: tt("Stunden"), wert: exZahl((ist && ist.gesamtStunden) || 0, 2) },
      ]),
      tabelleBlock({
        titel: ansicht === "kw" ? "KW" : ansicht === "monat" ? tt("MONAT") : tt("JAHR"),
        kopf: [tt("Zeitraum"), tt("Schichten"), tt("Stunden"), tt("Verbraucht")],
        ausrichtung: ["l", "r", "r", "r"],
        zeilen: reihen,
        summe: [tt("Summe"), (ist && ist.schichten) || 0,
          exZahl((ist && ist.gesamtStunden) || 0, 2), budget && budget.ohnePreis ? "—" : exEuro((ist && ist.verbraucht) || 0)],
      }),
      ...(budget && budget.standard ? [textBlock(standardSatzText(budget.standard), "hinweis")] : []),
      ...(budget && budget.ohnePreis ? [textBlock(tt("Kein Preis hinterlegt — Budgetverbrauch nicht messbar"), "hinweis")] : []), ...(preisLueckeText(budget) ? [textBlock(preisLueckeText(budget), "hinweis")] : []),   // P1 23.12
      ...(ist && ist.korrigiert ? [textBlock(tt(schalterAn("projekte:ist_korrektur_perioden") ? "Das Ist wurde von Hand korrigiert — Summe, Budget und Zeilen folgen der Korrektur (verteilt nach den Stunden im Plan)." : "Das Ist wurde von Hand korrigiert — Summe und Budget folgen der Korrektur; die Zeilen zeigen den Plan."), "hinweis")] : []),   // m1/ba-04 (revue F7) : la phrase de l'écran — sans elle, Summe ≠ lignes sans explication
    ],
  });
}

// ============================================================
//  T51 · W5 (M1.ba-01, 12.11.2026) — LE NT-ANTRAG, document EXPORTABLE (feuille « NT-Antrag »).
//  Plan : docs/T51-W5-PLAN.md §3 ; décisions M1 10:04Z (§8-1, §8-2) ; E10, E11 du propriétaire (M1 10:58Z).
//  Paysage ; en-tête Vertrag + Los ; KPI M8–M12 ; TOUTES les lignes du LV du Los, « ▶ » sur les demandées ;
//  NETTO, MwSt, BRUTTO ; note B34 ; signatures. Aucune donnée de personne. En fin de fichier : export.js est cité
//  par numéro de ligne. Sous read_from["projekte:nachtrag_tracker"] = "an" seulement (l'appelant, TrackerAntrag).
// ============================================================
import { FIRMA } from "../../lib/export/brand.js";
import { ntAntrag, NT_ANTRAG_NULL_TEXT } from "./ntAntrag.js";

const pctDe = (x) => (x == null || !Number.isFinite(+x) ? "–" : `${(Math.round(+x * 1000) / 10).toFixed(1).replace(".", ",")} %`);
const vonBis = (z) => `${tagDe(z && z.von)} – ${tagDe(z && z.bis)}`;

/** Le PDF du NT-Antrag d'UN Los, depuis `ntAntrag(...)`. */
export function ntAntragDokument({ projekt, antrag }) {
  const a = antrag || {}, k = a.kopf || {}, b = a.budget || {}, s = a.summen || {};
  const entwurf = k.datumVorlaeufig !== false;
  return neuesDokument({
    titel: tt("Nachtrags-Antrag") + (entwurf ? " — " + tt("Entwurf") : ""),
    untertitel: tt("Mengenermittlung Nachtrag") + " · " + tt("Los") + " " + oder(k.projektNr),
    querformat: true,
    meta: [
      [tt("Auftraggeber"), oder(k.auftraggeber)],
      [tt("Vergabe-Nr."), oder(k.vergabeNr)],
      [tt("Maßnahme"), oder(k.massnahme)],
      [tt("Projekt-Nr."), oder(k.projektNr)],
      [tt("Projekt"), oder(k.projekt)],
      [tt("Bestell-Nr."), oder(k.bestellNr)],
      [tt("Zeitraum"), vonBis(k.zeitraum)],
      [tt("Nachtrag-Nr."), oder(k.nachtragNr)],
      ...(clean(k.nrKunde) ? [[tt("Nr. beim Auftraggeber"), clean(k.nrKunde)]] : []),
      [tt("Datum"), tagDe(k.datum) + (entwurf ? " (" + tt("Entwurf") + ")" : "")],
    ],
    dateiname: dateiName("Nachtragsantrag", "pdf", [...new Set([nameVon(projekt), clean(k.projektNr), clean(k.nachtragNr)].filter(Boolean))].join("-")),
    bloecke: [
      kpiBlock([
        { label: tt("Budget bisher netto"), wert: exEuro(b.bisher || 0) },
        { label: tt("Rest Budget netto"), wert: exEuro(b.rest || 0) },
        { label: tt("% Rest Budget"), wert: pctDe(b.restAnteil) },
        { label: tt("Budget-Status"), wert: oder(b.status) },
        { label: tt("Budget neu (mit NT) netto"), wert: exEuro(b.neu || 0) },
      ]),
      tabelleBlock({
        titel: tt("MENGENERMITTLUNG"),
        kopf: [tt("Position"), tt("Kurztext"), tt("Preis €"), tt("Menge gesamt"), tt("bezahlt"), tt("Rest"), tt("% Rest"), tt("Status"), tt("Vorschlag"), tt("Menge NT"), tt("Betrag NT netto")],
        ausrichtung: ["l", "l", "r", "r", "r", "r", "r", "l", "r", "r", "r"],
        zeilen: (a.zeilen || []).map((z) => [(z.beantragt ? "▶ " : "") + z.nr, oder(z.kurztext), exEuro(z.preis), mengeDe(z.soll), mengeDe(z.ist), mengeDe(z.rest),
          pctDe(z.restAnteil), oder(z.status), mengeDe(z.vorschlag), z.refus ? tt(NT_ANTRAG_NULL_TEXT) : mengeDe(z.antrag), exEuro(z.betrag)]),
        summe: [tt("NACHTRAG NETTO"), "", "", "", "", "", "", "", "", "", exEuro(s.netto || 0)],
      }),
      tabelleBlock({
        kopf: [tt("Summe"), tt("Betrag")],
        ausrichtung: ["l", "r"],
        zeilen: [[tt("NACHTRAG NETTO"), exEuro(s.netto || 0)], [tt("MwSt") + " " + pctDe(s.mwstSatz), exEuro(s.mwst || 0)], [tt("NACHTRAG BRUTTO"), exEuro(s.brutto || 0)]],
      }),
      textBlock(tt(a.hinweis || ""), "hinweis"), ...((a.zeilen || []).some((z) => z.beantragt) ? [textBlock(tt("▶ = mit diesem Antrag beantragt"), "hinweis")] : []),
      tabelleBlock({ kopf: [tt("Ort, Datum"), tt("Auftragnehmer") + " (" + FIRMA.name + ")", tt("Auftraggeber")], ausrichtung: ["l", "l", "l"], zeilen: [["", "", ""]], zeilenHoehe: 48 }),
    ],
  });
}

/**
 * Génère le PDF : un Nachtrag ENREGISTRÉ fige d'abord sa date (E11 : le premier PDF, une fois — antragDatumFestschreiben) ;
 * un brouillon pas encore au registre n'a rien où la figer : il porte le jour présent et « Entwurf ».
 * `festschreiben` : la porte (par défaut projekteRepository.antragDatumFestschreiben, chargée à l'appel).
 */
export async function ntAntragPdf(eingang, { akteur = "", festschreiben = null } = {}) {
  const e = eingang || {}; let nachtrag = e.nachtrag || null;
  if (nachtrag && nachtrag.id && !clean(nachtrag.antragDatum)) {
    const tor = festschreiben || (await import("./repository.js")).projekteRepository.antragDatumFestschreiben;
    nachtrag = (await tor(nachtrag.id, clean(e.heute).slice(0, 10), akteur)) || nachtrag;
  }
  return ntAntragDokument({ projekt: e.projekt, antrag: ntAntrag({ ...e, nachtrag }) });
}

// ============================================================
//  PN-08 (train 41, couloir C3b, 14.11.2026) — QCM K21.13 / Audit 25 #7 : « dokumentiert … Nachweis
//  lückenlos » partait au Kunde même sans pièce, sans Einsatz, sans Leistungsnachweis. AN
//  (projekte:nachtrag_zahlung) : avec un Nachweis, le document le NOMME (combien de chaque) ; sans lui,
//  il dit ce qui manque. Les comptes sont ceux de `nachtragNachweis` (la carte lit la même fonction).
//  Source feat/qcm-g1 @8297f28d0c (nachweisSatz). AUS : la phrase d'avant, inchangée.
// ============================================================
function nachweisSatzPn08(n, kopf) {
  const nw = nachtragNachweis(n);
  if (!nw.anzahl)
    return tt(kopf) + " — " + tt("Menge und Zeitraum sind dokumentiert. Nachweis: noch keiner angehängt (keine Datei, kein Einsatz, kein Leistungsnachweis).");
  const teile = [];
  if (nw.dateien.length) teile.push(`${nw.dateien.length} ${tt("Anlage(n)")}`);
  if (nw.einsaetze.length) teile.push(`${nw.einsaetze.length} ${tt("Einsatz/Einsätze")}`);
  if (nw.lnIds.length) teile.push(`${nw.lnIds.length} ${tt("Leistungsnachweis(e)")}`);
  return tt(kopf) + " — " + tt("Josan Cockpit dokumentiert Menge, Zeitraum und Nachweis.") + " " + tt("Nachweis") + ": " + teile.join(" · ") + ".";
}
