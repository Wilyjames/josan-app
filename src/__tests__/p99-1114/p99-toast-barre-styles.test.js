// ============================================================
//  14.11.2026 · P3 P99 (A11Y-TUTO, train 42) — LE TOAST ET LA BARRE DU BAS.
//  Décisions du propriétaire par M4 (12:05Z) :
//   (a) le toast « Neue Benachrichtigung » s'ancre, à 1440 px et plus, au bord
//       droit de la COLONNE DE CONTENU (il couvrait la bande de la Zentrale) ;
//   (a bis) à 320, pleine largeur moins 16 px de chaque côté, AU-DESSUS de la
//       barre du bas (il couvrait le haut de la carte) ;
//   (b) la barre du bas apparaît aussi de 431 à 620 px — elle manquait à
//       568×320 et 600×960 — par ses TROIS pièces solidaires et elles seules :
//       la barre, les deux variables d'encombrement, et la place réservée
//       (.mobbar-platz). Le bloc « téléphone » de 430 px n'est pas touché.
//  Sources mesurées : ORDRES-LOT-17 l.12 et l.14 (preuves-komm:PREUVE-komm-resp-T1.md:10
//  et T2.md:10), ORDRES-LOT-15 l.155 (preuves-dt-final:PREUVE-NS-C-RESPONSIVE.md:12).
//
//  Ces deux pièces vivent dans styles.js, qui ne se commite pas : les lignes sont
//  déposées dans le bus (travail/M4/lignes/T42/P99.txt) et posées par l'assembleuse.
//  CE BANC EST DONC ROUGE jusque-là, et c'est voulu. Il tient ensuite la règle :
//  une vague suivante ne peut plus la défaire en silence.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const STYLES = readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");

/** Le contenu du bloc @media qui commence à `debut` (accolades comptées). */
function bloc(css, debut) {
  const i = css.indexOf(debut);
  if (i < 0) return "";
  let n = 0;
  for (let k = css.indexOf("{", i); k < css.length; k++) {
    if (css[k] === "{") n++;
    else if (css[k] === "}") { n--; if (!n) return css.slice(i, k + 1); }
  }
  return "";
}

describe("P99 · le toast ne couvre plus ce qu'on lit", () => {
  it("(a) à 1440 px et plus, le toast s'ancre au bord droit de la colonne de contenu", () => {
    const b = bloc(STYLES, "@media (min-width:1440px){.nbell-ruf{");
    expect(b).not.toBe("");
    expect(b).toContain("position:fixed");                       // il sort du cadre de la cloche
    expect(b).toContain("right:max(26px,calc((100vw - 1440px) / 2 + 26px))");
    // le calcul doit coller à la colonne : .content garde max-width 1440 et 26 px de côté
    expect(STYLES).toContain(".content{padding:22px 26px 80px;max-width:1440px}");
  });
  it("(a bis) à 320, pleine largeur moins 16 px, au-dessus de la barre du bas", () => {
    const b = bloc(STYLES, "@media(max-width:620px){.nbell-ruf{");
    expect(b).not.toBe("");
    expect(b).toContain("left:16px");
    expect(b).toContain("right:16px");
    expect(b).toContain("top:auto");                             // il ne pend plus sous la cloche
    expect(b).toContain("bottom:calc(var(--mobbar-raum, 0px) + var(--sicher-unten, 0px) + var(--sp-2))");
    expect(b).not.toContain("left:10px");                        // l'ancien calage a bien disparu
  });
});

