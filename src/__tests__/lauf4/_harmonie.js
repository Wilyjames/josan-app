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
//  d'avant dans un fichier à part et on l'IMPORTE — le module n'importe
//  rien lui-même, donc il s'évalue seul.
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE À M3. Le pixel : si un texte TIENT
//  dans sa boîte, si une colonne déborde vraiment, si un sticky glisse. Un
//  banc n'est pas un navigateur. Il prouve qu'une propriété a changé de
//  valeur et par quel sélecteur — pas que l'écran en est guéri.
// ============================================================
import { gleichNachPalette } from "./_palette-v32.js";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveur, spezifitaet } from "../_kaskade.js";

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, "..", "..", "..");

// ------------------------------------------------------------
//  LES DEUX FEUILLES.
// ------------------------------------------------------------
const CACHE = new Map();

/** La feuille de style telle qu'elle était à une révision git donnée.
 *
 *  `ref` est n'importe quoi que git résout (« HEAD », « HEAD~1 »,
 *  « c819fb750^ », un nom de branche). Le résultat est mis en cache : le
 *  parse de vingt mille lignes coûte, et un banc en demande plusieurs.
 *
 *  Rend `null` quand la révision n'existe pas — `null`, et non une feuille
 *  vide, qui ferait dire au banc que toutes les règles ont disparu. */
export async function feuilleVon(ref, chemin = "src/styles.js") {
  const cle = `${ref}::${chemin}`;
  if (CACHE.has(cle)) return CACHE.get(cle);
  let brut;
  try {
    brut = execFileSync("git", ["show", `${ref}:${chemin}`], {
      cwd: RACINE, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
      // Le « fatal: invalid object name » de git n'est pas une panne : c'est
      // la réponse à la question. On le tait pour que la sortie d'un banc
      // reste lisible — l'absence est rendue par `null`, pas par du bruit.
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    CACHE.set(cle, null);
    return null;
  }
  // Le module s'évalue : c'est un gabarit, pas un fichier CSS. Le nom porte
  // la révision pour que deux versions ne se partagent pas le cache d'ESM.
  const dossier = mkdtempSync(join(tmpdir(), "harmonie-"));
  const f = join(dossier, `styles-${String(ref).replace(/[^\w.-]/g, "_")}.mjs`);
  // 26.10.2026 · P18 : depuis que la palette vit dans src/styles/tokens.js, la feuille
  // l'importe en relatif ; copiée dans un dossier temporaire, elle doit viser le fichier du dépôt.
  writeFileSync(f, brut.replace('from "./styles/tokens.js"', `from "${pathToFileURL(join(RACINE, "src/styles/tokens.js")).href}"`));
  const mod = await import(pathToFileURL(f).href);
  const out = String(mod.css || "");
  CACHE.set(cle, out);
  return out;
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
export async function avantApres({ pile: p, props, ctx = {}, ref, refNachher = null }) {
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
      // 05.11.2026 — la palette canvas v32 validée par le propriétaire remplace les
      // couleurs de la maison : une couleur d'avant devenue sa sœur validée
      // (table _palette-v32.js) ne compte pas comme un changement. Seule la
      // comparaison au travail courant est concernée.
      geaendert: refNachher ? vorher.wert !== nachher.wert
        : !gleichNachPalette(vorher.wert, nachher.wert),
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
