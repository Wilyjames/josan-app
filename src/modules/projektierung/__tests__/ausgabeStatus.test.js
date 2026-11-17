// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC DE L'ÉTAT DE SORTIE
//
//  Ordre du propriétaire : « À la fin il ne doit pas y avoir d'Entwurf… quand
//  il télécharge le document ça doit être complet… il doit pouvoir bearbeiten
//  les Hinweise ou manuellement quittieren… ce qui en ressort ne doit pas être
//  un Entwurf ou nicht geprüft écrit dessus. »
//
//  ① tant qu'un Hinweis reste ouvert, la sortie est un Entwurf, et le dit ;
//  ② tous les Hinweise traités : la sortie est « vollständig », plus aucun
//     « ENTWURF » ni « nicht geprüft », sur aucune page, ni dans le nom du fichier ;
//  ③ les quatre yeux restent : la case « Planprüfer » n'est jamais remplie par
//     la personne qui a planifié, et l'état du dossier ne devient pas « geprüft » ;
//  ④ la feuille seule, les autres feuilles, le Streckenband et la fiche
//     d'Einweisung suivent le même état.
//  Données inventées (siplaFixture.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { ZUSTAND, ausgabeStatus, blattOptionen, dossierAnlegen, modellMitKorrekturen, offenVorPruefung, planVon, quittieren } from "../dossier.js";
import { STATUS_VOLLSTAENDIG, istEntwurf } from "../ausgabeStatus.js";
import { schulfall } from "./siplaFixture.js";
import { dossierDateiname, dossierPdfBericht } from "../dossierPdf.js";
import { blattPdf } from "../blatt.js";
import { streckenband } from "../streckenband.js";
import { streckenbandPdf } from "../streckenbandPdf.js";
import { einweisungBloecke, einweisungFuerSchicht } from "../einweisung.js";
import { einweisungSeiten } from "../einweisungPdf.js";

const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } = pdfLib;
const PLANER = { id: "p1", name: "Planerin Banc" };
const ZEIT = "2026-03-02T09:00:00.000Z";

function offenesDossier() {
  return dossierAnlegen({ id: "d1", modell: siplaModell(schulfall()), datei: { name: "XX9-26-00001.pdf" }, akteur: PLANER, zeit: ZEIT }).dossier;
}
function fertigesDossier() {
  let dossier = offenesDossier();
  for (const h of offenVorPruefung(dossier, {})) dossier = quittieren(dossier, { schluessel: h.schluessel, bemerkung: "Vor Ort geklärt", akteur: PLANER, zeit: ZEIT }, {}).dossier;
  return dossier;
}
async function texte(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const c = page.node.Contents();
    const stroeme = c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
    const roh = stroeme.map((s) => Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents()).toString("latin1")).join("\n");
    return [...roh.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1")).join(" | ");
  }).join("\n");
}
// « … werden nicht geprüft » est une phrase de contenu (les limites d'un système), pas un tampon.
const VERBOTEN = /entwurf|(?<!werden |wird |sind |kann )nicht gepr/i;

describe("① un Hinweis ouvert : la sortie reste un Entwurf", () => {
  it("l'état de sortie, la feuille et le nom du fichier le disent", async () => {
    const dossier = offenesDossier();
    expect(offenVorPruefung(dossier, {}).length).toBeGreaterThan(0);
    expect(ausgabeStatus(dossier, {})).toBe(ZUSTAND.ENTWURF);
    expect(istEntwurf(ausgabeStatus(dossier, {}))).toBe(true);
    const r = await dossierPdfBericht(pdfLib, { dossier, firma: "Firma Banc" }, { datum: "17.11.2026" });
    expect(await texte(r.bytes)).toMatch(/ENTWURF/);
    expect(r.dateiname).toMatch(/_entwurf\.pdf$/);
  });
});

