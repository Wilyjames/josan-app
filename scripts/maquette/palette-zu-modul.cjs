#!/usr/bin/env node
// La palette MA (coord/uebergabe, maquettes/palette/files) devient src/styles/ma-app.js.
// Usage : node scripts/maquette/palette-zu-modul.cjs <dossier files/> src/styles/ma-app.js
// Transformations, toutes listées ici (INTEGRATION.md, ordre A du 08.11) :
//  · barre d'état (.mx-status) et cadre (.mx-device) retirés : ils appartiennent à la maquette ;
//  · barre, sheet, scrim, toast : absolute → fixed, avec safe-area ;
//  · .mx-app occupe l'écran (100dvh) au lieu du cadre du téléphone ;
//  · .mx-side seulement ≥ 1024 px, .mx-tabbar seulement < 1024 px (décision de Proprietaire : menu repris) ;
//  · l'anneau .mx-ring en SVG (optional.css n'entre pas) ;
//  · coquille « var(--bc)) » de la palette corrigée ;
//  · la BASE du prototype, absente de la palette (sans elle les boutons gardent le gris du
//    navigateur et les icônes se remplissent de noir) : box-sizing, police, boutons nus,
//    focus, svg.mx-i — sous :where(), donc spécificité 0,1,0 : ne bat aucune règle mx- ;
//  · les COQUILLES de préfixe (A, 08.11, constat de B) : dans un sélecteur composé qui ne porte
//    aucune classe mx- (button.tkk, button.on, i.due…), une classe X dont la palette définit la
//    base .mx-X est une coquille et devient .mx-X ; accolée à une classe mx- (.mx-btn.gold,
//    .mx-sheet.on), X est un modificateur et reste court. Les corrections sont listées à l'écran ;
//  · la collision « .sm » (styles.js : .sm{padding:9px 13px;font-size:var(--fs-sm)}, relevée par 2b) :
//    pour chaque .mx-X.sm de la palette, padding et font-size que NI la base NI le .sm de la palette
//    ne posent sont remis (padding 0, font-size inherit) — spécificité 0,3,0, sans !important ;
//  · le voile .app-bg::after (écran incurvé, ≥ 1021 px) neutralisé sous la coque MA seulement
//    (.app-bg:has(.maapp)) : la palette n'en a pas (DÉCIDÉ A, 08.11 04:17Z) ;
//  · la COQUE MA (DÉCIDÉ A, 04:22Z) : marges du téléphone (.macontent + .mx-page), et sous le nouveau
//    Heute les doublons de la palette masqués (Brett, LN fehlt, bouton J, bloc Abweichung d'avant).
const fs = require("fs"), path = require("path");
const [, , dir, out] = process.argv;
let css = fs.readFileSync(path.join(dir, "ma-app-komponenten.css"), "utf8");
// Charte (design.schrift-einheitlich, rejet C.rel-cets mf7s) : AUCUNE taille en px brut. Le papier (druck) écrit ses
// tailles en px ; chacune passe au jeton FS_SKALA le plus proche, l'égalité tranchée vers le bas comme la maison
// (12.5 → --fs-sm, 10.5 → --fs-xxs : banc « le texte courant n'a pas bougé de plus d'un demi-pixel »).
// FS_SKALA lu dans src/styles/tokens.js (ESM) : la source unique de l'échelle, jamais recopiée ici.
const FS_SKALA = Object.fromEntries([...(/export const FS_SKALA = \{([\s\S]*?)\};/.exec(fs.readFileSync(path.join(__dirname, "../../src/styles/tokens.js"), "utf8")) || [, ""])[1]
  .matchAll(/"(--fs-[a-z0-9]+)":\s*(\d+(?:\.\d+)?)/g)].map((m) => [m[1], +m[2]]));
if (Object.keys(FS_SKALA).length < 8) throw new Error("FS_SKALA illisible dans src/styles/tokens.js");
const naechstesFs = (px) => Object.entries(FS_SKALA).sort((a, b) => (Math.abs(a[1] - px) - Math.abs(b[1] - px)) || (a[1] - b[1]))[0][0];
const druck = fs.readFileSync(path.join(dir, "ma-app-komponenten-druck.css"), "utf8")
  .replace(/font-size:(\d+(?:\.\d+)?)px/g, (m, px) => `font-size:var(${naechstesFs(+px)})`);
const ersetze = (alt, neu) => { if (!css.includes(alt)) throw new Error("introuvable : " + alt); css = css.split(alt).join(neu); };
css = css.split("\n").filter((l) => !/\.mx-status\b|\.mx-device\b/.test(l)).join("\n");
ersetze(".maapp .mx-app{height:100%;", ".maapp .mx-app{height:100dvh;");
// Barre du bas de l'image : 10 px dessus, 49 px de boutons, 1 px dessous (60 px en tout, plan.png / heute-*.png) ; la zone du geste
// d'accueil (safe-area) reste réservée sur un vrai téléphone.
ersetze(".maapp .mx-tabbar{position:absolute;left:0;right:0;bottom:0;z-index:8;display:grid;grid-template-columns:repeat(6,1fr);padding:8px 6px 26px;",
  ".maapp .mx-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:8;display:grid;grid-template-columns:repeat(6,1fr);padding:10px max(6px,env(safe-area-inset-right)) max(1px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));");
// Barre du bas mesurée sur heute-*.png : les icônes 2 px plus bas, 2 px de moins dessous ; le trait or reste au bord.
ersetze('.maapp .mx-tabbar button[aria-current="page"]:before{content:"";position:absolute;top:-8px;', '.maapp .mx-tabbar button[aria-current="page"]:before{content:"";position:absolute;top:-10px;');
ersetze(".maapp .mx-scrim{position:absolute;", ".maapp .mx-scrim{position:fixed;");
ersetze(".maapp .mx-sheet{position:absolute;left:0;right:0;bottom:0;", ".maapp .mx-sheet{position:fixed;left:0;right:0;bottom:0;padding-bottom:env(safe-area-inset-bottom);");
ersetze(".maapp .mx-toast{position:absolute;left:50%;bottom:104px;", ".maapp .mx-toast{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));");
ersetze("var(--bc))", "var(--bc)");
// Sombre (passe de contrôle 390 sombre, A 05:56Z) : --mx-auf-nacht est le blanc FIXE posé SUR la nuit ; en fond d'une
// surface ordinaire (barre du bas, message système), il restait blanc en thème sombre → --flaeche, qui suit le thème.
ersetze("background:color-mix(in srgb,var(--mx-auf-nacht) 92%,transparent)", "background:color-mix(in srgb,var(--flaeche) 92%,transparent)");
ersetze("background:color-mix(in srgb,var(--mx-auf-nacht) 75%,transparent)", "background:color-mix(in srgb,var(--flaeche) 75%,transparent)");
// L'or de la palette (#B0893C, tokens.json « --gold » → --akzent) est plus sombre que l'or de la maison (C.prim #C9A44C) :
// les barres « geleistet », les puces et les boutons or sortaient plus clairs (2b, A 05:15Z). Aucun nouveau hex :
// --mx-gold = 60 % --akzent + 40 % --mx-gold-tief (C.primDeep) ≈ #B08D3A, défini sur .maapp (bloc « coque »).
css = css.split("var(--akzent)").join("var(--mx-gold)");
// TOUT CORRIGER : le halo et l'or de l'IMAGE (plus d'ombre intérieure, plus d'or plat). Halo mesuré sur heute-vor.png :
// lueur --ma-gold-hell à 26 % au plus, centrée à 54 px du bord droit et 26 px du haut, nulle à 121 px (décroissance
// linéaire) ; le reste du héros est l'aplat nachtblau, sans assombrissement du bas. Le « innerer Goldfaden » reste.
css = css.replace(/\n\.maapp \.mx-hero\{box-shadow:inset 0 1px 0 [^}]*\}/, (m) => {
  if (!m.includes("inset 0 -90px 90px -50px")) throw new Error("halo : règle inattendue");
  // Plafond des dégradés (p0/p2/wortlaut 556 : AUCUN dégradé neuf, ordre de Proprietaire 14:00Z) : le halo est une lueur
  // floue posée en ::before (même centre, 144 px flous de 48 px, 30 % : mesuré égal ou mieux que le radial), pas un dégradé.
  return "\n.maapp .mx-hero{position:relative;isolation:isolate;overflow:hidden;"
    + "box-shadow:inset 0 1px 0 color-mix(in srgb,var(--ma-gold-hell) 22%,transparent),0 12px 30px -14px color-mix(in srgb,var(--mx-nacht) 55%,transparent)}"
    + "\n.maapp .mx-hero::before{content:\"\";position:absolute;z-index:-1;pointer-events:none;width:calc(var(--sp-7) * 3);height:calc(var(--sp-7) * 3);right:calc(var(--mx-halo-x) - calc(var(--sp-7) * 3) / 2);top:calc(var(--mx-halo-y) - calc(var(--sp-7) * 3) / 2);border-radius:50%;background:color-mix(in srgb,var(--ma-gold-hell) 30%,transparent);filter:blur(calc(var(--sp-7)))}";
});
// Bouton or : dégradé vertical de l'image (haut ≈ or + 22 % de --ma-gold-hell, bas = or).
// Sans dégradé (plafond) : l'aplat or et un reflet clair en haut, en ombre intérieure (même teinte, même sens).
css = css.replace(/\n\.maapp \.mx-btn\.gold\{background:var\(--mx-gold\);([^}]*?)box-shadow:/, (m, mitte) =>
  "\n.maapp .mx-btn.gold{background:var(--mx-gold);" + mitte
  + "box-shadow:inset 0 calc(var(--sp-5) - var(--sp-1)) calc(var(--sp-5) - var(--sp-1)) calc(var(--sp-1) - var(--sp-5)) color-mix(in srgb,var(--ma-gold-hell) 22%,transparent),");