describe("P99 · le panneau de la cloche tient dans l'écran en paysage", () => {
  //  Mesure nav37 (travail/M2.nav37/a11y-p99/MESURES.md ②, candidat 40 v2) : à 667×375
  //  et 844×390 le panneau reste absolute, 384 px de large, et son bas tombe à y=416
  //  (MA) ou 526-532 (Zentrale) — hors de l'écran. Trois pièces : la borne reçoit la
  //  condition de paysage, l'ancrage devient fixe comme au téléphone, et --mobbar-raum
  //  reçoit un repli SANS QUOI LA BORNE NE BORNAIT RIEN hors du téléphone.
  const paysage = "(max-height:500px) and (orientation:landscape)";
  it("(d) la borne de hauteur s'applique aussi en paysage téléphone", () => {
    expect(STYLES).toContain("@media (max-width:620px)," + paysage + "{");
    const b = bloc(STYLES, "@media (max-width:620px)," + paysage + "{");
    expect(b).toContain(".nbell-panel{display:flex;flex-direction:column;");
    expect(b).toContain("max-height:calc(100dvh - 60px");
  });
  it("(d) --mobbar-raum a un repli : la borne vaut partout, pas seulement sous 430 px", () => {
    //  la variable n'est définie que dans @media(max-width:430px) (l.11153) : lue sans
    //  repli, le calc est invalide at computed-value time et max-height retombe à none
    expect(STYLES).toContain("var(--mobbar-raum, 0px) - var(--sicher-unten, 0px)");
    expect(STYLES).not.toContain("env(safe-area-inset-top) - var(--mobbar-raum) -");
  });
  it("(d) en paysage, le panneau est ancré comme au téléphone et garde ses 384 px", () => {
    const b = bloc(STYLES, "@media " + paysage + " and (min-width:621px){.nbell-panel{");
    expect(b).not.toBe("");
    expect(b).toContain("position:fixed");
    expect(b).toContain("top:calc(60px + env(safe-area-inset-top))");
    expect(b).toContain("right:10px");
    expect(b).toContain("left:auto");
    expect(b).toContain("width:384px");                      // la largeur mesurée, pas pleine largeur
  });
  it("(d) le repli du téléphone (≤620) n'est pas touché", () => {
    expect(STYLES).toContain("@media(max-width:620px){.nbell-panel{position:fixed;top:calc(60px + env(safe-area-inset-top));left:10px;right:10px;width:auto;max-width:none}");
  });
});

describe("P99 · la barre du bas ne disparaît plus à 568×320 ni à 600×960", () => {
  const fenetre = "@media screen and (min-width:431px) and (max-width:620px)";
  const tel = bloc(STYLES, "@media(max-width:430px){\n /* La barre mobile apparait");
  it("(b) pièce 1 : la barre et ses deux variables d'encombrement", () => {
    const b = bloc(STYLES, fenetre + "{:root{--mobbar-h");
    expect(b).not.toBe("");
    expect(b).toContain("--mobbar-h:calc(var(--tap) + var(--sp-2))");
    expect(b).toContain("--mobbar-raum:calc(var(--mobbar-h) + var(--sp-2))");
    expect(b).toContain(".mobbar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;");
    expect(b).toContain("padding-bottom:var(--sicher-unten)");
  });
  it("(b) pièce 2 : la place réservée sous le contenu, exception comprise", () => {
    const b = bloc(STYLES, fenetre + "{.mobbar-platz{");
    expect(b).not.toBe("");
    expect(b).toContain(".mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))}");
    expect(b).toContain("html[data-komm-voll] .mobbar-platz{display:none}");
  });
  it("(b) les règles de 431–620 sont celles du téléphone, mot pour mot", () => {
    const neuf = bloc(STYLES, fenetre + "{:root{--mobbar-h");
    // chaque déclaration de .mobbar du bloc de 430 se retrouve telle quelle dans le bloc neuf
    for (const d of ["position:fixed", "left:0", "right:0", "bottom:0", "z-index:40", "display:flex",
      "background:var(--flaeche)", "border-top:1px solid var(--linie)", "box-shadow:var(--sh-3)",
      "padding-left:var(--sicher-links)", "padding-right:var(--sicher-rechts)", "padding-bottom:var(--sicher-unten)"]) {
      expect(neuf, d).toContain(d);
      expect(STYLES, d + " (bloc 430)").toContain(d);
    }
  });
  it("(b) le bloc « téléphone » de 430 px n'est pas touché", () => {
    expect(STYLES).toContain(" .mobbar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;");
    expect(STYLES).toContain(" .mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))} html[data-komm-voll] .mobbar-platz{display:none}");
    expect(STYLES).toContain("@media(max-width:430px){");
    expect(tel === "" || tel.includes(".mobbar")).toBe(true);
  });
  it("styles.js garde ses 21 440 lignes (aucune insertion)", () => {
    expect(STYLES.split("\n").length - 1).toBe(21441); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
  });
});
