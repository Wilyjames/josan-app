// ============================================================
//  LE BALAYAGE DES RANGÉES FLEX — 01.10.2026 (Wortlaut 308).
//
//  POURQUOI CET INSTRUMENT EXISTE. Proprietaire, capture de son téléphone à
//  l'appui : « Ca par exemple c est une honte », puis « il y a tellement d
//  endroit dans l app avec le meme defaut... c est deprimant ». Le défaut de
//  la capture était UNE ligne de la feuille de style, corrigée le même jour.
//  Mais sa phrase pose la vraie question : combien d'autres ? Un coup d'œil ne
//  les trouvera pas, et quatre bancs « responsive » étaient verts pendant que
//  son écran était illisible — ils mesuraient la coquille et les media
//  queries, aucun ne regardait l'intérieur d'une rangée. UN VERT QUI NE
//  REGARDE PAS L'ENDROIT DU DÉFAUT N'EST PAS UN VERT.
//
//  ============================================================
//  CE QU'IL MESURE, et uniquement cela.
//
//  ① LA COLONNE SANS PLANCHER. Dans une rangée flex, une colonne qui POUSSE
//    (`flex:1`, donc base 0) et dont la cascade ne pose AUCUN plancher de
//    largeur se laisse comprimer jusqu'à la largeur d'une lettre dès que ses
//    voisins sont larges. C'est le défaut de la capture, mot pour mot.
//  ② LA LARGEUR FIXE DANS UNE RANGÉE. Une classe qui pose `width:<n>px` à
//    l'intérieur d'une rangée flex ne rétrécit pas : sur un téléphone, elle
//    pousse ses voisins hors de l'écran ou force un défilement horizontal.
//
//  ============================================================
//  CE QU'IL NE FAIT PAS, et le dire est la moitié de sa valeur.
//
//  Il ne corrige rien. Il lit la SOURCE (feuille de style + JSX), pas un
//  rendu : il ne connaît ni la largeur d'un glyphe, ni le texte qu'une
//  variable portera. Il peut donc CRIER À TORT — une rangée dont tous les
//  enfants sont courts n'a pas besoin de plancher — mais il ne peut pas TAIRE
//  un cas : toute colonne sans plancher voisine d'un bouton y figure. Un
//  faux rouge se ferme en nommant le cas ; un faux vert, lui, ne se voit pas,
//  et c'est pour cela que ce sens-là est choisi.
//
//  Et il ne dit jamais « vert » pour ce qu'il n'a pas regardé : une rangée
//  construite par une variable (`className={x}`) est comptée comme NON LUE,
//  pas comme saine.
//
//  USAGE :
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs            — le compte
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs --liste    — chaque cas
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs --json     — le registre
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import { resolveur } from "../../../src/__tests__/_kaskade.js";

/** LE SEUIL D UNE LARGEUR FIXE, CALCULÉ ET NON DEVINÉ. Deux colonnes côte à
 *  côte doivent tenir sur le plus petit téléphone de la maison, 320 px, une
 *  fois retirés l écart de la rangée (11 px) et les marges du cadre (32 px) :
 *  il reste 277 px, donc 138 px par colonne. Au-delà, deux colonnes poussent
 *  la rangée hors de l écran. D où 140. Une icône de 40 px ou un champ de
 *  120 px n est donc pas un défaut, et ne vient pas noyer la liste. */
const BREITE_SCHWELLE = 140;

const ici = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ici, "..", "..", "..");
const SRC = join(RACINE, "src");

// ------------------------------------------------------------
//  CE QUE LA FEUILLE DE STYLE DÉCLARE
// ------------------------------------------------------------

/** La feuille, telle que l'app la sert. Elle est un gabarit : on l'évalue
 *  plutôt que de la lire au texte, sinon les jetons resteraient littéraux. */
async function feuille() {
  const mod = await import(new URL("../../../src/styles.js", import.meta.url).href);
  return mod.css;
}

