// ============================================================
//  BUGS-947 · L02 · S009-5 (LOW)
//  LA TAILLE DE FOND DU PAD DE SIGNATURE NE SE POSAIT QU'UNE FOIS.
//
//  LE FAIT. Un canvas a DEUX tailles : celle qu'il occupe à l'écran (CSS) et
//  celle de son image de fond (`width`/`height`), dans laquelle le trait est
//  réellement tracé avant d'être étiré dans la première.
//  `SignaturPad` les accordait au montage seulement, depuis `offsetWidth`.
//
//  Deux conséquences, toutes deux sur une pièce qui vaut SIGNATURE :
//   · `offsetWidth` vaut 0 quand l'élément est monté CACHÉ (volet replié,
//     `display:none`, ou avant que la feuille de style ne soit posée) :
//     l'image de fond naissait large de 0, les traits étaient invisibles, et
//     la signature partait vide ;
//   · quand l'appareil TOURNE, ou que le volet s'élargit, la largeur à
//     l'écran change sans que l'image suive : le trait est étiré, donc faux.
//
//  LA LIMITE DE LA RÉPARATION, ET ELLE EST VOULUE. Écrire `c.width` EFFACE le
//  canvas. Un pad déjà signé n'est donc JAMAIS remesuré : perdre la signature
//  de quelqu'un pour corriger sa géométrie serait un remède pire que le mal.
//  Tant que la feuille est vierge, rien ne se perd et la mesure se refait.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { padMessen } from "../../../components/signaturPadMessen.js";

/** Un canvas de banc : ce dépôt n'a pas de DOM, et la règle a été écrite
 *  pour accepter le canvas de l'extérieur précisément pour être mesurable. */
function canvas(offsetWidth, { width = 0, height = 0 } = {}) {
  const ctx = { ops: [], setTransform: (...a) => ctx.ops.push(["setTransform", ...a]),
    scale: (...a) => ctx.ops.push(["scale", ...a]) };
  const c = {
    offsetWidth, width, height, ctx,
    getContext: () => ctx,
  };
  // `width = n` remet l'etat de dessin a neuf dans un vrai canvas : on
  // marque l'effacement pour pouvoir le constater.
  let w = width, h = height;
  Object.defineProperty(c, "width", {
    get: () => w, set: (v) => { w = v; ctx.ops.push(["geleert"]); },
  });
  Object.defineProperty(c, "height", { get: () => h, set: (v) => { h = v; } });
  return c;
}

describe("① ⭐ un pad monté CACHÉ se mesure au premier doigt posé", () => {
  it("largeur 0 au montage : rien n'est posé, et surtout pas un zéro", () => {
    const c = canvas(0);
    const { gemessen } = padMessen(c, 150, true, 2);
    expect(gemessen, "il n'y a rien à mesurer").toBe(false);
    expect(c.width, "et on ne grave pas une image de fond de largeur 0").toBe(0);
  });

  it("⭐ le volet s'ouvre : la mesure se fait enfin, à la bonne densité", () => {
    const c = canvas(0);
    padMessen(c, 150, true, 2);
    c.offsetWidth = 340;                      // le pad devient visible
    const { gemessen, ctx } = padMessen(c, 150, true, 2);
    expect(gemessen).toBe(true);
    expect(c.width).toBe(680);
    expect(c.height).toBe(300);
    expect(ctx, "un contexte prêt à dessiner").toBeTruthy();
  });

  it("le trait de la maison est reposé — un canvas remesuré perd son état", () => {
    const c = canvas(340);
    const { ctx } = padMessen(c, 150, true, 3);
    expect(ctx.ops).toContainEqual(["setTransform", 1, 0, 0, 1, 0, 0]);
    expect(ctx.ops, "l'échelle suit la densité de CET écran").toContainEqual(["scale", 3, 3]);
    expect(ctx.lineWidth).toBe(2.2);
    expect(ctx.lineCap).toBe("round");
    expect(ctx.lineJoin).toBe("round");
    expect(ctx.strokeStyle).toBe("#17212F");
  });
});

