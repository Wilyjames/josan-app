// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU LECTEUR (PDF → lignes)
//
//  Le PDF de ce banc est fabriqué ici, avec des mots inventés : il imite les
//  deux choses qui font la difficulté du vrai formulaire —
//  ① les cases sont des IMAGES : une case vide (cadre noir) et une case
//     cochée (croix bleue), jugées à leur part d'encre ;
//  ② le texte arrive en morceaux épars, qu'il faut ranger en lignes.
//  ③ Le tout relu par pdf.js, comme dans le navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import { deflateSync } from "node:zlib";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { ANLAGE_ZEILEN_MAX, ANTEIL_AN, ANTEIL_AUS, KASTEN_AN, KASTEN_AUS, KASTEN_UNKLAR, kastenZustand, ohneEinzelneKaestchen, siplaSeiten, tintenAnteil, zeilenBilden } from "../siplaLesen.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const SEITE = 170; // côté de l'image d'une case dans le vrai formulaire

/** Une case de 170 × 170 en RGBA : cadre noir, et croix bleue si `an`. */
function kastenBild(an, rand = 6) {
  const data = new Uint8ClampedArray(SEITE * SEITE * 4).fill(255);
  const punkt = (x, y, r, g, b) => { const k = (y * SEITE + x) * 4; data[k] = r; data[k + 1] = g; data[k + 2] = b; };
  for (let y = 0; y < SEITE; y += 1) {
    for (let x = 0; x < SEITE; x += 1) {
      const amRand = x < rand || y < rand || x >= SEITE - rand || y >= SEITE - rand;
      if (amRand) punkt(x, y, 0, 0, 0);
      else if (an && (Math.abs(x - y) < 20 || Math.abs(x + y - SEITE) < 20)) punkt(x, y, 0, 0, 200);
    }
  }
  return { width: SEITE, height: SEITE, data };
}

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function stueck(typ, daten) {
  const kopf = Buffer.from(typ, "ascii");
  const laenge = Buffer.alloc(4); laenge.writeUInt32BE(daten.length);
  const summe = Buffer.alloc(4); summe.writeUInt32BE(crc32(Buffer.concat([kopf, daten])));
  return Buffer.concat([laenge, kopf, daten, summe]);
}
/** Le PNG d'une image RGBA, pour la poser dans le PDF. */
function png(bild) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(bild.width, 0); ihdr.writeUInt32BE(bild.height, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const roh = Buffer.alloc((bild.width * 4 + 1) * bild.height);
  for (let y = 0; y < bild.height; y += 1) Buffer.from(bild.data.buffer, y * bild.width * 4, bild.width * 4).copy(roh, y * (bild.width * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck("IHDR", ihdr), stueck("IDAT", deflateSync(roh)), stueck("IEND", Buffer.alloc(0))]);
}

describe("① une case se juge à sa part d'encre", () => {
  it("case vide ≈ un cadre, case cochée ≈ cadre et croix : les deux côtés du seuil", () => {
    const leer = tintenAnteil(kastenBild(false));
    const voll = tintenAnteil(kastenBild(true));
    expect(leer).toBeGreaterThan(0.1);
    expect(leer).toBeLessThan(0.3);
    expect(voll).toBeGreaterThan(0.38);
    expect(kastenZustand(leer)).toBe(false);
    expect(kastenZustand(voll)).toBe(true);
  });

  it("entre les deux seuils la case est douteuse — jamais comptée comme vide", () => {
    expect(kastenZustand(0.34)).toBeNull();
    expect(kastenZustand(null)).toBeNull();
    expect(KASTEN_UNKLAR).not.toBe(KASTEN_AUS);
  });

  it("image en RGB sans canal alpha, pixel transparent, image illisible", () => {
    const rgb = { width: 2, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255]) };
    expect(tintenAnteil(rgb)).toBe(0.5);
    const durchsichtig = { width: 2, height: 1, data: new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255]) };
    expect(tintenAnteil(durchsichtig)).toBe(0.5);
    expect(tintenAnteil({ width: 2, height: 2, data: new Uint8ClampedArray(3) })).toBeNull();
    expect(tintenAnteil(null)).toBeNull();
  });
});