/** Les trois vocabulaires : les rangées, les colonnes qui poussent, les
 *  largeurs fixes. Un sélecteur composé ne compte que par sa DERNIÈRE classe,
 *  celle qui porte l'élément.
 *
 *  SIXIÈME CALIBRAGE, 01.10.2026 — ON FUSIONNE AVANT DE JUGER. Cette fonction
 *  jugeait chaque RÈGLE isolément : pour entrer dans le vocabulaire des
 *  rangées, une classe devait porter `display:flex` ET `flex-wrap:wrap` dans
 *  la MÊME règle. Or cette maison écrit ses classes en plusieurs passes :
 *  `.sec-h` reçoit son `display:flex` à la ligne 345 et son `flex-wrap:wrap`
 *  à la ligne 3319, dans deux blocs écrits à six semaines d'écart.
 *
 *  CONSÉQUENCE MESURÉE, et elle est grave : `.sec-h`, l'en-tête de section
 *  employé 197 fois dans l'app, n'était PAS une rangée pour cet instrument.
 *  `reiheUeber` passait donc par-dessus le vrai parent et allait chercher une
 *  rangée quatorze lignes plus haut. Les sept cas que j'avais remontés comme
 *  `.fakt > .sec-t` et `.drow > .sec-t` étaient tous, en vérité, des
 *  `.sec-h > .sec-t` : le zéro était bien écrit, mais la RANGÉE était fausse,
 *  et un plancher posé sur `.fakt` ou sur `.drow` n'aurait rien touché du
 *  tout. Le compte serait tombé de quatorze à sept sans qu'un seul pixel
 *  bouge : le faux vert parfait.
 *
 *  On accumule donc les déclarations par classe, puis on juge. */
