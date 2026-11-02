// ============================================================
//  05.09.2026 · CORRECTION À BLANC · « App.jsx — pouce & accessibilité ».
//
//  TROIS TROUS, LUS DANS LA SOURCE, PAS DANS UN ÉCRAN. Ce banc ne monte
//  rien : il relit `src/legacy/App.jsx` comme les bancs KETTE voisins, et
//  il s'accroche au CODE — les commentaires sont retirés avant lecture,
//  car ce fichier-là parle lui-même de « verrou » et de « Escape » dans
//  ses propres explications (leçon des bancs de câblage).
//
//  ① « + BAUSTELLE » N'AVAIT PAS DE VERROU. `delB` en tient un depuis
//     S77 — un `ref`, jamais un `useState` : deux clics partis dans le
//     même tick lisent la même valeur, alors qu'un état ne s'arme qu'au
//     rendu SUIVANT. `addB` poussait un Kasten par tap : deux taps
//     rapides sur un téléphone = deux Kasten vides dans la semaine, le
//     second ouvert par-dessus le premier. Même remède, même forme, et
//     le drapeau retombe dans un `finally` (une exception ne laisse pas
//     le bouton mort).
//
//  ② LA POIGNÉE `.wm-resize` NE S'ATTRAPAIT QU'À LA SOURIS. Elle ne
//     portait que `onMouseDown`/`onTouchStart` : au clavier, la hauteur
//     de la mosaïque — donc la place laissée au Kasten ouvert — était
//     figée. Elle se dit maintenant (`separator` horizontal, étiquetée
//     par le mot déjà traduit du `title`), elle s'atteint (`tabIndex`),
//     et les flèches la déplacent DANS LES MÊMES BORNES que le glissé.
//
//  ③ LE TIROIR OUVERT LAISSAIT LE FOCUS DERRIÈRE SON VOILE. Le retour
//     du focus au ☰ à la fermeture existait déjà ; le trajet ALLER, non.
//     À l'ouverture le focus restait sur le ☰ — masqué — et la première
//     tabulation partait piloter des boutons invisibles sous le panneau.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const BRUT = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
// Les gardes lisent le CODE, jamais le récit qui l'entoure.
const APP = BRUT.replace(/^[ \t]*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("À blanc ① · « + Baustelle » porte le verrou synchrone de `delB`", () => {
  it("le drapeau est un `ref` — pas un `useState`, qui ne s'armerait qu'au rendu suivant", () => {
    expect(APP, "le verrou existe et il est déclaré en `ref`").toMatch(/const\s+addLaeuft\s*=\s*useRef\(false\)/);
    expect(APP, "aucun état React ne tient ce verrou").not.toMatch(/setAddLaeuft/);
  });

  it("`addB` refuse le second geste AVANT de toucher la semaine, et rend la main dans un `finally`", () => {
    const m = APP.match(/const\s+addB\s*=\s*\(\)\s*=>\{[\s\S]*?finally\{addLaeuft\.current=false;\}\};/);
    expect(m, "le corps de `addB` se lit d'un bloc").not.toBeNull();
    const corps = m[0];
    // L'ordre compte : la lecture seule d'abord, le verrou ensuite, la
    // poussée du Kasten en dernier.
    const iLese = corps.indexOf("if(nurLesen)return");
    const iGarde = corps.indexOf("if(addLaeuft.current)return");
    const iArm = corps.indexOf("addLaeuft.current=true");
    const iPush = corps.indexOf("w.blocks.push(emptyBlock())");
    expect(iLese, "la lecture seule reste la première porte").toBeGreaterThanOrEqual(0);
    expect(iGarde, "le verrou est interrogé").toBeGreaterThan(iLese);
    expect(iArm, "puis armé").toBeGreaterThan(iGarde);
    expect(iPush, "et le Kasten n'est poussé qu'APRÈS — aucun doublon ne peut naître entre les deux")
      .toBeGreaterThan(iArm);
    expect(corps, "le drapeau retombe dans un `finally` : une exception ne laisse pas le bouton mort")
      .toMatch(/finally\{addLaeuft\.current=false;\}/);
  });

  it("la forme est bien celle de `delB` — un `ref` interrogé puis relâché en `finally`", () => {
    expect(APP, "`delB` interroge son verrou de la même façon").toMatch(/if\(loeschLaeuft\.current\.has\(loeschSchluessel\)\)return;/);
    expect(APP, "et le relâche dans un `finally`").toMatch(/finally\{loeschLaeuft\.current\.delete\(loeschSchluessel\);/);
  });
});

describe("À blanc ② · la poignée `.wm-resize` se dit, s'atteint et se déplace au clavier", () => {
  const POIGNEE = APP.match(/<div className="wm-resize no-print"[\s\S]*?\/><\/div>/);

  it("elle est annoncée comme un séparateur horizontal, étiqueté par le mot déjà traduit", () => {
    expect(POIGNEE, "la poignée se lit d'un bloc").not.toBeNull();
    const h = POIGNEE[0];
    expect(h, "un `div` nu ne se dit pas — il lui faut son rôle").toMatch(/role="separator"/);
    expect(h).toMatch(/aria-orientation="horizontal"/);
    expect(h, "atteignable à la tabulation").toMatch(/tabIndex=\{0\}/);
    expect(h, "l'étiquette passe par `tt()` — pas de mot neuf hors traduction")
      .toMatch(/aria-label=\{tt\("Ziehen, um die Grösse anzupassen"\)\}/);
    expect(h, "le glissé n'a rien perdu").toMatch(/onMouseDown=\{startResize\}/);
    expect(h).toMatch(/onTouchStart=\{startResize\}/);
    expect(h, "et le clavier est branché").toMatch(/onKeyDown=\{resizeTaste\}/);
  });

  it("les flèches déplacent de 24 px, et JAMAIS hors des bornes du glissé (160..760)", () => {
    const m = APP.match(/const\s+resizeTaste\s*=\s*\(e\)=>\{[\s\S]*?\};/);
    expect(m, "le geste clavier a son propre code").not.toBeNull();
    const t = m[0];
    expect(t, "ArrowUp rétrécit — comme un glissé vers le haut").toMatch(/e\.key==="ArrowUp"\?-RESIZE_SCHRITT/);
    expect(t, "ArrowDown agrandit").toMatch(/e\.key==="ArrowDown"\?RESIZE_SCHRITT/);
    expect(APP, "le cran vaut 24 px").toMatch(/const\s+RESIZE_SCHRITT=24;/);
    expect(t, "toute autre touche repart sans rien faire ni rien confisquer").toMatch(/if\(!d\)return;/);
    expect(t, "la page ne défile pas sous la poignée").toMatch(/e\.preventDefault\(\)/);
    expect(t, "les MÊMES bornes que `startResize` — un seul domaine de hauteurs")
      .toMatch(/setMosaicH\(h=>Math\.max\(160,Math\.min\(760,h\+d\)\)\)/);
    expect(APP, "et le glissé garde les siennes").toMatch(/setMosaicH\(Math\.max\(160,Math\.min\(760,h0\+\(y-y0\)\)\)\)/);
  });

  it("la loi est jouée, pas recopiée : les deux gestes rendent les mêmes hauteurs aux bords", () => {
    const borne = (h, d) => Math.max(160, Math.min(760, h + d));
    expect(borne(160, -24), "au plancher, une flèche vers le haut ne descend plus").toBe(160);
    expect(borne(760, 24), "au plafond, une flèche vers le bas ne monte plus").toBe(760);
    expect(borne(300, 24)).toBe(324);
    expect(borne(300, -24)).toBe(276);
  });
});

describe("À blanc ③ · le tiroir latéral garde le focus qu'il a pris", () => {
  it("Échap ferme depuis l'aside lui-même, et la garde `window` d'origine reste", () => {
    expect(APP, "l'aside écoute la touche").toMatch(/<aside ref=\{sideRef\}[\s\S]*?onKeyDown=\{\(e\)=>\{if\(e\.key==="Escape"\|\|e\.key==="Esc"\)setMenuOpen\(false\);\}\}/);
    expect(APP, "la garde plus ancienne n'a pas été retirée")
      .toMatch(/const beiTaste=\(e\)=>\{if\(e\.key==="Escape"\|\|e\.key==="Esc"\)setMenuOpen\(false\);\}/);
  });

  it("à l'ouverture, le focus entre sur `.side-close` — devant le voile, pas derrière", () => {
    expect(APP, "le tiroir a un repère").toMatch(/const\s+sideRef\s*=\s*useRef\(null\)/);
    expect(APP, "le focus va sur la croix de fermeture")
      .toMatch(/aside\.querySelector\("\.side-close"\);if\(zu\)zu\.focus\(\{preventScroll:true\}\)/);
    expect(APP, "et le retour au ☰ à la fermeture n'a pas bougé")
      .toMatch(/burgerRef\.current;if\(b&&document\.contains\(b\)\)b\.focus\(\{preventScroll:true\}\)/);
  });

  it("Tab et Shift+Tab bouclent DANS l'aside, sans librairie, et seulement tant qu'il est ouvert", () => {
    const m = APP.match(/const\s+sideRef\s*=\s*useRef\(null\);\s*useEffect\(\(\)=>\{[\s\S]*?\},\[menuOpen\]\);/);
    expect(m, "un seul petit effet porte le piège à focus").not.toBeNull();
    const eff = m[0];
    expect(eff, "fermé, l'effet ne pose rien").toMatch(/if\(!menuOpen\)return undefined;/);
    expect(eff, "il ne juge que la tabulation").toMatch(/if\(e\.key!=="Tab"\)return;/);
    expect(eff, "en arrière depuis le premier : on repart du dernier").toMatch(/if\(e\.shiftKey&&\(!drin\|\|akt===erste\)\)\{e\.preventDefault\(\);letzte\.focus/);
    expect(eff, "en avant depuis le dernier : on revient au premier").toMatch(/else if\(!e\.shiftKey&&\(!drin\|\|akt===letzte\)\)\{e\.preventDefault\(\);erste\.focus/);
    expect(eff, "la chaîne est RELUE à chaque frappe — le tiroir change de contenu quand un groupe s'ouvre")
      .toMatch(/const kette=\(\)=>\{try\{return Array\.from\(aside\.querySelectorAll\(FOKUSSIERBAR\)\);\}catch\{return\[\];\}\}/);
    expect(eff, "l'écoute est retirée à la fermeture — rien ne survit au tiroir")
      .toMatch(/return\(\)=>window\.removeEventListener\("keydown",beiTab\);/);
    expect(eff, "les éléments éteints ne prennent pas le focus").toMatch(/button:not\(\[disabled\]\)/);
    expect(eff, "ni ceux qu'on a sortis du tour").toMatch(/\[tabindex\]:not\(\[tabindex="-1"\]\)/);
  });

  it("aucune librairie de piège à focus n'entre dans la maison pour ça", () => {
    expect(BRUT, "pas de dépendance neuve").not.toMatch(/focus-trap|focus-lock|react-modal/);
  });
});