if (!/\.maapp \.mx-btn\.gold\{background:var\(--mx-gold\);[^}]*box-shadow:inset 0 calc/.test(css)) throw new Error("or : règle inattendue");
// Charte 4b : un jeton de texte ne peint que « color ». Les étiquettes SVG du graphique (Stunden)
// prennent donc la couleur du texte par color et la passent au tracé par currentColor — même rendu.
ersetze(".mx-ax{font-size:var(--fs-3xs);fill:var(--tx-muted);", ".mx-ax{font-size:var(--fs-3xs);color:var(--tx-muted);fill:currentColor;");
ersetze(".mx-vl{font-size:var(--fs-3xs);fill:var(--tx-body);", ".mx-vl{font-size:var(--fs-3xs);color:var(--tx-body);fill:currentColor;");
// Verlauf (Stunden) : « 09.11. » en graisse 800 mesure 46,8 px (Inter 15 px, chiffres tabulaires) ; 44 px le cassait (A, 08.11 04:08Z).
ersetze(".maapp .mx-sdt{width:44px;", ".maapp .mx-sdt{width:50px;");
ersetze(".maapp .mx-sdt b{font-size:var(--fs-lg);", ".maapp .mx-sdt b{white-space:nowrap;font-size:var(--fs-lg);");
ersetze("@media (max-width:1023px){\n", "@media (max-width:1023px){\n  .maapp .mx-side{display:none}\n");
ersetze("@media (min-width:1024px){\n", "@media (min-width:1024px){\n  .maapp .mx-tabbar{display:none}\n");
// Coquilles de préfixe : hors commentaires, sélecteur par sélecteur.
const basen = new Set([...css.matchAll(/\.mx-([A-Za-z0-9_-]+)/g)].map((m) => m[1]));
const korrigiert = new Map();
css = css.split(/(\/\*[\s\S]*?\*\/)/).map((teil) => teil.startsWith("/*") ? teil : teil.replace(/([^{}]+)\{/g, (ganz, sel) => {
  if (/^\s*@/.test(sel)) return ganz;
  const neu = sel.replace(/[^\s,>+~()]+/g, (comp) => {
    const cs = [...comp.matchAll(/\.([A-Za-z][A-Za-z0-9_-]*)/g)].map((m) => m[1]);
    if (!cs.length || cs.some((c) => c.startsWith("mx-") || c === "maapp")) return comp;
    return comp.replace(/\.([A-Za-z][A-Za-z0-9_-]*)/g, (m, c) => {
      if (!basen.has(c)) return m;
      korrigiert.set(comp, comp.replace("." + c, ".mx-" + c)); return ".mx-" + c;
    });
  });
  return neu + "{";
})).join("");
// Collision « .sm » (après les coquilles : les sélecteurs sont alors définitifs).
const regel = (sel) => [...css.matchAll(new RegExp("\\.maapp " + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}", "g"))].map((m) => m[1]).join(";");
const smFix = [];
for (const x of [...new Set([...css.matchAll(/\.mx-([A-Za-z0-9_-]+)\.sm\b/g)].map((m) => m[1]))].sort()) {
  const basis = regel(".mx-" + x), sm = regel(".mx-" + x + ".sm"), decl = [];
  if (!/(^|;)\s*padding\s*:/.test(basis) && !/(^|;)\s*padding\s*:/.test(sm)) decl.push("padding:0");
  if (!/(^|;)\s*font-size\s*:/.test(basis) && !/(^|;)\s*font(-size)?\s*:/.test(sm)) decl.push("font-size:inherit");
  if (decl.length) smFix.push(`.maapp .mx-${x}.sm{${decl.join(";")}}`);
}
const ring = `/* Anneau de progression en SVG (optional.css n'entre pas) :
   <span class="mx-ring"><svg viewBox="0 0 36 36"><circle class="mx-ring-f" cx="18" cy="18" r="16"/>
   <circle class="mx-ring-p" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="P 100"/></svg><b>…</b></span> */
.maapp .mx-ring{width:34px;height:34px;position:relative;display:grid;place-items:center;flex:none;margin-left:auto;align-self:center}
.maapp .mx-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.maapp .mx-ring circle{fill:none;stroke-width:4}
.maapp .mx-ring .mx-ring-f{stroke:var(--linie-weich)}
.maapp .mx-ring .mx-ring-p{stroke:var(--akzent)}
.maapp .mx-ring b{position:relative}
`;
ersetze(".maapp .mx-ring b{", ring + ".maapp .mx-ring b{");
const basis = `/* ---------- Base du prototype (absente de la palette) ---------- */
.maapp :where([class*="mx-"]),.maapp :where([class*="mx-"] *){box-sizing:border-box}
.maapp :where(.mx-app,.mx-top,.mx-page){color:var(--tinte);font-family:var(--jf);font-size:var(--fs-lg);line-height:1.45;-webkit-font-smoothing:antialiased}
.maapp :where([class*="mx-"] button,button[class*="mx-"],[class*="mx-"] input,[class*="mx-"] textarea){font:inherit;color:inherit}
.maapp :where([class*="mx-"] button,button[class*="mx-"]){cursor:pointer;background:none;border:0;padding:0;text-align:inherit}
.maapp :where([class*="mx-"]) :focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:8px}
.maapp :where(svg.mx-i){width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
`;
css = basis + css + `
/* ---------- Collision « .sm » de styles.js (voir l'en-tête du générateur) ---------- */
${smFix.join("\n")}
/* ---------- Coque MA (DÉCIDÉ A 08.11 04:22Z), tout réversible par les replis ma.heute / ma.kopf ---------- */
/* UNE seule marge, celle de la palette (A 04:38Z) : quand .macontent porte un écran palette (.mx-page),
   il ne pose plus de marge latérale ni de largeur maximale — .mx-page donne 16 px (téléphone) / 32 px (bureau). */
/* (0,4,0) : bat styles/maPremium.js « .macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]) » (0,3,0), déclarée plus tard
   (Stunden, Tank, Material, Team gardaient 14 px — 2b, A 05:05Z). Classe répétée, pas de !important. */
.maapp .macontent.macontent:has(.mx-page){padding-left:0;padding-right:0}
@media (min-width:1024px){.maapp .macontent.macontent:has(.mx-page){max-width:none}}
/* Fin de page (A 06:xxZ) : sous la barre mx-tabbar, .maapp réserve déjà --mx-tabbar-h + safe-area (maquette-tabbar.css) ;
   la dernière carte reste à 32 px (--sp-6) de la barre, comme l'image (34 px) ;
   le contenu ne garde donc qu'un jeton d'espacement et finit juste au-dessus de la barre, comme la palette — au lieu des
   120 px de maPremium. La safe-area, déjà comptée par .maapp, n'est pas ajoutée une seconde fois. Sans mx-tabbar
   (repli), rien ne change. */
.maapp:has(> .mx-tabbar) .macontent.macontent:has(.mx-page){padding-bottom:var(--sp-6)}
/* M17 (A 10:31Z) : MÊME réserve sur les onglets sans .mx-page (Tank, Material…) — la palette finit ≈ 34 px au-dessus
   de la barre partout (heute-vor.png : 46 px d'image / 1,359). Seul un onglet qui porte le bouton flottant du chat
   (.chat-fab, posé au-dessus de la barre) garde la réserve de maPremium, sinon le bouton couvrirait la dernière ligne. */
.maapp:has(> .mx-tabbar) .macontent.macontent.macontent:not(:has(.chat-fab)){padding-bottom:var(--sp-6)}
/* FIX-TEAM inv. 20 : le fil Disposition de Team (DispoFaden) remplit .macontent jusqu\'à la barre d\'onglets — saisie collée en bas. (0,7,0) > la ligne ci-dessus. */
/* FIX-TEAM 09.11 (prod, données réelles) : le fil Baustelle/Abteilung de Team (TeamFil, .mx-team-fil) aussi — sa saisie restait collée
   sous trois messages, au milieu de l\'écran ; et la bande Josan de fin de page (« Ein Antrag von dir wartet… », cachée dans le monde
   palette, donc jamais vue par la porte) se posait SOUS la saisie d\'un fil ouvert : elle se tait dans un fil, reste sur la liste. */
.maapp:has(> .mx-tabbar) .macontent.macontent.macontent.macontent:has(> .mx-team-dispo, > .mx-team-fil){display:flex;flex-direction:column;padding-bottom:0}
.maapp .macontent:has(> .mx-team-dispo, > .mx-team-fil) > .jd-band-ende{display:none}
.maapp .macontent > .mx-team-fil{flex:1 1 0;min-height:0}
/* T1 (A 12:28Z, css 9nzm) : les pilules de Team (.seg2.wide de MaChat) étaient écrasées de 320 à 430 — « Gesendet »
   mordait sur « Für dich » (22 px chacun à 320). La grille (grid-auto-flow:column de .maapp .seg2) passe à la ligne au lieu de rétrécir sous le mot ; un mot qui
   ne tient même pas seul sur sa ligne finit par « … ». */
.maapp .macontent.macontent .seg2.wide{grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.5em),1fr));flex-wrap:wrap}
.maapp .macontent.macontent .seg2.wide>button{min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* css fxwi (A 13:22Z) : la ligne « Diese Seite erklären » du menu de l'avatar se tait si l'amorce du tutoriel ne rend
   rien (bascule fermée), et « Kapitel gesehen » ne se dit que sous un compte « 0 / 1 ». */
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss)){display:none}
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss-stand:not(.tut-anstoss-fortsetzen))) .mx-tx small{display:none}
/* M1b-1 (A 15:36Z, css1 ic-320.png) : dans la tuile de 32 px, l'amorce empilait 🎓 et « 0 / 1 » sur 3 lignes (48 px dans
   32). Le bouton de l'amorce couvre désormais TOUTE la ligne (sa cible ≥ 44 px, y compris sous la règle tablette R35) ;
   son icône se pose sur la tuile vide (16 px de marge de ligne + la moitié de 32 − 17), et le compte se range au bout de
   la ligne, sur une ligne, comme les compteurs des autres lignes (.mx-cnt). Rien ne déborde de la tuile. */
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-start;gap:0;width:auto;height:auto;min-width:0;min-height:0;padding:0 0 0 calc(16px + (32px - 17px) / 2);border:0;border-radius:0;background:transparent;color:var(--mx-gold-tief);box-shadow:none}
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss:focus-visible{box-shadow:var(--ring)}
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss-stand{position:absolute;top:50%;right:var(--sp-3);bottom:auto;left:auto;transform:translateY(-50%);min-width:0;padding:0;background:none;box-shadow:none;white-space:nowrap;font-size:var(--mx-fs-sm);font-weight:var(--fw-text);line-height:1.2;color:var(--tx-muted)}
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:has(.tut-anstoss-stand){padding-right:calc(var(--sp-3) + 4em)}
/* C ebhm (A 13:30Z) : « Neue Benachrichtigung » (.nbell-ruf de NotificationBell, position fixed au téléphone, absolute au
   bureau) recouvrait le héros à 10:00. Dans l'en-tête de la palette elle entre DANS LE FLUX : une ligne pleine sous le
   salut, qui pousse le contenu, rien de masqué (320 / 390 / 1440). L'enveloppe de la cloche s'efface (display:contents)
   le temps de la bannière seulement ; la cloche et sa pastille ne bougent pas. */
.maapp .mx-top:has(.nbell-ruf){flex-wrap:wrap}
.maapp .mx-top .nbell-wrap:has(> .nbell-ruf){display:contents}
.maapp .mx-top .nbell-ruf{position:static;order:99;flex:1 0 100%;width:auto;max-width:none;margin:var(--sp-2) 0 0;box-shadow:none}
/* P1 (C coque 8728, A 16:12Z) : dans l'en-tête (.mx-top), la remise à zéro « .maapp :where([class*="mx-"] button,…) »
   (0,1,0, plus tardive) effaçait la marge intérieure du corps de la bannière (.nbell-ruf-b, styles.js) : texte à 3 px du
   bord. La palette la rend, en jetons. */
.maapp .mx-top .nbell-ruf-b{padding:var(--sp-2) var(--sp-3)}
/* A 14:22Z (DÉCIDÉ) : elle se retire seule, sans bloquer — entrée puis repli en douceur, calés sur les 9 s de la cloche
   (RUF_MS, NotificationBell.jsx) : à 9 s elle est déjà repliée quand React la retire. Sans mouvement si l'appareil le demande. */
@keyframes mx-ruf{0%{opacity:0;max-height:0;margin-top:0}6%,88%{opacity:1;max-height:calc(var(--sp-7) * 3);margin-top:var(--sp-2)}100%{opacity:0;max-height:0;margin-top:0}}
.maapp .mx-top .nbell-ruf{overflow:hidden;animation:mx-ruf 9s ease both}
@media (prefers-reduced-motion:reduce){.maapp .mx-top .nbell-ruf{animation:none}}
/* A 13:34Z (« tout corriger ») : le salut de connexion (.wtoast, WelcomeSplash, fixed en haut, hors de .maapp) passait sur
   le salut de l'en-tête et le héros. Dans l'app MA il s'affiche en bas : au-dessus de la barre d'onglets au téléphone
   (60 px = --sp-7 + --sp-3), au bas de l'écran au bureau (pas de barre) — jamais sur le salut ni le héros. */
.app-bg:has(.maapp) > .wtoast{top:auto;bottom:calc(var(--sp-7) + var(--sp-3) + var(--sp-3) + env(safe-area-inset-bottom))}
@media (min-width:1024px){.app-bg:has(.maapp) > .wtoast{bottom:var(--sp-6)}}
/* Bureau (A 08:33Z, point 3) : la barre est le menu de gauche (.mx-side), rien n'est à réserver en bas ; les 120 px de
   maPremium laissaient un vide sous le contenu (Plan 2004/1874, Stunden 1230/1121, Team 2698/2248). La dernière carte
   finit à --sp-6 (padding de .mx-page) du bas, comme dk-*.png ; un écran sans .mx-page (Team) garde --sp-6. */
@media (min-width:1024px){.maapp .macontent.macontent.macontent{padding-bottom:var(--sp-6)}.maapp .macontent.macontent.macontent:has(.mx-page){padding-bottom:0}}
/* sous le NOUVEAU Heute seulement (ancre ma-heute) : les doublons de la palette se taisent — Schwarzes Brett
   (= Aushänge zu bestätigen), bannière LN fehlt (= Noch offen · Dringend), bouton J (= Frag Josan), et le bloc
   Abweichung d'avant (repris dans la feuille « Abweichung melden » de Heute). Le repli les rend tous. */
/* la feuille et son voile passent au-dessus de la barre d'onglets de la coque (z 30) et du voile écran (z 40) */
/* L'emplacement d'action de l'en-tête (MaKopfSlot, A 05:12Z) : le geste de l'écran y est un enfant direct de .mx-top. */
.maapp{--mx-gold:color-mix(in srgb,var(--akzent) 60%,var(--mx-gold-tief))}
.maapp .mx-kopf-slot{display:contents}
/* 1024–1199 px (menu de gauche + écran) : une colonne, lisible ; les deux colonnes de la palette dès 1200 px. */
@media (min-width:1024px) and (max-width:1199px){.maapp .mx-page{grid-template-columns:minmax(0,1fr);max-width:760px}}
/* Les sept jours se partagent la largeur sans jamais déborder (pistes minmax(0,…)). */
.maapp .mx-week,.maapp .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}
/* 320 px (passe de contrôle) : « Abweichung melden » sortait de son bouton → chaque geste garde sa largeur et passe à
   la ligne s'il ne tient pas ; les en-têtes de section gardent leur titre et leur lien sur une ligne, le sous-titre se rogne. */
.maapp .mx-quiet button{flex:1 1 auto;white-space:nowrap;padding:0 14px}
.maapp .mx-sec-h h3,.maapp .mx-sec-h .mx-r{white-space:nowrap;flex:none}
.maapp .mx-sec-h small{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Héros : au téléphone, le bouton Chat passe sur sa propre ligne (heute-vor.png) ; au bureau, une rangée (dk-heute.png). */
.maapp .mx-hero .mx-acts{flex-wrap:wrap}
.maapp .mx-hero .mx-brk{flex-basis:100%;height:0}
/* läuft : le check-in devenu « Vor Ort seit … » (.here) prend toute la rangée ; Route et Chat partagent la suivante
   (heute-waehrend.png) — le saut de ligne ne sert que derrière deux actions (vor : check-in + Route). */
.maapp .mx-hero .mx-acts .mx-btn.here~.mx-brk{display:none}
/* Sur le Nachtblau du héros, le vert « läuft » est celui de l'image (point vert --mx-live-nacht, « Vor Ort seit » menthe sur fond teinté). */
.maapp .mx-hero{--mx-live:var(--mx-live-nacht)}
.maapp .mx-hero .mx-btn.here{color:color-mix(in srgb,var(--mx-live),white 62%)}
/* Le pas du héros de l'image : le chantier 6 px plus bas que l'heure, des boutons de 48 px, et 8 px entre deux rangées
   d'actions — le saut de ligne (.mx-brk, une rangée vide) ne double plus l'écart. */
.maapp .mx-hero h2{margin-bottom:6px}
.maapp .mx-hero .mx-acts .mx-btn{height:48px}
.maapp .mx-hero .mx-acts{row-gap:0}
.maapp .mx-hero .mx-hp{margin-top:7px}
/* La ligne « BEGINN IN … / HEUTE · SO., 08.11. » 2 px plus haut (heute-vor/frei.png, mesuré ligne à ligne), sans bouger le reste. */
.maapp .mx-hero .mx-k{position:relative;top:-2px}
/* « Josan denkt mit » (heute-*.png) : « Im Profil ansehen » est un lien DANS la phrase, à sa taille et en gras or ; sa cible
   de 44 px reste (::after transparent), sans gonfler la ligne (88 → 68 px comme l'image). */
.maapp .mx-josan{font-size:var(--mx-fs-13-5);line-height:1.6;color:var(--tx-body)}
.maapp .mx-josan .mx-lnk{min-height:0;height:auto;padding:0;font-size:inherit;line-height:inherit;vertical-align:baseline;position:relative}
.maapp .mx-josan .mx-lnk::after{content:"";position:absolute;left:calc(-1 * var(--sp-1));right:calc(-1 * var(--sp-1));top:50%;height:var(--mx-ziel);transform:translateY(-50%)}
.maapp .mx-hero .mx-hp+.mx-acts{margin-top:19px}
.maapp .mx-hero .mx-acts>.mx-brk~*,.maapp .mx-hero .mx-acts>.mx-btn.here~*{margin-top:8px}
/* Le lien Fahrgemeinschaft garde sa cible de 44 px (pouce), mais hors du flux : la ligne garde le pas des autres
   lignes du héros (heute-*.png), au lieu de 12,6 px de plus avant elle. */
.maapp .mx-hero .mx-meta .mx-hm{min-height:var(--mx-ziel);margin-block:calc((1.45em - var(--mx-ziel)) / 2)}
/* FIX-HEUTE ④ (n°10) : la marge négative suppose une boîte de --mx-ziel ; au bureau le bouton n'en faisait que 24,4 px
   (pas de min-height ≥ 1024) et sa ligne tombait à 0 px de flux, collée à la ligne d'avant. La boîte prend la cible partout. */
/* « Zum Plan » (et tout geste .mx-r d'un titre de carte) : même règle, la cible garde 44 px sans grandir la ligne du titre. */
.maapp .mx-sec-h .mx-r{margin-block:calc((1.45em - var(--mx-ziel)) / 2)}
/* Plan (plan.png) : « Nur unbestätigte zeigen » à 19 px sous le bandeau — sa cible de 44 px reste, hors du flux au
   téléphone ; au bureau (dk-plan.png), dans le flux (2b, A 07:59Z). */
@media (max-width:1023px){.maapp .mx-nub .mx-lnk{margin-block:calc((1.45em - var(--mx-ziel)) / 2)}}
/* Plan (plan.png, barre du bas à 36 %) : une feuille FERMÉE (sous l'écran, translateY) n'a pas d'ombre — la sienne
   (0 -10px 40px) remontait sur la barre du bas et la grisait. */
.maapp .mx-sheet:not(.on){box-shadow:none}
/* Zur Unterschrift : « Öffnen und unterschreiben » visible à 33 px comme l'image ; la cible de 44 px est gardée par
   une zone de tap transparente (::after), hors du flux. */
.maapp .mx-zu-i .mx-mini{min-height:33px;height:33px;position:relative}
/* Squelette d'une carte dont les sources ne sont pas toutes lues (C 11:06Z, « Für dich ») : trois barres, aucun chiffre. */
.maapp .mx-skel{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-2) 0}
.maapp .mx-skel i{display:block;height:var(--sp-7);border-radius:var(--r-s);background:var(--linie-weich)}
.maapp [data-anker="heute.neu-in-team"]>.mx-msgs{padding:var(--sp-1) 0 0;gap:var(--sp-1);overflow:visible}.maapp [data-anker="heute.neu-in-team"]>.mx-msgs>.mx-msg{padding:var(--sp-2) var(--sp-4)}
@media (min-width:1024px){.maapp .mx-hero .mx-acts{flex-wrap:nowrap}.maapp .mx-hero .mx-brk{display:none}.maapp .mx-hero .mx-acts>.mx-brk~*,.maapp .mx-hero .mx-acts>.mx-btn.here~*{margin-top:0}}
/* Cloche de l'en-tête palette : la NotificationBell de l'hôte, dessinée comme la palette — cercle blanc, liseré fin,
   encre ; plus de carré doré quand il y a du neuf (le compte le dit). 44 px : règle du pouce (écart toléré). */
.maapp .mx-top .nbell,.maapp .mx-top .nbell.has{width:44px;height:44px;border-radius:50%;border:0;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);color:var(--tinte)}
.maapp .mx-top .nbell:hover{transform:none;box-shadow:inset 0 0 0 1px var(--linie-stark)}
.maapp .mx-top .nbell-badge{box-shadow:0 0 0 2px var(--grund);top:3px;right:3px;min-width:16px;height:16px;line-height:16px;padding:0 4px;font-size:var(--mx-fs-xxs)}
/* En-tête comme l'image (heute-*.png, mesuré à la corrélation) : la ligne date / salut / cloche 6 px plus bas que la
   palette convertie (le prototype avait sa barre d'état au-dessus) ; le héros suit à 80 px du haut — la marge haute de
   .macontent (maison, 16 px) n'existe pas sous une page palette. La pastille de la cloche est DANS le rond (3 px). */
.maapp .mx-top{padding-top:16px;padding-bottom:10px}
/* La date et le salut / le titre 1,5 px plus haut que la cloche (heute-*.png, plan.png, mesuré ligne à ligne). */
.maapp .mx-top .mx-hi{position:relative;top:-1.5px}
/* La date de l'en-tête dans le gris du texte (heute-*.png), pas le gris atténué. */
.maapp .mx-top .mx-hi small{color:var(--tx-body)}
/* Bureau (dk-*.png) : l'en-tête garde son pas d'avant (24 / 14), et pas d'avatar — « MA-13 · Profil » du panneau ouvre
   le même menu (kopfMenu.js), aucun geste perdu. */
@media (min-width:1024px){.maapp .mx-top{padding-top:24px;padding-bottom:14px}.maapp .mx-top .mx-avb{display:none}}
.maapp .macontent.macontent:has(.mx-page){padding-top:0}
/* Sombre : la nuit du jour « heute » de la semaine se confond avec les cartes sombres → liseré or. */
[data-theme="dark"] .maapp .mx-day.today{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}
/* Casses relevées par 2b (A 05:18Z, contrôle sans seuil, 390 et 1024 px) :
   1. Ablehnen / Noch unsicher / Bestätigen : les trois libellés ENTIERS (A 07:02Z). À 390 px ils demandent 317 px pour
      282 (l'image elle-même coupe « Bestätigen » au bord de la carte) : à 12,5 px et au jeu serré ils tiennent sur une
      rangée ; plus étroit (320 px), la rangée passe à la ligne — chaque bouton garde son libellé ; jamais rogné ni débord. */
.maapp .mx-sc-a{display:flex;flex-wrap:wrap;gap:4px;padding-left:12px}
.maapp .mx-sc-a .mx-sa{flex:1 1 auto;min-width:min-content;padding:0 1px;gap:3px;font-size:var(--mx-fs-12-5)}
/* 2. la puce « gebucht 14 · −1 verdrängt » reste dans la carte Urlaub, sur la même ligne (nowrap, la puce se rogne) ;
      sous 360 px seulement, la ligne passe à la ligne. */
.maapp .mx-ur{flex-wrap:nowrap}
@media (max-width:359px){.maapp .mx-ur{flex-wrap:wrap}}
.maapp .mx-ur b{flex-wrap:wrap;min-width:0;max-width:100%}
.maapp .mx-ur .mx-mst{max-width:100%;overflow:hidden;text-overflow:ellipsis}
/* TEAM — la mise en page de team.png / dk-team.png fait foi, les couleurs restent celles de la maison ; seules les
   pastilles de non-lus passent au vert de statut (A 05:31Z, relevé B1-r2 ECARTS-POUR-A1.md). Les fenêtres B suivent
   ces classes, sans classe parallèle.
   Ligne ~77 px : avatar rond 50 px + 13,5 px dessus/dessous ; séparateur sous le texte (pas sous l'avatar). */
.maapp .mx-trow{padding:13px 16px}
.maapp .mx-trow+.mx-trow::before{content:"";position:absolute;left:78px;right:0;top:0;height:1px;background:var(--linie-weich)}
.maapp .mx-trow.arch::before{content:none}
/* Avatar : rond 50 px, teinte PLEINE de la catégorie (--c), icône claire ; initiales (LN/DI/KR/QU/EI/MA/VE) sur fond pâle. */
.maapp .mx-cav{width:50px;height:50px;border-radius:50%;background:var(--c);color:var(--mx-auf-nacht)}
.maapp .mx-cav svg{width:23px;height:23px}
.maapp .mx-cav.t{background:color-mix(in srgb,var(--c) 14%,var(--flaeche));color:var(--c)}
.maapp .mx-cav.lg{width:38px;height:38px;border-radius:50%}
/* Texte de ligne : paliers FS_SKALA les plus proches de 17 / 15 px de l'image. */
.maapp .mx-trow .mx-l1 b{font-size:var(--fs-xl);font-weight:var(--fw-stark)}
.maapp .mx-trow .mx-l2 span{font-size:var(--fs-lg)}
/* FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 7) : la densité de team-app.html#ma, mesurée à 412 — avatar 44,
   titre 15 encre 600, heure 11,5 / 500, aperçu 13 plus clair ; filet aligné sur le texte (16 + 44 + 12). Lignes de Team seulement. */
.maapp .mx-team .mx-trow>.mx-cav{width:var(--mx-ziel);height:var(--mx-ziel)}
.maapp .mx-team .mx-trow>.mx-cav svg{width:21px;height:21px}
.maapp .mx-team .mx-trow+.mx-trow::before{left:72px}
.maapp .mx-team .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg);font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-team .mx-trow .mx-l1 small{font-size:var(--mx-fs-11-5);font-weight:500}
.maapp .mx-team .mx-trow .mx-l2 span{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
/* FIX-TEAM 09.11 (audit B1) : sous l'en-tête d'un fil Baustelle, les collègues en pastilles « Privat schreiben » (ancien MaChat). */
.maapp .mx-team-fil>.mx-team-kollegen{flex:none;padding:var(--sp-2) var(--sp-4);gap:var(--sp-2);border-bottom:1px solid var(--linie-weich)}
.maapp .mx-team-fil>.mx-team-kollegen button{gap:var(--sp-1)}
/* FIX-TEAM 09.11 (audit B3) : « Mein Status » de l'ancien chat, en carte de la palette en tête de Für dich. */
.maapp .mx-team-status{margin:0 var(--sp-4) var(--sp-3)}
.maapp .mx-team-status:empty{display:none}
/* FIX-TEAM 09.11 (A 01:32Z, n°7 paysage 844×390) : un fil ouvert garde une vraie zone de messages — sur un écran bas en paysage,
   l'en-tête de la coque se retire (le fil a son propre retour), l'en-tête du fil et les pastilles se compactent. */
@media (orientation:landscape) and (max-height:500px){
  .maapp:has(.macontent > :is(.mx-team-fil,.mx-team-dispo)) > :is(.mx-top,.bday-banner){display:none}
  .maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-comp{padding-block:var(--sp-1)}
  .maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-ch-h{padding-block:var(--sp-1)}
  .maapp .mx-team-fil>.mx-team-kollegen{padding-block:var(--sp-1)}
  .maapp .mx-team-fil>.mx-team-kollegen button{height:calc(var(--sp-6) + var(--sp-1))}
}
/* FIX-TEAM 09.11 (A 01:32Z, relecture « premium ») : pictogrammes PLEINS partout où un avatar Team se montre — la feuille
   Neue Nachricht et l'en-tête des fils les dessinaient au trait (fin, pâle) quand la liste les a pleins. */
.maapp [data-anker="ma-team-b1.neu-blatt"] .mx-cav svg,.maapp :is(.mx-team-fil,.mx-team-dispo)>.mx-ch-h .mx-cav svg{fill:currentColor;stroke:none}
/* FIX-TEAM 09.11 (parité Heute a, A 01:46Z) : « Weitere Schichten in deiner Mappe » — une ligne repliable par Schicht,
   Kopfpunkte puis faits (ancien SakraMappe), au dessin des cartes de la palette. */
.maapp .mx-ws-s{border-top:1px solid var(--linie-weich);padding:0 var(--sp-4)}
.maapp .mx-ws-s>summary .mx-tx{flex:1;min-width:0}
.maapp .mx-ws-s>summary{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--mx-ziel);padding:var(--sp-2) 0;cursor:pointer;list-style:none}
.maapp .mx-ws-s>summary::-webkit-details-marker{display:none}
.maapp .mx-ws-s>summary::after{content:"›";color:var(--tx-muted);font-size:var(--mx-fs-xl);transition:transform .15s}
.maapp .mx-ws-s[open]>summary::after{transform:rotate(90deg)}
.maapp .mx-ws-s>summary .mx-tx b{display:block;font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-ws-s>summary .mx-tx small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ws-punkte{margin:0 0 var(--sp-2);padding-left:var(--sp-4);font-size:var(--mx-fs-md)}
.maapp .mx-ws-punkte .mx-ws-rot{color:var(--st-gefahr);font-weight:var(--fw-text)}
.maapp .mx-ws-leer{margin:0 0 var(--sp-2);font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ws-fakten{display:grid;grid-template-columns:auto 1fr;gap:var(--sp-1) var(--sp-3);margin:0 0 var(--sp-3);font-size:var(--mx-fs-sm)}
.maapp .mx-ws-fakten dt{color:var(--tx-muted)}
.maapp .mx-ws-fakten dd{margin:0;color:var(--tinte)}
.maapp .mx-ws-s .mx-cnt.u{color:var(--st-gefahr);font-weight:var(--fw-text)}
/* FIX-TEAM 09.11 (parité Heute b, A 01:46Z) : « Deine Lage » — trois horizons en tuiles, les dimensions en pastilles qui s'ouvrent. */
.maapp .mx-lage-kopf{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--mx-ziel);padding:var(--sp-2) var(--sp-4);cursor:pointer;list-style:none}
.maapp .mx-lage-kopf::-webkit-details-marker{display:none}
.maapp .mx-lage-kopf::after{content:"›";margin-left:auto;color:var(--tx-muted);font-size:var(--mx-fs-xl);transition:transform .15s}
.maapp .mx-lage[open]>.mx-lage-kopf::after{transform:rotate(90deg)}
.maapp .mx-lage-kopf>b{flex:none;color:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-kopf>small{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-lage-hz{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2);padding:0 var(--sp-4) var(--sp-3)}
.maapp .mx-lage-h{display:flex;flex-direction:column;gap:2px;padding:var(--sp-2) var(--sp-3);border-radius:var(--sp-3);background:var(--linie-weich);min-width:0}
.maapp .mx-lage-h.mx-lage-auf{background:color-mix(in srgb,var(--st-warn) 14%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-warn) 35%,transparent)}
.maapp .mx-lage-h>small{font-size:var(--mx-fs-xs);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.04em;font-weight:var(--fw-text)}
.maapp .mx-lage-h>b{font-size:var(--mx-fs-xl);color:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-h>b>span{font-size:var(--mx-fs-sm);font-weight:500;color:var(--tx-muted)}
.maapp .mx-lage-h>b.mx-lage-ruhig{font-size:var(--mx-fs-md);color:var(--st-ok)}
.maapp .mx-lage-h>em,.maapp .mx-lage-leer{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-lage-leer{margin:0;padding:0 var(--sp-4) var(--sp-3)}
.maapp .mx-lage-z{font-size:var(--mx-fs-xs);color:var(--tinte)}
.maapp .mx-lage-dims{display:flex;flex-wrap:wrap;gap:var(--sp-2);padding:0 var(--sp-4) var(--sp-4)}
.maapp .mx-lage-d{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--mx-ziel);padding:0 var(--sp-3);border-radius:999px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-sm);color:var(--tinte)}
.maapp .mx-lage-d>b{font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-d.mx-lage-stumm{color:var(--tx-muted);background:none}
.maapp .mx-lage-d.mx-lage-stumm>em{font-size:var(--mx-fs-xs)}
/* FIX-TEAM 09.11 (audit G2) : la recherche de l'ancien chat, en champ de la palette au-dessus des fils. */
.maapp .mx-team-suche{display:flex;align-items:center;gap:var(--sp-2);margin:var(--sp-2) var(--sp-4);padding:0 var(--sp-3);height:var(--mx-ziel);border-radius:var(--sp-3);background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-team-suche:focus-within{box-shadow:inset 0 0 0 2px var(--akzent)}
.maapp .mx-team-suche>input::-webkit-search-cancel-button{display:none}
.maapp .mx-team-suche>svg{width:18px;height:18px;flex:none;fill:currentColor}
.maapp .mx-team-suche>input{flex:1;min-width:0;align-self:stretch;border:0;background:none;font:inherit;font-size:var(--mx-fs-md);color:var(--tinte);outline:none}
/* FIX-TEAM 09.11 (audit G1) : dans le fil Dispo, ✎ / 🗑 sous ses messages de moins de 30 min ; l'édition en place. */
.maapp .mx-team-dispo .mx-bb>.mx-acts{display:flex;gap:var(--sp-2);margin-top:var(--sp-1)}
.maapp .mx-team-dispo .mx-txt[data-anker="ma-team-b1.dispo-ed"]{display:flex;gap:var(--sp-1);align-items:center}
.maapp .mx-team-dispo .mx-txt[data-anker="ma-team-b1.dispo-ed"]>input{flex:1;min-width:0;height:var(--mx-ziel);padding:0 var(--sp-2);border-radius:var(--sp-2);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit}
.maapp .mx-team-status>.cst-karte{margin:0;border-radius:var(--r-karte,16px);background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie-weich)}
/* Pastilles de non-lus : vert de statut. */
.maapp .mx-ub{background:var(--st-ok)}
/* Chats / Für dich / Mitteilungen : trois pilules séparées, compteur dans la pilule (pas un segmenté). */
.maapp .mx-tseg{display:flex;gap:8px;padding:0;background:none;border-radius:0;overflow-x:auto}
.maapp .mx-tseg button{flex:none;height:40px;padding:0 14px;border-radius:999px;background:var(--linie-weich);color:var(--tx-body)}
.maapp .mx-tseg button[aria-pressed="true"]{background:var(--akzent-weich);color:var(--tinte);box-shadow:none}
.maapp .mx-tseg i{background:var(--st-ok)}
/* Bureau (dk-team.png) : la colonne liste fait 421 px CSS (450 px de l'image à l'échelle 1285/1374, A 10:25Z), et l'en-tête « Team » vit au-dessus d'ELLE seule. */
@media (min-width:1024px){
  .maapp .mx-tdk{grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr)}
  .maapp .mx-top[data-tab="chat"]{max-width:var(--mx-team-liste-b);box-sizing:border-box;border-right:1px solid var(--linie)}
}
/* FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 6) : au bureau le volet droit monte jusqu\'en haut, à côté de l\'en-tête
   (avant : une bande vide au-dessus du fil, l\'en-tête ne couvrant que la liste). La coque devient une grille liste | volet ;
   contenu et .mx-team-dk la reprennent en sous-grille : la liste sous l\'en-tête, le volet sur les deux rangées.
   contain:layout empêcherait la sous-grille : le bouton flottant (position fixe) garde son bloc conteneur par transform. */
@media (min-width:1024px){
  .maapp:has(.mx-team-dk){display:grid;grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}
  .maapp[data-mx-team-dk]>:not(.mx-top,.mx-side,.macontent){grid-column:1/-1}
  .maapp:has(.mx-team-dk)>.mx-top{grid-column:1;grid-row:2;position:relative;z-index:6}
  .maapp:has(.mx-team-dk)>.macontent{grid-column:1/-1;grid-row:2/4;height:auto;min-height:0;display:grid;grid-template-columns:subgrid;grid-template-rows:subgrid}
  .maapp .macontent>.mx-team-dk{grid-column:1/-1;grid-row:1/3;height:auto;min-height:0;contain:none;transform:translateZ(0);grid-template-columns:subgrid;grid-template-rows:subgrid}
  .maapp .mx-team-dk>.mx-tl{grid-column:1;grid-row:2}
  .maapp .mx-team-dk>.mx-tc{grid-column:2;grid-row:1/3}
  .maapp:has(.mx-team-dk) .macontent>.jd-band-ende{display:none}
}
/* Titre de tuile KPI (« STUNDENKONTO » coupé, 2b, A 05:42Z) : la règle téléphone de styles.js
   « .maapp .macontent :is(small,.kf-entry small,…) » pèse (0,3,1) ; ici (0,4,1), classe répétée, sans !important.
   Plus petit palier (--fs-3xs, 12 px depuis le 23.12.2026), espacement 0 (à 0,02 em il manquait 2 px à 390), et 10 px de côté sur la tuile. */
.maapp .mx-kpi.mx-kpi.mx-kpi small{font-size:var(--fs-3xs);letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-kpi.mx-kpi{padding-left:10px;padding-right:10px}
/* 3. le bouton « kopieren » ne recouvre plus le numéro SAP : la place lui est gardée à droite. */
.maapp .mx-nums{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}.maapp .mx-num:has(.mx-cpy){padding-right:38px}   /* toutes largeurs (n°225, M6 atju, M8 21.11 ; remplace le complément f3c4dbbee5 « trois tuiles au grand écran ») : 152 = 102 (SAP-Nr., dix chiffres) + 12 + 38 ; au grand écran le panneau de 391 px passe de 3 tuiles coupées à 2 colonnes, le numéro se lit en entier */
.maapp .mx-num b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}   /* le numéro SAP sur UNE ligne, l'icône à côté (2b, A 05:36Z) */
.maapp .mx-scrim{z-index:45}
.maapp .mx-sheet{z-index:46}
/* Le bouton rond Josan : la palette n'en a sur AUCUN onglet ; caché dès que l'en-tête palette est là (repli ma.kopf=alt :
   il revient). « Frag Josan » vit dans le menu avatar (A 05:02Z). */
.maapp:has([data-anker="ma-kopf"]) .jd-knopf{display:none}
/* Heute palette : « Josan denkt mit » est la carte de la page (heute-*.png) ; le bandeau Josan de la maison, quand il ne
   dit QUE ce même signal (une seule phrase, pas de « +N »), ne se répète pas en bas de page. Avec d'autres phrases, il reste. */
.maapp .macontent:has([data-anker="heute.josan-denkt-mit"]) .jd-band-ende:not(:has([data-anker="josan-band-weitere"])){display:none}
/* Monde palette (DEV, data-welt posé par paletteKopf.js) : aucune image ne montre la bande Josan de fin de page. */
html[data-welt="palette"] .maapp .jd-band-ende{display:none}
/* Sombre (A 09:46Z, C1) : les pastilles de la barre posent un fond clair en sombre (--st-gefahr, --mx-gold-tief = or clair) ;
   le chiffre blanc y tombait à 1,9–2,3:1. Il prend la nuit, ≥ 7:1. */
[data-theme="dark"] .maapp .mx-bdg{color:var(--mx-nacht)}
/* Sombre (A 09:55Z) : « Neue Benachrichtigung » (.nbell-ruf-k, styles.js:2475) lit --tx-gold (l'or de texte du
   clair) : 2,6:1 sur le bandeau sombre. Dans la coque seulement, il prend l'or clair ; styles.js n'est pas touché. */
[data-theme="dark"] .maapp .nbell-ruf-k{color:var(--ma-gold-hell)}
/* M20 (A, inventaire MA, verdict 6s0s) : CIBLE 44 PX PARTOUT, à la souris comme au doigt, sans rien changer au dessin.
   Chaque geste plus bas que --mx-ziel reçoit une zone de clic invisible centrée (::after), au moins --mx-ziel de haut et de
   large : barre latérale (40), pilules Team (40), « Anträge & Belege » (40), boutons .mx-btn (37–40 : héros Team, Material),
   « Senden » (.mx-mini / .mc-mini, 32), « Verlauf ansehen » (.mx-tkv, 19), photo du dépôt (.mx-mtu-f, 39), l'avis de
   notification (34) ; et dans Heute / Plan : « Zum Plan », « Team öffnen » (.mx-r, 19), le lien du héros (.mx-hm, 24),
   Vorherige / Nächste Woche (.mx-ib, 40 ; M18) ; l'avatar du bouton Menü (.mx-avb, 40 ; C 11:06Z). La zone de .mx-zu-i .mx-mini (33) est désormais celle-ci. */
.maapp :is(.mx-side nav button,.mx-tseg button,.mx-einr,.mx-btn,.mx-mini,.mc-mini,.mx-tkv,.mx-mtu-f,.nbell-ruf-b,.nbell-ruf-x,.mx-r,.mx-hm,.mx-ib,.mx-avb){position:relative}
.maapp :is(.mx-side nav button,.mx-tseg button,.mx-einr,.mx-btn,.mx-mini,.mc-mini,.mx-tkv,.mx-mtu-f,.nbell-ruf-b,.nbell-ruf-x,.mx-r,.mx-hm,.mx-ib,.mx-avb)::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}
/* Là où la zone invisible ne suffit pas, la cible devient vraie : la barre latérale (voisins serrés : la zone du suivant
   recouvrait l'écart) et l'avis de notification (carte qui rogne) passent à --mx-ziel ; la rangée de pilules défile
   (overflow-x : elle rogne la zone) → 2 px de marge intérieure de chaque côté, repris par la marge : le dessin ne bouge pas. */
.maapp .mx-side nav button{min-height:var(--mx-ziel)}
/* 2c (A 16:37Z) : barre latérale à la taille de dk-plan.png — libellé 14 (maquette ≈ 14), aucun écart entre rangées :
   le pas tombe de 46 à 44 (maquette ≈ 42 ; la cible --mx-ziel reste le plancher). Sonde ma-seitenleiste. */
.maapp .mx-side nav{gap:0}
.maapp .mx-side nav button{font-size:var(--mx-fs-14)}
/* 2c (Proprietaire 08.11, « je garde josan cockpit » 18:07Z) : en haut de la barre, le logo au trait blanc et or (LinienLogo
   weissgold) et « JOSAN COCKPIT » — COMPACT : il tient dans l'en-tête de l'image (zone T-LOGO, écart décidé), la liste
   commence où dk-*.png la met (Heute au centre ≈ 101 px image = 94,5 CSS ; sonde ma-seitenleiste-logo). */
.maapp .mx-side{padding-top:calc(var(--sp-3) - var(--sp-1) / 4)}
.maapp .mx-brand{padding:0 var(--sp-2) var(--sp-1);letter-spacing:0}
.maapp .mx-brand .linien-schrift b{color:var(--mx-auf-nacht);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-14);letter-spacing:.24em}
.maapp .mx-brand .linien-schrift i{width:auto;height:auto;display:inline;background:none;border-radius:0;color:var(--ma-gold-hell);font-style:normal;font-weight:var(--mx-fw-stark);font-size:calc(var(--mx-fs-12) * .75);letter-spacing:.32em}
.maapp .nbell-ruf-b,.maapp .nbell-ruf-x{min-height:var(--mx-ziel)}
.maapp .nbell-ruf-x{min-width:var(--mx-ziel)}
/* FIX-TEAM (refus de C, pilules ≥ 44 ; option (b) de A 16:42Z, (a) écartée : défilée, la rangée en z 6 couvrait l\'en-tête) :
   margin-top -2px → 0, la rangée ne passe plus sous l\'en-tête collant qui prenait le haut de la zone 44 des onglets à 390 ;
   margin-bottom 8 → 6 : ce qui suit ne bouge pas, seules les pilules descendent de 2 px. Sonde maTeamB1/werkzeug/pillen-44.cjs. */
.maapp .mx-tseg{padding-block:2px;margin-top:0;margin-bottom:6px}
/* FIX-TEAM (pilules ≥ 44, bureau) : « Anträge & Belege » (.mx-einr, dans l\'en-tête) a sa zone 44 centrée qui finit pile au
   bord bas de l\'en-tête ; au bureau, la colonne .mx-tl prend la dernière demi-ligne (cible réelle ≈ 43 px). La zone monte de
   2 px (--sp-1/2), entière dans l\'en-tête ; le bouton visible ne bouge pas. (0,3,1) > zone commune (0,2,3). */
@media (min-width:1024px){.maapp .mx-top .mx-einr::after{transform:translate(-50%,calc(-50% - var(--sp-1)/2))}}   /* au téléphone le bouton fait déjà 44 */
/* FIX-TEAM (porte MA Team bureau, dk-team.png à 1285 × 1373/1285) : les rangées de la liste Team au pas de l\'image
   (79 px d\'image = 74 CSS ; la palette en donnait 76 : 13 px de bord haut et bas → 12). */
@media (min-width:1024px){.maapp .mx-team-dk .mx-trow{padding-block:var(--sp-3)}.maapp .mx-team-dk .mx-team-push{padding-block:calc(var(--sp-2) + var(--sp-1)/4)}}
/* Sombre (A 09:59Z) : avatars des Kontakte de Heute (MaHeute.jsx AV_FARBE : --lila, --st-info, --st-ok, --st-warn) — en sombre
   ces jetons sont clairs, l'initiale blanche y tombait à 1,9:1 ; elle prend la nuit. En clair, rien ne change. */
.maapp .mx-av.mx-av-f{color:var(--mx-auf-nacht)}
[data-theme="dark"] .maapp .mx-av.mx-av-f{color:var(--mx-nacht)}
/* 08.11 A (C.rel-k4 buob) : thème Team (team.png, mvzg). Sur l'écran Team (en-tête data-tab chat/team, ou .mx-team
   posé par B1), le héros, « Anträge & Belege », les pastilles et la pilule active lisent les jetons --mx-team-*. */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-hero,.maapp .mx-team .mx-hero{background:var(--mx-grad-team-held);box-shadow:0 12px 30px -14px color-mix(in srgb,var(--mx-team-held-a) 60%,transparent)}
/* La lueur dorée du héros (::before) n'est pas celle de Team : avant, son background: effaçait le radial ; le ::before
   ne s'efface pas avec lui (k4 ki34, Team 390 5,23 → 6,50 %). */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-hero::before,.maapp .mx-team .mx-hero::before{content:none}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-einr,.maapp .mx-team .mx-einr{background:var(--mx-grad-team-aktion);color:var(--mx-auf-nacht);border-radius:var(--sp-7);box-shadow:0 6px 14px -6px color-mix(in srgb,var(--mx-team-aktion-b) 70%,transparent)}
/* FIX-TEAM 09.11 (ordre de Proprietaire, point 5) : Team porte date, cloche ET avatar comme Plan ; au téléphone le geste
   « Anträge & Belege » de l\'en-tête devient un rond ＋ de 44 (le mot reste son nom accessible) pour que la date tienne sur une ligne. */
.maapp .mx-einr .mx-einr-kurz{display:none}
@media (max-width:599px){.maapp .mx-top .mx-einr{min-width:var(--mx-ziel);height:var(--mx-ziel);padding:0 16px 0 12px;gap:5px;justify-content:center}.maapp .mx-top .mx-einr .mx-einr-wort{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.maapp .mx-top .mx-einr .mx-einr-kurz{display:inline;white-space:nowrap}}   /* 09.11 Proprietaire : « on ne voit plus qu'on peut faire les entrées » — le mot court reste ÉCRIT au téléphone */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-ub,.maapp .mx-team .mx-ub,.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-tseg i,.maapp .mx-team .mx-tseg i{background:var(--mx-team-zahl);color:var(--mx-auf-nacht)}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-ub.mx-neu,.maapp .mx-team .mx-ub.mx-neu{background:var(--mx-team-neu)}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-tseg button[aria-pressed="true"],.maapp .mx-team .mx-tseg button[aria-pressed="true"]{background:var(--mx-team-pille-aktiv);color:var(--mx-team-held-a)}
/* Team en clair (A 10:03Z, C.rel-k4 c8ka, team.png) : page et panneau blancs ; pilule inactive grise ; « Einschalten » et
   avatars info en bleu vif, pastille et « überfällig » en rouge vif (les jetons --st-info / --st-gefahr, sous .mx-team
   seulement) ; heure non lue verte de l'image ; icônes d'avatar pleines. Le sombre garde ses jetons. Dégradé du héros :
   held-a (foncé) en haut à gauche → held-b. */
html:not([data-theme="dark"]) .maapp:has(.mx-team){--grund:var(--mx-team-seite)}
html:not([data-theme="dark"]) .maapp .mx-team{--st-info:var(--mx-team-push);--st-gefahr:var(--mx-team-rot)}
html:not([data-theme="dark"]) .maapp .mx-team .mx-tseg button:not([aria-pressed="true"]){background:var(--mx-team-pille)}
html:not([data-theme="dark"]) .maapp .mx-team .mx-trow .mx-l1 small.mx-team-neu{color:var(--mx-team-zeit)}
.maapp .mx-team .mx-cav svg{fill:currentColor;stroke:none}
.maapp:has([data-anker="ma-heute"]) :is(.warn-gross,.ma-abw-tor:where([data-anker="heute.abweichung.tor"]),.ma-anschlaege,.ja:where([data-anker="assistent.feld"]):not([data-mx-offen])){display:none}
/* ---------- Le voile « écran incurvé » neutralisé sous la coque MA (la palette n'en a pas) ---------- */
@media screen and (min-width:1021px){.app-bg:has(.maapp)::after{content:none}}
/* 09.11.2026 · L'INTÉRIEUR DES MESSAGES DE TEAM MA — le dessin du Team Dispo (KOMM-12), repris côté
   Mitarbeiter sur ordre de Proprietaire (relayé par A) : « waouhhh c'est trop beau… c'est exactement ce design
   que je veux également pour Team côté Mitarbeiter », précision « je parle de l'intérieur des messages et
   couleur ». Remplace le bloc « PREMIUM DES FILS DE TEAM » du matin (A l'a autorisé).
   MA bulle : nuit profonde (jeton --mx-grad-team-bulle, 158°), encre auf-nacht, liseré d'or, coin de queue
   fermé. Bulle des autres : surface claire, liseré d'or léger, encre nuit, coin haut-gauche fermé. Les deux :
   interligne 1,52, chasse +.002em ; heure en chiffres de même largeur, petite, chasse +.022em ; nom de
   l'expéditeur en 600. Séparateur de jour : or 16 %, liseré or 38 %, encre nuit, chasse +.14em.
   Fond du fil : le lavis multicolore presque transparent (--mx-grad-team-faden) et un voile d'or en haut,
   rendu par une ombre intérieure floue — pas par un dégradé de plus. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-top:var(--sp-4);gap:var(--sp-1)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{border-radius:18px;border-top-left-radius:6px;padding:var(--sp-2) var(--sp-3) var(--sp-1);line-height:1.52;letter-spacing:.002em}
/* La bulle REÇUE, aux valeurs EXACTES du §10 de KOMM-12 (ordre de A, 09.11 : « reprends exactement les
   BULLES ») : fond de carte, liseré et rail de 4 px à la couleur de SON fil, ombre portée teintée.
   Une seule déclaration du §10 n'est pas reprise telle quelle : le lavis en 118° (la teinte du fil à 5 %,
   éteinte à 58 %). Un dégradé qui cite --c n'a aucun domicile légal ici : un jeton de la
   coque résout son var(--c) sur .maapp (à vide) ; la feuille fabriquée n'écrit AUCUN dégradé depuis le
   train (banc coque-ohne-verlauf ①) ; et team-b1.css est pleine (79 accolades sur 80). Il est rendu
   par une ombre INTÉRIEURE DIAGONALE, même départ (coin haut-gauche), même extinction. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--flaeche);color:var(--mx-nacht);border:1px solid color-mix(in srgb,var(--c,var(--mx-gold)) 22%,transparent);border-top-left-radius:6px;box-shadow:inset var(--sp-1) 0 0 var(--c,var(--mx-gold)),inset calc(var(--sp-7)*1.5) calc(var(--sp-7)*1.5) calc(var(--sp-7)*2) calc(-1*var(--sp-7)*1.7) color-mix(in srgb,var(--c,var(--mx-gold)) 20%,transparent),0 12px 26px -20px color-mix(in srgb,var(--c,var(--mx-nacht)) 55%,transparent)}
/* le nom de l'expéditeur prend la couleur de son fil, comme dans la référence */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{color:var(--c,var(--mx-gold-tief));font-weight:700;letter-spacing:.01em}
/* MA bulle : la nuit dégradée se referme sur un liseré d'or et se relève davantage */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-bb{background-color:var(--mx-nacht);color:var(--mx-auf-nacht);border:1px solid color-mix(in srgb,var(--mx-gold) 28%,transparent);border-top-left-radius:18px;border-top-right-radius:6px;box-shadow:inset calc(var(--sp-7)*2.2) calc(var(--sp-7)*1.8) calc(var(--sp-7)*2.6) calc(-1*var(--sp-7)*2.1) color-mix(in srgb,var(--mx-team-sakra) 34%,var(--mx-nacht3)),inset calc(var(--sp-7)*1) calc(var(--sp-7)*0.8) calc(var(--sp-7)*1.8) calc(-1*var(--sp-7)*1.4) var(--mx-nacht3),0 12px 26px -20px var(--mx-nacht)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me :is(.mx-txt,.mx-fatt,.mx-mini){color:var(--mx-auf-nacht)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-tm2{color:color-mix(in srgb,var(--mx-auf-nacht) 74%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-mini{background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);border-color:transparent}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{margin-top:var(--sp-2)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tm2{display:flex;align-items:center;gap:var(--sp-2);justify-content:flex-end;font-variant-numeric:tabular-nums;letter-spacing:.022em}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-team-allegelesen{color:var(--mx-gold)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp{margin:0 var(--sp-3) var(--sp-3);padding:var(--sp-1);gap:var(--sp-1);border-radius:999px;background:var(--flaeche);box-shadow:0 14px 30px -18px color-mix(in srgb,var(--tinte) 60%,transparent),0 0 0 1px color-mix(in srgb,var(--tinte) 9%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp input{background:transparent;box-shadow:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb{background:var(--mx-team-aktion-b);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -8px var(--mx-team-aktion-b)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb:disabled{opacity:.45;box-shadow:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tag-trenner{align-self:center;margin:var(--sp-3) 0 var(--sp-1);padding:var(--sp-1) var(--sp-3);border-radius:999px;background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));color:var(--mx-nacht);box-shadow:0 0 0 1px color-mix(in srgb,var(--mx-gold) 38%,transparent);font-size:var(--mx-fs-xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.maapp .mx-team-dispo>.mx-sysm[data-anker="ma-team-b1.dispo-frist"]{background:transparent;box-shadow:none;margin:0 var(--sp-4) var(--sp-1);padding:0;font-size:var(--mx-fs-xs);color:var(--tx-muted);text-align:center}
.maapp .mx-team-dispo>.mx-comp .mx-team-thema{flex:none;max-width:42%}
[data-theme="dark"] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--flaeche);color:var(--tinte)}
[data-theme="dark"] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me :is(.mx-txt,.mx-fatt,.mx-mini){color:var(--mx-auf-nacht)}
/* 09.11.2026 · PLAN PREMIUM (Proprietaire : « ça doit être bien plus premium, avec les couleurs »). La semaine en carte nuit
   dégradée (KW, « diese Woche » en or, flèches en verre), la semaine vide en carte chaude et bouton or, les jours libres en
   pastilles (point vert, week-end doré, aujourd'hui cerclé de nuit), les Einsätze relevés et teintés par leur état. */
.maapp .mx-q-plan .mx-wk{position:relative;overflow:hidden;padding:14px 12px;border-radius:22px;background:color-mix(in srgb,var(--mx-nacht) 84%,var(--mx-team-alle));color:var(--mx-auf-nacht);box-shadow:0 18px 36px -22px var(--mx-nacht)}
.maapp .mx-q-plan .mx-wk::after{content:"";position:absolute;right:-40px;top:-50px;width:170px;height:170px;border-radius:50%;background:color-mix(in srgb,var(--mx-gold) 22%,transparent);filter:blur(28px);pointer-events:none}
.maapp .mx-q-plan .mx-wk .mx-ib{position:relative;z-index:1;background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);color:var(--mx-auf-nacht);border:0;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 22%,transparent)}
.maapp .mx-q-plan .mx-wk-c{position:relative;z-index:1}
.maapp .mx-q-plan .mx-wk-c b{color:var(--mx-auf-nacht);font-size:var(--mx-fs-2xl);letter-spacing:.01em}
.maapp .mx-q-plan .mx-wk-c b i{background:var(--mx-gold);color:var(--mx-nacht);box-shadow:0 4px 10px -4px var(--mx-gold)}
.maapp .mx-q-plan .mx-wk-c small{color:color-mix(in srgb,var(--mx-auf-nacht) 78%,transparent)}
.maapp .mx-q-plan .mx-q-leer{background:color-mix(in srgb,var(--mx-gold) 10%,var(--flaeche));border:1px solid color-mix(in srgb,var(--mx-gold) 28%,transparent);box-shadow:0 16px 34px -24px color-mix(in srgb,var(--mx-gold-tief) 80%,transparent);border-radius:20px}
.maapp .mx-q-plan .mx-q-leer .mx-tic{background:var(--mx-gold-tief);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -8px var(--mx-gold-tief)}
.maapp .mx-q-plan .mx-q-verf{background:var(--mx-gold-tief);color:var(--mx-auf-nacht);border:0;box-shadow:0 10px 20px -10px var(--mx-gold-tief);font-weight:var(--mx-fw-stark)}
.maapp .mx-q-plan .mx-pl-days{gap:8px}
.maapp .mx-q-plan .mx-pd.free .mx-pd-free{height:46px;margin-top:0;gap:10px;padding:0 14px;border:0;border-radius:16px;background:var(--flaeche);color:var(--tinte);font-weight:600;box-shadow:0 8px 18px -16px color-mix(in srgb,var(--tinte) 60%,transparent),inset 0 0 0 1px var(--linie)}
.maapp .mx-q-plan .mx-pd.free .mx-pd-free::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--st-ok);box-shadow:0 0 0 4px color-mix(in srgb,var(--st-ok) 18%,transparent)}
.maapp .mx-q-plan .mx-pl-days>.mx-pd.free:nth-child(n+6) .mx-pd-free{background:color-mix(in srgb,var(--mx-gold) 11%,var(--flaeche))}
.maapp .mx-q-plan .mx-pl-days>.mx-pd.free:nth-child(n+6) .mx-pd-free::before{background:var(--mx-gold);box-shadow:0 0 0 4px color-mix(in srgb,var(--mx-gold) 22%,transparent)}
.maapp .mx-q-plan .mx-pd.free .mx-pd-d{padding-top:6px}
.maapp .mx-q-plan .mx-pd.free .mx-pd-d.td+.mx-pd-c .mx-pd-free{box-shadow:0 10px 22px -16px var(--mx-nacht),inset 0 0 0 2px var(--mx-nacht)}
.maapp .mx-q-plan .mx-pd-d.td b{box-shadow:0 0 0 3px color-mix(in srgb,var(--mx-gold) 55%,transparent)}
.maapp .mx-q-plan .mx-sc{border-radius:20px;background:color-mix(in srgb,var(--bc,var(--mx-gold)) 5%,var(--flaeche));box-shadow:0 16px 32px -24px color-mix(in srgb,var(--tinte) 70%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--bc,var(--mx-gold)) 22%,transparent)}
.maapp .mx-q-plan .mx-sc.today{box-shadow:0 18px 34px -22px var(--mx-nacht),inset 0 0 0 2px var(--mx-nacht)}
.maapp .mx-q-plan .mx-sc.sel{box-shadow:0 18px 34px -22px var(--mx-gold-tief),inset 0 0 0 2px var(--mx-gold)}
.maapp .mx-q-plan .mx-pl-foot{display:flex;flex-direction:column;gap:0;border-radius:18px;background:var(--flaeche);box-shadow:0 12px 28px -24px color-mix(in srgb,var(--tinte) 70%,transparent),inset 0 0 0 1px var(--linie);overflow:hidden}
.maapp .mx-q-plan .mx-pl-foot button{flex:none;justify-content:flex-start;height:52px;padding:0 16px;gap:12px;border-radius:0;background:transparent;box-shadow:none;font-size:var(--mx-fs-md);font-weight:600;letter-spacing:.005em;color:var(--tinte);text-align:left}
.maapp .mx-q-plan .mx-pl-foot button+button{box-shadow:inset 0 1px 0 var(--linie)}
.maapp .mx-q-plan .mx-pl-foot button:hover{background:var(--mx-hover)}
.maapp .mx-q-plan .mx-pl-foot button>.mx-emo,.maapp .mx-q-plan .mx-pl-foot button>svg{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;font-size:var(--mx-fs-sm);line-height:1;background:transparent;box-shadow:inset 0 0 0 1px var(--linie);filter:saturate(.7)}
.maapp .mx-q-plan .mx-pl-foot button>svg{padding:7px;box-sizing:border-box;filter:none;color:var(--st-gefahr)}
.maapp .mx-q-plan .mx-pl-foot button[aria-pressed="true"]{color:var(--st-ok)}
.maapp .mx-q-plan .mx-pl-foot button[aria-pressed="true"]>.mx-emo{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 55%,transparent);filter:none}
/* ============================================================================
   MA-13 · 09.11.2026 · TEAM MA AU BUREAU : PLEIN ÉCRAN, AIR ET LARGEUR DE LECTURE
   Proprietaire, capture du fil « Disposition · Allgemein » à ~1630 px : « ici c'est à rendre également
   premium.. il faut également le vollbild modus... ça a l'air vraiment très très touffu ».
   Trois chantiers, bureau d'abord, le téléphone inchangé (tout est sous min-width:1024px sauf le
   rendu des messages, qui sert partout) :
   ① VOLLBILD — <html data-ma-team-voll> (TeamVollbild.jsx) : barre latérale, en-tête de page,
      bandeau d'anniversaire et bouton flottant de l'assistant s'effacent ; la coque Team passe
      d'une grille de trois rangées (en-tête | liste | volet) à UNE, liste + fil plein cadre ;
      la colonne de gauche s'élargit avec la fenêtre. La sortie (« ⤡ Zurück », Échap) et
      « Anträge & Belege » restent dans la barre de la colonne : aucune impasse.
   ② AIR DU FIL — une LARGEUR DE LECTURE : la colonne des messages est centrée à 92ch au plus, la
      bulle à 68ch ; interligne 1,6, césure propre, heure en chiffres de même largeur. Quarante
      lignes d'un bloc deviennent une vraie bulle, lisible, qui ne traverse pas un écran de 1920.
   ③ AIR DE LA LISTE — rangées au pas du bureau, avatars plus grands, titre et sous-titre
      hiérarchisés, filets fins entre les lignes, non-lu marqué d'un trait d'or, titres de
      section en petites capitales espacées, survol qui relève la ligne.
   Et le rendu « WhatsApp » des messages (NachrichtText.jsx) : lien court en pastille, « Route
   öffnen » pour une carte, « Mehr anzeigen » pour un long message. Jetons MA seulement. */
/* ---------- ① Vollbild ---------- */
html[data-ma-team-voll] .maapp.maapp.maapp>:is(.mx-top,.mx-side,.bday-banner,.jd-knopf){display:none}
/* la barre latérale est en position fixe : la coque lui réserve sa largeur en marge intérieure
   (maTabbar/maquette-tabbar.css) — masquée seule, elle laissait une bande blanche de 232 px. */
html[data-ma-team-voll] .maapp:has(> .mx-side){padding-left:0}
@media (min-width:1024px){
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){--mx-team-liste-b:clamp(320px,26vw,480px);grid-template-rows:minmax(0,1fr)}
  html[data-ma-team-voll] .maapp:has(.mx-team-dk)>.macontent{grid-row:1/2}
  html[data-ma-team-voll] .maapp .macontent>.mx-team-dk{grid-row:1/2}
  html[data-ma-team-voll] .maapp .mx-team-dk>:is(.mx-tl,.mx-tc){grid-row:1/2}
  /* DEUX PANNEAUX POSÉS SUR LA PAGE (Proprietaire, 09.11 : la première version, colonnes à nu et collées aux
     bords, était « trop trop moche ») : le plein écran n'est pas « la même chose sans le menu ». La page
     garde son fond chaud, la liste et le fil deviennent deux cartes arrondies, séparées par une gouttière
     qui respire avec la fenêtre, chacune avec son ombre portée. Le fil se referme sur son en-tête nuit :
     la carte le rogne, donc le dégradé remplit le haut de la carte, d'un angle à l'autre. */
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){--mx-team-rand:clamp(var(--sp-2),1vw,var(--sp-5));--mx-team-rund:clamp(var(--sp-4),1.1vw,var(--sp-6));padding:var(--mx-team-rand);gap:var(--mx-team-rand);box-sizing:border-box;
    background:var(--mx-mix-team-voll)}
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr)}
  html[data-ma-team-voll] .maapp .macontent>.mx-team-dk{gap:var(--mx-team-rand)}
  html[data-ma-team-voll] .maapp .mx-team-dk>:is(.mx-tl,.mx-tc){border:0;border-radius:var(--mx-team-rund);overflow:hidden;background:var(--flaeche);box-shadow:0 30px 60px -40px color-mix(in srgb,var(--tinte) 70%,transparent),0 0 0 1px color-mix(in srgb,var(--tinte) 8%,transparent)}
  html[data-ma-team-voll] .maapp .mx-team-dk>.mx-tl{overflow-y:auto;padding-top:0}
  html[data-ma-team-voll] .maapp .mx-team-dk>.mx-tc{display:flex;flex-direction:column;min-height:0}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-team-kopfblock{background:var(--flaeche);padding:var(--sp-2) 0 0}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-tph{background:var(--flaeche)}
  /* le fil : l'en-tête nuit remplit le haut de la carte, la saisie se pose au-dessus du bord bas */
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra){background:var(--flaeche)}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{border-radius:0;box-shadow:none}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-color:var(--flaeche);background-image:none;background-color:var(--mx-mix-team-faden)}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--grund)}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-team-fab{left:calc(var(--mx-team-rand) + var(--mx-team-liste-b) - var(--sp-4) - var(--sp-6) - var(--sp-5) - var(--sp-1)*.75);bottom:calc(var(--mx-team-rand) + var(--sp-3))}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-tempty{padding-inline:var(--sp-4)}
}
/* la tête de la colonne (barre + pilules) reste en place quand la liste défile : avant, « Vollbild » et
   « Chats | Für dich » partaient avec le premier mouvement de la liste (le fil du jour s'ouvre d'office et
   la fait défiler) — une sortie qu'on ne voit plus est une impasse. */
@media (min-width:1024px){.maapp .mx-team-dk .mx-team-kopfblock{position:sticky;top:0;z-index:5;background:var(--grund);padding-top:var(--sp-1);box-shadow:0 10px 12px -12px color-mix(in srgb,var(--tinte) 40%,transparent)}}
/* la barre de la colonne de gauche : « Anträge & Belege » à gauche, « ⤢ Vollbild » à droite */
.maapp .mx-team-leiste{display:flex;align-items:center;gap:var(--sp-2);padding:0}
.maapp .mx-team-leiste:empty{display:none}
.maapp .mx-team-leiste>.mx-tl-head{flex:1;min-width:0;padding-right:0}
.maapp .mx-team-voll{display:none}
@media (min-width:1024px){
  .maapp .mx-team-voll{display:inline-flex;align-items:center;gap:var(--sp-1);flex:none;height:calc(var(--sp-5) + var(--sp-1));margin:var(--sp-1) var(--sp-3) var(--sp-2) auto;padding:0 var(--sp-3);border-radius:999px;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 13%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold) 30%,transparent)}
  .maapp .mx-team-voll svg{width:var(--sp-4);height:var(--sp-4);fill:currentColor;stroke:none}
  /* colonne étroite (1024 à ~1180, ou fenêtre réduite) : la pastille garde son icône, le mot s'efface */
  @media (max-width:1180px){.maapp .mx-tl .mx-team-voll span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.maapp .mx-tl .mx-team-voll{padding:0;width:calc(var(--sp-5) + var(--sp-1));justify-content:center}}
  .maapp .mx-team-voll:hover{background:color-mix(in srgb,var(--mx-gold) 22%,var(--flaeche))}
  .maapp .mx-team-voll[aria-pressed="true"]{color:var(--mx-auf-nacht);background:var(--mx-nacht);box-shadow:0 8px 18px -10px var(--mx-nacht)}
  /* dans l'en-tête nuit d'un fil : en verre, sur fond sombre */
  .maapp .mx-ch-h>.mx-team-voll{margin:0 var(--sp-1) 0 auto;color:var(--mx-auf-nacht);background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 26%,transparent)}
  .maapp .mx-ch-h>.mx-team-voll:hover{background:color-mix(in srgb,var(--mx-auf-nacht) 24%,transparent)}
}
/* ---------- ② l'air du fil : largeur de lecture, interligne, bulles vraies ---------- */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt{line-height:1.6;overflow-wrap:break-word;hyphens:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt :is(b,strong){font-weight:var(--mx-fw-stark)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt code{font-family:var(--jf-mono);font-size:.92em;padding:0 .3em;border-radius:5px;background:color-mix(in srgb,var(--tinte) 7%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tm2{font-variant-numeric:tabular-nums;letter-spacing:.01em}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{font-size:var(--mx-fs-xs);letter-spacing:.05em;text-transform:uppercase;opacity:.9}
/* LA LARGEUR DE LECTURE, SANS BORNE DE LARGEUR (Proprietaire, 09.11 : « l'app Mitarbeiter doit être
   responsive et s'adapter à toute taille d'écran ») : max() et min() se replient d'eux-mêmes. Sur un
   téléphone de 360 px, 92ch est plus large que l'écran — la marge retombe sur --sp-3, le dessin ne
   bouge pas. À 1920 ou 2560, la colonne se centre et la ligne reste lisible. Aucun palier, aucun saut. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-inline:max(var(--sp-3),calc((100% - 92ch) / 2));scroll-behavior:smooth}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm{max-width:min(68ch,92%)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm.me{align-self:flex-end;align-items:flex-end}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp{width:min(100% - 2 * var(--sp-3),calc(92ch + 2 * var(--sp-2)));margin-inline:auto}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>:is(.mx-sysm,.mx-ro,.mx-file){width:min(100% - 2 * var(--sp-3),92ch);margin-left:auto;margin-right:auto}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tempty{margin-inline:auto;max-width:52ch}
/* l'air, lui, grandit avec la place : interpolé entre le téléphone et le bureau, toujours sans palier */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-block:clamp(var(--sp-3),1.6vw,var(--sp-5)) clamp(var(--sp-4),2vw,var(--sp-6));gap:clamp(var(--sp-1),.7vw,var(--sp-2))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{padding:clamp(var(--sp-2),.9vw,var(--sp-3)) clamp(var(--sp-3),1.2vw,var(--sp-4)) clamp(var(--sp-1),.6vw,var(--sp-2));min-width:0}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{padding-inline:clamp(var(--sp-3),1.3vw,var(--sp-5))}
@media (min-width:1024px){
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{font-size:var(--mx-fs-lg)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp input{font-size:var(--mx-fs-lg)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h b{font-size:var(--mx-fs-xl)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tempty{margin-block:auto}
}
/* ---------- ③ l'air de la liste ---------- */
@media (min-width:1024px){
  .maapp .mx-team-dk .mx-tl-body>:is(.mx-trow,.mx-row)+:is(.mx-trow,.mx-row){box-shadow:inset 0 1px 0 color-mix(in srgb,var(--tinte) 7%,transparent)}
  .maapp .mx-team-dk .mx-trow:hover{background:color-mix(in srgb,var(--mx-gold) 7%,transparent)}
  .maapp .mx-team-dk .mx-trow.mx-team-unread::before{content:"";position:absolute;left:0;top:14%;bottom:14%;width:3px;border-radius:0 3px 3px 0;background:var(--mx-gold)}
  .maapp .mx-team-dk .mx-trow{padding-inline:clamp(var(--sp-3),1.1vw,var(--sp-5))}
  .maapp .mx-team-dk .mx-trow .mx-cav{width:clamp(42px,3vw,50px);height:clamp(42px,3vw,50px)}
  .maapp .mx-team-dk .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg);letter-spacing:-.01em}
  .maapp .mx-team-dk .mx-trow .mx-l2{color:var(--tx-muted);min-width:0}
  .maapp .mx-team-dk .mx-trow .mx-l2>span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .maapp .mx-team-dk .mx-sec-h h3{font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.1em;text-transform:uppercase;color:var(--tx-muted)}
  .maapp .mx-team-dk .mx-team-suche{margin-top:var(--sp-1)}
}
/* ---------- ④ « ON DOIT ÊTRE INONDÉ DE COULEUR » (Proprietaire, 09.11, avec sa capture du Team Dispo :
   « quand on ouvre la messagerie ça doit être multicolore… mets bcp de dégradé ») ----------
   Chaque fil A DÉJÀ sa teinte — la table partagée des Abteilungen (src/lib/abteilungIkonen.js) et les
   jetons --mx-team-* : Disposition vert, LN-Management bleu, Kraftstoff rouge, Lohnbuchhaltung violet,
   Baustelle or, Sakra pourpre… Elle ne vivait que dans le disque de l'avatar. Elle descend maintenant
   sur la RANGÉE ENTIÈRE (TeamChats pose --c sur le bouton) et sur la RACINE DU FIL (TeamFil, DispoFaden) :
   filet de couleur à gauche, fond dégradé qui part de la teinte, avatar en dégradé, nom de l'expéditeur
   et bulle à la teinte du fil. Rien n'est écrit en dur : tout se calcule depuis --c, donc une Abteilung
   de plus apporte sa couleur sans une ligne de CSS. */
.maapp .mx-team .mx-trow.mx-team-unread::before{width:var(--sp-1);top:0;bottom:0;border-radius:0}
/* les disques d'avatar : un dégradé, plus un aplat — et une lueur de leur propre couleur */
/* les pastilles de compte : dégradé, comme les boutons */
.maapp .mx-team .mx-ub{background:var(--mx-team-zahl);box-shadow:0 6px 14px -8px var(--mx-team-zahl)}
.maapp .mx-team .mx-ub.mx-team-dringend{background:var(--st-gefahr);box-shadow:0 6px 14px -8px var(--st-gefahr)}
/* les pilules Chats | Für dich : la pilule active au dégradé de Team, le rail en verre teinté */
.maapp .mx-team .mx-tseg{background:color-mix(in srgb,var(--mx-gold) 6%,var(--linie-weich))}
.maapp .mx-team .mx-tseg button[aria-pressed="true"]{background:var(--mx-grad-team-aktion);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -10px var(--mx-team-aktion-b)}
.maapp .mx-team .mx-tseg button[aria-pressed="true"] i{background:color-mix(in srgb,var(--mx-auf-nacht) 24%,transparent);color:var(--mx-auf-nacht)}
/* titres de section : un trait dégradé devant le mot */
.maapp .mx-team .mx-sec-h h3::before{content:"";display:inline-block;width:var(--sp-4);height:calc(var(--sp-1)/2);margin-right:var(--sp-2);vertical-align:middle;border-radius:var(--sp-1);background:color-mix(in srgb,var(--mx-gold) 70%,transparent)}
/* LE FIL — la teinte du fil (--c, posée sur la racine) traverse tout : l'autre bulle porte son filet et
   son dégradé, le nom de l'expéditeur sa couleur, la saisie son halo quand on écrit. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{color:color-mix(in srgb,var(--c,var(--mx-gold)) 70%,var(--tinte))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp:focus-within{box-shadow:0 14px 30px -18px color-mix(in srgb,var(--c,var(--mx-gold)) 70%,transparent),0 0 0 2px var(--c,var(--mx-gold))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb{background:var(--c,var(--mx-team-aktion-a));box-shadow:0 10px 20px -10px var(--c,var(--mx-team-aktion-b))}
/* le séparateur de jour : une pastille dorée en dégradé, comme la capture de Proprietaire */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tag-trenner{background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));box-shadow:0 6px 16px -10px var(--mx-gold-tief)}
/* le fond du fil : un lavis de la teinte du fil, pas un blanc nu */
/* ---------- ⑦ LE DÉGRADÉ ULTRA PREMIUM, TRANSLUCIDE ET FROID (Proprietaire, 09.11 : « utilise le gradient
   dégradé… bien translucide… pas de couleur rouge, c'est à côté du vert c'est très brutal… il doit y
   avoir du bleu turquoise, vert usw… crée un dégradé ultra premium et translucide »).
   Un dégradé d'UNE teinte vers le transparent reste plat. Ici chaque fil porte DEUX teintes voisines de
   la roue froide (fadenFarbe.js : --c et --c2) et le voile VOYAGE de l'une à l'autre avant de s'éteindre
   — du verre teinté, pas un aplat. Et il est PRESQUE TRANSPARENT (Proprietaire, 09.11, quatre fois de suite,
   le dernier mot chiffré : « ici le dégradé doit être à 95% transparent ») : 5 % de teinte au repos, 7 % sous
   le pointeur, pas plus ; on doit sentir la couleur sans jamais la voir peser. --c2 a une valeur de repli calculée ici, de sorte qu'un fil qui n'en
   pose qu'une (un fil ouvert : --c seul) a quand même son voyage, vers le turquoise de la maison. */
.maapp .mx-team,.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra){--c2:color-mix(in srgb,var(--c,var(--mx-gold)) 55%,var(--mx-team-aktion-a))}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row){position:relative;background:var(--mx-mix-team-zeile)}
.maapp .mx-team .mx-trow.mx-team-unread{background:color-mix(in srgb,var(--c,var(--mx-gold)) 5%,transparent)}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row):hover{background:color-mix(in srgb,var(--c,var(--mx-gold)) 7%,transparent)}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row)::before{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--sp-1)*.75);background:var(--c,var(--mx-gold))}
.maapp .mx-team .mx-cav,.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-cav{background:var(--c,var(--mx-gold))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{background-color:var(--mx-mix-team-kopf)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-image:none;background-color:var(--mx-mix-team-faden)}
@media (max-width:63.9375em){
  .maapp .mx-team :is(.mx-trow,.mx-rows .mx-row){position:relative;background:var(--mx-mix-team-zeile)}
.maapp .mx-team .mx-trow.mx-team-unread{background:color-mix(in srgb,var(--c,var(--mx-gold)) 5%,transparent)}
  }
/* le lavis de la page en plein écran : la même famille froide, encore plus voilée */
html[data-ma-team-voll] .maapp:has(.mx-team-dk){background:var(--mx-mix-team-voll)}
/* ---------- ⑥ LE TÉLÉPHONE AUSSI (Proprietaire, 09.11 : « fais de même pour le Team MA mobile », puis
   « multicolore j'ai dit »). Au bureau la liste montrait les Abteilungen, donc ses couleurs ; au
   téléphone le haut de la liste n'est que des Baustellen, et elles partageaient un seul or : une bande
   monochrome. fadenFarbe.js donne maintenant à chaque fil sa teinte stable — ici on la rend VISIBLE à la
   taille d'un pouce : voile un peu plus franc qu'au bureau (l'écran est petit, la couleur doit se lire
   d'un coup d'œil), filet de couleur plus large, disque plus grand, filets entre les lignes, et un
   enfoncement coloré sous le doigt. Tout reste un VOILE : la surface se voit dessous. */
@media (max-width:63.9375em){
    .maapp .mx-team :is(.mx-trow,.mx-rows .mx-row)::before{width:calc(var(--sp-1)*.75);top:0;bottom:0;border-radius:0}
  .maapp .mx-team .mx-tl-body>.mx-trow+.mx-trow{box-shadow:inset 0 calc(var(--sp-1)/4) 0 color-mix(in srgb,var(--tinte) 7%,transparent)}
  .maapp .mx-team .mx-trow .mx-cav{width:calc(var(--sp-7) + var(--sp-2));height:calc(var(--sp-7) + var(--sp-2))}
  .maapp .mx-team .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg)}
  /* le fil au téléphone : le même voile de teinte, l'en-tête clair, la bulle à la largeur du pouce */
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm{max-width:min(68ch,94%)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{padding-block:var(--sp-2)}
}
/* ---------- ⑤ L'EN-TÊTE DU FIL, ET DES DÉGRADÉS TRANSPARENTS (Proprietaire, 09.11, deux mots de suite :
   « l'entête de Disposition ne me plaît pas », puis « le dégradé doit être plus ou moins transparent »).
   L'en-tête était une dalle presque noire barrant tout le volet : lourde, et la sortie « Zurück » y
   disparaissait, sombre sur sombre. Sa propre capture montre l'inverse — un en-tête CLAIR, un disque de
   couleur, le titre en encre, le sous-titre en gris.
   Et la règle qui vaut pour TOUT ce lot : un dégradé ne peint plus une couleur pleine, il VOILE. Chaque
   dégradé part de la teinte du fil mêlée à « transparent » et s'efface sur la surface — la couleur passe
   par-dessus, elle ne remplace rien. D'où background-color (la surface) + background-image (le voile). */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{background-color:var(--mx-mix-team-kopf);color:var(--tinte);border-radius:0;box-shadow:inset 0 calc(-1*var(--sp-1)/4) 0 color-mix(in srgb,var(--tinte) 9%,transparent);padding-block:clamp(var(--sp-2),.9vw,var(--sp-3))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h b{color:var(--tinte)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h small{color:var(--tx-muted)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-ib0{color:color-mix(in srgb,var(--c,var(--mx-gold)) 55%,var(--tinte))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-cav{box-shadow:0 12px 24px -12px var(--c,var(--mx-gold))}
/* la sortie du plein écran redevient lisible : la pastille d'or du reste de l'écran, plus le verre sur nuit */
.maapp .mx-ch-h>.mx-team-voll{color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 16%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold) 34%,transparent)}
.maapp .mx-ch-h>.mx-team-voll:hover{background:color-mix(in srgb,var(--mx-gold) 26%,transparent)}
/* même dans l'état « on est en plein écran » : une pastille claire, pas une dalle noire sur un en-tête clair */
.maapp .mx-ch-h>.mx-team-voll[aria-pressed="true"]{color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 30%,transparent);box-shadow:inset 0 0 0 calc(var(--sp-1)/4) color-mix(in srgb,var(--mx-gold-tief) 55%,transparent)}
/* les voiles du reste du fil : la surface dessous, la couleur par-dessus */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-color:var(--mx-mix-team-faden)}
[data-theme="dark"] /* ---------- le rendu « WhatsApp » : lien court, carte en pastille, pli des longs messages ---------- */
.maapp .mx-team-link{color:var(--mx-gold-tief);font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px;overflow-wrap:break-word}
.maapp .mx-team-link[data-karte]{display:inline-flex;align-items:center;gap:5px;padding:1px 10px 1px 8px;border-radius:999px;text-decoration:none;color:var(--mx-nacht);background:color-mix(in srgb,var(--mx-gold) 36%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold-tief) 34%,transparent)}
.maapp .mx-team-link[data-karte]::before{content:"➤";font-size:.78em;line-height:1}
.maapp .mx-bm.me .mx-team-link{color:var(--mx-auf-nacht)}
.maapp .mx-bm.me .mx-team-link[data-karte]{color:var(--mx-nacht)}
.maapp .mx-team-mehr{display:block;margin-top:6px;padding:0;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;text-transform:uppercase;color:var(--mx-gold-tief);background:none;text-align:left}
.maapp .mx-bm.me .mx-team-mehr{color:color-mix(in srgb,var(--mx-auf-nacht) 86%,transparent)}
[data-theme="dark"] .maapp .mx-team-link{color:var(--mx-gold)}
[data-theme="dark"] .maapp .mx-bm.me .mx-team-link,[data-theme="dark"] .maapp .mx-bm.me .mx-team-mehr{color:var(--mx-gold-tief)}
/* ---------- ⑧ « NEU IN TEAM » (Heute) — tâche (a) de A : le même rendu que dans un fil de Team, un
   aperçu COURT, et plusieurs messages du même expéditeur sur UNE ligne.
   Avant : le texte brut tombait en pavé dans la carte — un plan de semaine de la Dispo y prenait dix
   lignes et poussait tout le reste de Heute vers le bas. Maintenant : première ligne en titre sur une
   seule ligne (ellipse), deux lignes de corps au plus (line-clamp), puis « Im Team lesen › ». Le
   groupage est dans neuInTeamVorschau.js ; ici, seulement le dessin. Bureau et téléphone : la carte a
   la même forme, le téléphone donne juste un peu plus d'air sous le doigt. ---------- */
.maapp [data-anker="heute.neu-in-team"] .mx-msg p{margin:0;line-height:1.45}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-titel{display:block;color:var(--tinte);font-weight:var(--mx-fw-stark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-rest{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;color:var(--tx-muted)}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-zahl{display:inline-block;margin-top:calc(var(--sp-1)/2);padding:0 var(--sp-2);border-radius:999px;background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));color:var(--mx-gold-tief);font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.02em}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen{position:relative;display:inline-flex;align-items:center;margin-top:calc(var(--sp-1)/2);padding:0;border:0;background:transparent;color:var(--mx-gold-tief);font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);letter-spacing:.01em;cursor:pointer}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen:hover{text-decoration:underline}
/* la cible du pouce fait --mx-ziel sans gonfler la ligne : une zone transparente hors du flux (même geste que .mx-zu-i) */
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen::after{content:"";position:absolute;left:0;top:50%;transform:translateY(-50%);width:100%;min-width:var(--mx-ziel);height:var(--mx-ziel)}
.maapp [data-anker="heute.neu-in-team"] .mx-msg .mx-team-link{font-weight:var(--mx-fw-stark)}
@media (max-width:63.9375em){.maapp [data-anker="heute.neu-in-team"]>.mx-msgs>.mx-msg{padding-block:var(--sp-3)}}
`;
console.log("collision .sm :", smFix.join(" ") || "aucune");
for (const t of [css, druck]) if (/[`\\]|\$\{/.test(t)) throw new Error("caractère à échapper dans la palette");
const kopf = `// ============================================================
//  Mitarbeiter-App · feuille des composants (palette « Atelier », coord/uebergabe
//  maquettes/palette/files). FICHIER FABRIQUÉ : ne pas retoucher à la main,
//  relancer scripts/maquette/palette-zu-modul.cjs (les écarts à la palette y sont listés).
//  Tout est sous .maapp, classes mx-. Eingebunden in src/styles/qualitaet.js.
// ============================================================
`;
// TOUT CORRIGER (Proprietaire 08.11 ~06:07Z, consigne A) : les tailles et la graisse de l'IMAGE, en jetons propres à la palette,
// définis UNE fois à la racine .maapp (charte C.rel-cets : aucun px brut dans les règles). Les --fs-* de la maison grossissent
// sous 640 px (3xs 11 px à 390) ; l'image garde les tailles du prototype, quelle que soit la largeur.
// Valeurs de l'image, MESURÉES : chaque élément de heute-vor.png dont le texte est le même dans l'app, rendu à
// plusieurs tailles et comparé au pixel (scripts maquette, sonde de taille) — la table « Schrift & Form » de la palette
// (21 px pour le salut, 25 px pour l'heure) ne correspond pas à l'image (22 et 26). L'échelle du téléphone est celle que
// la maison rendait sous 1024 px (bloc EXT-11) ; au bureau, celle de FS_SKALA. Définies UNE fois, sur .maapp.
// Ordre du Chef 23.12.2026 (app du Mitarbeiter) : « texte jamais sous 12 », à toutes les largeurs.
const MX_FS = { "3xs": 12, xxs: 12, xs: 12, sm: 13, md: 14, lg: 15, xl: 17, "2xl": 19, "3xl": 22, "4xl": 26, "5xl": 30,
  "11-5": 12, "12-5": 12.5, "13-5": 13.5, "14-5": 14.5, "15-5": 15.5, "16-5": 16.5, "26": 26,
  // A 08:45Z (rouges hérités design.schrift-einheitlich) : les tailles FIXES de maHeute/stil.js et MaTeamHeld.jsx, mêmes px
  // à toute largeur (aucun rendu ne bouge), en jetons au lieu de px bruts.
  "11": 12, "12": 12, "13": 13, "14": 14, "15": 15, "16": 16, "17": 17, "18": 18, "20": 20, "21": 21 };
const MX_FS_BUREAU = Object.fromEntries(Object.entries(FS_SKALA).map(([k, v]) => [k.replace(/^--fs-/, ""), Math.max(12, v)]));
// Les règles dont la taille mesurée n'est pas celle de leur palier.
const GROESSE = [
  [".maapp .mx-hero .mx-site", "16-5"], [".maapp .mx-hero .mx-meta", "13-5"], [".maapp .mx-hero .mx-k", "12-5"],
  [".maapp .mx-sec-h h3", "xl"], [".maapp .mx-row .mx-tx b", "14-5"], [".maapp .mx-row .mx-tx small", "12-5"],
  [".maapp .mx-grp-l", "11-5"], [".maapp .mx-btn", "15-5"],
];
for (const [sel, t] of GROESSE) {
  const i = css.indexOf("\n" + sel + "{"); if (i < 0) throw new Error("règle introuvable : " + sel);
  const j = css.indexOf("}", i); const regel = css.slice(i, j);
  if (!/font-size:var\(--fs-[a-z0-9]+\)/.test(regel)) throw new Error("pas de taille : " + sel);
  css = css.slice(0, i) + regel.replace(/font-size:var\(--fs-[a-z0-9]+\)/, `font-size:var(--mx-fs-${t})`) + css.slice(j);
}
// Bureau : le titre de page à 26 px (tokens.json « 26px ab 1024 px »), plus le palier 4xl (25 px, l'heure du héros).
css = css.split(".maapp .mx-top .mx-hi b{font-size:var(--fs-4xl)}").join(".maapp .mx-top .mx-hi b{font-size:var(--mx-fs-26)}");
// Textes coupés (A 12:28Z, css 9nzm) : la palette coupe net (text-overflow:clip) une douzaine de lignes d'une ligne ;
// de 320 à 600 un mot tronqué sans « … » se lit comme un mot faux. Toute coupe de la coque finit par « … ».
css = css.split("text-overflow:clip").join("text-overflow:ellipsis");
const MX_FW_STARK = 700;   // l'image : 700 (la palette convertie l'avait passée à 800)
css = css.split("var(--fs-").join("var(--mx-fs-").split("var(--fw-stark)").join("var(--mx-fw-stark)");
// 2b (jetons A 12:58Z et 13:27Z, 9nzm ① + croix) : « Diese Woche » de Heute en cellules ≥ --mx-ziel (gap 0, pastille gardée — sous ~330 px réduite pour rester dans la carte — et PEINTE dans le padding : background-color, jamais le raccourci qui remet le clip,
// débord ≤ 359 px), et les croix « Schließen » des feuilles (.mx-x 34 · .mx-ib0 38) en zone --mx-ziel. Remplacements EXACTS de la sortie ;
// si la palette change une de ces règles, le générateur s'arrête (banc : scripts/maquette → mq2-generator-regen).
const ZWEI_B = [[".maapp .mx-week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:4px 14px 16px}", ".maapp .mx-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;--mxw-r:calc((var(--sp-3) + var(--sp-4)) / 2);--mxw-h:calc((var(--sp-1) + var(--sp-2)) / 4);--mxw-e:max(var(--mxw-h), calc((7 * var(--mx-ziel) + 2 * var(--mxw-r) - 100%) / 2));padding:var(--sp-1) max(calc(0 * var(--sp-1)), calc(var(--mxw-r) - var(--mxw-e))) var(--sp-4);margin-inline:min(calc(0 * var(--sp-1)), calc(var(--mxw-r) - var(--mxw-e)))} /* 9nzm ① (jeton A 12:58Z, 2b) : la cellule entière est la cible, ≥ --mx-ziel ; gap 0, la pastille garde sa taille (bord transparent : un demi-écart, ou au téléphone ce qu'il faut pour garder la pastille d'avant, (100vw − 2·--sp-7)/7 ; là où 7 cellules tiennent, dessin et positions identiques à la maquette) ; ≤ 359 px la rangée prend 7 × --mx-ziel en débordant de la marge de la carte, sans défilement de la page. */"],
  [".maapp .mx-day{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 8px;border-radius:13px;background:var(--grund);font-size:var(--mx-fs-xs);color:var(--tx-muted)}", ".maapp .mx-day{--mxd-b:max(var(--mxw-h), calc((var(--mx-ziel) - min((100vw - 2 * var(--sp-7)) / 7, 100vw - 2 * var(--sp-4) - 6 * var(--mx-ziel))) / 2));min-width:var(--mx-ziel);min-height:var(--mx-ziel);border:solid transparent;border-width:0 var(--mxd-b);display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 8px;border-radius:calc(var(--r-knopf) + var(--mxd-b)) / var(--r-knopf);background-color:var(--grund);background-clip:padding-box;font-size:var(--mx-fs-xs);color:var(--tx-muted)}"],
  [".maapp .mx-sh-h .mx-x{margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--grund);display:grid;place-items:center;flex:none}", ".maapp .mx-sh-h .mx-x{margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--grund);display:grid;place-items:center;flex:none;position:relative}.maapp .mx-sh-h .mx-x::after{content:\"\";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)} /* 2b (jeton A 13:27Z) : la croix « Schließen » des feuilles (34) en zone --mx-ziel (M20) */"],
  [".maapp .mx-ib0{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:var(--tx-body);flex:none}", ".maapp .mx-ib0{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:var(--tx-body);flex:none;position:relative}.maapp .mx-ib0::after{content:\"\";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)} /* 2b (jeton A 13:27Z) : la croix « Schließen » des feuilles de Heute et du menu (.mx-ib0, 38) en zone --mx-ziel (M20) */"],
  [".maapp .mx-day.today{background:var(--mx-nacht);color:var(--nacht-dunst)}", ".maapp .mx-day.today{background-color:var(--mx-nacht);color:var(--nacht-dunst)}"]];
for (const [alt, neu] of ZWEI_B) { if (css.split(alt).length !== 2) throw new Error("2b · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
// W3-ma (M3.css-ma, 11.11, balayage CSS du wagon Mitarbeiter) : le sous-titre du bouton or « QR-Code scannen »
// (.mx-mt-scan small, Material) portait un voile opacity:.75 — l'encre --auf-akzent à 75 % sur l'or de
// JOUR (--mx-gold) donne 3,62:1, sous le seuil 4,5 (mesuré dans l'app : scripts du balayage et
// src/__tests__/css-ma-1111/faute-ma-gold.rouge.mjs). Sans le voile : 5,32:1 de jour, 9,29:1 de nuit. La hiérarchie
// tient sans lui : le sous-titre garde --mx-fs-sm contre --mx-fs-lg et la graisse 500 contre 800 du titre.
// Même garde que ZWEI_B : si la palette change cette règle, le générateur s'arrête.
const W3_MA = [[".maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500;opacity:.75}", ".maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500}"]];
for (const [alt, neu] of W3_MA) { if (css.split(alt).length !== 2) throw new Error("W3-ma · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
// FIX-TEAM (refus de C, inventaire 19) : la barre d'écriture de la palette. Le placeholder coupé finit en « … » ; le bouton
// d'envoi prend la cible --mx-ziel (42 → 44) et, en sombre, s'inverse (Nachtblau sur fond nuit : 1,02:1).
// Banc : src/modules/maTeamB1/werkzeug/komponist-team.cjs (390, clair + sombre, mutants rouges).
// FIX-HEUTE (n°19, A 16:11Z) : le champ d'écriture prend lui aussi la cible --mx-ziel (42 → 44), rayon = demi-hauteur.
const FIX_TEAM = [[".maapp .mx-comp input{flex:1;min-width:0;height:42px;border-radius:21px;", ".maapp .mx-comp input{flex:1;min-width:0;height:var(--mx-ziel);text-overflow:ellipsis;border-radius:calc(var(--mx-ziel) / 2);"],
  [".maapp .mx-sendb{width:42px;height:42px;", ".maapp .mx-sendb{width:var(--mx-ziel);height:var(--mx-ziel);"],
  [".maapp .mx-sendb svg{width:18px;height:18px}", ".maapp .mx-sendb svg{width:18px;height:18px}\n/* FIX-TEAM (refus de C) : en sombre, le Nachtblau du bouton se fondait dans le fond (1,02:1) ; il s'inverse. */\n[data-theme=\"dark\"] .maapp .mx-sendb{background:var(--mx-auf-nacht);color:var(--mx-nacht)}"]];
for (const [alt, neu] of FIX_TEAM) { if (css.split(alt).length !== 2) throw new Error("FIX-TEAM · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
// FIX-HEUTE ③ (inventaire n°41, A 16:11Z) : le chevron des tuiles « Meine Woche » (Tank) en jetons — taille --mx-ic-xs
// (13 px, ma-app-tokens.js), position sur la marge intérieure de la tuile (--sp-3) au lieu de 11 / 10 px bruts.
const FIX_HEUTE = [
  // Recette APRÈS-A (A 17:20Z) : le bouton Menü (.mx-avb) prend une BOÎTE de --mx-ziel × --mx-ziel (il épousait l'avatar
  // de 40 px : 40 × 44 au toucher) ; l'avatar reste centré, au même endroit (marge de −(44 − 40) / 2 de chaque côté).
  [".maapp .mx-avb{padding:0;background:none;border:0;border-radius:999px;cursor:pointer}",
    ".maapp .mx-avb{padding:0;background:none;border:0;border-radius:999px;cursor:pointer;display:inline-grid;place-items:center;flex:none;width:var(--mx-ziel);height:var(--mx-ziel);margin-inline:calc((var(--sp-6) + var(--sp-2) - var(--mx-ziel)) / 2)}"],
  // n°41 : le libellé ne passe plus sous le chevron (tank.png : un espace entre les deux).
  [".maapp .mx-tkwk button small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}",
    ".maapp .mx-tkwk button small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text);padding-right:calc(var(--mx-ic-xs) + var(--sp-1))}"],
  // n°11 (≤ 359 px) : une pastille en mots (« 2 zu unterschreiben ») passe sous le titre au lieu de l'écraser à 47 px.
  ["@media (max-width:359px){.maapp .mx-ur{flex-wrap:wrap}}", "@media (max-width:359px){.maapp .mx-ur{flex-wrap:wrap}}\n@media (max-width:359px){.maapp .mx-row:has(> .mx-cnt-w){flex-wrap:wrap}.maapp .mx-row > .mx-cnt-w{order:1;flex-basis:100%;padding-left:calc(var(--sp-6) + var(--sp-3))}}"],
  [".maapp .mx-tkwk .mx-i{position:absolute;top:11px;right:10px;width:13px;height:13px;", ".maapp .mx-tkwk .mx-i{position:absolute;top:var(--sp-3);right:var(--sp-3);width:var(--mx-ic-xs);height:var(--mx-ic-xs);"]];
for (const [alt, neu] of FIX_HEUTE) { if (css.split(alt).length !== 2) throw new Error("FIX-HEUTE · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
css = `/* ---------- Jetons de l'image (tailles, graisse), une seule fois ---------- */
.maapp{${Object.entries(MX_FS).map(([k, v]) => `--mx-fs-${k}:${v}px`).join(";")};--mx-fw-stark:${MX_FW_STARK}}
@media (min-width:1024px){.maapp{${Object.entries(MX_FS_BUREAU).map(([k, v]) => `--mx-fs-${k}:${v}px`).join(";")}}}
` + css;
// 09.11.2026 (KOMM-12 P0, Proprietaire : Team MA sous l'encoche iPhone ; « Antrag stellen » écrit au téléphone) —
// la coque avait été corrigée à la main (0dc610c582) ; le générateur porte maintenant les mêmes remplacements,
// sinon une régénération depuis la palette les effacerait (mq2-generator-regen ①).
const P0_IPHONE = [[".maapp .mx-top{display:flex;align-items:center;gap:12px;padding:10px 20px 6px;background:var(--grund)}", ".maapp .mx-top{display:flex;align-items:center;gap:12px;padding:max(10px,env(safe-area-inset-top,0px)) 20px 6px;background:var(--grund)}"], [".maapp .mx-top{padding-top:16px;padding-bottom:10px}", ".maapp .mx-top{padding-top:max(16px,env(safe-area-inset-top,0px));padding-bottom:10px}"], ["@media (max-width:599px){.maapp .mx-top .mx-einr{min-width:var(--mx-ziel);height:var(--mx-ziel);padding:0 16px 0 12px;gap:5px;justify-content:center}.maapp .mx-top .mx-einr .mx-einr-wort{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.maapp .mx-top .mx-einr .mx-einr-kurz{display:inline;white-space:nowrap}}   /* 09.11 Proprietaire : « on ne voit plus qu'on peut faire les entrées » — le mot court reste ÉCRIT au téléphone */", "@media (max-width:599px){.maapp .mx-top .mx-einr{min-width:var(--mx-ziel);height:var(--mx-ziel);padding:0 16px 0 12px;gap:5px;justify-content:center}.maapp .mx-top .mx-einr .mx-einr-wort{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.maapp .mx-top .mx-einr .mx-einr-kurz{display:inline;white-space:nowrap}}@media (max-width:359px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}@media (max-width:389px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}   /* 09.11 Proprietaire : « on ne voit plus qu'on peut faire les entrées » — le mot court reste ÉCRIT au téléphone */"]];
for (const [alt, neu] of P0_IPHONE) { if (css.split(alt).length !== 2) throw new Error("P0 iPhone · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
// 11.11.2026 (correctifs G3, audit ma-design H2 + H3) — deux fautes de l'écran Heute, corrigées ICI pour qu'une
// régénération ne les ramène pas (banc src/__tests__/corr-g3-divers-1111/f5-f6-…, vrai Chromium à 360 px) :
//  · H3 : le sous-titre d'une ligne à faire tenait sur UNE ligne coupée (« BS-014 · Fr., 06.11. abgel… » : le motif du
//    refus d'un Leistungsnachweis disparaissait) → deux lignes, coupé proprement au-delà ;
//  · H2 : « Im Profil ansehen » (13,5 px) en --mx-gold-tief sur --akzent-weich = 4,02:1 en clair → le jeton C.maGoldText
//    (5,04:1), en clair seulement ; la règle reste sur la ligne de sa voisine (aucune ligne ajoutée à la coque), et
//    l'import du jeton est posé en fin de fichier, sur la dernière ligne, pour la même raison.
const CORR_G3 = [
  [".maapp .mx-task .mx-tx small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-sm);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".maapp .mx-task .mx-tx small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;color:var(--tx-muted);font-size:var(--mx-fs-sm);margin-top:1px;overflow:hidden;text-overflow:ellipsis;overflow-wrap:break-word}"],
  [".maapp .mx-josan .mx-lnk{min-height:0;height:auto;padding:0;font-size:inherit;line-height:inherit;vertical-align:baseline;position:relative}",
    ".maapp .mx-josan .mx-lnk{min-height:0;height:auto;padding:0;font-size:inherit;line-height:inherit;vertical-align:baseline;position:relative}html:not([data-theme=\"dark\"]) .maapp .mx-josan .mx-lnk{color:${C.maGoldText}}"]];
for (const [alt, neu] of CORR_G3) { if (css.split(alt).length !== 2) throw new Error("CORR-G3 · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); } /* HF11 (17.11.2026, propriétaire) : le statut du jour — Unterwegs / Vor Ort / Feierabend — trois boutons de même hauteur (62 px), icône au trait au-dessus du libellé, actif plein (inversé en sombre) avec coche et heure ; le groupe Sakra (span.mx-pres) garde ses 40 px. Banc : src/__tests__/hf11. */ const HF11_PRES = [[".maapp .mx-pres{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}", ".maapp .mx-pres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}"], [".maapp .mx-pres button{height:40px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}", ".maapp .mx-pres button{height:40px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}.maapp .mx-pres[role=\"group\"] button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:0;min-height:62px;height:62px;padding:5px 2px;line-height:1.2;white-space:nowrap}.maapp .mx-pres[role=\"group\"] button .mx-i{flex:none;width:18px;height:18px}.maapp .mx-pres[role=\"group\"] button>span{max-width:100%;overflow:hidden;text-overflow:ellipsis}.maapp .mx-pres-um{font-size:var(--mx-fs-xs);font-variant-numeric:tabular-nums;opacity:.85}"], [".maapp .mx-pres button[aria-pressed=\"true\"]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}", ".maapp .mx-pres button[aria-pressed=\"true\"]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}.maapp .mx-pres[role=\"group\"] button[aria-pressed=\"true\"]{font-weight:var(--mx-fw-stark)}.maapp .mx-pres[role=\"group\"] button:disabled{opacity:.55}[data-theme=\"dark\"] .maapp .mx-pres[role=\"group\"] button[aria-pressed=\"true\"]{background:var(--mx-auf-nacht);color:var(--mx-nacht)}@media (max-width:359px){.maapp .mx-pres[role=\"group\"] button{font-size:var(--mx-fs-xs)}}"]]; for (const [alt, neu] of HF11_PRES) { if (css.split(alt).length !== 2) throw new Error("HF11 · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); }
const M8_CBAR_1121 = [[".maapp .mx-cbar{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--mx-nacht);color:var(--mx-linie-stark);font-size:var(--mx-fs-sm);flex:none}", ".maapp .mx-cbar{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--mx-nacht);color:var(--mx-linie-stark);font-size:var(--mx-fs-sm);flex:none}[data-theme=dark] .maapp .mx-cbar{color:var(--mx-auf-nacht)}/* M8 21.11 : le bleu nuit ne bascule pas avec le thème, l'encre si — en sombre le texte épinglé tombait à 1,9:1 ; clair inchangé */"]]; for (const [alt, neu] of M8_CBAR_1121) { if (css.split(alt).length !== 2) throw new Error("M8 n°107 · règle de la palette changée, ou absente : " + alt.slice(0, 60)); css = css.replace(alt, () => neu); } /* n°107 css-d-ma-angeheftet (21.11) : la coque et le générateur portent la même ligne */
fs.writeFileSync(out, kopf + "export const MA_APP_CSS = `\n" + css.trim() + "\n`;\n\n// Le papier du Leistungsnachweis et l'aperçu PDF (valeurs fixes, comme tout document imprimé).\nexport const MA_APP_DRUCK_CSS = `\n" + druck.trim() + "\n`; import { C } from \"./tokens.js\";\n");
console.log("coquilles corrigées :", [...korrigiert].map(([a, b]) => `${a} → ${b}`).join(" ; ") || "aucune");
console.log("écrit", out, css.length + druck.length, "octets");
