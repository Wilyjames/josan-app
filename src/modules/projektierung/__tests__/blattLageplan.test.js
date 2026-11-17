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
//    ④ la feuille : le plan dans toute la zone de dessin, les symboles de la
//       maison posés dessus avec leur km, rien qui déborde — et le schéma,
//       seul, quand il n'y a pas de plan ;
//    ⑤ le cadre d'un plan numérisé : la part encrée de l'image, pas sa page.
//    ⑥ les symboles posés par le planificateur dans la fonction Lageplan
//       arrivent sur la feuille à la même place (image → page → découpe → plan droit).
//  Tout est inventé : pages fabriquées ici avec pdf-lib.
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import * as pdfLib from "pdf-lib";
import { siplaSeiten, inhaltDrehungVon, tintenKasten, VORDRUCK_RAND } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { ORT_VON_OBJEKT, lageplanAnlage, lageplanEinbetten, lageplanMass, lageplanOrte } from "../blattLageplan.js";
import { zeichnen } from "../lageplan.js";
import { blattPlan, LAGEPLAN, LAGEPLAN_ORTE, SYMBOL_MASS } from "../blattPlan.js";
import { SYMBOL_BILD, symbolBytes, symbolUrl } from "../symbolBilder.js";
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

  // 17.11.2026, le propriétaire devant les feuilles de la maison : « tout ce qui est fait sur le schéma doit
  // être superposé sur le Lageplan, exactement avec les mêmes symboles (un homme qui porte le Anlage…) ».
  it("avec plan : il tient toute la zone de dessin, à ses proportions, centré ; le schéma ne se dessine plus", () => {
    const plan = blattPlan(blattVon(), messen, { lageplan: LP });
    const bilder = plan.elemente.filter((e) => e.t === "hintergrund");
    expect(bilder).toHaveLength(1);
    const [b] = bilder;
    expect(LAGEPLAN).toEqual({ links: 19, rechts: 823, oben: 109, hoehe: 156 });
    expect(b.w / b.h).toBeCloseTo(720 / 380, 6);
    expect(b.h).toBeCloseTo(156, 6);                       // 720 × 380 : la hauteur commande
    expect(b.x + b.w / 2).toBeCloseTo((19 + 823) / 2, 6);
    expect(b.y).toBeCloseTo(109, 6);                       // sous l'en-tête (106)
    expect(b.y + b.h).toBeLessThanOrEqual(265 + 1e-9);     // la remarque commence à 268
    const texte = plan.elemente.filter((e) => e.t === "text").map((e) => e.text);
    expect(texte.some((t) => t.startsWith("Lageplanskizze (Anlage, Seite 20): ZFS = "))).toBe(true);
    // Plus rien du schéma : ni axe des km, ni « Annäherungsstrecke … m » en bleu, ni sa légende.
    expect(texte.some((t) => /^Schema: /.test(t))).toBe(false);
    expect(plan.elemente.some((e) => e.t === "text" && e.farbe === "blau")).toBe(false);
    expect(plan.elemente.some((e) => e.t === "rect" && e.fill === "gelb")).toBe(false);
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("avec plan : les symboles de la maison dessus — deux postes, deux Warngeber, la Zentrale, chacun avec son km", () => {
    const b = blattVon();
    const plan = blattPlan(b, messen, { lageplan: LP });
    const hg = plan.elemente.find((e) => e.t === "hintergrund");
    const sym = plan.elemente.filter((e) => e.t === "bild");
    expect(sym.map((e) => e.art).sort()).toEqual(["wg", "wg", "zfs", "zfs", "zp"]);
    for (const e of sym) {
      expect(e.w / e.h, e.art).toBeCloseTo(SYMBOL_MASS[e.art].verhaeltnis, 6);
      expect(e.x).toBeGreaterThanOrEqual(19); expect(e.x + e.w).toBeLessThanOrEqual(823);
      expect(e.y).toBeGreaterThanOrEqual(109); expect(e.y + e.h).toBeLessThanOrEqual(265);
    }
    // À la place que la maison leur donne, en parts du plan : poste à gauche, Warngeber, Zentrale, Warngeber, poste à droite.
    const mitte = (e) => (e.x + e.w / 2 - hg.x) / hg.w;
    const zfs = sym.filter((e) => e.art === "zfs").map(mitte).sort((x, y) => x - y);
    expect(zfs[0]).toBeCloseTo(LAGEPLAN_ORTE.zfs_links.x, 2); expect(zfs[1]).toBeCloseTo(LAGEPLAN_ORTE.zfs_rechts.x, 2);
    expect(mitte(sym.find((e) => e.art === "zp"))).toBeCloseTo(0.5, 2);
    const texte = plan.elemente.filter((e) => e.t === "text").map((e) => e.text);
    expect(texte.filter((t) => t === "ZFS")).toHaveLength(2);
    expect(texte.filter((t) => t === "WG")).toHaveLength(2);
    expect(texte.filter((t) => t === "ZP")).toHaveLength(1);
    const km = (z) => `km ${String(z.toFixed(3)).replace(".", ",")}`;
    for (const z of [b.links.beginnKm, b.rechts.beginnKm, b.links.km, b.rechts.km]) expect(texte, km(z)).toContain(km(z));
  });

  it("avec plan : un symbole déplacé par le planificateur est posé où il l'a mis", () => {
    const hg = (p) => p.elemente.find((e) => e.t === "hintergrund");
    const plan = blattPlan(blattVon(), messen, { lageplan: { ...LP, orte: { zp: { x: 0.25, y: 0.5 } } } });
    const zp = plan.elemente.find((e) => e.t === "bild" && e.art === "zp");
    expect((zp.x + zp.w / 2 - hg(plan).x) / hg(plan).w).toBeCloseTo(0.25, 6);
    expect((zp.y + zp.h / 2 - hg(plan).y) / hg(plan).h).toBeCloseTo(0.5, 6);
  });

  it("sans plan : le schéma, avec le poste de la maison à la place du bonhomme en traits", () => {
    const ohne = blattPlan(blattVon(), messen);
    expect(ohne.elemente.filter((e) => e.t === "bild").map((e) => e.art)).toEqual(["zfs", "zfs"]);
    expect(ohne.elemente.some((e) => e.t === "kreis")).toBe(false);
    expect(ohne.elemente.some((e) => e.t === "text" && /^Schema: /.test(e.text))).toBe(true);
    expect(ohne.elemente.filter((e) => e.t === "rect" && e.fill === "gelb" && e.h === 11)).toHaveLength(3);
  });

  it("Postenplan : aucun symbole d'ATWS sur le plan", () => {
    const b = { ...blattVon(), blattArt: "postenplan" };
    expect(blattPlan(b, messen, { lageplan: LP }).elemente.some((e) => e.t === "bild")).toBe(false);
  });

  it("un plan très étroit (715 × 90) garde ses proportions : la largeur commande", () => {
    const plan = blattPlan(blattVon(), messen, { lageplan: { breite: 715, hoehe: 90, seite: 17 } });
    const b = plan.elemente.find((e) => e.t === "hintergrund");
    expect(b.w).toBeCloseTo(804, 6);
    expect(b.w / b.h).toBeCloseTo(715 / 90, 6);
    expect(b.y + b.h / 2).toBeCloseTo(109 + 156 / 2, 6);
    for (const e of plan.elemente.filter((x) => x.t === "bild")) { expect(e.y).toBeGreaterThanOrEqual(109); expect(e.y + e.h).toBeLessThanOrEqual(265); }
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("« Warnsignal » : une case cochée comme sur la feuille de la maison ; « Firma » : la maison par défaut", () => {
    const plan = blattPlan(blattVon(), messen);
    const t = plan.elemente.filter((e) => e.t === "text");
    const wa = t.find((e) => e.text === "WA2");
    expect(wa).toBeTruthy();
    const kasten = plan.elemente.find((e) => e.t === "rect" && e.w === 9 && e.h === 9 && Math.abs(e.y - (wa.y - 7)) < 1.5 && e.x > wa.x);
    expect(kasten, "la case à droite de WA2").toBeTruthy();
    expect(t.some((e) => e.text === "X" && Math.abs(e.x - (kasten.x + 4.5)) < 0.1 && Math.abs(e.y - (kasten.y + 7.2)) < 0.1)).toBe(true);
    // Firma : « Josan GmbH » sur Planer et Planprüfer, rien sur Montage et TFA ; nom et date jamais fabriqués.
    expect(t.filter((e) => e.text === "Josan GmbH")).toHaveLength(2);
    const mit = blattPlan(blattVon(), messen, { planer: { firma: "Banc GmbH", name: "Planerin Banc", datum: "05.03.2026" } });
    const tm = mit.elemente.filter((e) => e.t === "text").map((e) => e.text);
    expect(tm.filter((x) => x === "Josan GmbH")).toHaveLength(1);
    expect(tm).toContain("Banc GmbH");
  });

  it("le PDF : la légende y est avec le fichier du plan, pas sans lui ; rien ne déborde", async () => {
    const anlage = { seite: 1, drehung: 0, inhaltDrehung: 90, kasten: { x0: 200, y0: 100, x1: 400, y1: 700 } };
    const lesen = async (bytes) => {
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
      const page = await doc.getPage(1);
      const ops = await page.getOperatorList();
      return { text: (await page.getTextContent()).items.map((i) => i.str).join(" "), formulare: ops.fnArray.filter((fn) => fn === pdfjs.OPS.paintFormXObjectBegin).length,
        bilder: ops.fnArray.filter((fn) => fn === pdfjs.OPS.paintImageXObject).length };
    };
    const mit = await blattPdf(pdfLib, [blattVon()], { status: "entwurf", lageplan: { planBytes: await seiteMitPlan(), anlage } });
    expect(mit.ueberlaeufe).toEqual([]);
    const a = await lesen(mit.bytes);
    expect(a.text).toContain("Lageplanskizze (Anlage, Seite 1)");
    expect(a.formulare).toBe(1);
    expect(a.bilder, "les symboles de la maison sont incrustés : poste ×2, Warngeber ×2, Zentrale").toBe(5);
    expect(a.text, "les libellés du plan d'origine sont sur la feuille : la page est incrustée, pas redessinée").toContain("Gleis Beispiel 12");

    const ohne = await blattPdf(pdfLib, [blattVon()], { status: "entwurf", lageplan: { planBytes: null, anlage } });
    const o = await lesen(ohne.bytes);
    expect(o.text).not.toContain("Lageplanskizze");
    expect(o.formulare).toBe(0);
    expect(o.bilder, "sans plan : les deux postes du schéma").toBe(2);
    const nackt = await lesen((await blattPdf(pdfLib, [blattVon()], { status: "entwurf" })).bytes);
    expect(o.text).toBe(nackt.text);
  });
});

describe("⑤ le cadre d'un plan numérisé, et les symboles", () => {
  /** Une image blanche de 200 × 100 avec de l'encre dans le rectangle donné. */
  const bild = (felder, kanal = 3) => {
    const B = 200; const H = 100; const d = new Uint8Array(B * H * kanal).fill(255);
    for (const [x0, y0, x1, y1] of felder) for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const k = (y * B + x) * kanal; d[k] = 0; d[k + 1] = 0; d[k + 2] = 0; }
    return { data: d, width: B, height: H };
  };

  it("la bande encrée d'une page numérisée, avec sa marge de 4 %", () => {
    const k = tintenKasten(bild([[20, 40, 180, 70]]));
    expect(k.x0).toBeCloseTo(0.1 - 0.04, 2); expect(k.x1).toBeCloseTo(0.9 + 0.04, 2);
    expect(k.y0).toBeCloseTo(0.4 - 0.04, 2); expect(k.y1).toBeCloseTo(0.7 + 0.04, 2);
  });

  it("le titre du plan, un peu à l'écart des voies, reste dedans ; une marque de perforation au bord reste dehors", () => {
    const k = tintenKasten(bild([[20, 40, 180, 70], [90, 33, 110, 35], [60, 95, 62, 97]]));
    expect(k.y0).toBeLessThan(0.33);          // le titre, à 5 % au-dessus des voies
    expect(k.y1).toBeLessThan(0.8);           // la marque à 95 % de la hauteur n'élargit pas le cadre
  });

  it("une image pleine d'encre, une image vide, une image sans octets : rien à resserrer", () => {
    expect(tintenKasten(bild([[0, 0, 200, 100]]))).toBeNull();
    expect(tintenKasten(bild([]))).toBeNull();
    expect(tintenKasten(null)).toBeNull();
    expect(tintenKasten({ width: 10, height: 10 })).toBeNull();
    // RGBA : opaque, l'encre compte comme en RGB ; transparente (le calque vide d'un plan), elle ne compte pas.
    const rgba = bild([[20, 40, 180, 70]], 4);
    expect(tintenKasten(rgba)).toEqual(tintenKasten(bild([[20, 40, 180, 70]])));
    for (let k = 3; k < rgba.data.length; k += 4) rgba.data[k] = 0;
    expect(tintenKasten(rgba)).toBeNull();
  });

  it("le cadre des images du plan prime sur celui de tout le dessin", () => {
    const a = { seite: 22, zu: "Abschnitt 1", bilder: 2, pfade: 11, drehung: 0, inhaltDrehung: 90, inhaltKasten: { x0: 46, y0: 53, x1: 561, y1: 772 }, bildKasten: { x0: 190, y0: 53, x1: 452, y1: 772 } };
    expect(lageplanAnlage({ anlagen: [a] }).kasten).toEqual(a.bildKasten);
    expect(lageplanMass(lageplanAnlage({ anlagen: [a] }))).toEqual({ breite: 719, hoehe: 262 });
    const ohne = { ...a }; delete ohne.bildKasten;
    expect(lageplanAnlage({ anlagen: [ohne] }).kasten).toEqual(a.inhaltKasten);
  });

  it("les trois symboles de la maison : des images lisibles, à leurs proportions", () => {
    expect(Object.keys(SYMBOL_BILD).sort()).toEqual(["wg", "zfs", "zp"]);
    for (const art of ["zfs", "wg", "zp"]) {
      const s = SYMBOL_BILD[art]; const b = symbolBytes(art);
      expect(s.breite / s.hoehe, art).toBeCloseTo(SYMBOL_MASS[art].verhaeltnis, 6);
      // Tous détourés : des PNG à fond transparent, pour ne masquer du plan que leur silhouette.
      expect(s.typ, art).toBe("png");
      expect([...b.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
      expect(b[25], `${art} : PNG avec canal alpha`).toBe(6);
      expect(symbolUrl(art)).toMatch(/^data:image\/(png|jpeg);base64,/);
    }
    expect(symbolBytes("inconnu")).toBeNull();
    expect(symbolUrl("inconnu")).toBeNull();
  });
});

describe("⑥ les places prises au dessin du planificateur (fonction Lageplan)", () => {
  const blatt = blattVon();
  const BILD = { breite: 1000, hoehe: 1414 };
  const kmA = Math.min(blatt.links.beginnKm, blatt.rechts.beginnKm);
  const kmB = Math.max(blatt.links.beginnKm, blatt.rechts.beginnKm);
  // Le plan calé d'un bord à l'autre de l'image, sur une ligne à mi-hauteur.
  const zeichnung = { seite: 1, bild: BILD, versatz: {}, referenzen: [{ x: 100, y: 700, km: kmA }, { x: 900, y: 700, km: kmB }] };
  /** La page entière comme découpe : les fractions se lisent directement. */
  const ganz = (drehung) => ({ nr: 1, drehung, feld: { links: 0, unten: 0, rechts: 595, oben: 842, seiteX: 0, seiteY: 0, seiteBreite: 595, seiteHoehe: 842 } });
  const gezeichnet = zeichnen(blatt, zeichnung, BILD);
  const objekt = (id) => gezeichnet.objekte.find((o) => o.id === id);

  it("le dessin calé donne ses cinq symboles ; chacun garde sa place, plan droit", () => {
    expect(gezeichnet.fehler).toBeNull();
    const orte = lageplanOrte(blatt, zeichnung, ganz(0));
    expect(Object.keys(orte).sort()).toEqual(Object.keys(ORT_VON_OBJEKT).sort());
    for (const [ort, id] of Object.entries(ORT_VON_OBJEKT)) {
      expect(orte[ort].x, ort).toBeCloseTo(objekt(id).x / BILD.breite, 6);
      expect(orte[ort].y, ort).toBeCloseTo(objekt(id).y / BILD.hoehe, 6);
    }
    // Les deux postes sont aux deux bouts du calage, la Zentrale entre eux.
    const xs = [orte.zfs_links.x, orte.zp.x, orte.zfs_rechts.x];
    expect(Math.min(xs[0], xs[2])).toBeLessThan(xs[1]);
    expect(Math.max(xs[0], xs[2])).toBeGreaterThan(xs[1]);
  });

  it("un plan couché : le point tourne avec lui (90, 180, 270)", () => {
    const o = objekt(ORT_VON_OBJEKT.zp);
    const u = o.x / BILD.breite; const unten = o.y / BILD.hoehe;
    expect(lageplanOrte(blatt, zeichnung, ganz(90)).zp).toEqual({ x: expect.closeTo(1 - unten, 6), y: expect.closeTo(u, 6) });
    expect(lageplanOrte(blatt, zeichnung, ganz(180)).zp).toEqual({ x: expect.closeTo(1 - u, 6), y: expect.closeTo(1 - unten, 6) });
    expect(lageplanOrte(blatt, zeichnung, ganz(270)).zp).toEqual({ x: expect.closeTo(unten, 6), y: expect.closeTo(1 - u, 6) });
  });

  it("la découpe du plan : la place se compte dans la découpe ; un symbole hors d'elle n'est pas rendu", () => {
    // La moitié gauche de la page seulement.
    const halb = { nr: 1, drehung: 0, feld: { links: 0, unten: 0, rechts: 297.5, oben: 842, seiteX: 0, seiteY: 0, seiteBreite: 595, seiteHoehe: 842 } };
    const orte = lageplanOrte(blatt, zeichnung, halb);
    for (const [ort, id] of Object.entries(ORT_VON_OBJEKT)) {
      const u = objekt(id).x / BILD.breite;
      if (u <= 0.5) expect(orte[ort].x, ort).toBeCloseTo(u * 2, 6); else expect(orte && orte[ort], ort).toBeUndefined();
    }
    expect(Object.keys(orte).length).toBeGreaterThan(0);
    expect(Object.keys(orte).length).toBeLessThan(5);
  });

  it("un symbole déplacé à la main suit sur la feuille", () => {
    const verschoben = { ...zeichnung, versatz: { zentrale: { dx: 50, dy: -100 } } };
    const vor = lageplanOrte(blatt, zeichnung, ganz(0)).zp;
    const nach = lageplanOrte(blatt, verschoben, ganz(0)).zp;
    expect(nach.x - vor.x).toBeCloseTo(50 / BILD.breite, 6);
    expect(nach.y - vor.y).toBeCloseTo(-100 / BILD.hoehe, 6);
  });

  it("la légende de la feuille dit d'où viennent les places : schématiques, dessinées, ou en partie", () => {
    const legende = (orte) => blattPlan(blatt, messen, { lageplan: { breite: 600, hoehe: 200, seite: 1, orte } }).elemente.filter((e) => e.t === "text").map((e) => e.text).join(" ");
    expect(legende(null)).toContain("schematisch in den Lageplan eingetragen");
    expect(legende(lageplanOrte(blatt, zeichnung, ganz(0)))).toContain("wo sie im Lageplan eingezeichnet wurden");
    expect(legende({ zp: { x: 0.5, y: 0.5 } })).toContain("die übrigen schematisch");
  });

  it("rien à reprendre : pas de dessin, une autre page, pas de dimensions, plan non calé, pas de découpe", () => {
    expect(lageplanOrte(blatt, null, ganz(0))).toBeNull();
    expect(lageplanOrte(blatt, { ...zeichnung, seite: 2 }, ganz(0))).toBeNull();
    expect(lageplanOrte(blatt, { ...zeichnung, seite: null }, ganz(0))).toBeNull();
    expect(lageplanOrte(blatt, { ...zeichnung, bild: undefined }, ganz(0))).toBeNull();
    expect(lageplanOrte(blatt, { ...zeichnung, referenzen: [zeichnung.referenzen[0]] }, ganz(0))).toBeNull();
    expect(lageplanOrte(blatt, zeichnung, null)).toBeNull();
    expect(lageplanOrte(blatt, zeichnung, { nr: 1, drehung: 0 })).toBeNull();
    expect(lageplanOrte(null, zeichnung, ganz(0))).toBeNull();
  });

  it("de bout en bout : la feuille sort avec le dessin du planificateur, sans rien qui déborde", async () => {
    const anlage = { seite: 1, drehung: 0, inhaltDrehung: 90, kasten: { x0: 200, y0: 100, x1: 400, y1: 700 } };
    const doc = await PDFDocument.create();
    const lp = await lageplanEinbetten(pdfLib, doc, { planBytes: await seiteMitPlan(), anlage });
    expect(lp.feld).toMatchObject({ links: 196, rechts: 404, unten: 96, oben: 704, seiteBreite: 595, seiteHoehe: 842 });
    const mit = await blattPdf(pdfLib, [blatt], { status: "entwurf", lageplan: { planBytes: await seiteMitPlan(), anlage, zeichnungen: { 0: zeichnung } } });
    const ohne = await blattPdf(pdfLib, [blatt], { status: "entwurf", lageplan: { planBytes: await seiteMitPlan(), anlage } });
    expect(mit.ueberlaeufe).toEqual([]);
    expect(new TextDecoder().decode(mit.bytes.slice(0, 5))).toBe("%PDF-");
    // Un dessin d'une autre page ne change rien à la feuille.
    const fremd = await blattPdf(pdfLib, [blatt], { status: "entwurf", lageplan: { planBytes: await seiteMitPlan(), anlage, zeichnungen: { 0: { ...zeichnung, seite: 9 } } } });
    expect(fremd.bytes.length).toBe(ohne.bytes.length);
  });
});
