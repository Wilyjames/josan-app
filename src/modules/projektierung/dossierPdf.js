// ============================================================
//  PROJEKTIERUNG · LE DOSSIER COMPLET EN UN PDF
//
//  Demande du propriétaire (16.11.2026) : tout le dossier, « tous les
//  dessins », dans un seul PDF. Dans l'ordre :
//
//    page de garde · Tabelle 3.1 · Projektierungsblätter · Warnsystem ·
//    Feste Absperrung · weitere Projektierungen · Lagepläne · Lf ·
//    parties ajoutées par l'intégrateur · Hinweise et Quittungen ·
//    Rechenregeln · signatures
//
//  Ce fichier ASSEMBLE et ne recode rien : les feuilles existantes sortent
//  de leurs fabricants (`blattPdf`, `weiterePdf`, `blattLfPdf`) et leurs pages
//  sont recopiées telles quelles (copyPages) — une feuille contrôlée n'est
//  pas retouchée, elle ne reçoit donc pas de pied de page. Les pages que le
//  dossier fabrique lui-même (dossierPdfTeile.js, lageplanPdf.js) portent
//  « Seite x von y », comptée sur le document entier.
//
//  Le PDF du Sicherungsplan n'est jamais gardé : `planBytes` peut manquer,
//  les Lagepläne sortent alors sans fond et le disent.
//
//  `zusatzTeile` : des parties que d'autres fichiers fabriquent
//  (`[{ titel, seiten: async (pdfLib) => Uint8Array | PDFDocument }]`) ;
//  l'intégrateur les remplit, rien n'est importé en dur ici. Une partie qui
//  échoue est signalée et laissée de côté : le dossier sort quand même.
//
//  pdf-lib est REÇU en paramètre, comme dans blatt.js.
// ============================================================
import { blattPdf } from "./blatt.js";
import { blattLfPdf } from "./blattLf.js";
import { seitenVon, weiterePdf } from "./blattWeitere.js";
import { ausgabeStatus, blattOptionen, modellMitKorrekturen, planVon } from "./dossier.js";
import { STATUS_VOLLSTAENDIG, istEntwurf } from "./ausgabeStatus.js";
import { berlinDatum, berlinZeit } from "../../lib/dates.js";
import { lageplanPdfWahl } from "./lageplanWahl.js";
import { lageplanAnlage } from "./blattLageplan.js";
import { materialGesamt } from "./bedarfGesamt.js";
import {
  W, deckblattSeiten, elementeZeichnen, festeAbsperrungSeiten, fussElemente, hinweisSeiten, regelSeiten, schriftenLaden, tabelle31Seiten,
  unterschriftSeiten, warnsystemSeiten, weitereSeiten, bedarfSeiten,
} from "./dossierPdfTeile.js";
import { bedarfVon as personalVon } from "./besetzung.js";

