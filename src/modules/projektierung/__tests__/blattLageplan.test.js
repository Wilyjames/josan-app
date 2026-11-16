// ============================================================
//  17.11.2026 · PROJEKTIERUNG · LE PLAN DE VOIES SUR LA FEUILLE
//
//  La feuille de la maison porte, dans sa zone de dessin, le plan de voies du
//  Sicherungsplan (Anlage zu Abschnitt 1) avec les postes et la Zentrale.
//  Ce banc épingle :
//    ① où est le dessin sur sa page, et s'il y est couché (siplaLesen.js) —
//       et qu'une annexe BLANCHE (plan posé hors de sa découpe, calque d'un
//       point étiré) n'est pas prise pour un dessin ;
//    ② quelle page est le plan de voies (blattLageplan.js) ;
//    ③ l'incrustation : la page d'origine, découpée à son cadre ;
//    ④ la feuille : le plan à droite, le schéma à gauche, rien qui déborde —
//       et la feuille d'avant, à l'élément près, quand il n'y a pas de plan.
//  Tout est inventé : pages fabriquées ici avec pdf-lib.
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import * as pdfLib from "pdf-lib";
import { siplaSeiten, inhaltDrehungVon, VORDRUCK_RAND } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { lageplanAnlage, lageplanEinbetten, lageplanMass } from "../blattLageplan.js";
import { blattPlan, LAGEPLAN } from "../blattPlan.js";
import { blattPdf } from "../blatt.js";
import { schulfall } from "./siplaFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const { PDFDocument, StandardFonts, degrees, rgb } = pdfLib;
const messen = (t, size) => String(t).length * size * 0.5;
const blattVon = () => planen(siplaModell(schulfall())).blaetter[0];
const PUNKT_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

/** Une annexe A4 dont le plan est couché : des voies verticales entre x 200–400, y 100–700, et des libellés qui montent. */
async function seiteMitPlan({ drehung = 0 } = {}) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  for (const x of [200, 250, 300, 350, 400]) page.drawLine({ start: { x, y: 100 }, end: { x, y: 700 }, thickness: 1, color: rgb(0, 0, 0) });
  page.drawLine({ start: { x: 200, y: 400 }, end: { x: 400, y: 430 }, thickness: 1, color: rgb(0, 0, 0) });
  for (const [x, y] of [[230, 150], [280, 300], [330, 450]]) page.drawText("Gleis Beispiel 12", { x, y, size: 7, font, rotate: degrees(90) });
  if (drehung) page.setRotation(degrees(drehung));
  return doc.save();
}

async function ersteSeite(bytes) {
  return (await siplaSeiten(pdfjs, new Uint8Array(bytes))).seiten[0];
}

describe("① où est le dessin sur sa page", () => {
  it("le sens du plan se lit à ses libellés : assez de lettres couchées, et plus que de lettres droites", () => {
    expect(inhaltDrehungVon({ gerade: 300, auf: 40, ab: 0 })).toBe(0);
    expect(inhaltDrehungVon({ gerade: 10, auf: 19, ab: 0 })).toBe(0);
    expect(inhaltDrehungVon({ gerade: 10, auf: 40, ab: 5 })).toBe(90);
    expect(inhaltDrehungVon({ gerade: 10, auf: 5, ab: 40 })).toBe(270);
    expect(inhaltDrehungVon(null)).toBe(0);
    expect(VORDRUCK_RAND).toEqual({ oben: 70, unten: 40 });
  });

  it("une annexe dessinée : son cadre, et le quart de tour pour la lire droite", async () => {
    const s = await ersteSeite(await seiteMitPlan());
    expect(s.inhaltDrehung).toBe(90);
    expect(s.inhaltKasten.x0).toBeGreaterThanOrEqual(195);
    expect(s.inhaltKasten.x0).toBeLessThanOrEqual(201);
    expect(s.inhaltKasten.x1).toBeGreaterThanOrEqual(399);
    expect(s.inhaltKasten.x1).toBeLessThanOrEqual(405);
    expect(s.inhaltKasten.y0).toBeGreaterThanOrEqual(95);
    expect(s.inhaltKasten.y1).toBeLessThanOrEqual(705);
    expect(s.inhaltKasten.y1 - s.inhaltKasten.y0).toBeGreaterThan(590);
  });

  it("un plan posé HORS de la découpe de son formulaire ne se voit pas : pas de cadre", async () => {
    // Un long plan (2000 × 600) dont les voies vont de x 300 à 1700 ; on n'en incruste que la bande x 0–100, vide.
    const quelle = await PDFDocument.create();
    const lang = quelle.addPage([2000, 600]);
    for (const y of [100, 200, 300, 400, 500]) lang.drawLine({ start: { x: 300, y }, end: { x: 1700, y }, thickness: 2, color: rgb(0, 0, 0) });
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const bande = await doc.embedPage(lang, { left: 0, bottom: 0, right: 100, top: 600 });
    page.drawPage(bande, { x: 20, y: 200, xScale: 0.3, yScale: 0.3 });
    const s = await ersteSeite(await doc.save());
    expect(s.inhaltKasten).toBeUndefined();

    // La même page, la bande prise là où sont les voies : le cadre est celui de la bande, pas du plan entier.
    const doc2 = await PDFDocument.create();
    const page2 = doc2.addPage([595, 842]);
    const sicht = await doc2.embedPage(lang, { left: 300, bottom: 0, right: 1000, top: 600 });
    page2.drawPage(sicht, { x: 100, y: 200, xScale: 0.5, yScale: 0.5 });
    const s2 = await ersteSeite(await doc2.save());
    expect(s2.inhaltKasten.x0).toBeGreaterThanOrEqual(98);
    expect(s2.inhaltKasten.x1).toBeLessThanOrEqual(452);
    expect(s2.inhaltKasten.x1 - s2.inhaltKasten.x0).toBeGreaterThan(300);
  });

  it("le calque d'un point étiré sur la page n'est pas un dessin", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const punkt = await doc.embedPng(PUNKT_PNG);
    page.drawImage(punkt, { x: 50, y: 100, width: 500, height: 600 });
    const s = await ersteSeite(await doc.save());
    expect(s.inhaltKasten).toBeUndefined();
    expect(s.inhaltDrehung || 0).toBe(0);
  });
});

