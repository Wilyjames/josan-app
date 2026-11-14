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
//  ② LA POIGNÉE `.wm-resize` (05.09.2026 : rendue atteignable au clavier)
//     est RETIRÉE le 08.11.2026 avec la borne qu'elle réglait : la grille
//     du Wochenplan n'est plus bornée en ligne quand un Kasten est ouvert
//     (décision B, rapport B.design 419p). Voir le bloc ② plus bas.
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

describe("À blanc ② · DÉCISION 08.11.2026 (B, rapport B.design 419p) : la grille n'est plus bornée, la poignée `.wm-resize` est RETIRÉE", () => {
  // La poignée ne réglait qu'une chose : la borne EN LIGNE `max-height` de
  // `.wm-scroll` (300 px au départ) quand un Kasten est ouvert. Cette borne est
  // retirée : la grille garde sa hauteur pleine. Une poignée qui ne règle plus
  // rien tromperait l'utilisateur (S38) : elle part avec la borne, et son code
  // part avec elle — rien n'est laissé en commentaire.
  // Contre-preuve : ce banc est ROUGE sur la prod 1e070f0f67 (poignée et borne
  // présentes), VERT après.
  const CSS = readFileSync(new URL("../styles.js", import.meta.url), "utf8");
  it("la grille du Wochenplan ne porte plus de hauteur en ligne, et WochenboardGrid n'en reçoit plus", () => {
    expect(APP).not.toMatch(/maxHeight:maxH/);
    expect(APP).not.toMatch(/\bmaxH=\{/);
    expect(APP).not.toMatch(/function WochenboardGrid\(\{[^}]*\bmaxH\b/);
    expect(APP).toMatch(/<div className="wm-scroll" data-ansicht=\{ansicht\} ref=\{rahmenRef\}>/);
  });
  it("la poignée et tout son code sont partis — ni JSX, ni gestes, ni état, ni CSS, ni commentaire mort", () => {
    for (const mot of ["wm-resize", "startResize", "resizeTaste", "RESIZE_SCHRITT", "mosaicH", "setMosaicH"]) {
      expect(BRUT.includes(mot), `App.jsx contient encore « ${mot} »`).toBe(false);
    }
    expect(CSS.includes(".wm-resize"), "styles.js garde une règle .wm-resize orpheline").toBe(false);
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

  // ============================================================
  //  TEMOIN (decision M4, 19:20Z) — LE PREMIER CONTACT, EN CHIFFRES.
  //
  //  La regle E2 veut 80 px de plan visibles sous l en-tete colle quand le
  //  Kasten s ouvre. Elle est tenue : 259 / 114 / 189 px aux trois tailles de
  //  bureau, mesure du 14.11 (scripts/css-mobil/wochenplan-kasten-klebt.json,
  //  releve sous la garde sondes-garde, 0 rouge sur 7 tailles).
  //
  //  MAIS au TOUT PREMIER CONTACT — Kasten ouvert sur la toute premiere ligne
  //  du plan, page non defilee — il en reste 17 en 768x1024. RAISON MESUREE, et
  //  ce n est pas le Kasten : l en-tete colle du plan (.wm-kopfzeile) n est pas
  //  encore EPINGLE a cet instant. Il est dans le flux, son bas tombe a 372 px
  //  des 1024 au lieu de 130, et le Kasten (62vh = 635 px) prend le reste.
  //  Des que la page defile d un cran, l en-tete s epingle et la bande remonte
  //  a 259 px — valeur stable, verifiee a +300, +800 et +1600 px.
  //
  //  CE BANC NE JUGE PAS CE CHIFFRE, il l EPINGLE : si le premier contact
  //  change — en mieux ou en pire — on le saura ici, et la decision sera prise
  //  en connaissance de cause. C est la demande de M4 : un temoin, pas un rouge.
  // ============================================================
  it("TEMOIN : au premier contact en 768x1024, la bande vaut 17 px, et c est l en-tete non epingle", () => {
    const mes = JSON.parse(readFileSync(new URL("../../scripts/css-mobil/wochenplan-kasten-klebt.json", import.meta.url), "utf8"));
    expect(mes.rot, "la mesure nominale doit etre verte").toBe(0);
    const t = mes.out.find((o) => o.w === 768 && o.h === 1024);
    expect(t, "la taille 768x1024 doit etre mesuree").toBeTruthy();
    expect(t.band, "ligne du milieu, en-tete epingle : la regle E2 est tenue").toBeGreaterThanOrEqual(80);
    expect(t.ersteZeile, "le temoin du premier contact doit etre releve").toBeTruthy();
    expect(t.ersteZeile.band, "premier contact : la bande mesuree").toBe(17);
    expect(t.ersteZeile.kopf, "et la raison : l en-tete n est pas encore epingle").toBeGreaterThan(300);
    expect(t.kopf, "une fois epingle, le meme en-tete tombe bien plus haut").toBeLessThan(200);
  });
});