export const TEIL = Object.freeze({
  DECKBLATT: "deckblatt", TABELLE31: "tabelle31", BLAETTER: "blaetter", WARNSYSTEM: "warnsystem", BEDARF: "bedarf", FESTE_ABSPERRUNG: "festeAbsperrung",
  WEITERE: "weitere", LAGEPLAENE: "lageplaene", LF: "lf", ZUSATZ: "zusatz", HINWEISE: "hinweise", REGELN: "regeln", UNTERSCHRIFTEN: "unterschriften",
});
/** Les parties, dans l'ordre du document, avec le titre du sommaire. */
export const DOSSIER_TEILE = Object.freeze([
  [TEIL.DECKBLATT, "Deckblatt"], [TEIL.TABELLE31, "Tabelle 3.1 · Annäherungsstrecken"], [TEIL.BLAETTER, "Projektierungsblätter"],
  [TEIL.WARNSYSTEM, "Warnsystem und Stückliste"], [TEIL.BEDARF, "Material- und Personalbedarf"], [TEIL.FESTE_ABSPERRUNG, "Feste Absperrung"], [TEIL.WEITERE, "Weitere Projektierungen"],
  [TEIL.LAGEPLAENE, "Lagepläne"], [TEIL.LF, "Lf-Signalisierung"], [TEIL.ZUSATZ, "Weitere Anlagen"], [TEIL.HINWEISE, "Hinweise und Quittungen"],
  [TEIL.REGELN, "Rechenregeln und Quellen"], [TEIL.UNTERSCHRIFTEN, "Unterschriften"],
]);
/** Pourquoi une partie manque : dit sur la page de garde et à côté de la case à cocher. */
export const TEIL_GRUND = Object.freeze({
  ABGEWAEHLT: "nicht ausgewählt",
  [TEIL.TABELLE31]: "der Plan nennt kein Gleis",
  [TEIL.BLAETTER]: "für diesen Plan gibt es kein Projektierungsblatt",
  [TEIL.WARNSYSTEM]: "kein Blatt mit Warnsystem",
  [TEIL.FESTE_ABSPERRUNG]: "keine Feste Absperrung im Plan",
  FA_ABSCHNITT1: "im Plan vorhanden: Auf- und Abbau über ihren eigenen Abschnitt 1",
  [TEIL.WEITERE]: "keine weiteren Projektierungen",
  [TEIL.LAGEPLAENE]: "keine Zeichnung im Dossier",
  [TEIL.LF]: "keine Lf-Signalisierung übergeben",
  [TEIL.ZUSATZ]: "keine weiteren Anlagen übergeben",
  FEHLER: "konnte nicht erzeugt werden",
});

const istWarnsystem = (b) => b.blattArt === "warnsystem";

/**
 * Ce que ce dossier peut sortir : pour chaque partie, si elle existe.
 * @param {{dossier:object, plan:object, lf?:object, zusatzTeile?:Array}} eingabe
 * @returns {Array<{teil:string, titel:string, vorhanden:boolean, grund:string|null}>}
 */
export function teileVon(eingabe) {
  const { dossier, plan } = eingabe;
  const blaetter = (plan && plan.blaetter) || [];
  const weitere = (plan && plan.weitere) || {};
  const da = {
    [TEIL.DECKBLATT]: true,
    [TEIL.TABELLE31]: Boolean(plan) && (plan.tabelle31 || []).length > 0,
    [TEIL.BLAETTER]: blaetter.length > 0,
    [TEIL.WARNSYSTEM]: blaetter.some(istWarnsystem),
    [TEIL.BEDARF]: Boolean(plan),
    [TEIL.FESTE_ABSPERRUNG]: Boolean(plan) && (plan.festeAbsperrungen || []).length > 0,
    [TEIL.WEITERE]: (weitere.anwendbar || []).some((x) => x !== "feste_absperrung"),
    [TEIL.LAGEPLAENE]: lageplanPdfWahl().lageplanEintraege(blaetter, dossier && dossier.zeichnungen).eintraege.length > 0,
    [TEIL.LF]: Boolean(eingabe.lf && eingabe.lf.plan),
    [TEIL.ZUSATZ]: (eingabe.zusatzTeile || []).some((t) => t && typeof t.seiten === "function"),
    [TEIL.HINWEISE]: true, [TEIL.REGELN]: Boolean(plan), [TEIL.UNTERSCHRIFTEN]: true,
  };
  // Une Feste Absperrung que le plan demande, mais dont seul l'Abschnitt 1 se fait (fa_nur_abschnitt1) :
  // elle est dans le plan, on ne dit pas le contraire sur la page de garde.
  const faNurAbschnitt1 = Boolean(plan) && (plan.faGleise || []).length > 0;
  const grundVon = (teil) => (teil === TEIL.FESTE_ABSPERRUNG && faNurAbschnitt1 ? TEIL_GRUND.FA_ABSCHNITT1 : TEIL_GRUND[teil] || null);
  return DOSSIER_TEILE.map(([teil, titel]) => ({ teil, titel, vorhanden: Boolean(da[teil]), grund: da[teil] ? null : grundVon(teil) }));
}

/** Le nom du fichier : le numéro du plan, la version, l'état de sortie. Planification terminée
 *  (tous les Hinweise traités, ausgabeStatus.js) : pas de suffixe, le fichier est le document. */
