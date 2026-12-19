// ============================================================
//  LAUF 4 · LES ANCRES QUE L'APP PORTE VRAIMENT (12.10.2026, K7).
//
//  POURQUOI CE MODULE EXISTE. Un geste nomme l'ancre de son action, et le
//  joueur de l'écran clique CETTE ancre. Il y a dans la maison DEUX
//  vocabulaires d'ancres qui ne se recouvrent pas :
//    · celui du CODE : les attributs littéraux `data-anker=` et
//      `data-testid=` des composants, les seuls que Chrome trouvera ;
//    · celui des FICHES : la colonne `anker` de src/diagnose/
//      seiten-abdeckung.json, un nom de registre (« kraftstoff-erinnern »)
//      qui n'est pas toujours celui du bouton (« kraftstoff.beleg-erinnern »).
//  Relevé du 12.10 (coordination) : 132 ancres distinctes, citées par 241
//  gestes du Drehbuch, viennent du vocabulaire des fiches et n'existent dans
//  aucun composant. Un geste qui les cite passe le juge et échoue devant
//  Chrome : c'est un vert qui ne veut rien dire.
//
//  CE MODULE REND DONC LE RELEVÉ DU CODE, et rien d'autre : l'ensemble des
//  ancres littérales de `src` (hors `__tests__`, où une ancre est une
//  question posée au DOM et non un élément rendu), chacune avec le
//  fichier:ligne de sa première occurrence, pour qu'un geste puisse CITER
//  d'où vient son ancre. La passerelle entre les deux vocabulaires est le
//  registre signé docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json (29
//  noms tranchés par le LAUF 3) : on ne la devine pas, on la lit.
//
//  Ce qui n'est ni dans le code ni au registre n'est pas une ancre : c'est une
//  PROPOSITION, et un geste l'écrit sous `rezept.ankerVorschlag`, jamais sous
//  `rezept.anker`.
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./geste-schema.mjs";
import { istPaie } from "../../lib/paie-pfad.mjs";   // I154l : la paie est sautée AVANT lecture
const { anker: PAIE_ANKER, fuellen: PAIE_FUELLEN } = JSON.parse(readFileSync(join(RACINE, "scripts", "c2-gate-sweep", "code-anker.paie-gesperrt.json"), "utf8"));

