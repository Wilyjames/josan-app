// ============================================================
//  11.09.2026 — DEFAUT D'ECRAN RAPPORTE PAR PROPRIETAIRE (capture a l'appui) :
//  « en defilant, le menu de navigation doit rester FIXE — meme en
//  defilant on doit toujours avoir acces au menu ».
//
//  LA COQUILLE LUE (App.jsx, .shell > aside.side > nav.side-nav#side-nav ;
//  .shell > main.main > header.mainbar) :
//   · .shell est une grille a deux colonnes (236px 1fr) : la colonne du
//     menu est RESERVEE — le contenu (.main) ne peut pas passer dessous,
//     que le menu soit sticky ou non (une grille ne recouvre pas ses
//     propres colonnes).
//   · .side (le panneau du menu) est deja position:sticky;top:0;
//     height:100vh — colle au dessus de la fenetre tant que sa colonne de
//     grille (haute de toute la page) reste a l'ecran, SANS sortir du flux
//     (donc sans jamais laisser le contenu glisser dessous — la garantie
//     inverse de `position:fixed`, qui aurait exige de re-caler .main a la
//     main sur CHAQUE palier responsive).
//   · nav.side-nav (les groupes STEUERUNG / PLANUNG / KOMMUNIKATION / …)
//     est flex:1;min-height:0;overflow-y:auto DANS .side : quand la liste
//     depasse la fenetre, c'est ELLE qui prend son propre ascenseur, pas
//     toute la coquille.
//   · .mainbar (l'entete, qui porte le burger, le titre et les outils
//     globaux .mainbar-tools) est deja position:sticky;top:0.
//   · nav.tabbar (barre du bas, role Mitarbeiter) est deja position:fixed;
//     bottom:0.
//  CE QUI MANQUAIT REELLEMENT : .side n'avait AUCUN z-index — un panneau
//  sticky sans z-index ne gagne aucun arbitrage de superposition contre un
//  element positionne du contenu qui en porterait un. Il en recoit un,
//  aligne sur celui de .tabbar (30), au-dessus de .mainbar (20), sous les
//  tiroirs/voiles/modales (1000+).
//
//  CE QUE CE BANC PROUVE : les regles CSS qui font tenir ce contrat sont
//  bien la, pour le menu ET pour l'entete ET pour la barre Mitarbeiter, et
//  le tiroir mobile (menu en tiroir sur petit ecran) n'a pas ete touche.
//  CE QUE CE BANC NE PROUVE PAS : qu'aucun navigateur reel ne fait
//  exception (un banc n'est pas un navigateur) — a rejouer a l'ecran par
//  Proprietaire, en particulier sur la page la plus longue qu'il avait sous les
//  yeux au moment de la capture.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const styles = lire("src/styles.js");
const app = lire("src/legacy/App.jsx");

/** Extrait le bloc {…} d'une regle CSS a partir de son selecteur exact.
 *  Compte les accolades en PROFONDEUR : une interpolation ${C.xxx} du
 *  template literal contient elle-meme une accolade fermante, un simple
 *  indexOf("}", …) s'y ferait prendre et rendrait un bloc tronque. */
const regle = (selecteur) => {
  const i = styles.indexOf(selecteur);
  if (i < 0) return null;
  const debut = styles.indexOf("{", i);
  let profondeur = 0, fin = -1;
  for (let p = debut; p < styles.length; p++) {
    if (styles[p] === "{") profondeur++;
    else if (styles[p] === "}") { profondeur--; if (profondeur === 0) { fin = p; break; } }
  }
  return fin < 0 ? null : styles.slice(i, fin + 1);
};

