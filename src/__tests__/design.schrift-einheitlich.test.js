// ============================================================
//  UNE SEULE POLICE — 08.08.2026 : « juste la police d'écriture tu
//  l'uniformes dans tous les modules ».
//
//  Quatre piles Inter légèrement différentes cohabitaient (index.html,
//  .app-bg, .boot, styles inline) ; selon la machine, elles ne tombaient
//  pas sur la même substitution, d'où le rendu « tordu ». Désormais une
//  seule source : var(--jf) à l'écran, FONT_STACK pour les documents
//  générés — qui, eux, n'héritent de rien.
//
//  Ce banc échoue dès qu'un module redéclare une police à la main.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FONT_STACK, FONT_MONO, FS_SKALA, css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");

/** Le texte SANS ses commentaires — les deux écritures de la maison, celle en
 *  bloc et celle en fin de ligne. Le double oblique n'est retiré que s'il
 *  n'est pas précédé de deux-points : un « https:// » n'est pas un
 *  commentaire, et le confondre couperait une URL en deux. */
const ohneKommentare = (s) => String(s)
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1");

function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(f);
    return /\.(js|jsx)$/.test(e.name) ? [f] : [];
  });
}

// Ce qui a le droit d'être écrit en dur : l'héritage, les deux variables,
// les deux constantes, et les SVG autonomes (une image ne charge pas Inter).
const ERLAUBT = [
  /^inherit$/, /^var\(--jf\)$/, /^var\(--jf-mono\)$/,
  /^\$\{FONT_STACK\}?$/, /^\$\{FONT_MONO\}?$/,
  /^"\s*\+\s*FONT_STACK\s*\+\s*"$/,
  // 26.11.2026 · lot « Schrift » (demande de la propriétaire : « On doit pouvoir choisir la taille de la police et le
  // style (par exemple Arial usw) ») : le texte des Tagesberichte suit la pile choisie par la personne, lue dans UNE
  // variable (modules/tagesbericht/schrift.js : six piles SYSTÈME, rien de chargé de l'extérieur), sous la clé
  // tagesbericht:design seulement. Toute autre pile écrite à la main reste rouge.
  /^var\(--tb-schrift\)$/,
];