function vokabular(css) {
  const wurzel = postcss.parse(css);
  const reihen = new Set(), wachs = new Set(), fest = new Map(), boden = new Map();
  const proKlasse = new Map();
  wurzel.walkRules((r) => {
    const d = {};
    r.walkDecls((x) => { d[x.prop] = String(x.value).trim(); });
    for (const sel of r.selectors) {
      const stueck = sel.trim().split(/\s+|>/).filter(Boolean);
      const letzte = stueck[stueck.length - 1] || "";
      const kl = [...letzte.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
      if (!kl.length) continue;
      const k = kl[kl.length - 1];
      // UNE RANGÉE, PAS UN BOUTON. `display:flex` à lui seul désigne 918
      // classes dans cette maison, boutons compris : un filtre aussi large
      // trouve une rangée au-dessus de n'importe quelle ligne et noie le
      // vrai cas. La rangée qui nous occupe est celle qui ENVELOPPE
      // (`flex-wrap:wrap`) — c'est l'idiome de `.drow`, celui de la capture.
      const cumul = proKlasse.get(k) || {};
      Object.assign(cumul, d);
      proKlasse.set(k, cumul);
      // UNE LARGEUR FIXE N'EST UN DÉFAUT QUE SI ELLE PÈSE. Une icône de
      // 40 px ne pousse personne hors d'un téléphone de 320 ; une colonne de
      // 150 px, oui. Le seuil est écrit, pas deviné : en dessous de 120 px,
      // trois de ces colonnes tiennent encore dans la largeur d'un téléphone.
      // LA LARGEUR FIXE N'EST QU'UNE CANDIDATURE ICI, et c'est le septième
      // calibrage : `.addweek .inp{width:150px}` et `.aufg-tf .inp{width:150px}`
      // faisaient accuser TOUT `.inp` de la maison, 309 cas dont presque tous
      // faux, parce que la largeur était rangée par sa dernière classe sans
      // son contexte. On garde donc le sélecteur ENTIER, comme `boden` le fait
      // déjà, et la largeur se CONFIRME par résolution sur la pile réelle.
      if (d.width && /^\d+px$/.test(d.width) && Number.parseInt(d.width, 10) >= BREITE_SCHWELLE) {
        if (!fest.has(k)) fest.set(k, []);
        fest.get(k).push({ sel: sel.trim(), wert: d.width });
      }
      // LE PLANCHER : tout `min-width` qui n'est ni 0 ni auto. On garde le
      // sélecteur ENTIER, parce qu'un plancher posé dans un contexte
      // (`.stk .drow .grow`) ne vaut pas dans un autre — leçon du 01.10, où
      // une règle plus forte reposait le défaut dans le territoire.
      if (d["min-width"] && !/^(0|auto)$/.test(d["min-width"])) {
        if (!boden.has(k)) boden.set(k, []);
        boden.get(k).push(sel.trim());
      }
    }
  });
  // On juge APRÈS avoir tout lu, sur les déclarations cumulées de chaque classe.
  for (const [k, d] of proKlasse) {
    if ((d.display === "flex" || d.display === "inline-flex")
      && /wrap/.test(d["flex-wrap"] || d["flex-flow"] || "")) reihen.add(k);
    if (d.flex === "1" || d["flex-grow"] === "1" || /^1\s/.test(d.flex || "")) wachs.add(k);
  }
  return { reihen, wachs, fest, boden };
}

// ------------------------------------------------------------
//  CE QUE LES ÉCRANS EN FONT
// ------------------------------------------------------------

const jsxDateien = (wo, aus = []) => {
  for (const n of readdirSync(wo)) {
    const p = join(wo, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") jsxDateien(p, aus); continue; }
    if (/\.jsx$/.test(n) && !n.startsWith(".")) aus.push(p);   // un fichier caché est la copie provisoire d'un banc, elle disparaît en cours de route
  }
  return aus;
};

/**
 *  DIXIEME CALIBRAGE, 01.10.2026, PRIS A LA BRANCHE DE L AGENT.
 *
 *  Cette fonction ne lisait qu un `className="..."` ecrit en toutes lettres.
 *  Tout le reste etait compte comme NON LU : 380 lignes. Pire, une rangee
 *  posee par une prop etalee (`{...drowProps(id)}`) etait INVISIBLE, si bien
 *  que la recherche du parent allait chercher une rangee plus haut et
 *  attribuait la colonne a la mauvaise. Mesure du 01.10 : cinq `.w150` de l
 *  Unterkunft rendus sous `.fns` et `.sec-h`, alors que leur vraie rangee est
 *  un `.drow` pose par un etalement, et que `.drow .w150{width:100%}` les
 *  traite deja sous 560 px. Cinq accusations, et la MEME famille d erreur que
 *  celle que j avais trouvee le matin dans l autre sens.
 *
 *  ON LIT DONC LES MOTS de chaque litteral de l expression : l union des
 *  classes que l element peut porter. Une expression sans aucun litteral
 *  (`className={x}`) reste NON LUE, jamais saine.
 */
const wort = (w) => /^[A-Za-z_][\w-]*$/.test(w);
function literale(ausdruck) {
  const aus = [];
  // les gabarits : leurs parties fixes, puis les littéraux de leurs trous
  const ohneGabarit = ausdruck.replace(/`([^`]*)`/g, (_, inhalt) => {
    aus.push(inhalt.replace(/\$\{[^}]*\}/g, " "));
    for (const t of inhalt.matchAll(/\$\{([^}]*)\}/g)) aus.push(...literale(t[1]));
    return " ";
  });
  for (const m of ohneGabarit.matchAll(/"([^"]*)"|'([^']*)'/g)) aus.push(m[1] ?? m[2]);
  return aus;
}
/** L expression entre accolades qui suit `className=`, bornée à la ligne. */
function ausdruckAb(zeile, start) {
  let tiefe = 0;
  for (let k = start; k < zeile.length; k++) {
    if (zeile[k] === "{") tiefe++;
    if (zeile[k] === "}") { tiefe--; if (tiefe === 0) return zeile.slice(start + 1, k); }
  }
  return zeile.slice(start + 1);
}
const woerterVon = (texte) => {
  const w = [...new Set(texte.flatMap((t) => String(t).split(/\s+/)).filter(wort))];
  return w.length ? w : null;
};
/** Les classes d une ligne. `quelle` (le fichier entier) sert aux props
 *  étalées, dont la définition vit ailleurs dans le fichier. */
export function klassenVon(zeile, quelle = null) {
  const m = /className=("([^"]*)"|\{)/.exec(zeile);
  if (m && m[2] !== undefined) return m[2].split(/\s+/).filter(Boolean);
  if (m) return woerterVon(literale(ausdruckAb(zeile, m.index + "className=".length)));
  // {...name(…)} ou {...name} sur une balise : la définition, dans ce fichier
  const s = /<[A-Za-z][\w.]*\b[^>]*?\{\.\.\.([A-Za-z_$][\w$]*)/.exec(zeile);
  if (!s || !quelle) return null;
  const def = new RegExp(`(?:const|let|var|function)\\s+${s[1].replace(/\$/g, "\\$")}\\b`).exec(quelle);
  if (!def) return null;
  const stueck = quelle.slice(def.index, def.index + 800);
  const texte = [...stueck.matchAll(/className:\s*("([^"]*)"|'([^']*)'|`([^`]*)`)/g)]
    .map((x) => (x[2] ?? x[3] ?? (x[4] || "").replace(/\$\{[^}]*\}/g, " ")));
  return woerterVon(texte);
}