describe("② quelle page est le plan de voies", () => {
  const K = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
  const modell = { anlagen: [
    { seite: 20, zu: "Sicherungsplan", inhaltKasten: K(30, 60, 580, 760) },
    { seite: 22, zu: "Abschnitt 1", inhaltKasten: K(100, 100, 300, 500), inhaltDrehung: 90 },
    { seite: 23, zu: "Abschnitt 1", inhaltKasten: K(40, 60, 560, 780), inhaltDrehung: 90 },
    { seite: 24, zu: "Abschnitt 3", inhaltKasten: K(30, 60, 580, 760), inhaltDrehung: 90 },
  ] };

  it("l'annexe de l'Abschnitt 1 au plus grand dessin — jamais la feuille de la maison (annexe de l'Abschnitt 3)", () => {
    expect(lageplanAnlage(modell)).toEqual({ seite: 23, drehung: 0, inhaltDrehung: 90, kasten: K(40, 60, 560, 780) });
  });

  it("la page que le planificateur a choisie prime", () => {
    expect(lageplanAnlage(modell, { seite: 22 }).seite).toBe(22);
    expect(lageplanAnlage(modell, { seite: 5 })).toEqual({ seite: 5, drehung: 0, inhaltDrehung: 0, kasten: null });
  });

  it("pas d'annexe dessinée à l'Abschnitt 1 : pas de plan", () => {
    expect(lageplanAnlage({ anlagen: [{ seite: 23, zu: "Abschnitt 1" }, { seite: 24, zu: "Abschnitt 3", inhaltKasten: K(30, 60, 580, 760) }] })).toBeNull();
    expect(lageplanAnlage({ anlagen: [{ seite: 23, zu: "Abschnitt 1", inhaltKasten: K(10, 10, 50, 500) }] })).toBeNull();
    expect(lageplanAnlage(null)).toBeNull();
    expect(lageplanAnlage({})).toBeNull();
  });

  it("la taille du plan une fois droit", () => {
    expect(lageplanMass(lageplanAnlage(modell))).toEqual({ breite: 720, hoehe: 520 });
    expect(lageplanMass({ seite: 1, drehung: 0, inhaltDrehung: 0, kasten: K(0, 0, 300, 100) })).toEqual({ breite: 300, hoehe: 100 });
    expect(lageplanMass({ seite: 1, drehung: 0, inhaltDrehung: 0, kasten: null })).toBeNull();
    expect(lageplanMass(null)).toBeNull();
  });
});

