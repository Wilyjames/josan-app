// ============================================================
//  11.08 (le propriétaire) — « est-ce que ça sera scannable ? si on scanne, ça
//  marche ? »
//
//  La question mérite mieux qu'un raisonnement. Ce banc DÉCODE réellement le
//  QR que l'app produit, avec un vrai décodeur (jsQR — celui qu'utilisent les
//  scanners web), et il le fait dans le PIRE cas :
//
//    · on rasterise le SVG tel que `qrSvg` l'émet ;
//    · on remplit la zone du logo de blanc OPAQUE — comme si le logo cachait
//      absolument tout ce qu'il recouvre (un vrai logo laisse passer un peu
//      de contraste, donc la réalité est plus favorable) ;
//    · on décode, et on exige le texte d'origine, caractère pour caractère.
//
//  Si ce banc passe, un téléphone lit le code.
// ============================================================
import { describe, it, expect } from "vitest";
import jsQR from "jsqr";
import { qrSvg, matDeepLink, fzDeepLink } from "../qr.js";

/** Rasterise le SVG émis par l'app, logo compris (masqué en blanc opaque). */
function rastern(svg, { skala = 8, logoMaskieren = true } = {}) {
  const total = +svg.match(/viewBox="0 0 (\d+)/)[1];
  const breite = total * skala;
  // RGBA, tout blanc au départ — comme le fond du QR.
  const px = new Uint8ClampedArray(breite * breite * 4).fill(255);
  const setzen = (x, y, v) => {
    const i = (y * breite + x) * 4;
    px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255;
  };
  // Les modules noirs : `M{x} {y}h1v1h-1z`, un par module.
  const d = (svg.match(/<path d="([^"]*)"/) || ["", ""])[1];
  for (const m of d.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
    const mx = +m[1], my = +m[2];
    for (let dy = 0; dy < skala; dy++)
      for (let dx = 0; dx < skala; dx++) setzen(mx * skala + dx, my * skala + dy, 0);
  }
  // Le logo : on le remplace par du BLANC PLEIN. C'est plus dur que la
  // réalité — un logo réel garde des zones sombres, donc du contraste.
  const img = svg.match(/<image x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/);
  if (img && logoMaskieren) {
    const [x0, y0, w, h] = img.slice(1).map(Number);
    for (let y = Math.floor(y0 * skala); y < Math.ceil((y0 + h) * skala); y++)
      for (let x = Math.floor(x0 * skala); x < Math.ceil((x0 + w) * skala); x++)
        if (x >= 0 && y >= 0 && x < breite && y < breite) setzen(x, y, 255);
  }
  return { data: px, width: breite, height: breite };
}

const lesen = (svg, opt) => {
  const { data, width, height } = rastern(svg, opt);
  const r = jsQR(data, width, height);
  return r && r.data;
};

describe("le QR au logo se lit VRAIMENT", () => {
  it("① un QR de matériel se décode, logo masqué en blanc plein", () => {
    const url = matDeepLink("A-42", "https://josan-cockpit.de");
    expect(lesen(qrSvg(url))).toBe(url);
  });

  it("② un QR de véhicule aussi", () => {
    const url = fzDeepLink("FZ-7", "https://josan-cockpit.de");
    expect(lesen(qrSvg(url))).toBe(url);
  });

  it("③ une URL longue (article + unité) passe encore", () => {
    const url = matDeepLink("bohrhammer-hilti-te-3000-avr-2024", "https://josan-cockpit.de", 137);
    expect(lesen(qrSvg(url))).toBe(url);
  });

  it("④ un contenu court aussi — la petite matrice est le cas serré", () => {
    // Moins de modules = le logo en couvre une part PLUS grande.
    const kurz = "JOSAN-A1";
    expect(lesen(qrSvg(kurz))).toBe(kurz);
  });

  it("⑤ le logo ne change pas ce qui est encodé", () => {
    const url = matDeepLink("A-42", "https://josan-cockpit.de");
    expect(lesen(qrSvg(url, { logo: false }))).toBe(url);
    expect(lesen(qrSvg(url))).toBe(lesen(qrSvg(url, { logo: false })));
  });

  it("⑥ même rasterisé petit (4 px par module), il se lit", () => {
    const url = matDeepLink("A-42", "https://josan-cockpit.de");
    expect(lesen(qrSvg(url), { skala: 4 })).toBe(url);
  });

  it("⑦ le banc est HONNÊTE : un logo trop gros casserait la lecture", () => {
    // Contre-preuve — sans elle, ce banc passerait même si le masque ne
    // masquait rien. On triple la surface couverte : la lecture doit tomber.
    const url = matDeepLink("A-42", "https://josan-cockpit.de");
    const s = qrSvg(url);
    const total = +s.match(/viewBox="0 0 (\d+)/)[1];
    const enorme = s.replace(/<image x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+"/,
      `<image x="${total * 0.22}" y="${total * 0.22}" width="${total * 0.56}" height="${total * 0.56}"`);
    expect(lesen(enorme), "un logo qui couvre 31 % ne doit PAS passer").not.toBe(url);
  });
});
