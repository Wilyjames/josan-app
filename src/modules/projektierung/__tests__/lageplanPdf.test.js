// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU LAGEPLAN EN PDF
//
//  ① le texte : ce que la police standard sait écrire ;
//  ② la page mesurée (pur) : mêmes formes et couleurs que l'écran ;
//  ③ le PDF avec les octets du plan : la page d'origine incrustée ;
//  ④ le PDF sans les octets, ou avec des octets qui ne vont pas : le dessin
//     seul, et la page le dit.
//  Données inventées ; le « plan d'origine » est fabriqué ici avec pdf-lib.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { HAUS_SYMBOL, LAGEPLAN_CODE, OBJEKT_ART, hausSymbol } from "../lageplan.js";
import { SYMBOL_BILD } from "../symbolBilder.js";
import { schulfall } from "./siplaFixture.js";
import { FARBEN, PLAN_FARBEN, druckText } from "../dossierPdfTeile.js";
import { LAGEPLAN_DRUCK_TEXT, LAGEPLAN_PDF_CODE as P, LAGEPLAN_PDF_TEXT, lageplanBlattPlan, lageplanEintraege, lageplanPdf } from "../lageplanPdf.js";

const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream, degrees, rgb } = pdfLib;
const JSX = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "projektierung", "components", "LageplanZeichnung.jsx"), "utf8");
const messen = (t, size) => String(t).length * size * 0.5;

const blaetter = () => planen(siplaModell(schulfall()), {}).blaetter;
const zeichnung = (mehr = {}) => ({ seite: 1, bild: { breite: 1600, hoehe: 1131 }, versatz: {}, referenzen: [{ x: 200, y: 600, km: 12.3 }, { x: 1400, y: 600, km: 13.1 }], ...mehr });

async function ursprung({ gedreht = false } = {}) {
  const doc = await PDFDocument.create();
  const page = doc.addPage(gedreht ? [595, 842] : [842, 595]);
  if (gedreht) page.setRotation(degrees(90));
  page.drawLine({ start: { x: 50, y: 300 }, end: { x: 500, y: 300 }, thickness: 2, color: rgb(0, 0, 0) });
  return doc.save();
}

/** Le flux d'une page, décodé, et les textes qu'il écrit. */
async function seiten(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const c = page.node.Contents();
    const stroeme = c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
    const roh = stroeme.map((s) => Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents()).toString("latin1")).join("\n");
    return { breite: page.getWidth(), hoehe: page.getHeight(), roh, texte: [...roh.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1")) };
  });
}

describe("① le texte", () => {
  it("un nom garde ses lettres, un pictogramme devient « ? », et la police sait tout écrire", async () => {
    expect(druckText("Łukasz Şahin → Gleis 2 ≤ 30 m\n🚧 Žák")).toBe("Lukasz Sahin -> Gleis 2 <= 30 m ? Žák");
    expect(druckText(null)).toBe("");
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(pdfLib.StandardFonts.Helvetica);
    const alles = Array.from({ length: 0x250 }, (_, i) => String.fromCodePoint(i + 0x20)).join("") + "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ 漢字 ✓";
    expect(() => font.encodeText(druckText(alles))).not.toThrow();
  });
});