describe("② ⭐ l'appareil tourne : la largeur suit, tant que rien n'est tracé", () => {
  it("une largeur neuve est reprise", () => {
    const c = canvas(340);
    padMessen(c, 150, true, 1);
    expect(c.width).toBe(340);
    c.offsetWidth = 780;                      // paysage
    expect(padMessen(c, 150, true, 1).gemessen).toBe(true);
    expect(c.width).toBe(780);
  });

  it("une hauteur neuve aussi", () => {
    const c = canvas(340);
    padMessen(c, 150, true, 1);
    expect(padMessen(c, 220, true, 1).gemessen).toBe(true);
    expect(c.height).toBe(220);
  });

  it("rien n'a changé : on ne remesure PAS — écrire effacerait pour rien", () => {
    const c = canvas(340);
    padMessen(c, 150, true, 1);
    const avant = c.ctx.ops.length;
    expect(padMessen(c, 150, true, 1).gemessen).toBe(false);
    expect(c.ctx.ops.length, "aucune écriture, donc aucun effacement").toBe(avant);
  });
});

describe("③ ⭐ UN TRAIT DÉJÀ POSÉ PASSE AVANT LA GÉOMÉTRIE", () => {
  it("le pad signé n'est jamais remesuré, même si la largeur a changé du double", () => {
    const c = canvas(340);
    padMessen(c, 150, true, 1);              // mesuré vierge
    c.ctx.ops.length = 0;
    c.offsetWidth = 780;                      // l'appareil tourne…
    const { gemessen, ctx } = padMessen(c, 150, false, 1);   // …mais c'est signé
    expect(gemessen, "la signature de quelqu'un ne s'efface pas").toBe(false);
    expect(c.width, "la taille d'avant est gardée").toBe(340);
    expect(c.ctx.ops, "et rien n'a été effacé").not.toContainEqual(["geleert"]);
    expect(ctx, "le contexte reste utilisable pour continuer le trait").toBeTruthy();
  });
});

describe("④ les entrées abîmées ne lèvent jamais", () => {
  it("sans canvas, la règle se tait", () => {
    expect(padMessen(null, 150, true, 1)).toEqual({ ctx: null, gemessen: false });
    expect(padMessen(undefined, 150, true, 1).gemessen).toBe(false);
  });

  it("une hauteur ou une largeur absurde ne pose rien", () => {
    for (const h of [0, -5, NaN, null, undefined, "x"]) {
      const c = canvas(340);
      expect(padMessen(c, h, true, 1).gemessen, String(h)).toBe(false);
      expect(c.width).toBe(0);
    }
    for (const w of [0, -5, NaN, null, "x"]) {
      const c = canvas(w);
      expect(padMessen(c, 150, true, 1).gemessen, String(w)).toBe(false);
    }
  });

  it("une densité absente ou absurde retombe sur 1 — jamais sur 0", () => {
    for (const d of [undefined, null, 0, -2, NaN, "x"]) {
      const c = canvas(340);
      expect(padMessen(c, 150, true, d).gemessen, String(d)).toBe(true);
      expect(c.width, String(d)).toBe(340);
    }
  });

  it("une densité fractionnaire s'arrondit : un canvas n'a pas de demi-pixel", () => {
    const c = canvas(341);
    padMessen(c, 150, true, 1.5);
    expect(Number.isInteger(c.width)).toBe(true);
    expect(c.width).toBe(512);               // round(341 × 1,5) = 512
  });
});

describe("⑤ CHAÎNE — le composant appelle la règle aux trois moments", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/SignaturPad.jsx"), "utf8");

  it("⭐ l'ancienne pose unique a disparu", () => {
    expect(src).not.toContain("c.width = w * dpr; c.height = height * dpr;");
    expect(src).not.toContain("const w = c.offsetWidth;");
  });

  it("au montage, au premier doigt, et au redimensionnement", () => {
    expect(src).toContain('from "./signaturPadMessen.js"');
    // B-04 v3 : un 5e argument facultatif, la copie du trait (quelleRef), aux trois moments.
    expect((src.match(/padMessen\(canvasRef\.current, height, leerRef\.current, dpr\(\)(, quelleRef\.current)?\)/g) || []).length)
      .toBe(3);
    expect(src).toContain('window.addEventListener("resize", neu)');
    expect(src).toContain('window.addEventListener("orientationchange", neu)');
  });

  it("les deux écouteurs sont retirés au démontage — autant que posés", () => {
    expect((src.match(/window\.addEventListener\("(resize|orientationchange)", neu\)/g) || []).length).toBe(2);
    expect((src.match(/window\.removeEventListener\("(resize|orientationchange)", neu\)/g) || []).length).toBe(2);
  });

  it("hors DOM, l'écoute ne s'arme pas — le rendu serveur et les bancs passent", () => {
    expect(src).toContain('if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;');
  });

  it("le premier doigt garde un contexte utilisable même quand rien n'a été remesuré", () => {
    expect(src).toContain("const ctx = frisch || canvasRef.current.getContext(\"2d\");");
  });
});
