// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU DOSSIER COMPLET EN PDF
//
//  ① le PDF se recharge, les parties sont dans l'ordre, le sommaire dit vrai ;
//  ② « Seite x von y » sur les pages fabriquées, pas sur les feuilles reprises ;
//  ③ sans dessin, sans octets, avec un choix de parties, avec des parties ajoutées ;
//  ④ un texte hors WinAnsi ne fait pas échouer le dossier ;
//  ⑤ chaque règle a son nom imprimé ; le bouton se peint.
//  Données inventées (siplaFixture.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { KORREKTUR_FELDER, dossierAnlegen, hinweiseVon, korrigieren, modellMitKorrekturen, planVon, quittieren } from "../dossier.js";
import { PARAMETER } from "../regelwerk.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";
import { schulfall } from "./siplaFixture.js";
import { REGEL_WORT, REGEL_WORT_WEITERE, W, hinweisListe, regelSeiten } from "../dossierPdfTeile.js";
import { DOSSIER_TEILE, TEIL, dossierDateiname, dossierPdf, dossierPdfBericht, teileVon } from "../dossierPdf.js";
import DossierPdfKnopf from "../components/DossierPdfKnopf.jsx";

const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } = pdfLib;
const PLANER = { id: "p1", name: "Łucja Şahin-Müller 🚧" };
const ZEIT = "2026-03-02T09:00:00.000Z";

function dossierBauen({ mitZeichnung = true } = {}) {
  let { dossier } = dossierAnlegen({ id: "d1", modell: siplaModell(schulfall()), datei: { name: "XX9-26-00001.pdf" }, akteur: PLANER, zeit: ZEIT });
  dossier = korrigieren(dossier, { gleis: "ngl1", feld: "vArbeitKmh", wert: 100, akteur: PLANER, zeit: ZEIT }).dossier;
  const zu = hinweiseVon(dossier, {}).find((h) => h.art === "zu_quittieren");
  dossier = quittieren(dossier, { schluessel: zu.schluessel, bemerkung: "Geprüft → in Ordnung, 漢字", akteur: PLANER, zeit: ZEIT }, {}).dossier;
  if (mitZeichnung) dossier = { ...dossier, zeichnungen: { 0: { seite: 1, bild: { breite: 1600, hoehe: 1131 }, versatz: {}, referenzen: [{ x: 200, y: 600, km: 12.3 }, { x: 1400, y: 600, km: 13.1 }] } } };
  return dossier;
}

async function ursprung() {
  const doc = await PDFDocument.create();
  doc.addPage([842, 595]).drawText("Lageplan", { x: 50, y: 300 });
  return doc.save();
}

async function seiten(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const c = page.node.Contents();
    const stroeme = c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
    const roh = stroeme.map((s) => Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents()).toString("latin1")).join("\n");
    return { roh, texte: [...roh.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1")) };
  });
}

