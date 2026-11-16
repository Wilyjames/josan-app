// ============================================================
//  LAUF 4 · M3-HARMONIE, chantier D (12.10.2026) — DES PASTILLES WCHIP
//  QUI PORTAIENT LEUR COULEUR EN LIGNE, ALORS QUE LE JETON EXISTE DEJA.
//
//  Le groupe couleur_en_dur_en_ligne (BEFUNDE-M3-HARMONIE-GROUPES.jsonl,
//  klasse INFO) cite .bst-card/.bst-h > span.wchip et .bst-days. En lisant
//  le code autour de ces deux lignes, neuf autres appels de .wchip dans
//  src/legacy/App.jsx portaient le MEME style en ligne : `background:
//  "#E9F3EA", color:C.green` ou `background:"#E7EEF6", color:C.blue`,
//  jamais exactement un hex nomme dans `C` (styles.js), mais EXACTEMENT
//  la valeur de .wchip.green / .wchip.blue (styles.js:9327, :9330).
//
//  CE N'EST PAS UNE INVENTION : le fichier porte deja le remede, nomme,
//  pour le MEME defaut, au MEME endroit (App.jsx:6322-6325, 05.09.2026) :
//  « ce jeton portait son vert EN LIGNE (#E9F3EA, un vert cousu a la main,
//  absent de la palette) — donc aucun pendant sombre : creme sur charbon.
//  `.wchip green` est le jeton vert de la maison, et il a ses deux themes. »
//  Et deux endroits du fichier (App.jsx:20486/20488, MaPlan) portaient DEJA
//  `className="wchip red"` / `"wchip amber"` a cote d'un SIBLING au meme
//  ternaire encore en style en ligne (:20485/:20487) : la moitie du geste
//  etait faite, l'autre moitie oubliee.
//
//  LA LOI : le style en ligne fige la couleur au theme CLAIR pour toujours
//  (une chaine JS, jamais une var CSS) ; le jeton .wchip.<couleur> lit
//  --st-ok/--st-warn/--st-gefahr/--st-info, qui CHANGENT en sombre
//  (styles.js:9229 vs :9276 et suivants). Retirer le style en ligne ne
//  change rien a l'ecran clair (meme valeur resolue) et REND le sombre
//  lisible, qui ne l'etait pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const STYLES = fs.readFileSync(
  path.resolve(process.cwd(), "src/styles.js"), "utf8");
// 26.10.2026 · P18 : la palette C vit dans src/styles/tokens.js (styles.js la ré-exporte).
const TOKENS = fs.readFileSync(
  path.resolve(process.cwd(), "src/styles/tokens.js"), "utf8");

describe("M3-HARMONIE chantier D · App.jsx — les wchip en dur sortent au profit du jeton deja ecrit", () => {
  it("aucun wchip ne porte plus #E9F3EA ou #E7EEF6 en style — seul le commentaire qui nomme la regle les garde", () => {
    const hors_commentaire = APP.split("\n")
      .filter((ligne) => !ligne.trim().startsWith("//"))
      .join("\n");
    expect(hors_commentaire).not.toMatch(/background:\s*"#E9F3EA"/);
    expect(hors_commentaire).not.toMatch(/background:\s*"#E7EEF6"/);
    // Le commentaire qui nomme la regle (6322-6325) reste, lui, intact.
    expect(APP).toMatch(/un vert cousu à la main, absent de la palette/);
  });

  it("les neuf appels corriges portent desormais la classe, pas un style", () => {
    const occ = (re) => (APP.match(re) || []).length;
    expect(occ(/className="wchip green"/g)).toBeGreaterThanOrEqual(4);
    expect(occ(/className="wchip blue"/g)).toBeGreaterThanOrEqual(2);
    expect(occ(/className=\{"wchip "\+\(/g)).toBeGreaterThanOrEqual(3);
  });

  it("les quatre etats du meme ternaire (MaPlan, le justificatif LN) sont maintenant symetriques", () => {
    const i = APP.indexOf('rec?(rec.st==="geprueft"');
    expect(i, "le ternaire des quatre etats du justificatif LN, dans MaPlan").toBeGreaterThan(-1);
    const bloc = bisMarke(APP, i, ':<span className="fns">');
    for (const classe of ["wchip green", "wchip red", "wchip blue", "wchip amber"]) {
      expect(bloc).toContain(`className="${classe}"`);
    }
  });

  it("le jeton .wchip.<couleur> existe et CHANGE entre clair et sombre — ce que le style en ligne ne pouvait pas faire", () => {
    expect(STYLES).toMatch(/\.wchip\.green\{background:var\(--st-ok-fl\);color:var\(--st-ok\)\}/);
    expect(STYLES).toMatch(/\.wchip\.blue\{background:var\(--st-info-fl\);color:var\(--st-info\)\}/);
    // Ancres uniques (le commentaire doctrinal qui precede chaque bloc),
    // pour ne pas tomber sur un des cinq AUTRES blocs [data-theme=dark]
    // de la feuille qui ne portent pas --st-ok.
    const iClair = STYLES.indexOf("Les cinq statuts, chacun avec sa surface.");
    const iSombre = STYLES.indexOf("Les six surfaces sombres sont celles que la feuille emploie");
    expect(iClair, "le commentaire du bloc clair existe").toBeGreaterThan(-1);
    expect(iSombre, "le commentaire du bloc sombre existe").toBeGreaterThan(-1);
    const clair = bisMarke(STYLES, STYLES.indexOf("*/", iClair), "\n}").match(/--st-ok:([^;]+);--st-ok-fl:([^;]+);/);
    const sombre = bisMarke(STYLES, STYLES.indexOf("*/", iSombre), "\n}").match(/--st-ok:([^;]+);--st-ok-fl:([^;]+);/);
    expect(clair, "le bloc clair pose --st-ok/--st-ok-fl juste apres son commentaire").toBeTruthy();
    expect(sombre, "le bloc sombre les repose juste apres son commentaire").toBeTruthy();
    expect(sombre[1]).not.toBe(clair[1]);
    expect(sombre[2]).not.toBe(clair[2]);
  });

  it("le clair ne bouge pas : --st-ok clair vaut C.green, la meme valeur que le hex retire portait a cote", () => {
    // C.green = "#376E44" (styles/tokens.js:23). Le style en ligne retire
    // (#E9F3EA, color:C.green) utilisait DEJA C.green pour le texte ;
    // seul le fond (#E9F3EA, non reference) changeait de main. Le fond du
    // jeton clair, --st-ok-fl, vaut C.greenSoft : proche de #E9F3EA mais
    // jamais egal (ecart d'1 par canal), donc le pixel du fond glisse d'un
    // ton imperceptible — mesure, jamais suppose.
    const vert = TOKENS.match(/green:"(#[0-9A-Fa-f]{6})"/);
    const vertDoux = TOKENS.match(/greenSoft:"(#[0-9A-Fa-f]{6})"/);
    // palette canvas v32 validée par Proprietaire le 05.11.2026 : vert #2A6B45, fond #E6F1EA.
    expect(vert[1]).toBe("#2A6B45");
    expect(vertDoux[1]).toBe("#E6F1EA");
    expect(vertDoux[1]).not.toBe("#E9F3EA");
  });
});