describe("③ l'incrustation", () => {
  const anlage = { seite: 1, drehung: 0, inhaltDrehung: 90, kasten: { x0: 200, y0: 100, x1: 400, y1: 700 } };

  it("la page d'origine, découpée à son cadre (4 pt de marge), avec le quart de tour à lui donner", async () => {
    const doc = await PDFDocument.create();
    const r = await lageplanEinbetten(pdfLib, doc, { planBytes: await seiteMitPlan(), anlage });
    expect(r.nr).toBe(1);
    expect(r.drehung).toBe(90);
    expect(r.breite).toBeCloseTo(608, 3);
    expect(r.hoehe).toBeCloseTo(208, 3);
    expect(typeof r.seite).toBe("object");
  });

  it("un ArrayBuffer (le fichier du navigateur) se lit comme un Uint8Array", async () => {
    const bytes = await seiteMitPlan();
    const puffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const r = await lageplanEinbetten(pdfLib, await PDFDocument.create(), { planBytes: puffer, anlage });
    expect(r.breite).toBeCloseTo(608, 3);
  });

  it("sans fichier, sans cadre, page absente, page elle-même tournée, octets illisibles : null, la feuille garde son schéma", async () => {
    const bytes = await seiteMitPlan();
    const neu = () => PDFDocument.create();
    expect(await lageplanEinbetten(pdfLib, await neu(), null)).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: null, anlage })).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: bytes, anlage: null })).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: bytes, anlage: { ...anlage, kasten: null } })).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: bytes, anlage: { ...anlage, seite: 7 } })).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: await seiteMitPlan({ drehung: 90 }), anlage })).toBeNull();
    expect(await lageplanEinbetten(pdfLib, await neu(), { planBytes: new Uint8Array([1, 2, 3, 4]), anlage })).toBeNull();
  });
});