describe("① le dossier complet", () => {
  it("se recharge ; les parties dans l'ordre ; le sommaire et la pagination disent vrai", async () => {
    const dossier = dossierBauen();
    const r = await dossierPdfBericht(pdfLib, { dossier, planBytes: await ursprung(), firma: "Banc Sicherung GmbH" }, { datum: "16.11.2026" });
    expect(r.bytes).toBeInstanceOf(Uint8Array);
    const s = await seiten(r.bytes);
    expect(s).toHaveLength(r.seiten);
    expect(r.inhalt.reduce((n, t) => n + t.seiten, 0)).toBe(r.seiten);
    const folge = DOSSIER_TEILE.map(([t]) => t);
    expect(r.inhalt.map((t) => t.teil)).toEqual(folge.filter((t) => r.inhalt.some((x) => x.teil === t)));
    for (const teil of [TEIL.DECKBLATT, TEIL.TABELLE31, TEIL.BLAETTER, TEIL.WARNSYSTEM, TEIL.WEITERE, TEIL.LAGEPLAENE, TEIL.HINWEISE, TEIL.REGELN, TEIL.UNTERSCHRIFTEN]) expect(r.inhalt.map((t) => t.teil), teil).toContain(teil);
    expect(r.fehlend.map((f) => f.teil)).toEqual(expect.arrayContaining([TEIL.FESTE_ABSPERRUNG, TEIL.LF, TEIL.ZUSATZ]));
    r.inhalt.forEach((t, i) => expect(t.seite).toBe(1 + r.inhalt.slice(0, i).reduce((n, x) => n + x.seiten, 0)));

    // La page de garde : le plan, l'état, le sommaire.
    for (const wort of ["Projektierungsdossier", "XX9-26-00001", "Banc Sicherung GmbH", "Inhalt", `Seite 1 von ${r.seiten}`, "09.03.2026 08:00"]) expect(s[0].texte, wort).toContain(wort);
    // 17.11.2026 : le seul Hinweis à acquitter l'est (dossierBauen) : la sortie est complète, sans tampon (ausgabeStatus.test.js).
    expect(s[0].texte.join(" ")).not.toContain("ENTWURF");
    expect(s[0].texte.join(" ")).toContain("Planung abgeschlossen");
    // Sans Planprüfer, la page de garde ne dit pas « bestätigt » : la case attend une signature, rien n'est encore confirmé.
    expect(s[0].texte.join(" ")).not.toContain("bestätigt mit Unterschrift");
    expect(s[0].texte.join(" ")).toContain("Bestätigung durch Unterschrift");
    // Chaque partie commence à la page que le sommaire annonce.
    const erste = (teil) => s[r.inhalt.find((t) => t.teil === teil).seite - 1];
    expect(erste(TEIL.TABELLE31).texte).toContain(String(planVon(dossier, {}).tabelle31.find((x) => x.gleis === "ngl1").annaeherungsstrecke));
    expect(erste(TEIL.TABELLE31).texte).toContain("Annäherungsstrecke [m]".replace("ä", "\u00e4"));
    expect(erste(TEIL.TABELLE31).texte.join(" ")).toContain("Eingaben des Planers");
    expect(erste(TEIL.BLAETTER).texte).toContain("ATWS Konfiguration");
    expect(erste(TEIL.BLAETTER).texte.join(" ")).not.toMatch(/Seite \d+ von \d+/);        // une feuille reprise n'est pas retouchée
    expect(erste(TEIL.WARNSYSTEM).texte).toContain("Handschalter");
    expect(erste(TEIL.LAGEPLAENE).roh).toMatch(/\/EmbeddedPdfPage-\d+ Do/);
    expect(erste(TEIL.HINWEISE).texte.join(" ")).toContain("quittiert von Lucja Sahin-M");
    expect(erste(TEIL.HINWEISE).texte.join(" ")).toContain("-> in Ordnung, ??");
    expect(erste(TEIL.REGELN).texte).toContain("Sicherheitszuschlag");
    expect(erste(TEIL.REGELN).texte.join(" ")).toContain("DGUV Regel 101-024");
    expect(s[r.seiten - 1].texte).toEqual(expect.arrayContaining(["Unterschrift", "Planer", `Seite ${r.seiten} von ${r.seiten}`]));
    expect(r.dateiname).toBe("Projektierung_XX9-26-00001_V1.pdf");
  }, 60000);
});

describe("③ les cas", () => {
  it("dossier sans dessin : pas de Lagepläne, et la page de garde le dit", async () => {
    const dossier = dossierBauen({ mitZeichnung: false });
    const r = await dossierPdfBericht(pdfLib, { dossier }, {});
    expect(r.inhalt.map((t) => t.teil)).not.toContain(TEIL.LAGEPLAENE);
    expect(r.fehlend.find((f) => f.teil === TEIL.LAGEPLAENE).grund).toBe("keine Zeichnung im Dossier");
    const s = await seiten(r.bytes);
    expect(s[0].texte.join(" ")).toContain("keine Zeichnung im Dossier");
  }, 60000);

  it("sans les octets du plan : le Lageplan sort sans fond et le signale", async () => {
    const r = await dossierPdfBericht(pdfLib, { dossier: dossierBauen() }, { teile: [TEIL.LAGEPLAENE] });
    expect(r.seiten).toBe(1);
    expect(r.hinweise.map((h) => h.code)).toContain("hintergrund_fehlt");
    const [s] = await seiten(r.bytes);
    expect(s.roh).not.toMatch(/EmbeddedPdfPage/);
    expect(s.texte).toContain("Seite 1 von 1");
  });

  it("`teile` choisit ; `zusatzTeile` s'ajoute, et une partie qui échoue ne fait pas tomber le dossier ; dossierPdf rend des octets", async () => {
    const dossier = dossierBauen();
    const fremd = await PDFDocument.create();
    fremd.addPage([842, 595]); fremd.addPage([842, 595]);
    const zusatzTeile = [
      { titel: "Streckenband", seiten: async () => fremd.save() },
      { titel: "Protokoll", seiten: async () => { throw new Error("en chantier"); } },
    ];
    const r = await dossierPdfBericht(pdfLib, { dossier, zusatzTeile }, { teile: { [TEIL.BLAETTER]: false, [TEIL.REGELN]: false, [TEIL.WEITERE]: false, [TEIL.WARNSYSTEM]: false, [TEIL.TABELLE31]: false, [TEIL.LAGEPLAENE]: false, [TEIL.BEDARF]: false } });
    expect(r.inhalt.map((t) => t.titel)).toEqual(["Deckblatt", "Streckenband", "Hinweise und Quittungen", "Unterschriften"]);
    expect(r.inhalt[1]).toMatchObject({ seite: 2, seiten: 2 });
    expect(r.fehlend.find((f) => f.titel === "Protokoll").grund).toBe("konnte nicht erzeugt werden");
    const bytes = await dossierPdf(pdfLib, { dossier }, { teile: [TEIL.DECKBLATT] });
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  }, 60000);
});