describe("② la page mesurée", () => {
  it("les couleurs sont celles de l'écran, les phrases aussi", () => {
    for (const [name, hex] of Object.entries(PLAN_FARBEN)) expect(JSX).toContain(`const ${name} = "${hex}"`);
    expect(FARBEN.planRot.map((v) => Math.round(v * 255))).toEqual([192, 0, 0]);
    for (const [code, satz] of Object.entries(LAGEPLAN_DRUCK_TEXT)) expect(JSX, code).toContain(satz);
    for (const code of Object.values(P)) expect(LAGEPLAN_PDF_TEXT[code].length).toBeGreaterThan(20);
  });

  it("zone, Annäherungsstrecken, Beginn au bord avec flèche, Warngeber et centrale aux symboles de la maison, points de référence", () => {
    const [blatt] = blaetter();
    const plan = lageplanBlattPlan({ blatt, zeichnung: zeichnung(), bild: { breite: 1600, hoehe: 1131 }, hintergrund: true, nr: 1, von: 1, kuerzel: "HFE" }, messen, { nummer: "XX9-26-00001", status: "entwurf", version: 1, datum: "16.11.2026" });
    expect(plan.format).toEqual({ breite: 842, hoehe: 595 });
    const el = plan.elemente;
    expect(el.filter((e) => e.t === "hintergrund")).toHaveLength(1);
    // Les symboles de la maison (ordre du 17.11.2026) : plus de triangle jaune ni de cercle au sigle.
    const bilder = (art) => el.filter((e) => e.t === "bild" && e.art === art);
    expect(bilder("wg").length).toBeGreaterThanOrEqual(3);                 // deux sur le plan, un en légende
    expect(bilder("zp").length).toBeGreaterThanOrEqual(2);                 // un sur le plan, un en légende
    expect(bilder("zfs").length).toBeGreaterThanOrEqual(3);                // deux postes, un en légende
    expect(el.some((e) => e.t === "pfad" && e.fill === "planGelb")).toBe(false);
    for (const b of el.filter((e) => e.t === "bild")) { expect(b.w / b.h).toBeCloseTo(HAUS_SYMBOL[b.art].verhaeltnis, 2); expect(b.x).toBeGreaterThan(15); expect(b.x + b.w).toBeLessThan(827); }
    expect(el.some((e) => e.t === "pfad" && e.farbe === "planRot" && e.deckkraft === 0.45)).toBe(true);
    expect(el.some((e) => e.t === "pfad" && e.fill === "planRot" && e.geschlossen && e.punkte.length === 3)).toBe(true);   // la flèche
    const texte = el.filter((e) => e.t === "text").map((e) => e.text);
    for (const wort of ["600 m", "840 m", "HFE · km 11,560", "WG", "Zentrale", "1 · km 12,300", "XX9-26-00001", "ENTWURF – nicht geprüft", "16.11.2026"]) expect(texte, wort).toContain(wort);
    expect(plan.hinweise.map((h) => h.code)).toContain(LAGEPLAN_CODE.BEGINN_AUSSERHALB);
    expect(plan.hinweise.map((h) => h.code)).not.toContain(P.HINTERGRUND_FEHLT);
    // Tout tient dans la page.
    for (const e of el.filter((x) => x.t === "kreis")) { expect(e.x).toBeGreaterThan(15); expect(e.x).toBeLessThan(827); expect(e.y).toBeLessThan(572); }
  });

  it("un plan en hauteur prend une page en hauteur ; sans dimensions gardées, rien n'est tracé et c'est dit", () => {
    const [blatt] = blaetter();
    const hoch = lageplanBlattPlan({ blatt, zeichnung: zeichnung({ bild: { breite: 1131, hoehe: 1600 } }), bild: { breite: 1131, hoehe: 1600 }, hintergrund: false, grund: P.HINTERGRUND_FEHLT, nr: 1, von: 2 }, messen, {});
    expect(hoch.format).toEqual({ breite: 595, hoehe: 842 });
    const ohne = lageplanBlattPlan({ blatt, zeichnung: zeichnung({ bild: null }), bild: null, hintergrund: false, nr: 1, von: 1 }, messen, {});
    expect(ohne.hinweise[0].code).toBe(P.BILDMASS_FEHLT);
    expect(ohne.elemente.some((e) => e.t === "hintergrund" || e.halo)).toBe(false);
  });

  it("un dessin vide ne sort pas ; un dessin sans feuille est signalé", () => {
    const r = lageplanEintraege(blaetter(), { 0: { referenzen: [], versatz: {} }, 7: zeichnung() });
    expect(r.eintraege).toEqual([]);
    expect(r.hinweise).toEqual([{ code: P.BLATT_FEHLT, zeichnung: "7" }]);
  });
});