describe("la police est uniforme dans toute l'app", () => {
  const declarations = [];
  for (const f of fichiers(SRC)) {
    const src = fs.readFileSync(f, "utf8");
    const rel = path.relative(SRC, f).replace(/\\/g, "/");
    // les SVG générés (data: URI / fichiers image) sont hors du web font
    for (const m of src.matchAll(/font-family\s*:\s*([^;"'`}]+)/g)) {
      if (/<svg|text x=/.test(src.slice(Math.max(0, m.index - 200), m.index))) continue;
      declarations.push({ rel, wert: m[1].trim() });
    }
    for (const m of src.matchAll(/fontFamily\s*:\s*"([^"]+)"/g))
      declarations.push({ rel, wert: m[1].trim() });
  }

  it("aucun module ne redéclare une pile de polices à la main", () => {
    const fautifs = declarations
      .filter((d) => !ERLAUBT.some((re) => re.test(d.wert)))
      .map((d) => `${d.rel}: ${d.wert}`);
    expect(fautifs).toEqual([]);
  });

  it("les deux variables existent une seule fois, dans le CSS de l'app", () => {
    expect(css).toContain(`--jf:${FONT_STACK}`);
    expect(css).toContain(`--jf-mono:${FONT_MONO}`);
    expect(css.match(/--jf:/g)).toHaveLength(1);
  });

  it("index.html déclare la MÊME pile que styles.js", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    expect(html).toContain(`--jf:${FONT_STACK}`);
    expect(html).toContain("font-family:var(--jf)");
    // ============================================================
    //  12.09.2026 — CE BANC GARDAIT L'ÉTAT CASSÉ.
    //
    //  Il exigeait la chaîne « fonts.googleapis.com/css2?family=Inter » dans
    //  index.html, et il était VERT. Or la politique de sécurité de la maison
    //  (public/_headers) dit « style-src 'self' 'unsafe-inline' » et
    //  « font-src 'self' data: » : le navigateur REFUSAIT donc la feuille de
    //  Google, en production comme au staging. Mesuré à l'écran sur le build
    //  CGclL3Mh : « Loading the stylesheet … violates the following Content
    //  Security Policy directive ». Inter n'a jamais été chargée ; toute
    //  l'app retombait en silence sur les polices du système.
    //
    //  Deux raisons de servir la fonte NOUS-MÊMES, et pas d'ouvrir le CSP :
    //  elle se charge sans demander la permission à personne, et l'adresse IP
    //  du salarié ne part plus chez un tiers à chaque ouverture.
    //
    //  Ce banc exige donc désormais le chemin LOCAL, et il refuse le retour
    //  du lien extérieur — c'est le seul moyen que l'état cassé ne revienne
    //  pas par un copier-coller.
    // ============================================================
    // 25.12.2026, ordre du Chef (« les polices … plus raffiné ») : le fichier derrière le nom « Inter » est Hanken Grotesk (josan-1.css), la pile ne change pas.
    expect(html, "la police est servie par nous, jamais par un tiers")
      .toContain('href="/fonts/josan-1.css"');
    expect(html, "et elle est préchargée pour ne pas clignoter")
      .toMatch(/rel="preload"[^>]*\/fonts\/josan-1\.woff2/);
    expect(html, "le lien extérieur est refusé par le CSP : il ne doit pas revenir")
      .not.toContain("fonts.googleapis.com");
    // La fonte doit EXISTER : un chemin juste vers un fichier absent rend le
    // même écran sans police, et sans erreur cette fois.
    for (const f of ["josan-1.css", "josan-1.woff2"]) {
      const chemin = path.resolve(process.cwd(), "public", "fonts", f);
      expect(fs.existsSync(chemin), `public/fonts/${f} manque`).toBe(true);
      expect(fs.statSync(chemin).size, `public/fonts/${f} est vide`).toBeGreaterThan(1000);
    }
    const f1 = fs.readFileSync(path.resolve(process.cwd(), "public", "fonts", "josan-1.css"), "utf8");
    expect(f1, "elle répond au nom que tout l'app demande").toMatch(/@font-face\{font-family:'Inter';[^}]*\/fonts\/josan-1\.woff2/);
    expect(fs.statSync(path.resolve(process.cwd(), "public", "fonts", "josan-1.woff2")).size, "moins de 70 Ko").toBeLessThan(70000);
    // …et la politique de sécurité doit la permettre depuis notre domaine.
    const headers = fs.readFileSync(path.resolve(process.cwd(), "public", "_headers"), "utf8");
    expect(headers, "font-src doit autoriser notre propre domaine").toMatch(/font-src[^;]*'self'/);
  });

  it("la pile nomme Inter puis des polices système — jamais Arial seul", () => {
    expect(FONT_STACK.startsWith("'Inter'")).toBe(true);
    expect(FONT_STACK.endsWith("sans-serif")).toBe(true);
    expect(FONT_MONO.endsWith("monospace")).toBe(true);
  });
});

// ============================================================
//  L'ÉCHELLE — 34 tailles éparses ramenées à 11 paliers.
//  Les documents IMPRIMÉS gardent leurs valeurs en dur : ce sont des
//  pages autonomes (nouvelle fenêtre, aucun style hérité), avec leurs
//  propres contraintes de pagination.
// ============================================================
// (les générateurs PDF comptent en POINTS, pas en pixels CSS)
const DRUCK = ["legacy/App.jsx", "components/QrCode.jsx", "lib/files.js",
  "lib/export/pdf.js", "modules/lohn/nachweisPdf.js"];
// Les seules tailles brutes tolérées à l'écran : le hors-échelle
// délibéré (logo de démarrage, chiffres héros, icônes d'état vide).
const EINZELSTUECKE = new Set([38, 42, 44, 56, 72]);
// 08.11.2026 · décision de A (yazf, eyqb), relayée par B, puis M-1 de C.rel-cets : DEUX valeurs de plus, chacune
// PAR FICHIER (jamais dans le Set global : un 10 px ou un 94 px ailleurs reste rouge), chacune citée.
//  · AuthGate.jsx : 94, le titre de l'écran d'accueil au-dessus de 1440 px (`.jg-held h1`), posé par e485f97c96
//    « accueil : textes un peu plus petits sur ordinateur (titre 94 px …) » — aucun palier de l'échelle (max 30).
//  · styles/mobilFein.js : 10, le badge de la cloche sur téléphone (`.nbell-badge`) : 10 px EXACTS, pas
//    var(--fs-xxs) (qui y rendait 12 px, soit plus de 1 px d'écart — C.rel-cets).
const PRO_DATEI = { "styles/mobilFein.js": [10], "AuthGate.jsx": [94] };
// 05.11.2026 · Proprietaire, refonte : « px exacts partout » (réponse à K3, canvas v32 validé,
// refonte/canvas-v32 @ c32f2cf6). Les feuilles de src/styles/refonte/ posent les tailles EXACTES
// des planches — et SEULEMENT celles-là (relevé de toutes les font-size des .dc.html du canvas).
// Le reste de l'app garde l'échelle FS_SKALA.
const REFONTE_PX = new Set([8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 16, 17, 18, 19, 20, 22, 23, 24, 26, 28, 30, 32, 34, 40]);
// T36 → FAUTE design-stamm-5 (12.11.2026, M2.smart-f4) : la dispense héritée d'App.jsx (2 × `fontSize:13` de
// StammdatenSchirm.jsx) est LEVÉE — les deux tailles suivent l'échelle (`var(--fs-md)`), le fichier est jugé comme les autres.
const erlaubt = (rel, px) => EINZELSTUECKE.has(px) || (PRO_DATEI[rel] || []).includes(px) || (rel.startsWith("styles/refonte/") && REFONTE_PX.has(px));

describe("les tailles de texte suivent une échelle", () => {
  it("l'échelle a des paliers strictement croissants", () => {
    const werte = Object.values(FS_SKALA);
    expect(werte).toEqual([...werte].sort((a, b) => a - b));
    expect(new Set(werte).size).toBe(werte.length);
  });

  it("l'échelle du CSS et celle d'index.html sont la MÊME", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    for (const [nom, px] of Object.entries(FS_SKALA)) {
      expect(css, nom).toContain(`${nom}:${px}px`);
      expect(html, nom).toContain(`${nom}:${px}px`);
    }
  });

  it("aucun écran ne pose une taille hors de l'échelle", () => {
    const fautifs = [];
    for (const f of fichiers(SRC)) {
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      if (DRUCK.includes(rel)) continue;
      // ============================================================
      //  30.09.2026 · P5 — UN COMMENTAIRE N EST PAS UNE REGLE.
      //
      //  Cette garde lisait le fichier ENTIER, commentaires compris. Le jour
      //  ou P3 a ecrit, dans le commentaire de son bloc, la mesure qu il
      //  venait de faire (« .team-pill — une pastille d etiquette :
      //  font-size:11px »), la garde a condamne la PHRASE QUI EXPLIQUE la
      //  regle au lieu d une regle. C est le defaut nomme par P2 le 29.09 :
      //  deux gardes de la maison lisent la feuille commentaires compris.
      //
      //  On retire les commentaires avant de juger. La garde ne s affaiblit
      //  pas : elle juge desormais exactement ce qu elle dit juger, et son
      //  temoin positif (cas suivant) le mesure.
      // ============================================================
      const src = ohneKommentare(fs.readFileSync(f, "utf8"));
      for (const m of src.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g))
        if (!erlaubt(rel, +m[1])) fautifs.push(`${rel}: font-size:${m[1]}px`);
      for (const m of src.matchAll(/fontSize:\s*(\d+(?:\.\d+)?)(?=[,}\s])/g)) {
        if (!EINZELSTUECKE.has(+m[1])) fautifs.push(`${rel}: fontSize:${m[1]}`);
      }
    }
    expect(fautifs).toEqual([]);
  });

  it("le texte courant n'a pas bougé de plus d'un demi-pixel", () => {
    // 12 / 12.5 / 13 / 13.5 / 11 / 11.5 / 10 / 10.5 — là où vit 90 % de
    // l'app. Ranger ne doit pas redessiner.
    for (const [alt, neu] of [[12, "--fs-sm"], [12.5, "--fs-sm"], [13, "--fs-md"],
      [13.5, "--fs-md"], [11, "--fs-xs"], [11.5, "--fs-xs"], [10, "--fs-xxs"], [10.5, "--fs-xxs"]])
      expect(Math.abs(FS_SKALA[neu] - alt), `${alt}px → ${neu}`).toBeLessThanOrEqual(0.5);
  });
});

describe("les deux Einzelstücke de 08.11.2026 sont PAR FICHIER (témoin négatif)", () => {
  it("94 n'est permis que dans AuthGate.jsx, 10 que dans styles/mobilFein.js ; partout ailleurs ils restent rouges", () => {
    expect(PRO_DATEI).toEqual({ "styles/mobilFein.js": [10], "AuthGate.jsx": [94] });
    expect([...EINZELSTUECKE].sort((x, y) => x - y)).toEqual([38, 42, 44, 56, 72]);
    expect(erlaubt("AuthGate.jsx", 94)).toBe(true);
    expect(erlaubt("styles/mobilFein.js", 10)).toBe(true);
    expect(erlaubt("modules/maHeute/stil.js", 10)).toBe(false);
    expect(erlaubt("modules/maHeute/stil.js", 94)).toBe(false);
    expect(erlaubt("styles/mobilFein.js", 94)).toBe(false);
    for (const px of [95, 93, 11, 9]) expect(erlaubt("AuthGate.jsx", px), px + " px").toBe(false);
  });
});