describe("⑤ les mots et le bouton", () => {
  it("chaque règle et chaque champ saisi a son nom imprimé", () => {
    // Aucun nom périmé ; une règle ajoutée ailleurs sans nom ici sort sous sa clé (jamais passée sous silence).
    expect(Object.keys(REGEL_WORT).filter((k) => !PARAMETER[k])).toEqual([]);
    expect(Object.keys(REGEL_WORT_WEITERE).filter((k) => !PARAMETER_WEITERE[k])).toEqual([]);
    expect(Object.keys(REGEL_WORT).length).toBeGreaterThanOrEqual(26);
    const ctx = { dossier: dossierBauen(), kopf: { nummer: "X", entwurf: true } };
    ctx.plan = planVon(ctx.dossier, {});
    const texte = regelSeiten(ctx, (t, size) => String(t).length * size * 0.5).seiten.flatMap((s) => s.elemente).filter((e) => e.t === "text").map((e) => e.text);
    for (const k of [...Object.keys(PARAMETER), ...Object.keys(PARAMETER_WEITERE)]) expect(texte, k).toContain(k);
    expect(KORREKTUR_FELDER.filter((k) => !W.FELD[k])).toEqual([]);
  });

  it("les acquittements se lisent sur le plan reçu ; un acquittement sans alerte reste visible", () => {
    const dossier = dossierBauen();
    const plan = planVon(dossier, {});
    const { liste, verwaist } = hinweisListe({ ...dossier, quittiert: { ...dossier.quittiert, "gibt_es_nicht|ngl9": { von: PLANER, zeit: ZEIT, bemerkung: "" } } }, plan);
    expect(liste.map((h) => h.schluessel)).toEqual(hinweiseVon(dossier, {}).map((h) => h.schluessel));
    expect(liste.filter((h) => h.quittiert)).toHaveLength(1);
    expect(verwaist.map((v) => v.code)).toEqual(["gibt_es_nicht"]);
  });

  it("une voie sans kilomètres : la Tabelle 3.1 dit « — », pas « — – — »", async () => {
    const dossier = dossierBauen();
    const modell = modellMitKorrekturen(dossier.modell, dossier.korrekturen);
    const ohneKm = { ...modell, gleise: modell.gleise.map((g, i) => (i === 0 ? { ...g, kmVon: null, kmBis: null } : g)) };
    const r = await dossierPdfBericht(pdfLib, { dossier, modell: ohneKm }, { teile: [TEIL.TABELLE31] });
    const s = await seiten(r.bytes);
    const texte = s.flatMap((x) => x.texte);
    // Le texte se lit en WinAnsi : « — » est l'octet 0x97, « – » l'octet 0x96.
    const kmZeile = texte.slice(texte.findIndex((t) => t.startsWith("km von")) + 1);
    expect(kmZeile[0]).toBe("\u0097");
    expect(texte).not.toContain("\u0097 \u0096 \u0097");
  });

  it("une Feste Absperrung faite par son Abschnitt 1 n'est pas dite « absente du plan »", () => {
    const dossier = dossierBauen();
    const plan = { ...planVon(dossier, {}), festeAbsperrungen: [], faGleise: [{ gleis: "ngl2" }] };
    const fa = teileVon({ dossier, plan }).find((t) => t.teil === TEIL.FESTE_ABSPERRUNG);
    expect(fa.vorhanden).toBe(false);
    expect(fa.grund).not.toContain("keine Feste Absperrung");
    expect(fa.grund).toContain("Abschnitt 1");
    const ohne = teileVon({ dossier, plan: { ...plan, faGleise: [] } }).find((t) => t.teil === TEIL.FESTE_ABSPERRUNG);
    expect(ohne.grund).toBe("keine Feste Absperrung im Plan");
  });

  it("le bouton : les parties en cases à cocher, les absentes grisées, l'avis sans fichier", () => {
    const dossier = dossierBauen();
    const plan = planVon(dossier, {});
    expect(teileVon({ dossier, plan }).filter((t) => !t.vorhanden).map((t) => t.teil)).toEqual([TEIL.FESTE_ABSPERRUNG, TEIL.LF, TEIL.ZUSATZ]);
    const html = renderToStaticMarkup(createElement(DossierPdfKnopf, { dossier, plan }));
    expect(html).toContain('data-anker="projektierung-dossier-pdf-knopf"');
    expect(html).toContain("Dossier als PDF");
    expect(html.match(/type="checkbox"/g)).toHaveLength(DOSSIER_TEILE.length);
    expect(html).toContain('data-anker="projektierung-dossier-pdf-ohne-datei"');
    expect(renderToStaticMarkup(createElement(DossierPdfKnopf, {}))).toBe("");
    expect(dossierDateiname({ nummer: "A/B 1", version: 2, zustand: "geprueft" })).toBe("Projektierung_A_B_1_V2_geprueft.pdf");
  });
});