/**
 *  ONZIEME CALIBRAGE, 01.10.2026, PRIS A LA BRANCHE DE L AGENT.
 *
 *  Cet instrument cherchait  la classe de rangee la plus proche AU-DESSUS ,
 *  dans une fenetre de quatorze lignes. Ce n est pas la meme chose qu un
 *  ANCETRE : la ligne la plus proche au-dessus est souvent un FRERE, et la
 *  colonne se trouvait alors rangee sous une rangee qui ne la contient pas.
 *  On remonte donc les lignes MOINS indentees qui ouvrent une balise, ce qui
 *  est la lecture qu un humain fait du JSX, et la cascade se resout sur la
 *  pile ENTIERE au lieu du seul couple rangee-colonne : un selecteur a trois
 *  morceaux ne se juge pas sur deux.
 *
 *  LA LIMITE EST ECRITE : la pile s arrete au FICHIER. Un ancetre pose par le
 *  composant parent n y est pas, et aucune indentation ne le dira.
 */
export function ahnenUeber(zeilen, i, quelle = null, fenster = 80) {
  const einzug = (z) => z.match(/^\s*/)[0].length;
  let cur = einzug(zeilen[i]);
  const ahnen = [];
  for (let k = i - 1; k >= 0 && k >= i - fenster && cur > 0; k--) {
    const z = zeilen[k];
    const t = z.trim();
    if (!t) continue;
    const e = einzug(z);
    if (e >= cur) continue;
    if (/^(<\/|\)|\}|\/\/|\/\*|\*)/.test(t)) continue;
    cur = e;
    if (!/<[A-Za-z]/.test(z)) continue;
    const kl = klassenVon(z, quelle);
    if (kl) ahnen.unshift({ zeile: k + 1, klassen: kl });
  }
  return ahnen;
}

/** Y a-t-il un bouton dans la rangée, autour de cette ligne ? C'est lui qui
 *  rend l'écrasement visible : un voisin large et incompressible. */
function buttonsUm(zeilen, i, fenster = 14) {
  let n = 0;
  for (let k = Math.max(0, i - fenster); k < Math.min(zeilen.length, i + fenster); k++) {
    n += (zeilen[k].match(/<button\b/g) || []).length;
  }
  return n;
}

/**
 *  LA LIGNE PORTE-T-ELLE DU TEXTE, ET LEQUEL ?
 *
 *  NEUVIÈME CALIBRAGE, 01.10.2026. Cette fonction rendait vrai dès qu'un
 *  `tt("…")` paraissait sur la ligne, OÙ QU'IL SOIT. Or il est très souvent
 *  dans un ATTRIBUT : `title=`, `placeholder=`, `aria-label=`. Mesuré sur les
 *  quatre cas que la fenêtre 1 m'a confiés, trois étaient de ceux-là :
 *   · `<span className="wm-warn" title={tt("Hinweis…")}>⚠</span>` : le contenu
 *     est UN caractère, et un caractère ne s'écrase pas en phrase verticale ;
 *   · deux `<input placeholder={tt("Grund…")}>` : un champ n'enveloppe jamais
 *     son texte, il le tronque.
 *
 *  ON NE LES RETIRE PAS DE LA LISTE POUR AUTANT, et c'est le point : un champ
 *  en `flex:1` avec `min-width:0` à côté d'un bouton SE FAIT bien écraser,
 *  c'est la faute n°2 de l'étalon. Mais il ne se répare pas comme une phrase :
 *  la phrase demande un plancher qui la laisse passer à la ligne, le champ
 *  demande un plancher qui garde son texte d'invite lisible. Deux remèdes,
 *  donc deux familles, et aucune ne disparaît.
 *
 *  ET UNE TROISIÈME RÉPONSE, posée par la fenêtre 1 le 01.10 : un élément
 *  dont le CONTENU tient en UN caractère sort des deux familles. Un
 *  pictogramme ne s'écrase pas en phrase verticale et ne tronque pas une
 *  invite : lui inventer un plancher serait une règle sans défaut. Il reste
 *  nommé au registre, mais comme SANS OBJET, pour qu'il ne revienne pas sous
 *  les yeux de la prochaine fenêtre comme une dette à payer.
 *
 *  Rend `"inhalt"` (le texte est le CONTENU), `"attribut"` (il n'est que dans
 *  un attribut), `"ohne_belang"` (le contenu tient en un signe) ou `null`.
 */