describe("② tous les Hinweise traités : la sortie est complète", () => {
  it("l'état de sortie est « vollständig », le dossier lui-même reste un Entwurf (quatre yeux)", () => {
    const dossier = fertigesDossier();
    expect(offenVorPruefung(dossier, {})).toHaveLength(0);
    expect(dossier.zustand).toBe(ZUSTAND.ENTWURF);
    expect(ausgabeStatus(dossier, {})).toBe(STATUS_VOLLSTAENDIG);
    expect(istEntwurf(STATUS_VOLLSTAENDIG)).toBe(false);
  });

  it("le dossier complet ne porte plus « Entwurf » ni « nicht geprüft », sur aucune page ni dans son nom", async () => {
    const dossier = fertigesDossier();
    const r = await dossierPdfBericht(pdfLib, { dossier, firma: "Firma Banc" }, { datum: "17.11.2026" });
    const t = await texte(r.bytes);
    expect(t).not.toMatch(VERBOTEN);
    expect(t).toMatch(/Planung abgeschlossen/);
    expect(r.dateiname).not.toMatch(VERBOTEN);
    expect(dossierDateiname(dossier, {})).toBe(r.dateiname);
  });

  it("la feuille seule sort sans tampon, avec le nom du Planer ; la case du Planprüfer reste vide", async () => {
    const dossier = fertigesDossier();
    const angaben = blattOptionen(dossier, { firma: "Firma Banc" });
    expect(angaben.status).toBe(STATUS_VOLLSTAENDIG);
    expect(angaben.planer).toMatchObject({ name: "Planerin Banc", firma: "Firma Banc" });
    expect(angaben.pruefer).toBeNull();
    const plan = planVon(dossier, {});
    const { bytes } = await blattPdf(pdfLib, plan.blaetter, { ...angaben });
    const t = await texte(bytes);
    expect(t).not.toMatch(VERBOTEN);
    expect(t).toMatch(/Planerin Banc/);
  });

  it("la feuille d'un dossier ouvert garde son tampon", async () => {
    const dossier = offenesDossier();
    const plan = planVon(dossier, {});
    const { bytes } = await blattPdf(pdfLib, plan.blaetter, { ...blattOptionen(dossier, { firma: "Firma Banc" }) });
    expect(await texte(bytes)).toMatch(/ENTWURF/);
  });
});

describe("④ le Streckenband et la fiche d'Einweisung suivent l'état de sortie", () => {
  it("le Streckenband : tampon tant qu'un Hinweis est ouvert, plus de tampon ensuite", async () => {
    const dossier = fertigesDossier();
    const modell = modellMitKorrekturen(dossier.modell, dossier.korrekturen);
    const plan = planVon(dossier, {});
    const ohne = streckenband(modell, plan, { status: ausgabeStatus(dossier, {}) });
    const mit = streckenband(modell, plan, { status: ZUSTAND.ENTWURF });
    const tampon = (b) => JSON.stringify(b).includes("ENTWURF");
    expect(tampon(mit)).toBe(true);
    expect(tampon(ohne)).toBe(false);
    const { bytes } = await streckenbandPdf(pdfLib, modell, plan, { status: ausgabeStatus(dossier, {}) });
    expect(await texte(bytes)).not.toMatch(VERBOTEN);
  });

  it("la fiche d'Einweisung : « Planung abgeschlossen » au lieu de « NICHT GEPRÜFT »", async () => {
    const schicht = { datum: "2026-03-10", von: "22:00", bis: "06:00", baustelle: "Musterstadt" };
    const offen = einweisungFuerSchicht(offenesDossier(), null, null, schicht, {});
    expect(offen.hinweise.map((h) => h.code)).toContain("dossier_nicht_geprueft");
    const fertig = einweisungFuerSchicht(fertigesDossier(), null, null, schicht, {});
    expect(fertig.hinweise.map((h) => h.code)).not.toContain("dossier_nicht_geprueft");
    expect(fertig.zustand.abgeschlossen).toBe(true);
    expect(fertig.zustand.geprueft).toBe(false);
    expect(JSON.stringify(einweisungBloecke(fertig))).not.toMatch(VERBOTEN);
    const { bytes } = await einweisungSeiten(pdfLib, [fertig], { firma: "Firma Banc" });
    expect(await texte(bytes)).not.toMatch(VERBOTEN);
    const { bytes: b2 } = await einweisungSeiten(pdfLib, [offen], { firma: "Firma Banc" });
    expect(await texte(b2)).toMatch(/ENTWURF/);
  });
});
