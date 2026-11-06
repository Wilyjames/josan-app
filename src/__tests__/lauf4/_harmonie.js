// ============================================================
//  LAUF 4 · PHASE D — L'INSTRUMENT DES CORRECTIONS D'HARMONIE.
//
//  M3 mesure tous les écrans au navigateur sur la copie figée (375, 768,
//  1366, 2560) et pousse ses défauts par paquets. Ce fichier est ce avec
//  quoi je les corrige : il ne mesure rien à l'écran, il PROUVE qu'une
//  correction de feuille a bien eu lieu DANS LA CASCADE, et qu'elle a
//  corrigé la règle au lieu de la recouvrir.
//
//  POURQUOI IL NE PORTE PAS SON PROPRE RÉSOLVEUR. La maison en a déjà un,
//  hors ligne et bâti sur un VRAI analyseur (`src/__tests__/_kaskade.js`,
//  postcss) : fondre des couches de CSS à coups d'expressions régulières
//  donne des réponses qui ont l'air justes et qui sont fausses. Un second
//  moteur divergerait du premier au premier sélecteur exotique. On s'appuie
//  donc sur celui-là, et on n'ajoute QUE ce qu'il n'a pas : la comparaison
//  de DEUX états de la feuille, et le verdict « corrigé ou recouvert ».
//
//  POURQUOI LA FEUILLE D'AVANT S'ÉVALUE ET NE SE LIT PAS. `src/styles.js`
//  est un GABARIT : `css` est un littéral de patron truffé de `${...}` qui
//  vont chercher les jetons (`C`, `FS_SKALA`, `SEITE_SKALA`). Lire le
//  fichier comme du texte donnerait des `var(--x)` là où il y a une
//  couleur, et des `${…}` là où il y a un nombre. On écrit donc la version
//  d'avant dans un dossier à part et on l'IMPORTE — avec chacun des
//  modules qu'elle importait À L'ANCRE (voir `feuilleVon`).
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE À M3. Le pixel : si un texte TIENT
//  dans sa boîte, si une colonne déborde vraiment, si un sticky glisse. Un
//  banc n'est pas un navigateur. Il prouve qu'une propriété a changé de
//  valeur et par quel sélecteur — pas que l'écran en est guéri.
// ============================================================
import { gleichNachPalette } from "./_palette-v32.js";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, posix } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveur, spezifitaet } from "../_kaskade.js";

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, "..", "..", "..");

// ------------------------------------------------------------
//  LES DEUX FEUILLES.
// ------------------------------------------------------------
const CACHE = new Map();

// 06.11.2026 — LA FEUILLE D'AVANT EST CELLE DE L'ANCRE, MODULES COMPRIS.
// `styles.js` n'est plus un fichier seul : il importe `./styles/tokens.js`,
// `./styles/tablet.js`, `./styles/qualitaet.js` (et par lui `./refonte/…`),
// `./styles/signatur-quer.js`… Ne recopier que `styles.js` et ne réécrire que
// l'import des jetons faisait échouer l'import dès la première de ces
// feuilles (« Cannot find module …/styles/tablet.js ») : le juge rendait
// NON_JUGEABLE pour toute ancre récente. Et les jetons venaient de l'ARBRE DE
// TRAVAIL : la feuille « d'avant » portait la palette d'aujourd'hui.
// On reconstruit donc, dans un dossier temporaire, l'arbre `src/` de l'ancre
// tel qu'il était — `styles.js` et chaque module qu'il importe de proche en
// proche, chacun lu par `git show <ancre>:<chemin>` d'après les imports de
// l'ANCRE elle-même — puis on importe la copie de `styles.js`.
const IMPORTS = /(?:\bimport|\bexport)\s*(?:[\w*{}\s,$]*?\s*from\s*)?["']([^"']+)["']/g;

/** Les spécificateurs relatifs qu'un module importe (statiques). */
export function importsRelatifs(source) {
  const out = new Set();
  for (const m of String(source).matchAll(IMPORTS)) {
    if (m[1].startsWith("./") || m[1].startsWith("../")) out.add(m[1]);
  }
  return [...out];
}