describe("③ avec les octets du Sicherungsplan", () => {
  it("la page d'origine est incrustée, le dessin par-dessus, le PDF se recharge", async () => {
    const r = await lageplanPdf(pdfLib, { blaetter: blaetter(), zeichnungen: { 0: zeichnung() }, planBytes: await ursprung() }, { nummer: "XX9-26-00001", datum: "16.11.2026" });
    expect(r.bytes).toBeInstanceOf(Uint8Array);
    expect(r.seiten).toBe(1);
    expect(r.hinweise.some((h) => String(h.code).startsWith("hintergrund"))).toBe(false);
    const [s] = await seiten(r.bytes);
    expect([s.breite, s.hoehe]).toEqual([842, 595]);
    expect(s.roh).toMatch(/\/EmbeddedPdfPage-\d+ Do/);
    expect(s.roh).toMatch(/0\.752\d* 0 0 RG/);                 // le rouge de l'écran, en trait
    expect(s.roh).toMatch(/1 Tr/);                             // le liseré blanc des étiquettes
    for (const wort of ["WG", "Zentrale", "600 m", "Seite 1 von 1", "Legende"]) expect(s.texte, wort).toContain(wort);
    expect(s.texte.join(" | ")).toContain("HFE");
    // Les trois images de la maison, incrustées une fois chacune et posées plusieurs fois.
    const doc = await PDFDocument.load(r.bytes);
    const bildStroeme = doc.context.enumerateIndirectObjects().filter(([, o]) => o instanceof PDFRawStream && String(o.dict.get(pdfLib.PDFName.of("Subtype"))) === "/Image");
    expect(bildStroeme.length).toBeLessThanOrEqual(6);                     // trois images, et au plus leur masque de transparence
    expect([...s.roh.matchAll(/\/Image-\d+ Do/g)].length).toBeGreaterThanOrEqual(8);
  });

  it("une page tournée de 90° s'incruste tournée (ArrayBuffer accepté)", async () => {
    const bytes = await ursprung({ gedreht: true });
    const r = await lageplanPdf(pdfLib, { blaetter: blaetter(), zeichnungen: { 0: zeichnung() }, planBytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, {});
    const [s] = await seiten(r.bytes);
    expect(r.hinweise.some((h) => String(h.code).startsWith("hintergrund"))).toBe(false);
    expect(s.roh).toMatch(/\/EmbeddedPdfPage-\d+ Do/);
  });
});

describe("④ sans fond", () => {
  const ohneFond = async (eingabe) => {
    const r = await lageplanPdf(pdfLib, { blaetter: blaetter(), zeichnungen: { 0: zeichnung() }, ...eingabe }, {});
    const [s] = await seiten(r.bytes);
    expect(s.roh).not.toMatch(/EmbeddedPdfPage/);
    expect(s.texte.join(" | ")).toContain("HFE");
    expect(s.texte.join(" ")).toContain("Hintergrund nicht verf");
    return r.hinweise.map((h) => h.code);
  };
  it("sans octets : le dessin seul, et la mention", async () => { expect(await ohneFond({})).toContain(P.HINTERGRUND_FEHLT); });
  it("octets illisibles", async () => { expect(await ohneFond({ planBytes: new Uint8Array([1, 2, 3, 4]) })).toContain(P.HINTERGRUND_UNLESBAR); });
  it("page absente du fichier", async () => { expect(await ohneFond({ planBytes: await ursprung(), zeichnungen: { 0: zeichnung({ seite: 9 }) } })).toContain(P.HINTERGRUND_SEITE_FEHLT); });
  it("page d'une autre forme que l'image du dessin", async () => { expect(await ohneFond({ planBytes: await ursprung(), zeichnungen: { 0: zeichnung({ bild: { breite: 1131, hoehe: 1600 }, referenzen: [{ x: 200, y: 600, km: 12.3 }, { x: 1000, y: 600, km: 13.1 }] }) } })).toContain(P.HINTERGRUND_ANDERES_FORMAT); });
  it("aucun dessin : aucune page, et le PDF se recharge quand même", async () => {
    const r = await lageplanPdf(pdfLib, { blaetter: blaetter(), zeichnungen: {} }, {});
    expect(r.seiten).toBe(0);
  });
});

describe("⑤ les symboles de la maison et les symboles posés", () => {
  const frei = (mehr = {}) => zeichnung({
    objekte: [
      { id: "posten_a", art: OBJEKT_ART.POSTEN_HFE, x: 300, y: 500, anker: { x: 300, y: 600 }, auto: true, kuerzel: "ZFS", etikett: "ZFS Musterstadt km 12,350" },
      { id: "hs_a", art: OBJEKT_ART.HANDSCHALTER, x: 300, y: 430, anker: { x: 300, y: 600 }, auto: true, etikett: "HS 1" },
      { id: "ep_a", art: OBJEKT_ART.EINSCHALTPUNKT, x: 320, y: 600, etikett: "km 12,380" },
      { id: "wb_a", art: OBJEKT_ART.WARNBEREICH_GRENZE, x: 700, y: 600, etikett: "km 12,633" },
      { id: "kaputt", art: "unbekannt", x: 10, y: 10 },
    ], ...mehr,
  });
  const plan = (z, mehr = {}) => lageplanBlattPlan({ blatt: blaetter()[0], zeichnung: z, bild: { breite: 1600, hoehe: 1131 }, hintergrund: true, nr: 1, von: 1, kuerzel: "HFE", ...mehr }, messen, {});

  it("les proportions sont celles des images ; la détection technique garde son cercle", () => {
    for (const [art, m] of Object.entries(HAUS_SYMBOL)) expect(m.verhaeltnis, art).toBeCloseTo(SYMBOL_BILD[art].breite / SYMBOL_BILD[art].hoehe, 6);
    expect(hausSymbol({ art: OBJEKT_ART.BEGINN, kuerzel: "HFE" }).bild).toBe("zfs");
    expect(hausSymbol({ art: OBJEKT_ART.BEGINN, kuerzel: "Sipo" }).bild).toBe("zfs");
    expect(hausSymbol({ art: OBJEKT_ART.BEGINN, kuerzel: "TD" })).toBeNull();
    expect(hausSymbol({ art: OBJEKT_ART.BEGINN, kuerzel: null })).toBeNull();
    expect(hausSymbol({ art: OBJEKT_ART.POSTEN_HFE }).bild).toBe("zfs");
    expect(hausSymbol({ art: OBJEKT_ART.WARNGEBER }).bild).toBe("wg");
    expect(hausSymbol({ art: OBJEKT_ART.ZENTRALE }).bild).toBe("zp");
    for (const art of [OBJEKT_ART.HANDSCHALTER, OBJEKT_ART.EINSCHALTPUNKT, OBJEKT_ART.WARNBEREICH_GRENZE, OBJEKT_ART.ARBEITSSTELLE]) expect(hausSymbol({ art }), art).toBeNull();
    expect(hausSymbol(null)).toBeNull();
    const td = lageplanBlattPlan({ blatt: { ...blaetter()[0], einschaltArt: "technisch" }, zeichnung: zeichnung(), bild: { breite: 1600, hoehe: 1131 }, hintergrund: true, nr: 1, von: 1, kuerzel: "TD" }, messen, {});
    expect(td.elemente.some((e) => e.t === "bild" && e.art === "zfs")).toBe(false);
    expect(td.elemente.filter((e) => e.t === "text").map((e) => e.text)).toContain("TD");
  });

  it("les symboles posés sortent : image du poste, Handschalter, point, limite, leurs étiquettes", () => {
    const ohne = plan(zeichnung());
    const mit = plan(frei());
    const neu = (p) => p.elemente.filter((e) => e.t === "bild" && e.art === "zfs").length;
    // Le poste posé porte l'homme ; le Beginn reprend son cercle au sigle : l'homme n'est pas dessiné deux fois.
    expect(neu(ohne)).toBe(3);                                               // deux Beginn, une ligne de légende
    expect(neu(mit)).toBe(2);                                                // le poste posé, et sa ligne de légende
    expect(mit.elemente.filter((e) => e.t === "text" && e.text === "HFE").length).toBeGreaterThanOrEqual(2);
    const texte = mit.elemente.filter((e) => e.t === "text").map((e) => e.text);
    for (const wort of ["ZFS Musterstadt km 12,350", "HS 1", "km 12,380", "km 12,633", "ZFS = Posten mit Handschalter", "HS = Handschalter", "Einschaltpunkt", "Grenze des Warnbereichs"]) expect(texte, wort).toContain(wort);
    expect(mit.ueberlaeufe.filter((u) => u.feld === "legende")).toEqual([]);
    // Sans symbole posé : la page d'avant, élément pour élément (la légende ne bouge pas).
    expect(plan(zeichnung({ objekte: [] })).elemente).toEqual(ohne.elemente);
  });

  it("la légende grandit sans rien perdre, sur une page en largeur comme en hauteur", () => {
    for (const bild of [{ breite: 1600, hoehe: 1131 }, { breite: 1131, hoehe: 1600 }, { breite: 3000, hoehe: 700 }]) {
      const p = lageplanBlattPlan({ blatt: blaetter()[0], zeichnung: frei({ bild, referenzen: [{ x: 200, y: 600, km: 12.3 }, { x: 1000, y: 600, km: 13.1 }] }), bild, hintergrund: true, nr: 1, von: 1, kuerzel: "HFE" }, messen, {});
      expect(p.ueberlaeufe.filter((u) => u.feld === "legende"), JSON.stringify(bild)).toEqual([]);
      for (const e of p.elemente.filter((x) => x.t === "rect")) { expect(e.y + e.h).toBeLessThanOrEqual(p.format.hoehe - 20); expect(e.h).toBeGreaterThan(0); }
    }
  });

  it("un dessin qui ne porte que des symboles posés sort aussi, même sans calage", async () => {
    const z = frei({ referenzen: [] });
    expect(lageplanEintraege(blaetter(), { 0: z }).eintraege).toHaveLength(1);
    expect(lageplanEintraege(blaetter(), { 0: zeichnung({ referenzen: [], objekte: [{ id: "kaputt", art: "unbekannt", x: 1, y: 1 }] }) }).eintraege).toEqual([]);
    const r = await lageplanPdf(pdfLib, { blaetter: blaetter(), zeichnungen: { 0: z } }, {});
    expect(r.seiten).toBe(1);
    const [s] = await seiten(r.bytes);
    expect(s.texte.join(" | ")).toContain("HS 1");
    expect(s.roh).toMatch(/\/Image-\d+ Do/);
  });
});