describe("11.09 — le menu lateral (nav.side-nav) reste accessible pendant le defilement, sur ordinateur", () => {
  it("la grille .shell reserve la colonne du menu — le contenu ne peut pas passer dessous", () => {
    // 08.10.2026 · charte du menu (181549454) : la colonne est un jeton, `--side-w`,
    // défini une fois avec ses deux variantes. La garde tient la grille, pas le chiffre.
    // M13, 04.12 : f0c191eabd (MOBIL-A, 30.11) ajoute le repli « ;min-height:100dvh » après 100vh — admis tel quel, rien d'autre.
    expect(styles).toMatch(/\.shell\{display:grid;grid-template-columns:var\(--side-w\) 1fr;min-height:100vh(?:;min-height:100dvh)?\}/);
    expect(lire("src/styles/tokens.js")).toMatch(/"--side-w":\s*\d+/); // 26.10.2026 · P18 : SEITE_SKALA vit dans styles/tokens.js
  });

  it("body n'est PAS un conteneur de defilement : overflow-x:clip, jamais hidden (mesure d'ecran du 11.09, 17 h 20 : la barre defilait avec le contenu)", () => {
    // Un sticky ne tient que par rapport au scrollport le plus proche. Avec
    // « html,body{overflow-x:hidden} », body devenait un conteneur de defilement
    // qui ne defile jamais (c'est html qui defile) : top −1131 px apres 1131 px de
    // defilement, mesure par rz-el-css-pastille-und-side-nav sur le staging.
    expect(styles).not.toMatch(/html,body\{[^}]*overflow-x:hidden/);
    // 08.10.2026 (clause 475, lecteur avant signature) : « .dle-offen body »
    // verrouille le defilement pendant que le lecteur plein ecran est ouvert,
    // par une classe posee et retiree avec lui. Ce n est pas la regle de body
    // que ce banc garde : seul un « body{ » nu (debut de ligne ou apres « } »)
    // compte, un body descendant d une classe d etat ne compte pas.
    expect(styles).not.toMatch(/(^|\})[ \t]*body\{[^}]*overflow(-x|-y)?:hidden/m);
    // 29.10.2026, EXT-51 (APK = TWA, décision du propriétaire) : html et body portent aussi overscroll-behavior-y:none — le tirer-pour-recharger est coupé ; le reste de la règle ne change pas.
    expect(styles).toMatch(/(^|[\s}])body\{max-width:100vw;overflow-x:clip;overscroll-behavior-y:none\}/m);
    expect(styles).toMatch(/(^|[\s}])html\{max-width:100vw;overflow-x:hidden;overscroll-behavior-y:none\}/m);
  });

  it("le panneau .side est position:sticky, colle en haut, sur toute la hauteur de la fenetre, avec un z-index explicite", () => {
    // 12.09.2026 — CE BANC S'EST CASSE SUR UNE DECISION DE GOUT, PAS SUR UN
    // DEFAUT. Il attrapait la regle par ses trois couleurs exactes ; Proprietaire a
    // demande le bleu nuit a la place du presque-noir (« la couleur de la nav
    // etait bleu nuit pas noir »), et le banc est devenu rouge alors que le
    // menu tenait toujours. Une garde doit s'accrocher a CE QU'ELLE GARDE :
    // ici la tenue au defilement, jamais la teinte du fond, que Proprietaire peut
    // changer quand il veut sans rien casser.
    // 08.10.2026 · charte du menu : le fond est devenu un jeton (`var(--navy)`) ;
    // la garde s accroche donc au debut de la regle, pas a la forme du fond.
    const r = regle(".side{background:");
    expect(r, "la regle desktop de .side existe").toBeTruthy();
    expect(r).toContain("position:sticky");
    expect(r).toContain("top:0");
    expect(r).toContain("height:100vh");
    expect(r).toContain("z-index:30");
  });

  it("nav.side-nav porte sa PROPRE zone de defilement interne quand la liste depasse la fenetre (flex:1, min-height:0, overflow-y:auto)", () => {
    const r = regle(".side-nav{display:flex;flex-direction:column;gap:3px;flex:1");
    expect(r, "la regle desktop de .side-nav existe").toBeTruthy();
    expect(r).toContain("flex:1");
    expect(r).toContain("min-height:0");
    expect(r).toContain("overflow-y:auto");
  });

  it("l'entete (.mainbar, qui porte le burger et les outils globaux) reste elle aussi accessible en defilant", () => {
    const r = regle(".mainbar{display:flex;align-items:center;justify-content:space-between");
    expect(r, "la regle desktop de .mainbar existe").toBeTruthy();
    expect(r).toContain("position:sticky");
    expect(r).toContain("top:0");
  });

  it("le z-index du menu depasse celui de l'entete, et rejoint celui de la barre Mitarbeiter (meme famille : toujours visible)", () => {
    const mb = regle(".mainbar{display:flex;align-items:center;justify-content:space-between");
    expect(mb, "la regle desktop de .mainbar existe").toBeTruthy();
    expect(mb).toContain("z-index:20");
    const tb = regle(".tabbar{position:fixed;bottom:0;left:50%");
    expect(tb, "la regle de base de .tabbar existe").toBeTruthy();
    expect(tb).toContain("z-index:30");
    // .side (z-index:30) et .tabbar (z-index:30) : deux barres "toujours
    // visibles" qui ne se recouvrent jamais (l'une desktop, l'autre role
    // Mitarbeiter) — le nombre est partage par convention, pas par collision.
  });

  it("la barre Mitarbeiter (nav.tabbar) est deja fixe en bas — verifiee, pas seulement supposee", () => {
    expect(styles).toMatch(/\.tabbar\{position:fixed;bottom:0;left:50%;transform:translateX\(-50%\)/);
    // 30.09.2026 · P5 — CE CAS MESURE L'ELEMENT, PAS SA PONCTUATION. Il
    // exigeait le chevron fermant tout de suite apres la classe : poser une
    // ancre `data-anker` sur la meme balise — ce que la clause 232 demande
    // pour toute zone — le rendait rouge sans que rien de ce qu'il mesure ait
    // bouge. La barre est toujours un `nav.tabbar` ; elle porte en plus son
    // nom. Le temoin ci-dessous garde les dents de l'assertion.
    expect(app).toMatch(/<nav className="tabbar"[\s>]/);
    expect(/<nav className="tabbar"[\s>]/.test('<nav className="tabbarX">'),
      "la garde ne confond pas .tabbar avec une classe qui commence pareil").toBe(false);
  });

  it("le menu lateral porte bien les groupes attendus (STEUERUNG, PLANUNG, KOMMUNIKATION), et sa coquille DOM est nav#side-nav", () => {
    expect(app).toMatch(/\["STEUERUNG",\[/);
    expect(app).toMatch(/\["PLANUNG",\[/);
    expect(app).toMatch(/\["KOMMUNIKATION",\[/);
    expect(app).toMatch(/<nav className="side-nav" id="side-nav" aria-label=\{tt\("Menü"\)\}>/);
  });
});

describe("11.09 — le tiroir mobile (petit ecran) n'a pas ete abime par le correctif desktop", () => {
  it("le tiroir garde son position:fixed!important propre + son glissement (transform), inchange", () => {
    expect(styles).toMatch(/@media\(max-width:1020px\)\{/);
    expect(styles).toMatch(/\.side\.no-print\{position:fixed!important;top:0;left:0;right:auto;bottom:0;width:86vw;max-width:(?:344px|21\.5rem);height:100dvh;[^}]*transform:translateX\(-106%\)/);
    expect(styles).toMatch(/\.side\.open\{transform:translateX\(0\)!important\}/);
  });

  it("le tiroir garde sa propre zone de defilement interne (overflow-y:auto sur .side-nav en mode tiroir)", () => {
    expect(styles).toMatch(/\.side-nav\{flex-direction:column!important;flex:1 1 auto!important;width:100%;overflow-x:hidden;overflow-y:auto/);
  });

  it("l'ajout d'un z-index desktop sur .side ne fuit pas dans le tiroir : celui du tiroir (9000) reste plus specifique (deux classes battent une)", () => {
    // Le tiroir est toujours rendu avec les DEUX classes ("side no-print"),
    // jamais ".side" seule : la regle ".side.no-print" (plus specifique)
    // gagne quel que soit le z-index pose sur ".side" seule.
    expect(app).toMatch(/className=\{"side no-print"\+\(menuOpen\?" open":""\)\}/);
    expect(styles).toMatch(/\.side\.no-print\{position:fixed!important;[^}]*z-index:9000/);
  });
});