// 06.11.2026 (tour 2) — CE QUE LES BANCS DE L'OUTIL PEUVENT VOIR. Le cache
// rend des chaînes : deux constructions de la même ancre donnent deux chaînes
// ÉGALES, et `toBe` ne sait pas les distinguer. On compte donc ce qui se
// passe vraiment (constructions, `git show`), on garde la trace des dossiers
// temporaires créés, et un crochet `avantImport(dossier)` permet de regarder
// la copie juste avant qu'elle ne s'évalue. Rien de tout cela ne change le
// résultat ; les compteurs ne font que monter.
export const SONDE = { constructions: 0, gitShow: 0, dossiers: [], avantImport: null };

function gitShow(ref, chemin) {
  SONDE.gitShow++;
  try {
    return execFileSync("git", ["show", `${ref}:${chemin}`], {
      cwd: RACINE, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
      // Le « fatal: invalid object name » de git n'est pas une panne : c'est
      // la réponse à la question. On le tait pour que la sortie d'un banc
      // reste lisible — l'absence est rendue par `null`, pas par du bruit.
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}

const DOSSIERS = new Set();
let nettoyageArme = false;
function dossierTemporaire() {
  const d = mkdtempSync(join(tmpdir(), "harmonie-"));
  DOSSIERS.add(d);
  SONDE.dossiers.push(d);
  if (!nettoyageArme) {
    nettoyageArme = true;
    process.once("exit", () => { for (const x of DOSSIERS) { try { rmSync(x, { recursive: true, force: true }); } catch { /* rien */ } } });
  }
  return d;
}
function effacer(d) {
  try { rmSync(d, { recursive: true, force: true }); } catch { /* rien */ }
  DOSSIERS.delete(d);
}

/** Copie dans `dossier` le module `chemin` de `ref` et tout ce qu'il importe
 *  en relatif, de proche en proche, chacun lu À L'ANCRE. Rend la liste des
 *  chemins copiés, ou `null` si `chemin` n'existe pas à `ref`. */
export function arbreDeLAncre(ref, chemin, dossier) {
  const racine = posix.normalize(chemin);
  const vus = new Set(), copies = [];
  const file = [racine];
  while (file.length) {
    const c = file.shift();
    if (vus.has(c)) continue;
    vus.add(c);
    const brut = gitShow(ref, c);
    if (brut === null) {
      if (c === racine) return null;
      // Un import introuvable à l'ancre : on ne l'invente pas (et surtout on
      // ne le prend pas dans l'arbre de travail). Si c'est un vrai import,
      // l'évaluation échouera en le nommant.
      continue;
    }
    const cible = join(dossier, ...c.split("/"));
    mkdirSync(dirname(cible), { recursive: true });
    writeFileSync(cible, brut);
    copies.push(c);
    for (const spec of importsRelatifs(brut)) {
      file.push(posix.normalize(posix.join(posix.dirname(c), spec)));
    }
  }
  return copies;
}

/** La feuille de style telle qu'elle était à une révision git donnée.
 *
 *  `ref` est n'importe quoi que git résout (« HEAD », « HEAD~1 »,
 *  « c819fb750^ », un nom de branche). Le résultat est mis en cache — ÉCHEC
 *  COMPRIS : le parse de vingt mille lignes coûte, un banc en demande
 *  plusieurs, et une ancre qui ne s'évalue pas ne s'évaluera pas mieux au
 *  second appel (ni ne doit laisser un dossier temporaire de plus).
 *
 *  Rend `null` quand la révision n'existe pas — `null`, et non une feuille
 *  vide, qui ferait dire au banc que toutes les règles ont disparu. Lève
 *  (toujours la même erreur) quand la feuille existe mais ne s'évalue pas. */
export async function feuilleVon(ref, chemin = "src/styles.js") {
  const cle = `${ref}::${chemin}`;
  if (!CACHE.has(cle)) CACHE.set(cle, construireFeuille(ref, chemin));
  const r = await CACHE.get(cle);
  if (r && r.erreur) throw r.erreur;
  return r;
}

async function construireFeuille(ref, chemin) {
  SONDE.constructions++;
  // Chaque ancre a son propre dossier, donc ses propres URL : deux versions
  // ne se partagent pas le cache d'ESM.
  const dossier = dossierTemporaire();
  try {
    const copies = arbreDeLAncre(ref, chemin, dossier);
    if (copies === null) return null;
    // La maison est en `"type": "module"` : la copie doit l'être aussi, sinon
    // node lirait ces `.js` comme du CommonJS.
    writeFileSync(join(dossier, "package.json"), '{ "type": "module" }\n');
    if (typeof SONDE.avantImport === "function") SONDE.avantImport(dossier);
    const mod = await import(pathToFileURL(join(dossier, ...posix.normalize(chemin).split("/"))).href);
    return String(mod.css || "");
  } catch (e) {
    return { erreur: new Error(`la feuille de « ${ref} » ne s'évalue pas : ${String((e && e.message) || e).slice(0, 300)}`) };
  } finally {
    // Tout est évalué (ou a échoué) : les modules vivent dans le cache
    // d'ESM, les fichiers ne servent plus.
    effacer(dossier);
  }
}

/** La feuille de l'ARBRE DE TRAVAIL — celle que mes corrections touchent. */
export async function feuilleJetzt(chemin = "src/styles.js") {
  const cle = `ARBEIT::${chemin}`;
  if (CACHE.has(cle)) return CACHE.get(cle);
  const abs = join(RACINE, chemin);
  if (!existsSync(abs)) { CACHE.set(cle, null); return null; }
  const mod = await import(`${pathToFileURL(abs).href}?t=${Date.now()}`);
  const out = String(mod.css || "");
  CACHE.set(cle, out);
  return out;
}

// ------------------------------------------------------------
//  L'ÉLÉMENT, ET SA PILE D'ANCÊTRES.
//  Mêmes formes que les bancs de design de la maison (p1.schirme-premium),
//  pour qu'une mesure se relise d'un banc à l'autre sans traduction.
// ------------------------------------------------------------
export const HTML = { tag: "html", classes: [], attrs: {} };
export const HTML_DUNKEL = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
export const INHALT = { tag: "main", classes: ["content"], attrs: {} };

export const el = (tag, classes = [], etat = [], attrs = {}) => ({ tag, classes, attrs, etat });

/** La pile d'un élément sous la coque de l'app, dans le thème demandé. */
export const pile = (thema, ...els) => [thema === "dunkel" ? HTML_DUNKEL : HTML, INHALT, ...els];

/** Les quatre largeurs que M3 mesure. Un banc qui en choisit d'autres
 *  mesure un autre monde que celui du rapport. */
export const BREITEN = [375, 768, 1366, 2560];

// ------------------------------------------------------------
//  AVANT / APRÈS — ET LE VERDICT « CORRIGÉ OU RECOUVERT ».
// ------------------------------------------------------------
/**
 *  Pour chaque propriété demandée : sa valeur gagnante et le sélecteur qui
 *  l'a emportée, AVANT et APRÈS.
 *
 *    await avantApres({ pile: pile("hell", el("span", ["ja-pille"])),
 *                       props: ["white-space", "flex"],
 *                       ctx: { breite: 375 }, ref: "HEAD" })
 *
 *  `ref` est l'état d'AVANT (par défaut `HEAD` : ce qui est commité, donc
 *  l'état d'avant mes corrections non commitées). L'APRÈS est l'arbre de
 *  travail, ou une seconde révision par `refNachher` — ce qui permet de
 *  CALIBRER l'instrument sur une correction déjà faite dans l'histoire.
 */
export async function avantApres({ pile: p, props, ctx = {}, ref, refNachher = null, kontrast = null }) {
  // 12.10.2026 — UNE ANCRE MOUVANTE N'EST PAS UNE ANCRE. `ref` valait
  // « HEAD » par défaut : une preuve écrite ainsi passe avant le commit, et
  // se casse AU commit, parce que HEAD devient alors la révision qui PORTE
  // la correction — le banc compare la correction à elle-même. Payé sur la
  // première correction de la phase D (le champ de date), relevé par la
  // coordination. L'ancre est donc obligatoire, figée, et nommée dans le
  // banc : c'est le parent du commit qui corrige.
  if (!ref) {
    throw new Error("avantApres : `ref` est obligatoire — ancre la preuve à un "
      + "commit FIGÉ (le parent de la correction), jamais à HEAD.");
  }
  if (/^head$/i.test(String(ref).trim())) {
    throw new Error("avantApres : « HEAD » n'est pas une ancre — il bouge au "
      + "commit et la preuve se compare alors à elle-même. Nomme le SHA.");
  }
  const vorherCss = await feuilleVon(ref);
  const nachherCss = refNachher ? await feuilleVon(refNachher) : await feuilleJetzt();
  if (vorherCss === null) throw new Error(`la feuille d'avant est introuvable à « ${ref} »`);
  if (nachherCss === null) throw new Error("la feuille d'après est introuvable");
  const thema = ctx.thema || "hell";
  const A = resolveur(vorherCss), B = resolveur(nachherCss);
  const ma = A.rechnen(p, { thema, ...ctx }), mb = B.rechnen(p, { thema, ...ctx });
  return props.map((prop) => {
    const vorher = { wert: A.wert(ma, prop, thema), durch: A.durch(ma, prop) };
    const nachher = { wert: B.wert(mb, prop, thema), durch: B.durch(mb, prop) };
    return {
      prop, vorher, nachher,
      // 05.11.2026 — la palette canvas v32 validée par Wilfrid remplace les
      // couleurs de la maison : une couleur d'avant devenue sa sœur validée
      // (table _palette-v32.js) ne compte pas comme un changement. Seule la
      // comparaison au travail courant est concernée. C'est une question
      // « la règle a-t-elle bougé ? » — PAS « le défaut de contraste est-il
      // guéri ? » : une sœur de palette peut changer le rapport (#8F7434 →
      // #8A6A1F passe de 4,45:1 à 5,05:1 sur blanc). Celle-là se lit dans
      // `kontrast` ci-dessous, sur le rapport mesuré, jamais sur l'égalité
      // modulo palette.
      geaendert: refNachher ? vorher.wert !== nachher.wert
        : !gleichNachPalette(vorher.wert, nachher.wert),
      // 06.11.2026 — LE CONTRASTE SE JUGE AU RAPPORT. Demandé par `kontrast`
      // ({ fond, seuil, couleurMesuree }) et pour `color` seulement.
      kontrast: kontrast && prop === "color" ? kontrastLigne(vorher.wert, nachher.wert, kontrast) : null,
      // LE VERDICT QUI COMPTE. Une valeur peut changer de deux façons : la
      // règle qui la portait a été RÉÉCRITE (même sélecteur gagnant), ou
      // une règle PLUS SPÉCIFIQUE est venue par-dessus. La seconde laisse
      // l'ancienne valeur vivante partout où le nouveau sélecteur ne matche
      // pas : c'est un pansement, pas une correction. Le banc doit pouvoir
      // le refuser — « recouvrir une règle n'est pas la corriger ».
      recouvrung: recouvrement(vorher.durch, nachher.durch),
    };
  });
}

// ------------------------------------------------------------
//  LE CONTRASTE, JUGÉ AU RAPPORT (06.11.2026).
//
//  Un défaut de contraste est guéri quand le rapport texte/fond APRÈS atteint
//  le seuil — pas quand la valeur « reste la même modulo palette ». Relevé en
//  revue : `span.ef-schicht` passait de #8F7434 (4,45:1, mesuré au J0 contre
//  4,5) à #8A6A1F (5,05:1) par la seule palette v32, et l'égalité de palette
//  le classait TOUJOURS_PRESENT alors que le défaut n'existe plus.
//
//  LE FOND. Le fond déclaré d'un texte est presque toujours transparent ; le
//  vrai est celui qu'a PEINT le navigateur au J0. On ne le devine pas : on le
//  déduit de la mesure elle-même — la couleur du texte et le rapport mesurés
//  fixent la luminance du fond (`fondDepuisMesure`). Et l'on ne juge au
//  rapport que si la feuille d'AVANT reproduit le défaut mesuré : même
//  couleur que celle mesurée, rapport sous le seuil (`reproduit`). Sinon
//  l'instrument ne sait pas de quel texte il parle, et il le dit.
// ------------------------------------------------------------
const NOMMEES = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0] };

/** `{ r, g, b, a }` (r,g,b sur 0..255) d'une couleur CSS simple, sinon `null`. */
export function farbe(wert) {
  if (wert && typeof wert === "object" && "r" in wert) return { a: 1, ...wert };
  const s = String(wert ?? "").trim().toLowerCase();
  if (NOMMEES[s]) { const [r, g, b, a] = NOMMEES[s]; return { r, g, b, a }; }
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (m) {
    const v = m[1].split(/[\s,/]+/).filter(Boolean)
      .map((x) => (x.endsWith("%") ? Number(x.slice(0, -1)) / 100 : Number(x)));
    if (v.length < 3 || v.some((x) => Number.isNaN(x))) return null;
    return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
  }
  return null;
}

const lin = (x) => { const v = x / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const delin = (l) => 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055);
const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const ueber = (t, f) => (t.a >= 1 ? t : { r: t.r * t.a + f.r * (1 - t.a), g: t.g * t.a + f.g * (1 - t.a), b: t.b * t.a + f.b * (1 - t.a), a: 1 });

/** Rapport WCAG d'un texte (alpha composé sur le fond) contre un fond opaque. */
export function verhaeltnis(text, fond) {
  const t = farbe(text), f = farbe(fond);
  if (!t || !f) return null;
  const x = lum(ueber(t, f)), y = lum(f);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const hexVon = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const gleicheFarbe = (a, b) => {
  const x = farbe(a), y = farbe(b);
  return !!x && !!y && ["r", "g", "b"].every((k) => Math.abs(x[k] - y[k]) <= 1) && Math.abs(x.a - y.a) <= 0.02;
};

/** Le fond qui donne, avec la couleur de texte mesurée, le rapport mesuré.
 *  Un fond mesuré opaque et cohérent avec le rapport est pris tel quel ;
 *  sinon un gris de la luminance que le rapport impose (plus clair que le
 *  texte en clair, plus sombre en sombre, quand les deux sont possibles). */
export function fondDepuisMesure({ couleur, ratio, fond = null, thema = "hell" } = {}) {
  const t = farbe(couleur), r = Number(ratio);
  const f = farbe(fond);
  if (f && f.a >= 0.99 && t && r > 0 && Math.abs(verhaeltnis(t, f) - r) <= 0.06) return { r: f.r, g: f.g, b: f.b, a: 1 };
  if (!t || !(r >= 1)) return null;
  const lt = lum(ueber(t, { r: 255, g: 255, b: 255, a: 1 }));
  const hell = r * (lt + 0.05) - 0.05, dunkel = (lt + 0.05) / r - 0.05;
  // Le rapport mesuré est ARRONDI au centième : contre un blanc pur, il
  // donne une luminance un rien au-delà de 1 (#B0893C, 3,24:1 → 1,004). Une
  // marge de 0,02 la ramène au blanc au lieu de basculer vers le fond sombre.
  const ok = (l) => l >= -0.02 && l <= 1.02;
  const [prefere, autre] = thema === "dunkel" ? [dunkel, hell] : [hell, dunkel];
  const l = ok(prefere) ? prefere : ok(autre) ? autre : null;
  if (l === null) return null;
  const v = delin(Math.min(1, Math.max(0, l)));
  return { r: v, g: v, b: v, a: 1 };
}

/** Le contraste d'une ligne avant/après contre un même fond. */
export function kontrastLigne(vorherWert, nachherWert, { fond, seuil = 4.5, couleurMesuree = null } = {}) {
  const f = farbe(fond);
  if (!f || f.a < 0.99) return { fond: fond ?? null, seuil, vorher: null, nachher: null, reproduit: false, behoben: null, grund: "fond illisible ou transparent" };
  const rv = verhaeltnis(vorherWert, f), rn = verhaeltnis(nachherWert, f);
  const memeTexte = couleurMesuree == null || gleicheFarbe(vorherWert, couleurMesuree);
  const rund = (x) => (x == null ? null : Math.round(x * 100) / 100);
  return {
    fond: hexVon(f), seuil,
    vorher: rund(rv), nachher: rund(rn),
    reproduit: rv !== null && rv < seuil && memeTexte,
    behoben: rn === null ? null : rn >= seuil,
    grund: rv === null || rn === null ? "couleur non lisible (var, color-mix, mot-clé…)"
      : !memeTexte ? "la feuille d'avant ne rend pas la couleur mesurée au J0"
        : rv >= seuil ? "la feuille d'avant ne reproduit pas le défaut contre ce fond" : null,
  };
}

/**
 *  Le verdict d'un groupe, à partir de ses lignes par thème
 *  ({ erreur?, avant, apres, change, recouvrement, kontrast? }) :
 *  NON_JUGEABLE, RECOUVERT, CORRIGE ou TOUJOURS_PRESENT.
 *
 *  Les thèmes où le contraste est jugeable (la feuille d'avant reproduit le
 *  défaut mesuré) se jugent AU RAPPORT : CORRIGE si chacun atteint le seuil,
 *  TOUJOURS_PRESENT sinon — qu'une palette ait passé par là ou non. Les
 *  autres gardent l'ancienne règle : la valeur a-t-elle bougé.
 */
export function verdictDuGroupe(parTheme) {
  const lisibles = (parTheme || []).filter((x) => !x.erreur);
  // UNE ABSENCE DE VALEUR N'EST PAS UNE VALEUR INCHANGÉE (null → null).
  const avecValeur = lisibles.filter((x) => x.avant != null || x.apres != null);
  if (!avecValeur.length) return "NON_JUGEABLE";
  if (avecValeur.some((x) => x.recouvrement)) return "RECOUVERT";
  const auRapport = avecValeur.filter((x) => x.kontrast && x.kontrast.reproduit && x.kontrast.behoben !== null);
  if (auRapport.length) return auRapport.every((x) => x.kontrast.behoben) ? "CORRIGE" : "TOUJOURS_PRESENT";
  return avecValeur.some((x) => x.change) ? "CORRIGE" : "TOUJOURS_PRESENT";
}

/** `null` si la même règle a été réécrite ; sinon ce qui a changé de main. */
export function recouvrement(durchVorher, durchNachher) {
  if (!durchVorher || !durchNachher) return null;
  if (durchVorher === durchNachher) return null;
  const a = spezifitaet(durchVorher), b = spezifitaet(durchNachher);
  const plusFort = vergleich(b, a) > 0;
  return { vorher: durchVorher, nachher: durchNachher, plusSpezifisch: plusFort };
}

function vergleich(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const d = (a[i] || 0) - (b[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

// ------------------------------------------------------------
//  OÙ VIT VRAIMENT LA RÈGLE QU'ON VEUT CORRIGER.
//
//  Mesure du 12.10, sur la feuille d'aujourd'hui : `.ja-pille` est déclarée
//  TROIS fois hors @media, et c'est la dernière qui emporte `padding`,
//  `background`, `color`, `font-size` et `font-weight`. Corriger la première
//  — celle que montre un `grep` — ne changerait donc rien à l'écran, et le
//  banc d'après serait vert sur une correction morte.
//
//  D'où cette fonction : avant de toucher une règle, savoir combien de fois
//  elle est écrite, où, et laquelle gagne la propriété visée.
// ------------------------------------------------------------
/** Toutes les déclarations d'un sélecteur dans une feuille, dans l'ordre.
 *
 *  UN SÉLECTEUR À LA FOIS, PAS UNE LISTE GROUPÉE. Une règle qui vise
 *  « .a,.b » est trouvée en demandant « .a » OU « .b », jamais la chaîne
 *  entière avec sa virgule : la comparaison porte sur chaque sélecteur de la
 *  règle, un par un. Oublié deux fois le 12.10, et chaque fois le banc a
 *  rendu zéro déclaration pour une règle qui existait — un faux rouge que
 *  j'ai d'abord cru vrai. */
export async function vorkommen(sel, { ref = null } = {}) {
  const css = ref ? await feuilleVon(ref) : await feuilleJetzt();
  if (css === null) return null;
  const R = resolveur(css);
  const cible = String(sel).replace(/\s+/g, " ").trim();
  const out = [];
  R.regeln().forEach((r, i) => {
    if (!r.selektoren.some((s) => s.replace(/\s+/g, " ").trim() === cible)) return;
    out.push({
      rang: i,
      at: r.at ? `@${r.at.name} ${r.at.params}` : null,
      props: r.decls.map((d) => d.prop),
      decls: r.decls.map((d) => ({ prop: d.prop, wert: d.value, wichtig: !!d.important })),
    });
  });
  return out;
}

/** Le même élément mesuré aux quatre largeurs de M3, dans les deux thèmes. */
export async function ueberAlleBreiten({ els, props, ref, refNachher = null }) {
  const out = [];
  for (const thema of ["hell", "dunkel"]) {
    for (const breite of BREITEN) {
      const lignes = await avantApres({
        pile: pile(thema, ...els), props, ctx: { thema, breite }, ref, refNachher,
      });
      out.push({ thema, breite, lignes });
    }
  }
  return out;
}

// ------------------------------------------------------------
//  LE PAQUET DE M3 — SA LECTURE, GROUPÉE PAR MODULE.
//
//  LE SCHÉMA N'EST PAS ENCORE ARRÊTÉ : M3 n'a rien poussé à l'heure où
//  j'écris. Ce lecteur accepte donc plusieurs noms pour la même chose, et
//  surtout, quand il ne trouve PAS de quoi ranger une ligne, il la met de
//  côté EN LE DISANT. Un lecteur qui range l'inconnu sous « divers »
//  fabrique un plan de travail faux, et c'est le genre de faute qui ne se
//  voit qu'à la fin ([[ein-unbekanntes-als-tatsache-zeigen]]).
// ------------------------------------------------------------
// `vue` et `volet` sont les noms que M3 emploie vraiment (schéma de son
// paquet du 12.10 : vue/profil/largeur/volet/art/detail/pfad/capture).
const CHAMPS_MODUL = ["modul", "module", "bereich", "schirm", "ecran", "view", "vue"];
const CHAMPS_DATEI = ["datei", "file", "fichier", "quelle"];

/** Le module d'une ligne : un champ qui le nomme, sinon le dossier de son
 *  fichier, sinon `null` — jamais un nom inventé. */
export function modulVon(z) {
  for (const c of CHAMPS_MODUL) {
    const v = z && z[c];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  for (const c of CHAMPS_DATEI) {
    const v = z && z[c];
    const m = typeof v === "string" ? v.match(/src\/modules\/([^/]+)\//) : null;
    if (m) return m[1];
    if (typeof v === "string" && /src\/legacy\//.test(v)) return "legacy";
  }
  return null;
}

/**
 *  Lit un JSONL de M3 et le groupe par module.
 *
 *  Rend `{ gelesen, zeilen, module, ohneModul, kaputt }` :
 *   · `module`    — [{ modul, anzahl, zeilen }], le plus gros d'abord ;
 *   · `ohneModul` — les lignes qu'aucun champ ne permet de ranger ;
 *   · `kaputt`    — les lignes que JSON n'a pas pu lire, avec leur numéro.
 *  `gelesen: false` quand le fichier n'est pas là : le paquet n'est pas
 *  encore poussé, ce qui n'est pas « aucun défaut ».
 */
export function harmonieLesen(chemin) {
  const abs = chemin.startsWith("/") || /^[A-Za-z]:/.test(chemin) ? chemin : join(RACINE, chemin);
  if (!existsSync(abs)) {
    return { gelesen: false, zeilen: null, module: null, ohneModul: null, kaputt: null };
  }
  const zeilen = [], kaputt = [];
  const lignes = readFileSync(abs, "utf8").split(/\r?\n/);
  lignes.forEach((s, i) => {
    if (!s.trim()) return;
    try { zeilen.push(JSON.parse(s)); } catch (e) { kaputt.push({ zeile: i + 1, grund: String(e.message || e) }); }
  });
  const par = new Map(), ohneModul = [];
  for (const z of zeilen) {
    const m = modulVon(z);
    if (!m) { ohneModul.push(z); continue; }
    if (!par.has(m)) par.set(m, []);
    par.get(m).push(z);
  }
  const module = [...par.entries()]
    .map(([modul, l]) => ({ modul, anzahl: l.length, zeilen: l }))
    .sort((a, b) => b.anzahl - a.anzahl || a.modul.localeCompare(b.modul));
  return { gelesen: true, zeilen, module, ohneModul, kaputt };
}

/** Ce qui, dans un paquet, n'est PAS de mon ressort : un défaut qui demande
 *  une fonction, un droit ou une donnée n'est pas une correction de CSS ni
 *  de texte. Il reste un constat nommé pour la coordination, et ce filtre
 *  est là pour que je ne me mette pas à l'inventer.
 *
 *  Il ne décide rien tout seul : il TRIE pour que je lise. Le mot-clé d'une
 *  ligne ne vaut pas lecture du code. */
export const MEIN_BEREICH = Object.freeze({
  CSS: ["ueberlauf", "überlauf", "overflow", "debordement", "débordement", "abgeschnitten",
    "coupe", "coupé", "troncature", "tronque", "tronqué", "truncated", "umbruch", "layout",
    "sticky", "kontrast", "contraste", "abstand", "abstaende", "gedraengt", "gedrängt",
    "ueberdeckt", "überdeckt", "ueberlappt", "überlappt", "recouvre", "zu klein", "zu eng",
    "zu schmal", "ausrichtung", "alignement", "zeilenumbruch", "scrollt nicht"],
  TEXT: ["undefined", "leer", "libelle", "libellé", "label", "i18n", "schluessel",
    "schlüssel", "clef", "uebersetzung", "übersetzung", "traduction", "tippfehler",
    "faute", "rohtext", "unuebersetzt", "unübersetzt"],
  // LES MOTS NUS QUI SONT AUSSI DES MORCEAUX D'AUTRES MOTS SONT ÉCARTÉS.
  // Mesure du 12.10, sur un paquet d'essai : « recht » attrapait « nach
  // rechtS » et rangeait un pur débordement sous « pas à moi » — un défaut
  // de CSS que je n'aurais jamais lu. Ici, pas de « recht » nu : seules des
  // formes qui ne peuvent rien dire d'autre.
  NICHT_MEIN: ["funktion", "fonction", "berechtigung", "keine rechte", "fehlendes recht",
    "droit", "konsole", "konsolenfehler", "console", "crash", "exception", "stacktrace",
    "repository", "migration", "daten fehlen", "donnée manquante", "ladefehler"],
});

/** Un mot-clé cherché avec de VRAIES frontières de mot — accents compris,
 *  ce qu'un `\b` ASCII ne sait pas faire ([[underscore-desarme-la-frontiere-de-mot]]). */
function enthaeltWort(texte, mot) {
  const echappe = mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\d])${echappe}(?![\\p{L}\\d])`, "u").test(texte);
}

/**
 *  `"css"`, `"text"`, `"nicht-mein"` ou `null`.
 *
 *  L'ASYMÉTRIE EST VOULUE. Un faux « pas à moi » me fait SAUTER un défaut
 *  que j'aurais dû corriger ; un faux « à lire » me fait seulement lire une
 *  ligne de trop. Le tri penche donc toujours vers la lecture, et `null`
 *  veut dire « à lire moi-même », jamais « rien à faire ».
 */
export function vorsortieren(z) {
  const t = JSON.stringify(z || {}).toLowerCase();
  const touche = (liste) => liste.some((m) => enthaeltWort(t, m));
  // Un défaut peut être les deux : un libellé vide DANS une boîte trop
  // étroite. Le texte passe d'abord, parce qu'il se corrige sans toucher à
  // la feuille, et que la mesure d'après dira si la boîte souffre encore.
  if (touche(MEIN_BEREICH.TEXT)) return "text";
  if (touche(MEIN_BEREICH.CSS)) return "css";
  if (touche(MEIN_BEREICH.NICHT_MEIN)) return "nicht-mein";
  return null;
}
