// ============================================================
//  04.09.2026 (20 h 25) · RONDE RESPONSIVE — LA COQUILLE.
//
//  Wilfrid : « rends d'urgence toute l'application mobile responsive, c'est
//  très très moche ». La coquille, c'est ce qu'on voit AVANT le contenu : le
//  tiroir ☰, la barre du haut, le cadre `.content`, les modales, les toasts,
//  l'écran de choix du profil et celui de connexion.
//
//  Ce banc lit la SOURCE (feuille de style + JSX). Une règle CSS ne se rend
//  pas en jsdom — jsdom n'applique aucune media query, ne calcule aucune
//  largeur : un test « le tiroir fait 320 px » y serait un test qui ment.
//  Ce qu'on peut prouver ici, et qui suffit à empêcher la régression, c'est
//  que la RÈGLE EXISTE, qu'elle est écrite dans l'échelle de la maison, et
//  que le comportement (fermer au choix d'une entrée, à Échap, au voile)
//  est bien câblé dans la coquille.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");
const APP = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");
const AUTH = fs.readFileSync(path.join(SRC, "AuthGate.jsx"), "utf8");

// Le bloc écrit par cette ronde — délimité par ses deux bornes.
const BLOCK = (() => {
  const a = css.indexOf("RONDE RESPONSIVE — LA COQUILLE");
  const z = css.indexOf("fin ronde RESPONSIVE");
  expect(a, "le bloc de la ronde doit être dans la feuille").toBeGreaterThan(0);
  expect(z).toBeGreaterThan(a);
  return css.slice(a, z);
})();

/** Le corps d'une media query `@media(max-width:<n>px)` (accolades équilibrées). */
function medien(breite) {
  const re = new RegExp(`@media\\s*\\(max-width:${breite}px\\)\\s*\\{`, "g");
  const stuecke = [];
  for (const m of css.matchAll(re)) {
    let i = m.index + m[0].length, tiefe = 1;
    while (i < css.length && tiefe > 0) {
      if (css[i] === "{") tiefe++;
      else if (css[i] === "}") tiefe--;
      i++;
    }
    stuecke.push(css.slice(m.index + m[0].length, i - 1));
  }
  return stuecke.join("\n");
}