export function dossierDateiname(dossier, optionen) {
  const sauber = (s) => String(s || "").replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  const stand = dossier ? ausgabeStatus(dossier, optionen) : null;
  return `${["Projektierung", sauber(dossier && dossier.nummer), dossier && dossier.version != null ? `V${dossier.version}` : null, stand === STATUS_VOLLSTAENDIG ? null : sauber(stand)].filter(Boolean).join("_")}.pdf`;
}

/**
 * Le dossier complet, avec ce qu'il faut savoir de sa fabrication.
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {{dossier:object, plan?:object, modell?:object, planBytes?:Uint8Array|ArrayBuffer|null, firma?:string,
 *   lf?:{plan:object, optionen?:object}, zusatzTeile?:Array<{titel:string, seiten:Function}>}} eingabe
 *   `plan` et `modell` : ceux de l'écran ; sans eux ils se recalculent du dossier (`optionen.haus`).
 * @param {{teile?:string[]|object, datum?:string, haus?:object, zeitText?:Function, datumText?:Function}} optionen
 *   `teile` : les parties voulues (liste de clés TEIL, ou { clé: false } pour en retirer) ; sans lui, toutes.
 * @returns {Promise<{bytes:Uint8Array, seiten:number, dateiname:string, inhalt:Array, fehlend:Array, hinweise:Array, ueberlaeufe:Array}>}
 */