const TEXT_IN_ATTRIBUT = /(?:title|placeholder|aria-label|alt|data-l)\s*=\s*\{?\s*tt\(/;
export const textArt = (zeile) => {
  // Le texte du CONTENU : un `tt(` qui n'est pas précédé d'un nom d'attribut,
  // ou une phrase écrite en clair entre deux balises.
  const ohneAttribute = String(zeile).replace(
    /(?:title|placeholder|aria-label|alt|data-l)\s*=\s*\{?\s*tt\([^)]*\)\s*\}?/g, "");
  if (/tt\(\s*["'`]/.test(ohneAttribute) || /">[^<>{}]{12,}</.test(ohneAttribute)) return "inhalt";
  // UN LIBELLE PASSE PAR UNE VARIABLE RESTE UN LIBELLE. Mesure du 02.10 :
  // `<div className="mainbar-t" title={tt(label)}>{tt(label)}</div>` etait
  // range parmi les CHAMPS, parce que le seul `tt(` litteral etait dans
  // l attribut et que celui du CONTENU porte une variable. C est pourtant un
  // titre : il enveloppe, il s ecrit a la verticale quand on l ecrase, et il
  // se repare comme une phrase et non comme un champ.
  if (/>\s*\{\s*tt\s*\(/.test(ohneAttribute)) return "inhalt";
  // LE CONTENU TIENT-IL EN UN SIGNE ? On le lit entre la fin de la balise
  // ouvrante et la fermeture, sur la ligne même. Les points de code se
  // comptent par l'itérateur : un pictogramme vaut souvent deux unités UTF-16,
  // et `length` en ferait deux caractères.
  const inhalt = /<[a-zA-Z][^<>]*>([^<>{}]*)<\//.exec(String(zeile));
  if (inhalt && [...inhalt[1].trim()].length <= 1) return "ohne_belang";
  if (TEXT_IN_ATTRIBUT.test(zeile)) return "attribut";
  return null;
};

/**
 *  LE PLANCHER SE RÉSOUT DANS LA CASCADE, ET L ABSENCE N EST PAS UN DÉFAUT.
 *
 *  Calibrage du 01.10, et c est le plus important des quatre : une colonne
 *  sans `min-width` déclaré n a PAS de défaut, parce que la valeur par défaut
 *  de CSS est `auto`, c est-à-dire la largeur du contenu minimal — un bouton
 *  ne descend donc jamais sous son libellé. Le défaut de la capture venait
 *  d un `min-width:0` ÉCRIT, qui retire ce plancher naturel.
 *
 *  En comptant l absence comme un manque, cet instrument accusait des boutons
 *  (`.btn-ghost`) qui ne s écrasent pas : 27 cas sur un seul fichier, tous
 *  faux. On résout donc la valeur GAGNANTE pour la pile [rangée, colonne], et
 *  on ne retient que le zéro explicite.
 */
/** UNE MARQUE PAR RESOLVEUR. Les trois caches ci-dessous sont rangés par
 *  rangée, colonne et largeur. Tant qu'une seule feuille est en jeu, cela
 *  suffit ; dès qu'un banc fabrique une feuille témoin, deux feuilles
 *  différentes partagent la même entrée et la seconde lit la réponse de la
 *  première. Mesuré le 01.10 : un témoin fabriqué rendait « 150px » pour une
 *  feuille où la largeur était posée dans un AUTRE contexte, et le banc
 *  concluait que l'instrument était resté aveugle. Chaque résolveur porte
 *  donc son numéro, et il entre dans la clé. */
const MARKEN = new WeakMap();
let MARKE_ZAEHLER = 0;
const marke = (R) => {
  if (!MARKEN.has(R)) MARKEN.set(R, ++MARKE_ZAEHLER);
  return MARKEN.get(R);
};

/**
 *  UNE SEULE RESOLUTION PAR ELEMENT, ET SEULEMENT QUAND ELLE PEUT CHANGER LA
 *  REPONSE. Huitieme calibrage, 01.10.2026, demande par la fenetre 1 : le
 *  balayage mettait 148 secondes sur la feuille fusionnee, trop pour la
 *  chaine. Deux gaspillages, et aucun des deux ne touche au resultat :
 *
 *   . TROIS RESOLUTIONS LA OU UNE SUFFIT. Le plancher, la poussee et la
 *     largeur se lisaient chacun par un appel a `rechnen`, qui parcourt la
 *     feuille entiere a chaque fois. Un element n a qu UNE cascade : on la
 *     calcule une fois et on y lit les trois proprietes.
 *   . ON RESOLVAIT AVANT DE SAVOIR SI LA LIGNE POUVAIT COMPTER. Un cas
 *     `ohne_boden` exige du TEXTE sur la ligne et un BOUTON dans la rangee ;
 *     ces deux conditions se lisent par une expression reguliere. On les
 *     verifie d abord, et la resolution ne sert plus qu aux lignes qui
 *     peuvent encore devenir un cas.
 *
 *  LA REPONSE EST DONC LA MEME, A LA LIGNE PRES, et le banc le verifie : un
 *  calcul qu on ne fait pas parce que son resultat ne peut rien changer n est
 *  pas une mesure perdue.
 *
 *  ET LA CASCADE SE MEMORISE PAR (feuille, rangee, classes, largeur). La
 *  marque du resolveur est dans la cle depuis que les bancs fabriquent des
 *  feuilles temoins : sans elle, deux feuilles partagent une reponse.
 */
const MESS_CACHE = new Map();
function messen(R, pile, breite = 375) {
  // `pile` : la suite des listes de classes, des ancetres vers l element.
  const stufen = pile.map((x) => (Array.isArray(x) ? x : [x]));
  const schluessel = `${marke(R)}|${stufen.map((x) => x.join(".")).join(">")}|${breite}`;
  if (MESS_CACHE.has(schluessel)) return MESS_CACHE.get(schluessel);
  // TOUTES LES CLASSES DE L ELEMENT, ensemble : un element n a qu UN
  // `min-width`, resolu sur sa pile entiere. En resolvant classe par classe,
  // cet instrument accusait un element `class="sec-t no-print"` par sa classe
  // utilitaire alors que l autre lui donnait son plancher (cinquieme
  // calibrage).
  const m = R.rechnen(stufen.map((classes, k) => ({
    tag: k === stufen.length - 1 ? "span" : "div", classes, attrs: {},
  })), { breite });

  // LE PLANCHER : le ZERO EXPLICITE, jamais l absence. Une colonne sans
  // `min-width` declare n a pas de defaut, parce que la valeur par defaut de
  // CSS est `auto`, c est-a-dire la largeur du contenu minimal.
  const min = m.get("min-width");
  const bodenNull = !!min && String(min.wert).trim() === "0";

  // LA POUSSEE, confirmee sur la pile : le vocabulaire range `flex:1` par la
  // derniere classe du selecteur, sans son contexte, et `.no-print` comme
  // `.inp` y entraient par des regles d ecrans particuliers (septieme
  // calibrage, qui faisait accuser un BOUTON d etre une colonne de texte).
  const g = m.get("flex-grow"), f = m.get("flex");
  const grow = g ? String(g.wert).trim() : (f ? String(f.wert).trim().split(/\s+/)[0] : null);
  const waechst = grow !== null && Number.parseFloat(grow) >= 1;

  // LA LARGEUR FIXE, confirmee de meme : `.addweek .inp{width:150px}` faisait
  // accuser tout `.inp` de la maison, 309 cas dont presque tous faux.
  const w = m.get("width");
  const v = w ? String(w.wert).trim() : null;
  const feste = v && /^\d+px$/.test(v) && Number.parseInt(v, 10) >= BREITE_SCHWELLE ? v : null;

  const r = { bodenNull, waechst, feste };
  MESS_CACHE.set(schluessel, r);
  return r;
}

function balayage({ reihen, wachs, fest }, R) {
  const faelle = [];
  let gelesen = 0;
  for (const p of jsxDateien(SRC)) {
    gelesen++;
    const rel = relative(RACINE, p).replace(/\\/g, "/");
    // Le fichier ENTIER, et pas seulement ses lignes : une prop etalee a sa
    // definition ailleurs dans le fichier, et sans elle la rangee reste
    // invisible.
    const quelle = readFileSync(p, "utf8");
    const zeilen = quelle.split(String.fromCharCode(10));
    for (let i = 0; i < zeilen.length; i++) {
      const z = zeilen[i];
      const kl = klassenVon(z, quelle);
      if (!kl) {
        // UNE CLASSE CALCULÉE N'EST PAS UNE CLASSE SAINE : on la compte comme
        // non lue, jamais comme verte.
        if (/className=\{/.test(z) && /<(div|span|p)\b/.test(z)) {
          faelle.push({ art: "nicht_gelesen", datei: rel, zeile: i + 1, text: z.trim().slice(0, 90) });
        }
        continue;
      }
      // LA PILE DECIDE, et le vocabulaire ne fait que trier. La rangee est
      // l ancetre REEL le plus proche qui porte une classe de rangee.
      const ahnen = ahnenUeber(zeilen, i, quelle);
      const echt = [...ahnen].reverse().find((a) => a.klassen.some((c) => reihen.has(c)));
      if (!echt) continue;
      const reihe = { klasse: echt.klassen.find((c) => reihen.has(c)), zeile: echt.zeile };
      const pile = [...ahnen.map((a) => a.klassen), kl];

      // ① la colonne qui pousse, sans plancher, à côté d'un bouton
      // UN ÉLÉMENT PORTE PLUSIEURS CLASSES, et il suffit que L UNE d elles
      // pose le plancher. Mesuré le 01.10 en calibrant : la ligne de la
      // capture porte `className="fns grow"`, les deux poussent, et seule
      // `grow` a reçu le plancher — en ne regardant que la première, cet
      // instrument accusait la ligne qui venait d être réparée. Un outil qui
      // accuse une correction est pire qu un outil muet.
      const wachsende = kl.filter((c) => wachs.has(c));
      const starr = kl.find((c) => fest.has(c));

      // CE QUI SE LIT SANS RÉSOUDRE SE LIT D ABORD. Un cas `ohne_boden` exige
      // du TEXTE sur la ligne et un BOUTON dans la rangée : deux expressions
      // régulières. Tant qu'elles ne sont pas satisfaites, aucune cascade ne
      // peut faire naître un cas, et la résoudre serait du temps jeté.
      const art = wachsende.length > 0 ? textArt(z) : null;
      const knoepfe = art ? buttonsUm(zeilen, i) : 0;
      const brauchtMessung = (art && knoepfe > 0) || !!starr;
      const mass = brauchtMessung ? messen(R, pile) : null;

      // ① la colonne qui pousse, sans plancher, à côté d'un bouton. Une PHRASE
      // et un CHAMP se rangent à part : ils ne se réparent pas pareil.
      if (art && knoepfe > 0 && mass.waechst && mass.bodenNull) {
        const familie = art === "inhalt" ? "ohne_boden"
          : art === "attribut" ? "feld_ohne_boden" : "ohne_belang";
        faelle.push({ art: familie, datei: rel, zeile: i + 1, reihe: reihe.klasse,
          spalte: wachsende[0], knoepfe, text: z.trim().slice(0, 90),
          ...(familie === "ohne_belang"
            ? { urteil: "sans objet : le contenu tient en un signe, il ne s ecrase pas" }
            : {}) });
      }

      // ② la largeur fixe dans une rangée
      if (starr && mass && mass.feste) {
        faelle.push({ art: "feste_breite", datei: rel, zeile: i + 1, reihe: reihe.klasse,
          spalte: starr, breite: mass.feste, text: z.trim().slice(0, 90) });
      }
      // LA MÊME MESURE POUR UNE LARGEUR ÉCRITE À LA MAIN. Sans le seuil, cet
      // instrument comptait 308 cas dont la plupart étaient des champs de
      // 60 ou 90 px qui ne poussent personne : un bruit qui aurait fait
      // fermer la liste sans la lire.
      const inline = /style=\{\{[^}]*width:\s*["']?(\d+)/.exec(z);
      if (inline && Number.parseInt(inline[1], 10) >= BREITE_SCHWELLE) {
        faelle.push({ art: "feste_breite", datei: rel, zeile: i + 1, reihe: reihe.klasse,
          spalte: "(style)", breite: inline[1] + "px", text: z.trim().slice(0, 90) });
      }
    }
  }
  faelle.gelesen = gelesen;
  return faelle;
}

/** LE TEMOIN FABRIQUE. Un banc qui prouve que cet instrument voit encore en
 *  s appuyant sur les defauts RESTANTS de l app devient rouge le jour ou on
 *  les repare : il recompenserait l immobilisme. On expose donc le critere
 *  lui-meme, pour qu un banc lui fabrique un cas et verifie les deux sens. */
export function pruefen(cssTexte, reihe, klassen) {
  const v = vokabular(cssTexte);
  const R = resolveur(cssTexte);
  const m = messen(R, [[reihe], klassen]);
  return {
    istReihe: v.reihen.has(reihe),
    kandidatWaechst: klassen.some((c) => v.wachs.has(c)),
    waechst: m.waechst,
    bodenNull: m.bodenNull,
    feste: m.feste,
  };
}

export async function flexZeilen() {
  const css = await feuille();
  const v = vokabular(css);
  const faelle = balayage(v, resolveur(css));
  const je = (art) => faelle.filter((f) => f.art === art);
  const proDatei = {};
  for (const f of faelle) {
    // Ni le non-lu ni le SANS OBJET n'entrent dans la dette : le premier n'est
    // pas une mesure, le second n'est pas un defaut.
    if (f.art === "nicht_gelesen" || f.art === "ohne_belang") continue;
    proDatei[f.datei] = (proDatei[f.datei] || 0) + 1;
  }
  return {
    erzeugtAm: new Date().toISOString(),
    quelle: "scripts/v10/gardes/flex-zeilen-sweep.mjs",
    vokabular: { reihen: v.reihen.size, wachsend: v.wachs.size, festeBreiten: v.fest.size },
    summe: { ohneBoden: je("ohne_boden").length, feldOhneBoden: je("feld_ohne_boden").length,
      ohneBelang: je("ohne_belang").length, festeBreite: je("feste_breite").length,
      nichtGelesen: je("nicht_gelesen").length, dateien: Object.keys(proDatei).length,
      // LES FICHIERS LUS, et non ceux qui sont accuses : le second tombe quand
      // on repare, et un banc qui l exige haut recompenserait l immobilisme.
      gelesene: faelle.gelesen },
    proDatei,
    faelle: faelle.filter((f) => f.art !== "nicht_gelesen"),
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const r = await flexZeilen();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(r, null, 1));
  } else if (process.argv.includes("--liste")) {
    for (const f of r.faelle) {
      console.log(`${f.art.padEnd(13)} ${f.datei}:${f.zeile}  rangée .${f.reihe}  ${f.spalte ? "." + f.spalte : ""}`
        + (f.knoepfe ? `  (${f.knoepfe} bouton(s))` : "") + (f.breite ? `  ${f.breite}` : ""));
    }
    console.log(JSON.stringify(r.summe));
  } else {
    console.log(JSON.stringify({ vokabular: r.vokabular, summe: r.summe }, null, 1));
    const pires = Object.entries(r.proDatei).sort((a, b) => b[1] - a[1]).slice(0, 10);
    for (const [d, n] of pires) console.log(String(n).padStart(4) + "  " + d);
  }
}