describe("le tiroir ☰ (barre latérale sur téléphone)", () => {
  it("le voile porte son nom de maison et ne vit que sous le seuil du tiroir", () => {
    expect(css).toMatch(/\.side-schleier\{[^}]*position:fixed/);
    expect(css).toMatch(/@media\(min-width:1021px\)\{\.side-schleier\{display:none\}\}/);
  });

  it("le tiroir est une surcouche fixe, fermée par défaut, à défilement interne", () => {
    // le mécanisme d'origine (bloc ≤1020px) : position fixed + hors écran
    const m1020 = medien(1020);
    expect(m1020).toMatch(/\.side\.no-print\{[^}]*position:fixed/);
    expect(m1020).toMatch(/\.side\.no-print\{[^}]*transform:translateX\(-10/);
    expect(m1020).toMatch(/\.side\.open\{transform:translateX\(0\)/);
    // ce que la ronde ajoute : largeur de la maison + défilement contenu
    const m820 = medien(820);
    // 08.10.2026 · charte du menu : le plafond du tiroir est le jeton `--side-w-max`.
    expect(m820).toMatch(/\.side\.no-print\{[^}]*width:min\(86vw,var\(--side-w-max\)\)/);
    expect(m820).toMatch(/\.side-nav\{[^}]*overflow-y:auto/);
    expect(m820).toMatch(/\.side-nav\{[^}]*overscroll-behavior:contain/);
  });

  it("le bouton ☰ existe, se nomme dans la langue de l'utilisateur et fait 44 px par sa classe", () => {
    const bouton = APP.match(/<button className="burger no-print"[\s\S]{0,220}?>☰<\/button>/);
    expect(bouton, "le bouton ☰ de la barre du haut").not.toBeNull();
    expect(bouton[0]).toMatch(/aria-label=\{tt\("Menü"\)\}/);
    expect(bouton[0]).toMatch(/onClick=\{\(\)=>setMenuOpen\(true\)\}/);
    // 44 px : par la CLASSE, jamais par un style en ligne
    expect(bouton[0]).not.toMatch(/style=\{\{/);
    expect(css).toMatch(/\.burger\{[^}]*width:44px;height:44px;min-width:44px;min-height:44px/);
  });

  it("le pied du tiroir (profil, déconnexion, langue, thème) reste atteignable", () => {
    expect(APP).toMatch(/side-out side-wechsel/);          // Profil wechseln
    expect(APP).toMatch(/<WarteschlangeFuss /);            // Abmelden
    // 12.09.2026, ordre de Wilfrid : « la langue dans la nav n'est plus
    // nécessaire parce que la langue se règle déjà en haut ». Le pied du
    // tiroir garde le profil, la déconnexion, le thème et la POLICE ; la
    // langue vit dans la barre du haut, et le banc du dessous exige qu'elle y
    // reste visible sur téléphone.
    expect(APP).toMatch(/className="lang-sel schrift-sel no-print"/);  // police
    expect(APP).toMatch(/Hell \/ Dunkel/);                 // thème
    const m1020 = medien(1020);
    expect(m1020).toMatch(/\.side-foot\{display:grid!important/);
    expect(m1020).toMatch(/\.side-foot \.side-out\{[^}]*min-height:44px/);
  });

  it("le tiroir se ferme au choix d'une entrée, au voile et à la touche Échap", () => {
    // (1) une entrée choisie : `go()` rend le verdict, puis on referme
    expect(APP).toMatch(/onClick=\{\(\)=>\{if\(go\(id\)\)setMenuOpen\(false\);\}\}/);
    // (2) le voile
    expect(APP).toMatch(/className="side-ov side-schleier no-print"[\s\S]{0,80}onClick=\{\(\)=>setMenuOpen\(false\)\}/);
    // (3) Échap — et le corps qui ne défile plus derrière
    expect(APP).toMatch(/e\.key==="Escape"\|\|e\.key==="Esc"\)setMenuOpen\(false\)/);
    expect(APP).toMatch(/document\.body\.style\.overflow="hidden"/);
    // le verrou se retire : un overflow:hidden oublié fige l'app
    expect(APP).toMatch(/document\.body\.style\.overflow=vorher\|\|""/);
  });
});

describe("la barre du haut sur téléphone", () => {
  const m560 = medien(560);
  // 02.10.2026 · clause 270 ③ (93906da2) : le nom d un écran ne se coupe plus.
  // Ce banc épinglait l ellipse, donc le défaut que la clause a retiré : le
  // titre passe à la ligne, et un plancher le tient debout.
  it("le titre n est plus tronqué : il passe à la ligne, avec un plancher", () => {
    expect(m560).toMatch(/\.mainbar-t\{[^}]*white-space:normal/);
    expect(m560).toMatch(/\.mainbar-t\{[^}]*min-width:min\(100%,18ch\)/);
    expect(m560).not.toMatch(/\.mainbar-t\{[^}]*text-overflow:ellipsis/);
  });
  it("les actions font 44 px, la cloche comprise", () => {
    expect(m560).toMatch(/\.burger,\.mainbar \.mbt\{[^}]*min-height:44px/);
    expect(m560).toMatch(/\.mainbar \.nbell\{[^}]*min-height:44px/);
  });
  it("le sélecteur de langue reste compact — et il est le SEUL, donc jamais masqué", () => {
    // 30.09.2026 (revue premium, b2ee814b) : « compact » ne veut plus dire
    // 60 px. À 375 px la langue se lisait « Deuts » : 60 px pour une langue
    // qui en demande 80 (la plus longue des six, mesurée au navigateur). La
    // borne suit maintenant la police, et reste une borne : la barre garde sa
    // place. Ce banc épinglait l'ancienne valeur, donc le défaut.
    expect(m560).toMatch(/\.mainbar \.mbt-lang\{[^}]*max-width:calc\(6\.5em \+ 24px\)/);
    expect(m560).not.toMatch(/\.mainbar \.mbt-lang\{[^}]*max-width:60px/);
    // Les outils EN DOUBLE (thème, mot de passe) se masquent sur petit écran
    // pour que la barre tienne sur une ligne : ils vivent aussi dans le tiroir.
    expect(medien(640)).toMatch(/\.m-dup\{display:none!important\}/);
    // La langue, elle, n'est plus en double depuis le 12.09 : si elle portait
    // encore `m-dup`, elle disparaîtrait du téléphone et ne se réglerait NULLE
    // PART. Le banc garde exactement cela.
    expect(APP, "la langue n'est plus un doublon").not.toContain('className="mbt-lang m-dup"');
    expect(APP, "et elle est bien dans la barre du haut").toContain('className="mbt-lang"');
  });
});

describe("le cadre du contenu", () => {
  const m560 = medien(560);
  it(".content : 10 px de marge, aucune largeur minimale", () => {
    // 29.09.2026, P3 — LE BAS DE PAGE A CHANGÉ DE NATURE, PAS DE RÔLE.
    // Ce banc lisait « 44px » à la lettre. Ce nombre disait une seule chose :
    // le contenu réserve de la place sous lui. Depuis que la barre mobile de
    // quatre plus Mehr (règle 4A.5) se pose en `position:fixed` sur la zone
    // sûre, cette place doit valoir la hauteur de la BARRE, sinon la dernière
    // ligne de chaque écran vit dessous — lisible nulle part, cliquable nulle
    // part. La valeur est donc nommée (`--mobbar-raum`) au lieu d'être
    // recopiée. Ce que le banc prouve ne change pas : 10 px sur les côtés,
    // aucune largeur minimale, et une réserve en bas — elle est seulement
    // mesurée par son nom, et sa valeur est prouvée dans `p3.coque.test.js`.
    expect(m560).toMatch(/\.content\{padding:10px 10px [^;]+!important;min-width:0/);
    expect(m560, "la réserve du bas vaut la hauteur de la barre mobile")
      .toMatch(/\.content\{padding:10px 10px calc\(var\(--mobbar-raum\) \+ var\(--sicher-unten\)\)!important/);
  });
  it(".sec / .sec-h replient, .sec-act reste au pouce", () => {
    expect(m560).toMatch(/\.sec-b\{padding:11px 12px\}/);
    expect(m560).toMatch(/\.sec-h\{[^}]*flex-wrap:wrap/);
    expect(m560).toMatch(/\.sec-t\{[^}]*overflow-wrap:break-word/);
    expect(medien(820)).toMatch(/\.sec-act [^{]*\{[^}]*min-height:44px/);
  });
  it(".kpis : UNE colonne sous 420 px, deux jusqu'à 820", () => {
    // 01.10.2026 · clause 311 : les compteurs du Datencenter (`.dz-kpis`) gardent
    // deux colonnes au téléphone ; la règle les exempte par un `:not`, sans
    // force nouvelle. Le FAIT tenu reste : `.kpis` passe à une colonne sous 420 px.
    expect(medien(420)).toMatch(/\.kpis(:not\(\.dz-kpis\))?,\.kpis\.big\{grid-template-columns:1fr!important\}/);
    expect(medien(820)).toMatch(/\.kpis,\.kpis\.big\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
  });
  it(".kv descend d'un cran sous 390 px, dans l'échelle de la maison", () => {
    expect(medien(390)).toMatch(/\.kv\{font-size:var\(--fs-xl\)\}/);
  });
  it(".tbl rétrécit et .table-scroll montre son bord de défilement", () => {
    expect(m560).toMatch(/\.tbl\{font-size:var\(--fs-sm\)\}/);
    expect(m560).toMatch(/\.table-scroll,\.tbl-wrap\{[^}]*overflow-x:auto/);
    expect(m560).toMatch(/background-attachment:local,local,scroll,scroll/);
    expect(m560).toMatch(/\[data-theme=dark\] \.table-scroll/);
  });
  it(".kf-item-h et .kf-lt-akt replient ; un bouton seul prend la ligne", () => {
    expect(m560).toMatch(/\.kf-item-h\{[^}]*flex-wrap:wrap/);
    expect(m560).toMatch(/\.kf-lt-akt>button:only-child[^{]*\{width:100%/);
  });
  it(".drow replie déjà à 620 px (vérifié, non doublé)", () => {
    expect(medien(620)).toMatch(/\.drow \.w150\{width:100%\}/);
  });
  it("les étiquettes sont au-dessus, les champs pleine largeur sauf les courts", () => {
    expect(m560).toMatch(/\.lbl\{display:block;width:100%\}/);
    expect(m560).toMatch(/\.inp,select\.inp,textarea\.inp\{width:100%;max-width:100%\}/);
    expect(m560).toMatch(/\.inp\.w-menge,\.inp\.w-zeit,\.inp\.w-datum,\.inp\.w-monat\{width:auto;max-width:100%\}/);
  });
});

describe("modales, boîte frage() et toasts", () => {
  const m560 = medien(560);
  it("la modale tient dans l'écran, défile à l'intérieur, garde 90 dvh", () => {
    expect(m560).toMatch(/\.modal-bg>\.modal[^{]*\{width:calc\(100vw - 16px\)!important/);
    expect(m560).toMatch(/max-height:90dvh/);
    expect(m560).toMatch(/\.modal-b[^{]*\{[^}]*overflow-y:auto/);
  });
  it("la boîte frage() (Bestaetigen porte sa largeur EN LIGNE) est visée nommément", () => {
    // `.modal-bg[role=dialog]` — c'est exactement l'enveloppe de Bestaetigen,
    // rendue par FrageHost ; sans !important son style en ligne (92vw) gagne.
    expect(m560).toMatch(/\.modal-bg\[role=dialog\]>\.modal/);
    const bst = fs.readFileSync(path.join(SRC, "components", "Bestaetigen.jsx"), "utf8");
    // 30.09.2026 : + `frage-bg`, la question au-dessus des voiles de contenu ;
    // l'enveloppe reste `.modal-bg[role=dialog]`, que la règle ci-dessus vise.
    expect(bst).toMatch(/className="modal-bg frage-bg" role="dialog"/);
    expect(fs.readFileSync(path.join(SRC, "components", "FrageHost.jsx"), "utf8"))
      .toMatch(/<Bestaetigen/);
  });
  it("les boutons du bas s'empilent en pleine largeur, au pouce", () => {
    expect(m560).toMatch(/\.m-actions\{[^}]*flex-direction:column/);
    expect(m560).toMatch(/\.m-actions>button[^{]*\{width:100%;min-width:0;min-height:44px/);
  });
  it("le champ `eingabe` prend toute la largeur", () => {
    expect(m560).toMatch(/\.modal \.inp,\.modal>\.inp,\.modal textarea\.inp\{width:100%/);
  });
  it("les toasts passent en bas, pleine largeur", () => {
    expect(m560).toMatch(/\.toasts\{left:10px;right:10px/);
    expect(m560).toMatch(/\.toast\{width:100%/);
  });
});

describe("choix du profil et connexion", () => {
  it("« Profil wählen » : une carte par ligne, cibles au pouce", () => {
    const m560 = medien(560);
    expect(m560).toMatch(/\.pw-grid\{grid-template-columns:1fr\}/);
    expect(m560).toMatch(/\.pw-tile\{min-height:64px\}/);
    expect(m560).toMatch(/\.pw-out\{min-height:44px\}/);
  });
  it("l'écran de connexion : tout ce qu'on touche fait 44 px", () => {
    expect(AUTH).toMatch(/\.jg-inp,\.jg-btn\{min-height:44px\}/);
    expect(AUTH).toMatch(/\.jg-tab\{[^}]*min-height:44px/);
    expect(AUTH).toMatch(/\.jg-link\{[^}]*min-height:44px/);
    expect(AUTH).toMatch(/\.jg-lang\{[^}]*min-height:44px/);
  });
});

describe("les lois de la maison tiennent dans le bloc neuf", () => {
  it("aucune taille de police en px — uniquement l'échelle var(--fs-*)", () => {
    expect([...BLOCK.matchAll(/font-size:\s*[\d.]+px/g)].map((m) => m[0])).toEqual([]);
    expect(BLOCK).toMatch(/font-size:var\(--fs-/);
  });
  it("aucun accent grave : la feuille vit dans un template literal", () => {
    expect(BLOCK.includes("`")).toBe(false);
  });
  it("la coquille ne pose aucune largeur en px dans le JSX du shell", () => {
    const shell = APP.slice(APP.indexOf('<div className="shell">'), APP.indexOf('<div className="content">'));
    expect([...shell.matchAll(/style=\{\{[^}]*(?:width|maxWidth|minWidth):\s*\d/g)].map((m) => m[0]))
      .toEqual([]);
  });
  it("le voile de démarrage et le service worker ne sont pas touchés par la ronde", () => {
    // ils vivent hors de la feuille de style de l'app : rien ici ne les vise
    expect(BLOCK).not.toMatch(/\.boot|service-?worker|\bsw\b/i);
  });
});