describe("② des morceaux épars → des lignes", () => {
  it("du haut vers le bas, de gauche à droite ; un grand blanc devient « | »", () => {
    const zeilen = zeilenBilden([
      { x0: 300, x1: 340, ym: 700, text: "bis km 13,000" },
      { x0: 30, x1: 90, ym: 500, text: "zweite Zeile" },
      { x0: 30, x1: 100, ym: 701, text: "von km 12,400" },
    ]);
    expect(zeilen.map((z) => z.text)).toEqual(["von km 12,400  |  bis km 13,000", "zweite Zeile"]);
    expect(zeilen[0].teile).toEqual([{ x0: 30, x1: 100, text: "von km 12,400" }, { x0: 300, x1: 340, text: "bis km 13,000" }]);
  });

  it("deux morceaux collés se soudent (« v » + « zul »), une case garde son espace", () => {
    const [z] = zeilenBilden([
      { x0: 88, x1: 94, ym: 440, text: "v" }, { x0: 94, x1: 103, ym: 440, text: "zul" },
      { x0: 106, x1: 134, ym: 440, text: "[km/h]" },
    ]);
    expect(z.text).toBe("vzul [km/h]");
    const [k] = zeilenBilden([{ x0: 30, x1: 36, ym: 300, text: "5" }, { x0: 36.2, x1: 45, ym: 302, text: KASTEN_AN }, { x0: 45.5, x1: 120, ym: 300, text: "Sicherungsposten" }]);
    expect(k.text).toBe("5 [X] Sicherungsposten");
  });
});

describe("③ le PDF relu par pdf.js", () => {
  it("texte, case cochée, case vide, image de plan et rotation de page", async () => {
    const doc = await PDFDocument.create();
    const schrift = await doc.embedFont(StandardFonts.Helvetica);
    const an = await doc.embedPng(png(kastenBild(true)));
    const aus = await doc.embedPng(png(kastenBild(false)));

    const p1 = doc.addPage([595, 842]);
    p1.drawText("Sicherungsplan Nr. XX9-26-00001 zu Betra Nr.", { x: 30, y: 800, size: 10, font: schrift });
    p1.drawText("1", { x: 30, y: 700, size: 9, font: schrift });
    p1.drawImage(aus, { x: 40, y: 698, width: 9, height: 9 });
    p1.drawText("UV - Sperrung", { x: 52, y: 700, size: 9, font: schrift });
    p1.drawText("5", { x: 30, y: 680, size: 9, font: schrift });
    p1.drawImage(an, { x: 40, y: 678, width: 9, height: 9 });
    p1.drawText("Sicherungsposten mit Handschalter", { x: 52, y: 680, size: 9, font: schrift });
    p1.drawText("von km 12,400", { x: 30, y: 660, size: 9, font: schrift });
    p1.drawText("bis km 13,000", { x: 300, y: 660, size: 9, font: schrift });

    const p2 = doc.addPage([842, 595]);
    p2.setRotation({ type: "degrees", angle: 270 });
    p2.drawText("Geschwindigkeit [km/h]", { x: 33, y: 400, size: 9, font: schrift });
    p2.drawText("110", { x: 400, y: 400, size: 9, font: schrift });
    p2.drawImage(an, { x: 100, y: 100, width: 300, height: 200 });

    const { seiten, unklareKaestchen } = await siplaSeiten(pdfjs, await doc.save());
    expect(unklareKaestchen).toEqual([]);
    expect(seiten.map((s) => [s.nr, s.breite, s.hoehe, s.drehung])).toEqual([[1, 595, 842, 0], [2, 842, 595, 270]]);
    expect(seiten[0].zeilen.map((z) => z.text)).toEqual([
      "Sicherungsplan Nr. XX9-26-00001 zu Betra Nr.",
      `1 ${KASTEN_AUS} UV - Sperrung`,
      `5 ${KASTEN_AN} Sicherungsposten mit Handschalter`,
      "von km 12,400  |  bis km 13,000",
    ]);
    expect(seiten[0].bilder).toEqual([]);
    // Page tournée : le texte reste horizontal dans l'espace de la page, et la
    // grande image est un plan, pas une case.
    expect(seiten[1].zeilen.map((z) => z.text)).toEqual(["Geschwindigkeit [km/h]  |  110"]);
    expect(seiten[1].bilder).toHaveLength(1);
    expect(seiten[1].bilder[0]).toMatchObject({ breite: 300, hoehe: 200 });
  }, 30000);
});