const RE = /data-(?:anker|testid)="([^"]+)"/g;
// 13.10.2026 — TROIS FAÇONS DE POSER UNE ANCRE, ET LE RELEVÉ N'EN VOYAIT QU'UNE.
//  Ce module ne lisait que l'attribut littéral. Mesure du 13.10 : la maison
//  en rend DEUX AUTRES, et les deux sont de vraies ancres du DOM.
//    ② un littéral DANS l'expression : `data-anker={extra ? "tutorial.kapitel-hier"
//       : "tutorial.kapitel"}` (TutorialStart.jsx) ;
//    ③ l'attribut `anker="…"` passé en prop à un composant qui le rend :
//       `<Geste anker="nk.geste.schliessen" …>` et, douze lignes plus haut,
//       `data-anker={anker}` (src/modules/audit/components/NkRegister.jsx:115).
//  Une ancre rendue par ③ n'est PAS absente de l'app : elle est absente de la
//  regex. Le relevé la déclarait « vocabulaire des fiches », et la doctrine du
//  haut de ce fichier l'aurait poussée sous `rezept.ankerVorschlag` : une VRAIE
//  ancre dégradée en proposition, et un geste jouable déclaré injouable.
//  Mesure du gain sur les 7 281 gestes : 18 noms et 160 citations regagnés,
//  dont les douze gestes du registre NK (`nk.geste.*`), cités par trois lots.
//  LA PREUVE EST EXIGÉE, et c'est ce qui rend ③ sûr : un `anker="…"` ne compte
//  que si LE MÊME FICHIER rend `data-anker={anker…}`. Mesuré : sur les 867 noms
//  du Drehbuch hors relevé littéral, 17 passent cette preuve et ZÉRO tombe dans
//  le cas sans preuve. On ne devine donc rien ; on lit le rendu.
// 14.10.2026 — CINQUIÈME FAÇON, ET C'EST LE JOUEUR QUI LA DICTE. Mesure de la
//  fenêtre « Ancres d'app », recomptée : le joueur et le juge cherchent sous
//  QUATRE écritures (`ecran/seite.mjs:5` et `:52` — les trois de `selektorVon`
//  plus `data-geste`, ajouté le 13.10 avec ce motif : « une ancre que l'APP POSE
//  elle-même et que l'exécuteur ignore fabrique des “sans ancre” FAUX »). Ce
//  relevé en lisait trois, ET PAS LES MÊMES : il voyait `data-anker={…}` mais
//  pas `data-testid={…}` (52 dans src/), et ignorait `data-geste` (9 + 1).
//  62 attributs sur 17 fichiers étaient jouables et invisibles. Un objet que le
//  joueur sait atteindre et que ce module déclare sans ancre fait poser une
//  SECONDE ancre à côté de celle qui marchait : c'est le sens dangereux, le même
//  que les trois sous-couvertures de leser-anker.mjs.
const RE_AUSDRUCK = /data-(?:anker|testid)=\{([^}]*)\}/g;
const RE_GESTE = /data-geste="([^"]+)"/g;
const RE_GESTE_AUSDRUCK = /data-geste=\{([^}]*)\}/g;
const RE_PROP = /\banker=\{?"([^"]+)"\}?/g;
const RE_RENDERT_PROP = /data-anker=\{\s*anker\b/;
// 14.10.2026 — SIXIÈME FAÇON : un prop que le composant RENDU transforme en
//  ancre. `<GeduldigesFeld ankerName="kasten-adresse" …>` et, dans le composant,
//  `"data-anker": ankerName || undefined` (GeduldigesFeld.jsx:114) : 34 usages,
//  tous jouables, tous invisibles ici — `\banker=` ne mord pas sur `ankerName=`,
//  où le caractère suivant est « N ».
//  LA RÈGLE EST CELLE DU PUSH 18, ÉTENDUE D'UN SEUL CRAN, et elle ne devine
//  rien : un prop ne compte que si LE COMPOSANT AUQUEL IL EST PASSÉ le rend. Au
//  push 18 la preuve était dans le même fichier ; ici elle est dans le fichier
//  du composant, retrouvé par le nom de la balise qui porte le prop. Ce que cela
//  n'admet toujours pas : les tables gelées (`REF_TABELLEN`, `D4_ANKER`…), qui
//  ne sont pas des props de composant — la frontière du push 18 tient.
//  15.10.2026 — LE PROP LITTÉRAL « anker » Y ENTRE AUSSI (trouvé par ANC1).
//  Une première version excluait `prop === "anker"`, croyant la preuve locale
//  du push 18 (`rendertPropLokal`) suffisante : elle ne l'est que quand
//  l'appel ET le rendu vivent dans le MÊME fichier. Un composant PARTAGÉ
//  (`RueckwegKnopf`, `RevisionKnopf`…) rend `data-anker={anker}` dans SON
//  fichier et reçoit la valeur depuis un AUTRE, qui ne rend rien lui-même —
//  exactement le cas que voie ② existe pour couvrir, et « anker » est le
//  SEUL nom de prop que la forme K16 recommande, donc le seul qu'il ne
//  fallait pas exclure.
const RE_RENDERT_IRGENDEIN_PROP = /(?:data-anker=\{\s*|"data-anker":\s*)([A-Za-z_$][\w$]*)/g;
const RE_PROP_ALLGEMEIN = /\b([A-Za-z_$][\w$]*)=\{?"([^"]+)"\}?/g;
const UEBERSPRINGEN = new Set(["node_modules", "__tests__", "__snapshots__"]);

// 14.10.2026 — SEPTIÈME FAÇON : UNE TABLE GELÉE **RENDUE** (push 29).
//  Le motif de refus du bas de ce fichier disait l'ignorance en toutes lettres
//  — « soit l'ancre vient d'une table gelée dans un autre fichier que son
//  rendu, ce que ce relevé ne lit pas ». Au push 18 cette ignorance était une
//  mesure : suivre les IMPORTS aurait admis `REF_TABELLEN` (aufgabe.js:102),
//  dont les `anker` nomment des fiches et que personne ne rend — onze faux
//  positifs pour une vraie ancre.
//  LA RÈGLE EST CELLE DU PROP, ET ELLE DONNE LA FRONTIÈRE QUI MANQUAIT : ce
//  n'est pas l'import qui fait l'ancre, c'est LE RENDU. Une table ne compte
//  que si une balise de l'arbre consomme sa valeur dans un
//  `data-anker`/`data-testid`/`data-geste`, et la preuve est lue dans le
//  fichier qui rend :
//    · `data-anker={D4_ANKER.digest}` (GfCockpit.jsx:494) — accès membre ;
//    · `BEFEHLE.map((b) => … data-anker={b.anker})` (AufgabePanel.jsx:242 et
//      :255) — itération, et la colonne entière entre.
//  `REF_TABELLEN` reste dehors : elle n'est lue que par `refTabelleInfo`,
//  jamais par une balise. La frontière du push 18 ne tombe pas, elle se
//  déplace du mot « import » au mot « rendu », et c'est le banc ⑯ qui la tient
//  sur un arbre fabriqué : deux tables importées côte à côte, une seule rendue.
const RE_TABELLE = /(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*Object\.freeze\s*\(/g;
const RE_TABELLEN_EINTRAG = /([A-Za-z_$][\w$]*)\s*:\s*"([^"\\]*)"/g;
const RE_IMPORT_BLOCK = /import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from/g;
const RE_MAP_PARAM = /\b([A-Za-z_$][\w$]*)\s*\.\s*map\s*\(\s*\(?\s*([A-Za-z_$][\w$]*)/g;
const RE_ANKER_ATTRIBUT = /data-(?:anker|testid|geste)=\{/g;
const RE_GLIED = /^([A-Za-z_$][\w$]*)\s*\.\s*([A-Za-z_$][\w$]*)$/;

/** Le même texte, commentaires blanchis (longueur conservée). Les apostrophes
 *  des commentaires français ouvriraient sinon une chaîne qui ne se ferme
 *  jamais, et tout le comptage de profondeur partirait de travers. */
function ohneKommentare(text) {
  if (!text.includes("//") && !text.includes("/*")) return text;
  // PAR TRANCHES, JAMAIS CARACTÈRE PAR CARACTÈRE. La première écriture faisait
  // `text.split("")` : 1,6 million de chaînes d'un caractère pour le seul
  // `src/legacy/App.jsx`, et le relevé passait de 1,0 s à 4,6 s — assez pour
  // faire expirer un banc de 20 s qui passait. Un instrument qui ralentit la
  // chaîne de quatre fois pour seize noms est une faute, même quand il a raison.
  let out = "";
  let debut = 0;
  let i = 0;
  let str = null;
  while (i < text.length) {
    const c = text[i];
    if (str) {
      if (c === "\\") { i += 2; continue; }
      if (c === str) str = null;
      i++; continue;
    }
    if (c === '"' || c === "'" || c === "`") { str = c; i++; continue; }
    if (c === "/" && (text[i + 1] === "/" || text[i + 1] === "*")) {
      let ende;
      if (text[i + 1] === "*") { const j = text.indexOf("*/", i + 2); ende = j < 0 ? text.length : j + 2; }
      else { const j = text.indexOf("\n", i + 2); ende = j < 0 ? text.length : j; }
      out += text.slice(debut, i);
      // blanchi, SAUTS DE LIGNE CONSERVÉS : les numéros de ligne du relevé sont
      // comptés sur ce texte, et une ligne perdue déplacerait chaque preuve.
      out += text.slice(i, ende).replace(/[^\n]/g, " ");
      i = ende; debut = ende; continue;
    }
    i++;
  }
  return out + text.slice(debut);
}

/** Le contenu du groupe ouvert en `start`, parenthèses, accolades et crochets
 *  équilibrés, chaînes et gabarits compris (`${…}` rouvre du code). */
function balanciert(text, start) {
  const stapel = [];
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    const oben = stapel[stapel.length - 1];
    if (oben === '"' || oben === "'") { if (c === "\\") i++; else if (c === oben) stapel.pop(); continue; }
    if (oben === "`") {
      if (c === "\\") { i++; continue; }
      if (c === "`") { stapel.pop(); continue; }
      if (c === "$" && text[i + 1] === "{") { stapel.push("{"); i++; }
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { stapel.push(c); continue; }
    if (c === "(" || c === "{" || c === "[") { stapel.push(c); continue; }
    if (c === ")" || c === "}" || c === "]") { stapel.pop(); if (!stapel.length) return text.slice(start + 1, i); }
  }
  return null;
}

/** Profondeur en accolades/crochets à chaque caractère (hors chaînes). */
function tiefen(s) {
  const t = new Int16Array(s.length);
  let tiefe = 0;
  let str = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (str) {
      if (c === "\\") { t[i] = tiefe; t[i + 1] = tiefe; i++; continue; }
      if (c === str) str = null;
      t[i] = tiefe; continue;
    }
    if (c === '"' || c === "'" || c === "`") { str = c; t[i] = tiefe; continue; }
    if (c === "{" || c === "[") { tiefe++; t[i] = tiefe; continue; }
    if (c === "}" || c === "]") { t[i] = tiefe; tiefe--; continue; }
    t[i] = tiefe;
  }
  return t;
}

/** Les tables gelées d'un fichier : `felder` pour l'accès membre
 *  (`TABLE.cle`), `spalten` pour l'itération (`TABLE.map((v) => v.champ)`). */
function tabellenLesen(roh, kurz) {
  const text = ohneKommentare(roh);
  const zeilenAnfang = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") zeilenAnfang.push(i + 1);
  const zeileVon = (off) => {
    let lo = 0, hi = zeilenAnfang.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (zeilenAnfang[mid] <= off) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
  const tabellen = new Map();
  RE_TABELLE.lastIndex = 0;
  let m;
  while ((m = RE_TABELLE.exec(text))) {
    const klammer = text.indexOf("(", m.index + m[0].length - 1);
    const koerper = balanciert(text, klammer);
    if (koerper == null) continue;
    const ab = klammer + 1;
    const t = tiefen(koerper);
    const felder = new Map();
    const spalten = new Map();
    RE_TABELLEN_EINTRAG.lastIndex = 0;
    let e;
    while ((e = RE_TABELLEN_EINTRAG.exec(koerper))) {
      const ort = `${kurz}:${zeileVon(ab + e.index)}`;
      const tiefe = t[e.index];
      if (tiefe === 1 && !felder.has(e[1])) felder.set(e[1], { wert: e[2], ort });
      else if (tiefe === 2) {
        if (!spalten.has(e[1])) spalten.set(e[1], []);
        spalten.get(e[1]).push({ wert: e[2], ort });
      }
    }
    if (felder.size || spalten.size) tabellen.set(m[1], { felder, spalten });
  }
  return tabellen;
}

/** Ce qu'une expression d'attribut VAUT, si et seulement si tout s'y résout
 *  sur les tables visibles de ce fichier. Rend `[{ wert, ort }]` — `ort` nul
 *  veut dire « la chaîne n'existe nulle part littéralement : c'est le lieu du
 *  rendu qu'il faut citer ». */
function ausdruckUeberTabellen(ausdruck, sichtbar, mapParam) {
  const a = String(ausdruck).trim();
  const glied = (x) => {
    const g = RE_GLIED.exec(String(x).trim());
    if (!g) return null;
    const tab = sichtbar.get(g[1]);
    if (tab) { const f = tab.felder.get(g[2]); return f ? [f] : null; }
    const quellen = mapParam.get(g[1]);
    if (!quellen) return null;
    const raus = [];
    for (const nom of quellen) {
      const sp = sichtbar.get(nom);
      if (sp) for (const v of (sp.spalten.get(g[2]) || [])) raus.push(v);
    }
    return raus.length ? raus : null;
  };
  const direkt = glied(a);
  if (direkt) return direkt;
  // un gabarit dont CHAQUE trou se résout : la chaîne rendue est alors connue
  // au caractère près (`${D4_ANKER.digest}-zuerst`).
  if (!(a.startsWith("`") && a.endsWith("`") && a.length > 1)) return [];
  const inhalt = a.slice(1, -1);
  let out = "";
  let i = 0;
  while (i < inhalt.length) {
    const j = inhalt.indexOf("${", i);
    if (j < 0) { out += inhalt.slice(i); break; }
    out += inhalt.slice(i, j);
    const loch = balanciert(inhalt, j + 1);
    if (loch == null) return [];
    const g = glied(loch);
    if (!g || g.length !== 1) return [];      // un trou pluriel n'est pas une chaîne
    out += g[0].wert;
    i = j + 3 + loch.length;   // `${` + le trou + `}`
  }
  return out ? [{ wert: out, ort: null }] : [];
}

let RELEVE = null;
let HERKUNFT = null;

/** Comment chaque ancre du relevé est posée : « attribut », « ausdruck » ou « prop ». */
export function ankerHerkunft() {
  if (!HERKUNFT) codeAnker();
  return HERKUNFT;
}

/** Map ancre -> « fichier:ligne » de sa première occurrence dans src. */
export function codeAnker(wurzel = join(RACINE, "src")) {
  if (RELEVE && wurzel === join(RACINE, "src")) return RELEVE;
  const treffer = new Map();
  const herkunft = new Map();
  // L'attribut littéral gagne sur l'expression, qui gagne sur le prop : le plus
  // sûr des trois nomme la provenance quand une ancre se pose de deux façons.
  // L'attribut littéral gagne, puis l'expression, puis le prop, puis `data-geste`
  // : un attribut se grep, un `data-geste` ne se trouve qu'en sachant que l'app
  // le pose. La façon la plus sûre nomme la provenance.
  // La table gelée vient en dernier : les quatre premières façons nomment LA
  // LIGNE DU RENDU, la table nomme une DÉFINITION. Quand une ancre se pose des
  // deux côtés, c'est le rendu qu'un lecteur doit voir.
  const RANG = { attribut: 0, ausdruck: 1, prop: 2, geste: 3, tabelle: 4 };
  const setze = (name, ort, wie) => {
    if (treffer.has(name) && RANG[herkunft.get(name)] <= RANG[wie]) return;
    treffer.set(name, ort);
    herkunft.set(name, wie);
  };
  // ① QUI REND QUOI. Un premier passage relève, pour chaque nom de prop, les
  //    COMPOSANTS qui le transforment en `data-anker`. C'est la preuve que le
  //    second passage exigera avant d'accepter un prop.
  const rendertProp = new Map();            // nom de prop -> Set de noms de composant
  const tabellen = new Map();               // nom de table gelée -> { felder, spalten }
  const sammle = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (istPaie(p) || /lohn/i.test(String(p).split("\\").join("/"))) continue;   /* C3 K-BANCS-ATTRAPE 19.12 : + « lohn » n’importe où (refus A3) */   // I154l
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) sammle(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const text = readFileSync(p, "utf8");
      const kurz0 = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      // UN TRI PAR UN `includes` AVANT LE LEXEUR. `ohneKommentare` et `tiefen`
      // lisent caractère par caractère ; les passer sur tout `src` coûtait
      // 3,6 s au relevé (1,0 -> 4,6), assez pour faire expirer un banc de 20 s
      // qui passait. Un fichier sans `Object.freeze(` ne porte aucune table :
      // il n'a pas à être lexé.
      for (const [nom, tab] of (text.includes("Object.freeze(") ? tabellenLesen(text, kurz0) : [])) {
        if (!tabellen.has(nom)) { tabellen.set(nom, tab); continue; }
        // deux fichiers qui gèlent le MÊME nom : on garde la première lecture
        // et on complète, jamais on n'écrase — une valeur déjà lue reste la
        // sienne, et la table la plus complète sert la résolution.
        const a = tabellen.get(nom);
        for (const [k, v] of tab.felder) if (!a.felder.has(k)) a.felder.set(k, v);
        for (const [k, v] of tab.spalten) if (!a.spalten.has(k)) a.spalten.set(k, v); else a.spalten.get(k).push(...v);
      }
      RE_RENDERT_IRGENDEIN_PROP.lastIndex = 0;
      let m;
      const namen = new Set([e.name.replace(/\.(jsx?|tsx?)$/, "")]);
      for (const d2 of text.matchAll(/^(?:export\s+)?(?:default\s+)?function\s+([A-Z][A-Za-z0-9_]*)/gm)) namen.add(d2[1]);
      while ((m = RE_RENDERT_IRGENDEIN_PROP.exec(text))) {
        const prop = m[1];
        // PAS D'EXCLUSION SUR « anker » LITTÉRAL (trouvé par ANC1, 15.10) : la
        //  preuve locale du push 18 (`rendertPropLokal`) ne couvre que le
        //  fichier qui DÉFINIT le composant — un composant PARTAGÉ (son nom
        //  propre prop est le plus souvent `anker` tout court, la forme K16)
        //  est appelé depuis un AUTRE fichier, qui ne rend rien lui-même et
        //  que `rendertPropLokal` ne voit donc jamais. Exclure « anker » ici
        //  revenait à exclure la voie ② précisément pour le nom de prop que
        //  la doctrine recommande le plus (`RueckwegKnopf`/`RevisionKnopf`
        //  rendent `data-anker={anker}` ; leurs appelants passent
        //  `anker="…"`, invisibles sans cette ligne — 13 noms aujourd'hui,
        //  jusqu'à 35 une fois les sept composants partagés posés).
        if (!/^anker/i.test(prop)) continue;            // on ne lit que des props qui se NOMMENT ancre
        if (!rendertProp.has(prop)) rendertProp.set(prop, new Set());
        for (const n of namen) rendertProp.get(prop).add(n);
      }
    }
  };
  if (existsSync(wurzel)) sammle(wurzel);

  const gehe = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (istPaie(p) || /lohn/i.test(String(p).split("\\").join("/"))) continue;   /* C3 K-BANCS-ATTRAPE 19.12 : + « lohn » n’importe où (refus A3) */   // I154l
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const text = readFileSync(p, "utf8");
      const zeilen = text.split("\n");
      // ③ n'est lu que si CE fichier prouve le passage par prop.
      const rendertPropLokal = RE_RENDERT_PROP.test(text);
      // toujours des slashes, jamais le séparateur de l'OS qui régénère (`join`
      // hérite celui de la machine ; un train régénéré sous Windows écrivait des
      // antislash que le même banc, relu sous Linux, refusait de retrouver).
      const kurz = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      // ⑦ les tables gelées que CE fichier rend. La visibilité d'abord : seule
      //    une table qu'il définit ou qu'il importe peut se résoudre ici.
      // MÊME TRI ICI, ET IL EST PLUS SERRÉ : il faut à la fois un attribut
      // d'ancre en EXPRESSION et le NOM d'une table connue. Sans les deux,
      // aucune résolution n'est possible et le lexeur ne sert à rien.
      if (tabellen.size && RE_ANKER_ATTRIBUT.test(text) && [...tabellen.keys()].some((n) => text.includes(n))) {
        RE_ANKER_ATTRIBUT.lastIndex = 0;
        const rein = ohneKommentare(text);
        const sichtbar = new Map();
        const nimm = (nom) => { if (tabellen.has(nom) && !sichtbar.has(nom)) sichtbar.set(nom, tabellen.get(nom)); };
        RE_IMPORT_BLOCK.lastIndex = 0;
        let im;
        while ((im = RE_IMPORT_BLOCK.exec(rein)))
          for (const st of im[1].split(",")) nimm(st.trim().split(/\s+as\s+/).pop().trim());
        RE_TABELLE.lastIndex = 0;
        let td;
        while ((td = RE_TABELLE.exec(rein))) nimm(td[1]);
        if (sichtbar.size) {
          const mapParam = new Map();
          RE_MAP_PARAM.lastIndex = 0;
          let mp;
          while ((mp = RE_MAP_PARAM.exec(rein))) {
            if (!sichtbar.has(mp[1])) continue;
            if (!mapParam.has(mp[2])) mapParam.set(mp[2], new Set());
            mapParam.get(mp[2]).add(mp[1]);
          }
          const anfang = [0];
          for (let k = 0; k < rein.length; k++) if (rein[k] === "\n") anfang.push(k + 1);
          const zeileVon = (off) => { let lo = 0, hi = anfang.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (anfang[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
          RE_ANKER_ATTRIBUT.lastIndex = 0;
          let at;
          while ((at = RE_ANKER_ATTRIBUT.exec(rein))) {
            const start = at.index + at[0].length - 1;
            const ausdruck = balanciert(rein, start);
            if (ausdruck == null) continue;
            const hier = `${kurz}:${zeileVon(start)}`;
            for (const v of ausdruckUeberTabellen(ausdruck, sichtbar, mapParam)) setze(v.wert, v.ort || hier, "tabelle");
          }
        }
      }
      for (let i = 0; i < zeilen.length; i++) {
        const ort = `${kurz}:${i + 1}`;
        RE.lastIndex = 0;
        let m;
        while ((m = RE.exec(zeilen[i]))) setze(m[1], ort, "attribut");
        RE_AUSDRUCK.lastIndex = 0;
        let a;
        while ((a = RE_AUSDRUCK.exec(zeilen[i])))
          for (const lit of a[1].matchAll(/"([^"]+)"/g)) setze(lit[1], ort, "ausdruck");
        RE_GESTE.lastIndex = 0;
        let g;
        while ((g = RE_GESTE.exec(zeilen[i]))) setze(g[1], ort, "geste");
        RE_GESTE_AUSDRUCK.lastIndex = 0;
        let ga;
        while ((ga = RE_GESTE_AUSDRUCK.exec(zeilen[i])))
          for (const lit of ga[1].matchAll(/"([^"]+)"/g)) setze(lit[1], ort, "geste");
        // ② un prop nommé « anker… » que le composant de CETTE balise rend.
        if (rendertProp.size) {
          RE_PROP_ALLGEMEIN.lastIndex = 0;
          let g2;
          while ((g2 = RE_PROP_ALLGEMEIN.exec(zeilen[i]))) {
            const komponenten = rendertProp.get(g2[1]);
            if (!komponenten) continue;
            // la balise qui porte le prop : le `<Majuscule` le plus proche en
            // amont, dans cette ligne ou les trois précédentes (une balise JSX
            // tient rarement sur plus).
            const vorher = zeilen.slice(Math.max(0, i - 3), i + 1).join("\n").slice(0, -(zeilen[i].length - g2.index));
            const tags = [...vorher.matchAll(/<([A-Z][A-Za-z0-9_]*)/g)];
            const tag = tags.length ? tags[tags.length - 1][1] : null;
            if (tag && komponenten.has(tag)) setze(g2[2], ort, "prop");
          }
        }
        if (!rendertPropLokal) continue;
        RE_PROP.lastIndex = 0;
        let q;
        while ((q = RE_PROP.exec(zeilen[i]))) setze(q[1], ort, "prop");
      }
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  // I154l : les ancres posées dans un fichier de PAIE ne sont plus relevées (saut avant lecture) ; leur lieu vient
  // de l'instantané figé (scripts/c2-gate-sweep/code-anker.paie-gesperrt.json, tiré des drehbuch versionnés).
  if (wurzel === join(RACINE, "src")) for (const [name, ort] of Object.entries(PAIE_ANKER)) { treffer.set(name, ort); herkunft.set(name, "attribut"); }
  if (wurzel === join(RACINE, "src")) for (const [name, ort] of Object.entries(PAIE_FUELLEN)) if (!treffer.has(name)) { treffer.set(name, ort); herkunft.set(name, "attribut"); }
  if (wurzel === join(RACINE, "src")) { RELEVE = treffer; HERKUNFT = herkunft; }
  return treffer;
}

// 14.10.2026 — QUATRIÈME FAÇON, ET C'EST LE REGISTRE SIGNÉ QUI LA NOMME.
//  `ankerPruefen` filtrait les cibles du registre du LAUF 3 sur le relevé du
//  code. Le relevé ne porte que des valeurs de `data-anker`/`data-testid` ; le
//  LAUF 3 a pourtant signé une cible d'une AUTRE forme — `"lohn-monat":
//  ["classe .lm-det"]` — que ce filtre jetait, pour rendre ensuite « ni tranché
//  par ANKER-RESOLUTION-LAUF3.json » d'un nom que le registre TRANCHE. Une
//  décision signée annulée en silence par l'instrument qui la cite.
//  La garde que le filtre portait reste entière : une cible disparue du code
//  doit tomber. On ne la retire donc pas, on la joue DANS LA NOTATION DE LA
//  CIBLE, qui dit elle-même où regarder : `classe .X` se lit sur les
//  `className` de `src`, `attribut [data-x]` sur les attributs. Ce qui ne se
//  vérifie pas retombe en proposition, comme avant. Rien n'est deviné : seul un
//  nom DÉJÀ TRANCHÉ PAR UNE SIGNATURE passe par ici, et il passe seulement si
//  l'endroit qu'il nomme existe encore.
const RE_KLASSE_ZIEL = /^(?:classe|klasse)\s+\.([A-Za-z][\w-]*)$/;
const RE_ATTRIBUT_ZIEL = /^attribut\s+\[(data-[a-z0-9-]+)\]$/;
const maskieren = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Le premier `fichier:ligne` de `src` dont la ligne satisfait `pruefer`. */
function imQuelltext(pruefer, wurzel = join(RACINE, "src")) {
  let treffer = null;
  const gehe = (d) => {
    if (treffer) return;
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (treffer) return;
      const p = join(d, e.name);
      if (istPaie(p) || /lohn/i.test(String(p).split("\\").join("/"))) continue;   /* C3 K-BANCS-ATTRAPE 19.12 : + « lohn » n’importe où (refus A3) */   // I154l
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const zeilen = readFileSync(p, "utf8").split("\n");
      const kurz = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      for (let i = 0; i < zeilen.length; i++) if (pruefer(zeilen[i])) { treffer = `${kurz}:${i + 1}`; return; }
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  return treffer;
}

/**
 * Une cible signée qui n'est pas une valeur de `data-anker`, vérifiée dans la
 * notation qu'elle porte. Rend `{ ort, wie }` ou `null` si l'endroit a disparu.
 */
export function sonderZiel(ziel, wurzel = join(RACINE, "src")) {
  const z = String(ziel == null ? "" : ziel).trim();
  const k = RE_KLASSE_ZIEL.exec(z);
  if (k) {
    const re = new RegExp(`className=(?:"|'|\\{\\s*"|\\{\`)[^"'\`]*\\b${maskieren(k[1])}\\b`);
    const ort = imQuelltext((l) => re.test(l), wurzel);
    return ort ? { ort, wie: "klasse" } : null;
  }
  const a = RE_ATTRIBUT_ZIEL.exec(z);
  if (a) {
    const re = new RegExp(`\\b${maskieren(a[1])}=`);
    const ort = imQuelltext((l) => re.test(l), wurzel);
    return ort ? { ort, wie: "eigenes-attribut" } : null;
  }
  return null;
}

let REGISTER = null;
/** Le registre signé du LAUF 3 : nom de fiche -> ancres du code. */
export function ankerRegister(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "ANKER-RESOLUTION-LAUF3.json")) {
  if (REGISTER) return REGISTER;
  try { REGISTER = existsSync(datei) ? (JSON.parse(readFileSync(datei, "utf8")).resolues || {}) : {}; }
  catch { REGISTER = {}; }
  return REGISTER;
}

/**
 * Ce qu'un nom d'ancre VAUT. Rend
 *   { anker: ["…"], quelle: "fichier:ligne" }   l'app porte cette ancre
 *   { anker: ["…"], quelle, aus: "<nom de fiche>" }  le registre l'a tranché
 *   { vorschlag: ["…"], grund }                 personne ne la porte
 */
export function ankerPruefen(name, { code = null, register = null } = {}) {
  const n = typeof name === "string" ? name.trim() : "";
  if (!n) return { vorschlag: [], grund: "aucun nom d'ancre" };
  const C = code || codeAnker();
  if (C.has(n)) {
    // La façon de poser l'ancre se DIT, parce qu'elle décide ce qu'un lecteur
    // doit chercher : un attribut littéral se grep, une ancre passée en prop ne
    // se trouve qu'au rendu.
    const wie = (code ? null : ankerHerkunft().get(n)) || null;
    return { anker: [n], quelle: C.get(n), ...(wie && wie !== "attribut" ? { wie } : {}) };
  }
  // 05.11.2026 — UN SÉLECTEUR COMPOSÉ (« [data-anker="X"][data-baustelle=…].on »)
  //  vise l'ancre X du code et la resserre par des attributs posés sur la
  //  MÊME balise. Il se résout par X : toutes les ancres qu'il nomme doivent
  //  exister, sinon il reste « à poser » comme un nom inconnu.
  if (n.startsWith("[")) {
    //  Une ancre CALCULÉE (`data-anker={"ma-anwesenheit-"+s}`) n'est relevée
    //  que par son préfixe littéral (« ma-anwesenheit- ») : le nom du
    //  sélecteur passe s'il prolonge ce préfixe d'un seul mot ET si ce mot
    //  est un littéral du fichier qui rend l'ancre (la variable LUE : « profil »
    //  dans la liste des onglets, « vorort » dans la liste des états) ; la
    //  sortie le dit (`wie: "selecteur-prefixe"`).
    const genannt = [...n.matchAll(/\[data-anker="([^"]+)"\]/g)].map((m) => m[1]);
    const litteral = (k, wort) => {
      const datei = String(C.get(k) || "").split(":")[0];
      if (istPaie(datei) || /lohn/i.test(datei.split("\\").join("/"))) return false;   // I154l + C3 : « lohn » n'importe où, AVANT toute lecture
      try { return new RegExp(`["'\`]${wort}["'\`]`).test(readFileSync(join(RACINE, datei), "utf8")); } catch { return false; }
    };
    const praefix = (x) => [...C.keys()].find((k) => k.endsWith("-") && x.startsWith(k) && /^[a-z0-9]+$/.test(x.slice(k.length)) && litteral(k, x.slice(k.length)));
    const ort = (x) => (C.has(x) ? x : praefix(x));
    if (genannt.length && genannt.every((x) => ort(x)))
      return { anker: genannt, quelle: C.get(ort(genannt[0])), aus: n, wie: genannt.every((x) => C.has(x)) ? "selecteur" : "selecteur-prefixe" };
  }
  const R = register || ankerRegister();
  const ziele = R[n] || [];
  const gelenkt = ziele.filter((x) => C.has(x));
  if (gelenkt.length) return { anker: gelenkt, quelle: C.get(gelenkt[0]), aus: n };
  // Une cible signée d'une autre forme (`classe .X`, `attribut [data-x]`), lue
  // à l'endroit que sa notation nomme. Elle ne passe que si cet endroit existe.
  for (const z of ziele) {
    const s = sonderZiel(z);
    if (s) return { anker: [z], quelle: s.ort, aus: n, wie: s.wie };
  }
  // CE QU'IL NE SAIT PAS, IL NE LE DÉCLARE PAS. L'ancien motif concluait « c'est
  // le vocabulaire des fiches » : une conclusion que le relevé ne porte pas.
  // La table gelée rendue, qu'il disait ne pas lire, est LUE depuis le push 29
  // (`BEFEHLE`, src/modules/todo/aufgabe.js:391-396, rendue par
  // `data-anker={b.anker}` dans AufgabePanel.jsx:255 ; `D4_ANKER`,
  // sichten.js:70-74, rendue par `data-anker={D4_ANKER.digest}` dans
  // GfCockpit.jsx:494). Ce n'est pas l'import qui l'a ouverte — suivre les
  // imports admettrait `REF_TABELLEN` (le même fichier, :102-120), dont les
  // `anker` nomment les FICHES et non le DOM — c'est LE RENDU : une table ne
  // compte que si une balise de l'arbre consomme sa valeur dans l'attribut.
  // CE QUI RESTE IGNORÉ, et le motif le dit au lieu de le combler : une ancre
  // qui traverse une FONCTION avant d'atteindre la balise — une table lue par
  // un helper (`ENTSCHEIDUNG_ANKER[r.regel]` rendu en ligne calculée ailleurs),
  // une valeur que seul l'exécution connaîtrait. Ce relevé lit du texte, pas
  // un programme ; là où il faudrait exécuter, il se tait.
  return {
    vorschlag: [n],
    // LE MOTIF NE PORTE PLUS LA TAILLE DU RELEVÉ, et c'est une réparation à
    //  part. Ce texte est RECOPIÉ dans les fichiers posés du lot `kontrolle`
    //  (kontrollen.mjs:343 écrit `grund` tel quel) — 445 fois dans le seul
    //  fichier du 26.11. Tant qu'il portait `${C.size}`, le lot entier se
    //  périmait dès que l'app gagnait ou perdait UNE ancre, sans qu'aucun geste
    //  ni aucune règle n'ait bougé : la fraîcheur du lot était l'otage de chaque
    //  commit qui touche un attribut. La taille du relevé est une mesure de
    //  l'INSTRUMENT, pas un fait sur le nom refusé ; elle se lit en exécutant
    //  l'instrument, et elle n'a rien à faire dans l'artefact. Ce que le motif
    //  doit dire — les façons lues et l'ignorance assumée — y est entier.
    grund: `« ${n} » n'est dans aucun des relevés du code (attribut littéral data-anker/data-testid, littéral ou table gelée RENDUE dans l'expression de ces deux attributs, prop anker rendu dans le même fichier ou par le composant qui le reçoit, data-geste) ni tranché par docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json ; soit c'est le vocabulaire des fiches, soit l'ancre traverse une FONCTION avant d'atteindre la balise — une table lue par un helper, une ligne calculée ailleurs — ce que ce relevé ne suit pas`,
  };
}