export async function dossierPdfBericht(pdfLib, eingabe, optionen = {}) {
  const { dossier } = eingabe;
  const haus = optionen.haus || {};
  const plan = eingabe.plan || planVon(dossier, { haus });
  const modell = eingabe.modell || modellMitKorrekturen(dossier.modell, dossier.korrekturen);
  const datumText = optionen.datumText || ((zeit) => (zeit ? berlinDatum(zeit) : ""));
  const zeitText = optionen.zeitText || ((zeit) => (zeit ? berlinZeit(zeit) : ""));
  const firma = eingabe.firma || "";
  // L'état de ce qui sort : « ENTWURF » seulement tant qu'un Hinweis reste ouvert (ausgabeStatus.js).
  const status = ausgabeStatus(dossier, { haus });
  const blattAngaben = blattOptionen(dossier, { firma, datum: datumText, haus, status });
  const entwurf = istEntwurf(status);
  const nummer = dossier.nummer || (modell.kopf && modell.kopf.nummer) || "";
  const datum = optionen.datum || datumText(new Date().toISOString());
  // Le besoin : celui de l'écran (avec les listes Lf, FA, Sonderfälle) ou, sans lui, refait du plan.
  const bedarf = eingabe.bedarf || {};
  const material = bedarf.material || materialGesamt(plan, { optionen: dossier.optionen || {}, modell, haus });
  const personal = bedarf.personal || personalVon(plan);
  const ctx = { dossier, plan, modell, firma, haus, kopf: { nummer, entwurf, status }, blattAngaben, datum, zeitText, datumText, material, personal };

  const gewaehlt = (teil) => (Array.isArray(optionen.teile) ? optionen.teile.includes(teil) : !optionen.teile || optionen.teile[teil] !== false);
  const { PDFDocument } = pdfLib;
  const doc = await PDFDocument.create();
  const schrift = await schriftenLaden(pdfLib, doc);
  const messen = schrift.messen;
  doc.setTitle(`${W.FUSS_DOSSIER} ${nummer}`.trim());

  const hinweise = [];
  const ueberlaeufe = [];
  const fehlend = [];
  const merken = (teil, r) => { for (const u of (r && r.ueberlaeufe) || []) ueberlaeufe.push({ teil, ...u }); };
  /** Un PDF fabriqué ailleurs → un document chargé, prêt à être recopié. */
  const fremd = async (quelle) => (quelle && typeof quelle.getPageCount === "function" ? quelle : PDFDocument.load(quelle, { updateMetadata: false }));
  const weitereSeitenListe = plan.weitere ? seitenVon(modell, plan.weitere) : [];
  const weitereOpt = { ...blattAngaben, planKmAbsteigend: (dossier.optionen || {}).planKmAbsteigend === true };
  const zeichnungen = lageplanPdfWahl().lageplanEintraege(plan.blaetter, dossier.zeichnungen);

  // ── 1. Chaque partie se prépare : ses pages propres (mesurées) et ses feuilles reprises ──
  const bau = {
    [TEIL.TABELLE31]: async () => ({ eigene: tabelle31Seiten(ctx, messen) }),
    [TEIL.BLAETTER]: async () => { const r = await blattPdf(pdfLib, plan.blaetter, { ...blattAngaben, handschalter: (dossier.optionen || {}).handschalter, werte: plan.regelwerk ? plan.regelwerk.werte : undefined, lageplan: { planBytes: eingabe.planBytes, anlage: lageplanAnlage(modell, (dossier.zeichnungen || {})[0]), zeichnungen: dossier.zeichnungen || null } }); merken(TEIL.BLAETTER, r); return { fremde: [await fremd(r.bytes)] }; },
    [TEIL.WARNSYSTEM]: async () => ({ eigene: warnsystemSeiten(ctx, messen) }),
    [TEIL.BEDARF]: async () => ({ eigene: bedarfSeiten(ctx, messen) }),
    [TEIL.FESTE_ABSPERRUNG]: async () => {
      const blaetter = weitereSeitenListe.filter((s) => s.art === "feste_absperrung");
      const r = blaetter.length ? await weiterePdf(pdfLib, blaetter, weitereOpt) : null;
      merken(TEIL.FESTE_ABSPERRUNG, r);
      return { eigene: festeAbsperrungSeiten(ctx, messen, { mitBlaettern: Boolean(r) }), fremde: r ? [await fremd(r.bytes)] : [] };
    },
    [TEIL.WEITERE]: async () => {
      const blaetter = weitereSeitenListe.filter((s) => s.art !== "feste_absperrung");
      const r = blaetter.length ? await weiterePdf(pdfLib, blaetter, weitereOpt) : null;
      merken(TEIL.WEITERE, r);
      return { eigene: weitereSeiten(ctx, messen, { mitBlaettern: Boolean(r) }), fremde: r ? [await fremd(r.bytes)] : [] };
    },
    [TEIL.LAGEPLAENE]: async () => ({ lageplaene: zeichnungen.eintraege.length }),
    [TEIL.LF]: async () => { const r = await blattLfPdf(pdfLib, eingabe.lf.plan, { ...(eingabe.lf.optionen || {}), status }); merken(TEIL.LF, r); return { fremde: [await fremd(r.bytes)] }; },
    [TEIL.HINWEISE]: async () => ({ eigene: hinweisSeiten(ctx, messen) }),
    [TEIL.REGELN]: async () => ({ eigene: regelSeiten(ctx, messen) }),
    [TEIL.UNTERSCHRIFTEN]: async () => ({ eigene: unterschriftSeiten(ctx, messen) }),
  };
  const lieferungen = [];
  for (const t of teileVon({ ...eingabe, dossier, plan })) {
    if (!gewaehlt(t.teil)) { fehlend.push({ teil: t.teil, titel: t.titel, grund: TEIL_GRUND.ABGEWAEHLT }); continue; }
    if (!t.vorhanden) { fehlend.push({ teil: t.teil, titel: t.titel, grund: t.grund }); continue; }
    if (t.teil === TEIL.DECKBLATT) { lieferungen.push({ ...t, deckblatt: true, anzahl: 1 }); continue; }
    if (t.teil === TEIL.ZUSATZ) {
      for (const z of eingabe.zusatzTeile.filter((x) => x && typeof x.seiten === "function")) {
        const titel = String(z.titel || t.titel);
        try {
          const quelle = await fremd(await z.seiten(pdfLib));
          if (quelle.getPageCount() > 0) lieferungen.push({ teil: t.teil, titel, fremde: [quelle], anzahl: quelle.getPageCount() });
        } catch { fehlend.push({ teil: t.teil, titel, grund: TEIL_GRUND.FEHLER }); }
      }
      continue;
    }
    try {
      const l = await bau[t.teil]();
      merken(t.teil, l.eigene);
      const anzahl = (l.eigene ? l.eigene.seiten.length : 0) + (l.fremde || []).reduce((s, d) => s + d.getPageCount(), 0) + (l.lageplaene || 0);
      lieferungen.push({ ...t, ...l, anzahl });
    } catch { fehlend.push({ teil: t.teil, titel: t.titel, grund: TEIL_GRUND.FEHLER }); }
  }

  // ── 2. Le sommaire : la première page de chaque partie ──
  let seite = 1;
  const inhalt = lieferungen.map((l) => { const eintrag = { teil: l.teil, titel: l.titel, seite, seiten: l.anzahl }; seite += l.anzahl; return eintrag; });

  // ── 3. Le document, dans l'ordre ──
  const eigenePages = [];
  const zeichne = (s) => { const page = doc.addPage([s.format.breite, s.format.hoehe]); elementeZeichnen(pdfLib, page, s.elemente, schrift); eigenePages.push({ page, format: s.format }); };
  for (const l of lieferungen) {
    if (l.deckblatt) {
      const d = deckblattSeiten(ctx, messen, { teile: inhalt.filter((x) => x.teil !== TEIL.DECKBLATT), fehlend });
      merken(TEIL.DECKBLATT, d);
      d.seiten.forEach(zeichne);
      continue;
    }
    if (l.eigene) l.eigene.seiten.forEach(zeichne);
    for (const quelle of l.fremde || []) for (const kopie of await doc.copyPages(quelle, quelle.getPageIndices())) doc.addPage(kopie);
    if (l.lageplaene) {
      const r = await lageplanPdfWahl().lageplanSeiten(pdfLib, doc, schrift, { blaetter: plan.blaetter, zeichnungen: dossier.zeichnungen, planBytes: eingabe.planBytes, anlagen: modell.anlagen },
        { nummer, status, version: dossier.version, datum });
      for (const s of r.seiten) eigenePages.push({ page: s.page, format: s.format });
      for (const h of r.hinweise) hinweise.push({ teil: TEIL.LAGEPLAENE, ...h });
      merken(TEIL.LAGEPLAENE, r);
    }
  }
  for (const h of zeichnungen.hinweise) if (!hinweise.some((x) => x.code === h.code && x.zeichnung === h.zeichnung)) hinweise.push({ teil: TEIL.LAGEPLAENE, ...h });

  // ── 4. Le pied de page des pages fabriquées ici, compté sur le document entier ──
  const alle = doc.getPages();
  const links = [`${W.FUSS_DOSSIER} ${nummer}`, dossier.version != null ? `${W.VERSION} ${dossier.version}` : null, W.ZUSTAND[status] || null, `${W.ERZEUGT} ${datum}`].filter(Boolean).join(" · ");
  for (const { page, format } of eigenePages) elementeZeichnen(pdfLib, page, fussElemente(messen, format, links, W.SEITE_VON(alle.indexOf(page) + 1, alle.length)), schrift);

  return { bytes: await doc.save(), seiten: alle.length, dateiname: dossierDateiname(dossier, { haus }), inhalt, fehlend, hinweise, ueberlaeufe };
}

/**
 * Le dossier complet en un PDF.
 * @returns {Promise<Uint8Array>}
 */
export async function dossierPdf(pdfLib, eingabe, optionen = {}) {
  return (await dossierPdfBericht(pdfLib, eingabe, optionen)).bytes;
}

/**
 * Nur die Material- und Personalliste, als eigenes PDF (Reiter « Material »).
 * @returns {Promise<{bytes:Uint8Array, seiten:number, dateiname:string}>}
 */
export async function bedarfPdf(pdfLib, eingabe, optionen = {}) {
  const r = await dossierPdfBericht(pdfLib, eingabe, { ...optionen, teile: [TEIL.BEDARF] });
  return { ...r, dateiname: r.dateiname.replace(/^Projektierung_/, "Material_und_Personal_") };
}