describe("④ la feuille", () => {
  const LP = { breite: 720, hoehe: 380, seite: 20 };

  it("sans plan : la feuille d'avant, à l'élément près", () => {
    const ohne = blattPlan(blattVon(), messen);
    expect(blattPlan(blattVon(), messen, { lageplan: null })).toEqual(ohne);
    expect(blattPlan(blattVon(), messen, { lageplan: { breite: 0, hoehe: 380, seite: 20 } })).toEqual(ohne);
    expect(ohne.elemente.some((e) => e.t === "hintergrund")).toBe(false);
    expect(ohne.elemente.some((e) => e.t === "text" && /Lageplanskizze/.test(e.text))).toBe(false);
  });

  it("avec plan : le plan à droite, à ses proportions, dans la zone de dessin ; sa légende, deux ZFS, la ZP", () => {
    const plan = blattPlan(blattVon(), messen, { lageplan: LP });
    const bilder = plan.elemente.filter((e) => e.t === "hintergrund");
    expect(bilder).toHaveLength(1);
    const [b] = bilder;
    expect(b.w / b.h).toBeCloseTo(720 / 380, 6);
    // Toute la hauteur libre à droite : de sa légende jusqu'au tableau « ATWS Konfiguration » (y 316).
    expect(LAGEPLAN).toEqual({ oben: 118, hoehe: 188, achseMin: 188, namenSchmal: 170, namenBreit: 240 });
    expect(b.w).toBeCloseTo(356.21, 1);            // 720 × 380 : la hauteur commande (188 ÷ 380)
    expect(b.h).toBeCloseTo(188, 6);
    expect(b.x + b.w).toBeCloseTo(815, 6);
    expect(b.y).toBeCloseTo(118, 6);
    expect(b.y + b.h).toBeLessThanOrEqual(306 + 1e-9);
    // La Zentrale posée sur son bord bas ne touche pas le tableau.
    const zp = plan.elemente.filter((e) => e.t === "rect" && e.fill === "gelb" && e.y > 250);
    expect(zp).toHaveLength(1);
    expect(zp[0].y + zp[0].h).toBeLessThan(316);
    const texte = plan.elemente.filter((e) => e.t === "text").map((e) => e.text);
    expect(texte).toContain("Lageplanskizze (Anlage, Seite 20) · Posten schematisch eingetragen");
    expect(texte.filter((t) => t === "ZFS")).toHaveLength(2);
    expect(texte.filter((t) => t === "ZP").length).toBeGreaterThanOrEqual(2);       // celle du schéma, celle du plan
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("avec plan : le schéma se serre à gauche, ses km restent ceux de la feuille sans plan", () => {
    const b = blattVon();
    const ohne = blattPlan(b, messen);
    const mit = blattPlan(b, messen, { lageplan: LP });
    const bild = mit.elemente.find((e) => e.t === "hintergrund");
    const kmVon = (plan) => plan.elemente.filter((e) => e.t === "text" && /^(km )?\d+,\d{3}/.test(e.text)).map((e) => e.text);
    expect(kmVon(mit)).toEqual(kmVon(ohne));
    // Aucune ligne du schéma ne passe sous le plan.
    const linien = mit.elemente.filter((e) => e.t === "linie" && e.y1 > 124 && e.y1 < 262 && e.y2 > 124 && e.y2 < 262);
    expect(linien.length).toBeGreaterThan(0);
    for (const l of linien) if (Math.max(l.x1, l.x2) > bild.x) expect(Math.min(l.x1, l.x2), "une ligne à droite du bord du plan appartient au plan").toBeGreaterThanOrEqual(bild.x - 1e-9);
  });

  it("avec plan : la légende du schéma lui cède sa place et descend sous les noms de voie", () => {
    const legende = (plan) => plan.elemente.find((e) => e.t === "text" && /^Schema: /.test(e.text));
    const ohne = legende(blattPlan(blattVon(), messen));
    const mit = legende(blattPlan(blattVon(), messen, { lageplan: LP }));
    expect([ohne.x, ohne.y]).toEqual([455, 278]);
    expect([mit.x, mit.y]).toEqual([31, 236]);
    const bild = blattPlan(blattVon(), messen, { lageplan: LP }).elemente.find((e) => e.t === "hintergrund");
    expect(mit.x + 170).toBeLessThan(bild.x);
  });

  it("des noms de voie trop longs pour la colonne resserrée : elle garde ses 240 points, le plan cède de la largeur", () => {
    const lang = "9999-1, von Musterstadt Hauptbahnhof Nordkopf über Abzweig Beispielheim Süd nach Beispielheim Güterbahnhof Westseite Gleisgruppe";
    const b = planen(siplaModell(schulfall({ ngl1: { name: lang } }))).blaetter[0];
    const plan = blattPlan(b, messen, { lageplan: { breite: 715, hoehe: 90, seite: 17 } });
    expect(plan.elemente.find((e) => e.t === "hintergrund").w).toBeCloseTo(290, 6);
    expect(plan.ueberlaeufe).toEqual(blattPlan(b, messen).ueberlaeufe);
  });

  it("zone courte sur l'axe : les Warngeber s'écartent de la Zentrale, sans plan comme avec", () => {
    const b = planen(siplaModell(schulfall({ ngl1: { km: "von km 12,400 bis km 12,410" } }))).blaetter[0];
    for (const optionen of [{}, { lageplan: LP }]) {
      const gelb = blattPlan(b, messen, optionen).elemente.filter((e) => e.t === "rect" && e.fill === "gelb" && e.h === 11).sort((a, c) => a.x - c.x);
      expect(gelb).toHaveLength(3);
      expect(gelb[0].x + gelb[0].w).toBeLessThanOrEqual(gelb[1].x + 1e-9);
      expect(gelb[1].x + gelb[1].w).toBeLessThanOrEqual(gelb[2].x + 1e-9);
    }
  });

  it("un plan très étroit (715 × 90) garde ses proportions et reste lisible dans la zone", () => {
    const plan = blattPlan(blattVon(), messen, { lageplan: { breite: 715, hoehe: 90, seite: 17 } });
    const b = plan.elemente.find((e) => e.t === "hintergrund");
    expect(b.w).toBeCloseTo(360, 6);               // la largeur commande : 815 − (27 + 170 + 26 + 188 + 30 + 14)
    expect(b.w / b.h).toBeCloseTo(715 / 90, 6);
    expect(b.y + b.h / 2).toBeCloseTo(118 + 188 / 2, 6);
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("le PDF : la légende y est avec le fichier du plan, pas sans lui ; rien ne déborde", async () => {
    const anlage = { seite: 1, drehung: 0, inhaltDrehung: 90, kasten: { x0: 200, y0: 100, x1: 400, y1: 700 } };
    const lesen = async (bytes) => {
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
      const page = await doc.getPage(1);
      const ops = await page.getOperatorList();
      return { text: (await page.getTextContent()).items.map((i) => i.str).join(" "), formulare: ops.fnArray.filter((fn) => fn === pdfjs.OPS.paintFormXObjectBegin).length };
    };
    const mit = await blattPdf(pdfLib, [blattVon()], { status: "entwurf", lageplan: { planBytes: await seiteMitPlan(), anlage } });
    expect(mit.ueberlaeufe).toEqual([]);
    const a = await lesen(mit.bytes);
    expect(a.text).toContain("Lageplanskizze (Anlage, Seite 1)");
    expect(a.formulare).toBe(1);
    expect(a.text, "les libellés du plan d'origine sont sur la feuille : la page est incrustée, pas redessinée").toContain("Gleis Beispiel 12");

    const ohne = await blattPdf(pdfLib, [blattVon()], { status: "entwurf", lageplan: { planBytes: null, anlage } });
    const o = await lesen(ohne.bytes);
    expect(o.text).not.toContain("Lageplanskizze");
    expect(o.formulare).toBe(0);
    const nackt = await lesen((await blattPdf(pdfLib, [blattVon()], { status: "entwurf" })).bytes);
    expect(o.text).toBe(nackt.text);
  });
});