describe("④ 16.11.2026 · une case douteuse : ce qui a été vu est gardé", () => {
  it("part d'encre et position, dans la liste et sur la page ; une page sans doute n'a pas le champ", async () => {
    // Un cadre épais : ≈ 34 % d'encre, entre les deux seuils.
    const zweifel = kastenBild(false, 16);
    const anteil = tintenAnteil(zweifel);
    expect(anteil).toBeGreaterThan(ANTEIL_AUS);
    expect(anteil).toBeLessThan(ANTEIL_AN);
    const doc = await PDFDocument.create();
    const schrift = await doc.embedFont(StandardFonts.Helvetica);
    const bild = await doc.embedPng(png(zweifel));
    const p1 = doc.addPage([595, 842]);
    p1.drawText("4", { x: 30, y: 700, size: 9, font: schrift });
    p1.drawImage(bild, { x: 40, y: 698, width: 9, height: 9 });
    p1.drawText("ATWS", { x: 52, y: 700, size: 9, font: schrift });
    const p2 = doc.addPage([595, 842]);
    p2.drawText("Seite ohne Kästchen", { x: 30, y: 700, size: 9, font: schrift });
    const { seiten, unklareKaestchen } = await siplaSeiten(pdfjs, await doc.save());
    expect(seiten[0].zeilen.map((z) => z.text)).toEqual([`4 ${KASTEN_UNKLAR} ATWS`]);
    expect(unklareKaestchen).toHaveLength(1);
    expect(unklareKaestchen[0]).toMatchObject({ seite: 1, x: 40, y: 698 });
    expect(unklareKaestchen[0].anteil).toBeCloseTo(anteil, 2);
    expect(Math.abs(unklareKaestchen[0].ym - seiten[0].zeilen[0].y)).toBeLessThanOrEqual(6);
    expect(seiten[0].unklareKaestchen).toEqual(unklareKaestchen);
    expect("unklareKaestchen" in seiten[1]).toBe(false);
  }, 30000);
});

describe("⑤ 16.11.2026 · une petite image seule sur une page d'annexe n'est pas une case", () => {
  const zeile = (y, text) => ({ y, text, teile: [{ x0: 30, x1: 60, text }] });
  it("page d'annexe (peu de lignes) : la marque seule est retirée, sa hauteur rendue", () => {
    const r = ohneEinzelneKaestchen([zeile(805, "Sicherungsplan Nr. XX9-26-00001 zu Betra Nr."), zeile(715.7, KASTEN_UNKLAR), zeile(30, "Seite 23")]);
    expect(r.zeilen.map((z) => z.text)).toEqual(["Sicherungsplan Nr. XX9-26-00001 zu Betra Nr.", "Seite 23"]);
    expect(r.verworfen).toEqual([715.7]);
  });
  it("une case douteuse AVEC son libellé reste, même sur une page courte", () => {
    const r = ohneEinzelneKaestchen([zeile(700, `4 ${KASTEN_UNKLAR} ATWS`), zeile(30, "Seite 3")]);
    expect(r.zeilen).toHaveLength(2);
    expect(r.verworfen).toEqual([]);
  });
  it("page du formulaire (beaucoup de lignes) : une marque seule reste signalée", () => {
    const viele = Array.from({ length: ANLAGE_ZEILEN_MAX }, (_, i) => zeile(800 - i * 12, i === 3 ? KASTEN_UNKLAR : `Zeile ${i}`));
    const r = ohneEinzelneKaestchen(viele);
    expect(r.zeilen).toHaveLength(ANLAGE_ZEILEN_MAX);
    expect(r.verworfen).toEqual([]);
  });
  it("lu par pdf.js : la page d'annexe ne porte plus de case douteuse, la page du formulaire garde la sienne", async () => {
    const zweifel = kastenBild(false, 16);
    const doc = await PDFDocument.create();
    const schrift = await doc.embedFont(StandardFonts.Helvetica);
    const bild = await doc.embedPng(png(zweifel));
    const p1 = doc.addPage([595, 842]);
    p1.drawText("4", { x: 30, y: 700, size: 9, font: schrift });
    p1.drawImage(bild, { x: 40, y: 698, width: 9, height: 9 });
    p1.drawText("ATWS", { x: 52, y: 700, size: 9, font: schrift });
    const p2 = doc.addPage([595, 842]);
    p2.drawText("Anlage zu Abschnitt 1", { x: 30, y: 800, size: 9, font: schrift });
    p2.drawImage(bild, { x: 207, y: 712, width: 9, height: 9 });
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const r = await siplaSeiten(pdfjs, await doc.save());
    expect(r.unklareKaestchen.map((f) => f.seite)).toEqual([1]);
    expect(r.seiten[1].unklareKaestchen).toBeUndefined();
    expect(r.seiten[1].zeilen.map((z) => z.text)).toEqual(["Anlage zu Abschnitt 1"]);
  });
});
