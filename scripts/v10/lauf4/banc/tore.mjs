// ============================================================
//  LAUF 4 · LE BANC · LES PORTES (Wortlaut 540, concept §4.1 et §5).
//
//  Un geste nomme sa porte par `tor: "<repository>.<méthode>"`, le nom même
//  que le Gate Sweep donne à ses 661 portes (src/diagnose/gate-sweep.json,
//  champ `porte`, avec `repository` et `datei`). Le banc ne tient AUCUNE table
//  recopiée : il lit la ligne du registre, importe le fichier qu'elle nomme
//  et y prend l'objet exporté sous le nom du repository. Une porte que le
//  registre ne connaît pas se cherche dans un fichier que le geste nomme
//  (`torDatei`), sinon le geste est rendu au lot qui l'a écrit avec son motif.
//
//  Ce que le registre dit aussi, et que les essais du §5 lisent :
//    · `kontrollen[K].stand` (gruen ou ohne) et son `grund` (G0, M2, N0…) ;
//    · le DOMAINE de la matrice que la garde juge, tiré du beleg du contrôle
//      WRONG ACTOR (« wache: torWache("bestaetigung") »), ou de LIVE RIGHT
//      REMOVED, ou de la ligne `torWache("…")` du fichier de la porte ;
//    · la porte du RÜCKWEG, tirée du beleg (« Symmetrisches Tor: zuruecknehmen »).
// ============================================================
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../geste-schema.mjs";

export const GATE_SWEEP = join(RACINE, "src", "diagnose", "gate-sweep.json");
let REGISTER = null;
/** Le registre du Gate Sweep, lu une fois. */
export function register() {
  if (!REGISTER) {
    const g = JSON.parse(readFileSync(GATE_SWEEP, "utf8"));
    REGISTER = { ...g, parPorte: new Map(g.tore.map((t) => [t.porte, t])) };
  }
  return REGISTER;
}

/** La ligne du Gate Sweep d'une porte, ou null. */
export const torZeile = (name) => register().parPorte.get(name) || null;

// ------------------------------------------------------------
//  LES NOMS QUE LE REGISTRE NE PORTE PAS (12.10.2026)
// ------------------------------------------------------------
//  Le Gate Sweep balaie les PORTES DE MAGASIN (661, dans 30 modules). Le
//  Drehbuch, lui, nomme parfois ce que l'écran appelle : une fonction d'un
//  composant React (`App.setMsgs`, `LohnBereich.setLohnSatz`) ou une fonction
//  d'une lib (`lohnsaetze.stammdatenSchreiben`, `backup.*`). Les deux ne se
//  valent pas :
//    · une fonction de LIB ou d'un repository non balayé se TROUVE, par
//      convention de chemin : le joueur la résout et la joue ;
//    · une fonction de COMPOSANT ne s'appelle pas hors de l'app : elle vit
//      dans le corps du composant, elle n'est pas exportée, et son geste se
//      joue à l'écran. Le dire est plus utile que de chercher une porte qui
//      n'existe pas.
//  Un nom en PascalCase (sa première lettre est une majuscule) ou un nom de
//  crochet (`useXxx`) désigne un composant ou un hook, jamais un magasin.
const KOMPONENTE = /^(App|[A-Z][A-Za-z0-9]*|use[A-Z][A-Za-z0-9]*)$/;
export const istKomponentenTor = (name) => KOMPONENTE.test(String(name || "").split(".")[0]);

/** Les chemins où une porte peut vivre, dans l'ordre où la maison les range. */
export function torKandidaten(name) {
  const [kopf, methode] = String(name || "").split(".");
  if (!methode) return [];
  // « unterkunft/repository.methode » : le module et son fichier sont dits.
  if (kopf.includes("/")) return [`src/modules/${kopf}.js`];
  return [
    `src/lib/${kopf}.js`,
    `src/modules/${kopf}/repository.js`,
    `src/data/repositories/${kopf}.js`,
    `src/data/${kopf}.js`,
    `src/lib/${kopf}/index.js`,
  ];
}

// ------------------------------------------------------------
//  OÙ LA MAISON RANGE SES FONCTIONS (12.10.2026)
// ------------------------------------------------------------
//  La convention ne suffit pas : `global.globalDemoAktivieren` vit dans
//  `src/modules/demo/global.js`, `errorLog.clearFehler` dans
//  `src/modules/diagnose/errorLog.js`, `merkliste.merkSchreiben` dans
//  `src/lib/navigation/merkliste.js`, et `darfEingeplantWerden` ne porte même
//  pas de préfixe. Le joueur cherche donc comme un relecteur : d'abord un
//  fichier qui PORTE CE NOM, puis, à défaut, le fichier qui EXPORTE cette
//  fonction. Les `.jsx` sont exclus : un composant n'est pas un magasin. La
//  ligne de preuve nomme toujours le fichier trouvé, pour qu'un vert se relise.
const AUSSEN = /(^|\/)(__tests__|node_modules|legacy)(\/|$)/;
let DATEIEN = null;
function dateienUnterSrc() {
  if (DATEIEN) return DATEIEN;
  const out = [];
  const lauf = (rel) => {
    for (const e of readdirSync(join(RACINE, rel), { withFileTypes: true })) {
      const kind = `${rel}/${e.name}`;
      if (AUSSEN.test(kind)) continue;
      if (e.isDirectory()) lauf(kind);
      else if (e.name.endsWith(".js")) out.push(kind);
    }
  };
  for (const wurzel of ["src/lib", "src/modules", "src/data"]) if (existsSync(join(RACINE, wurzel))) lauf(wurzel);
  DATEIEN = out;
  return out;
}
/** Un nom qui entre dans une expression régulière s'échappe : un geste peut
 *  nommer n'importe quoi, et ce n'importe quoi n'est pas un motif.
 *  13.10.2026 — mesuré : le geste `2026-11-29|mitarbeiter|ohne-s3|…` nomme sa
 *  porte « logEreignis (src/lib/verlauf.js) », citation mal formée du
 *  générateur des contrôles. Découpée sur le point, elle donne la méthode
 *  « js) », dont la parenthèse CASSAIT mon expression régulière :
 *  « Invalid regular expression: /export\s+…\s+js)\b/ ». Mon outil levait sur
 *  le nom au lieu de dire que le nom n'est pas un nom de porte. */
const alsMotif = (x) => String(x == null ? "" : x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Les fichiers dont le nom est exactement ce préfixe (`global` → …/global.js). */
const dateienMitNamen = (kopf) => dateienUnterSrc().filter((f) => f.endsWith(`/${kopf}.js`));
/** Les fichiers qui exportent cette fonction sous ce nom. */
function dateienMitExport(methode) {
  const re = new RegExp(`export\\s+(?:async\\s+)?(?:function|const)\\s+${alsMotif(methode)}\\b`);
  return dateienUnterSrc().filter((f) => {
    try { return re.test(readFileSync(join(RACINE, f), "utf8")); } catch { return false; }
  });
}

/** Les `.jsx` où cette fonction est DÉFINIE (une fonction de composant). */
function dateienMitDefinition(methode) {
  const re = new RegExp(`(?:^|[^\\w$])(?:const|let|function|async function)\\s+${alsMotif(methode)}\\s*[=(]`, "m");
  const out = [];
  const lauf = (rel) => {
    for (const e of readdirSync(join(RACINE, rel), { withFileTypes: true })) {
      const kind = `${rel}/${e.name}`;
      // `AUSSEN` écarte `legacy` pour la recherche des MAGASINS, et c'est juste.
      // Ici, au contraire, c'est dans `src/legacy/App.jsx` que vivent les
      // fonctions de composant que le Drehbuch nomme (`mutiereAnwesen`,
      // App.jsx:2116) : l'écarter faisait rendre « porte introuvable » au geste
      // même dont on cherchait à dire qu'il se joue à l'écran.
      if (/(^|\/)(__tests__|node_modules)(\/|$)/.test(kind)) continue;
      if (e.isDirectory()) lauf(kind);
      else if (e.name.endsWith(".jsx")) {
        try { if (re.test(readFileSync(join(RACINE, kind), "utf8"))) out.push(kind); } catch { /* illisible */ }
      }
    }
  };
  for (const wurzel of ["src/modules", "src/legacy", "src/components", "src/lib"]) {
    if (existsSync(join(RACINE, wurzel))) lauf(wurzel);
  }
  return out;
}

const MODULE = new Map();
async function modulLaden(datei) {
  const abs = join(RACINE, datei);
  if (!existsSync(abs)) throw new Error(`fichier de porte introuvable : ${datei}`);
  if (!MODULE.has(abs)) MODULE.set(abs, import(/* @vite-ignore */ abs));
  return MODULE.get(abs);
}

/**
 * Résout une porte. Rend { name, repository, methode, fn, objekt, zeile,
 * datei } ; lève avec un motif nommé si la porte n'existe pas.
 */
export async function torAufloesen(name, { torDatei = null } = {}) {
  const [kopf, schwanz, ...rest] = String(name || "").split(".");
  if (!kopf || rest.length) throw new Error(`nom de porte invalide : « ${name} » (attendu <repository>.<méthode>)`);
  // Un nom SANS préfixe est une fonction que la maison exporte quelque part
  // (« darfEingeplantWerden ») : le joueur la cherche par son nom.
  const repository = schwanz ? kopf : "";
  const methode = schwanz || kopf;
  // Les deux morceaux d'un nom de porte sont des IDENTIFIANTS. « logEreignis
  // (src/lib/verlauf.js) » passe le contrôle ci-dessus (un seul point utile)
  // mais ne nomme aucune porte : le dire franchement vaut mieux que de
  // chercher un fichier qui exporterait « js) ». Le geste est alors injouable
  // au banc, avec son nom en motif, et c'est à son auteur de le corriger.
  //  LE CONTRÔLE NE PORTE QUE SUR LA MÉTHODE, et c'est mesuré : sur les quatre
  //  noms du Drehbuch qui ne sont pas faits d'identifiants, « admin-accounts
  //  .invite » a un trait d'union dans son PRÉFIXE, ce qui est illégal pour un
  //  objet JavaScript mais parfaitement légal pour un FICHIER
  //  (`src/lib/admin-accounts.js`), et la recherche par convention cherche
  //  justement un fichier de ce nom. L'écarter ici lui donnerait un mauvais
  //  motif (« ce n'est pas un nom de porte ») au lieu du bon (« introuvable,
  //  voici les fichiers cherchés »). Une MÉTHODE, en revanche, est toujours un
  //  identifiant : « js) » n'en est pas un, et rien ne l'exportera jamais.
  const IDENT = /^[A-Za-z_$][\w$]*$/;
  if (!IDENT.test(methode)) {
    const e = new Error(`« ${name} » n'est pas un nom de porte : un nom de porte est fait d'identifiants (<repository>.<méthode>), et celui-ci porte autre chose`);
    e.schlechterName = true;
    throw e;
  }
  // 05.11.2026 — LA RECHTE-MATRIX N'A PAS DE PORTE AU MAGASIN : son geste vit
  // dans l'écran Stammdaten. Le banc le joue par l'adaptateur qui refait les
  // six pas de l'écran (rechte.mjs) — sinon aucun droit n'est jamais retiré et
  // tous les « recht-entzogen » qui suivent rougissent pour rien.
  if (name === "rechte.schreibrechtSetzen") {
    const { schreibrechtSetzen, RECHTE_ORT } = await import("./rechte.mjs");
    return { name, repository, methode, fn: schreibrechtSetzen, objekt: null, zeile: null,
      datei: "scripts/v10/lauf4/banc/rechte.mjs", adaptiert: RECHTE_ORT };
  }
  const zeile = torZeile(name);
  const datei = (zeile && zeile.datei) || torDatei;
  // Un `.jsx` est un composant : la porte y est une fonction de l'écran, pas
  // du magasin. On le DIT sans tenter de le charger (node ne lit pas le JSX).
  if (datei && /\.jsx$/.test(datei)) {
    const e = new Error(`« ${name} » est nommée dans un composant de l'app (${datei}), pas dans le magasin : ce geste se joue à l'écran`);
    e.imSchirm = true;
    throw e;
  }
  if (datei) {
    const mod = await modulLaden(datei);
    const objekt = mod[repository] || (mod.default && mod.default[repository]) || null;
    // 13.10.2026 — UNE MAISON QUI EXPORTE SES FONCTIONS SANS LES GROUPER.
    //  `backendFlag.setzeReadFrom` nomme un préfixe que src/data/backendFlag.js
    //  n'exporte PAS : le fichier exporte ses fonctions une à une, et le
    //  préfixe n'est qu'un nom de famille donné par le geste. Cette branche
    //  exigeait l'objet et levait ; la recherche par convention, plus bas,
    //  acceptait depuis toujours la fonction nue (`mod[methode]`). Trois
    //  gestes du 26.11 (backendFlag ×2, errorLog ×1) sont devenus des rouges
    //  d'OUTIL le jour où j'ai commencé à écouter `torOrt`, parce que
    //  l'adresse donnée menait enfin ici. On accepte donc les deux formes, et
    //  si aucune ne répond on ne lève pas : on laisse la recherche continuer,
    //  pour qu'une adresse imprécise ne coûte pas le geste.
    const nu = typeof mod[methode] === "function" ? mod[methode] : null;
    const fn = objekt && typeof objekt[methode] === "function" ? objekt[methode] : nu;
    if (typeof fn === "function")
      return { name, repository, methode, fn: objekt && objekt[methode] === fn ? (...a) => fn.apply(objekt, a) : fn,
        objekt: objekt || mod, zeile, datei };
    // ------------------------------------------------------------
    //  LE PRÉFIXE CUIT DANS LE NOM DE LA FONCTION (14.10.2026)
    // ------------------------------------------------------------
    //  « unterkunft.problemMelden » : le registre donne le BON fichier
    //  (src/modules/unterkunft/repository.js), et la fonction y est bien
    //  exportée — sous « unterkunftProblemMelden », son module cuit dans son
    //  nom (:2040). Ni l'objet `unterkunft` ni la fonction nue
    //  `problemMelden` n'existent, donc le joueur levait « ce fichier
    //  n'exporte pas unterkunft » sur une porte présente, et ses 8 gestes
    //  n'atteignaient même pas l'adaptateur.
    //  ON ESSAIE DONC, EN DERNIER, LE NOM FONDU. Mesuré sur les 30 portes que
    //  le joueur ne trouve pas aujourd'hui (414 gestes) : cette règle en
    //  rattrape UNE, celle-ci, et aucune autre — elle ne déplace donc rien
    //  d'autre, et rien de ce qui se résout déjà ne passe par ici.
    const fondu = repository ? repository + methode[0].toUpperCase() + methode.slice(1) : null;
    if (fondu && typeof mod[fondu] === "function")
      return { name, repository, methode: fondu, fn: mod[fondu], objekt: mod, zeile, datei,
        verschmolzen: `${repository}.${methode} est exportée sous « ${fondu} »` };
    // Le registre, lui, affirme l'adresse : son échec reste une faute nommée.
    if (zeile && zeile.datei) throw new Error(objekt
      ? `${repository}.${methode} n'est pas une fonction dans ${datei}`
      : `${datei} n'exporte pas ${repository}`);
  }
  // Le registre ne porte pas ce nom : une fonction de composant se nomme comme
  // telle, une fonction de lib se cherche par convention.
  if (istKomponentenTor(name)) {
    const e = new Error(`« ${name} » est une fonction d'un composant de l'app, pas une porte du magasin : ce geste se joue à l'écran`);
    e.imSchirm = true;
    throw e;
  }
  const versucht = [];
  for (const kandidat of torKandidaten(name)) {
    versucht.push(kandidat);
    if (!existsSync(join(RACINE, kandidat))) continue;
    const mod = await modulLaden(kandidat);
    // Soit un objet de repository, soit la fonction exportée sous son nom.
    const objekt = mod[repository] || (mod.default && mod.default[repository]) || null;
    const fn = objekt ? objekt[methode] : mod[methode];
    if (typeof fn !== "function") continue;
    return { name, repository, methode, fn: objekt ? (...a) => fn.apply(objekt, a) : fn,
      objekt: objekt || mod, zeile: null, datei: kandidat, ausserhalbRegister: true };
  }
  // La convention n'a rien donné : on cherche le fichier qui porte ce nom,
  // puis celui qui exporte cette fonction.
  for (const kandidat of [...dateienMitNamen(repository), ...dateienMitExport(methode)]) {
    versucht.push(kandidat);
    const mod = await modulLaden(kandidat);
    const objekt = mod[repository] || (mod.default && mod.default[repository]) || null;
    // 23.12.2026 : un fichier trouvé par le seul nom de la MÉTHODE ne prouve rien sur « xRepository.schreiben ». Le jour où un module a
    // exporté un `schreiben` à lui (plan1222/regler/schreiben.js), toute porte inconnue de ce nom se jouait sur lui. L'objet nommé est exigé.
    if (!objekt && /Repository$/.test(repository || "") && !dateienMitNamen(repository).includes(kandidat)) continue;
    const fn = objekt ? objekt[methode] : mod[methode];
    if (typeof fn !== "function") continue;
    return { name, repository, methode, fn: objekt ? (...a) => fn.apply(objekt, a) : fn,
      objekt: objekt || mod, zeile: null, datei: kandidat, ausserhalbRegister: true };
  }
  // 12.10.2026 — UNE FONCTION DE COMPOSANT NOMMÉE SANS SON PRÉFIXE. Le
  // Drehbuch écrit tantôt `App.mutiereAnwesen`, tantôt `mutiereAnwesen` tout
  // court. Le premier se reconnaît à sa majuscule ; le second ressemble à une
  // fonction de lib, et le joueur le rendait « porte introuvable », un rouge
  // d'outil pour un geste d'écran. On cherche donc, en DERNIER, dans les
  // `.jsx` : si la fonction y est définie, elle vit dans un composant, et le
  // geste se joue à l'écran. Le fichier trouvé est nommé, pour que le motif
  // soit vérifiable.
  // Le nom CHERCHÉ n'est pas le même selon la forme du geste : pour un nom nu
  // (« mutiereAnwesen ») c'est la fonction ; pour un nom préfixé
  // (« dispoNachricht.senden ») c'est le PRÉFIXE, car un `.jsx` qui définit un
  // `senden` quelconque ne prouve rien sur `nirgendsRepository.senden`. Sans
  // cette distinction, toute porte inconnue dont la méthode porte un verbe
  // commun aurait été attribuée à un composant au hasard.
  const imKomponenten = dateienMitDefinition(repository || methode);
  if (imKomponenten.length) {
    const e = new Error(`« ${name} » est définie dans un composant de l'app (${imKomponenten[0]}), pas dans le magasin : ce geste se joue à l'écran`);
    e.imSchirm = true;
    throw e;
  }
  throw new Error(`porte inconnue du Gate Sweep, et introuvable (cherché : ${versucht.slice(0, 6).join(", ")}${versucht.length > 6 ? ", …" : ""}) : ${name}`);
}

// ------------------------------------------------------------
//  LA CARTE « je » DIT LE DOMAINE DE LA PORTE (15.10.2026)
// ------------------------------------------------------------
//  Classe C de M4 (`M4-LIVE-RIGHT-REMOVED.md`), routée ici : 14 cas où le
//  contrôle retirait à l'acteur un droit que la porte NE JUGE PAS. Une garde
//  nomme un domaine global ET, par la carte `je`, un domaine porte par porte :
//
//    wache: torWache("anschlaege", {
//      je: { alsGelesen: "lesequittung", lesungZuruecknehmen: "lesequittung" },
//
//  On retirait « anschlaege » et on concluait que la garde n'avait pas tenu ;
//  elle n'avait jamais été INTERROGÉE. La ligne de la coordination « ZÉRO
//  VERROU FRANCHI » tient donc, et on sait maintenant pourquoi.
//
//  LE SENS VOYAGE AVEC LE CHIFFRE : ces 14 cas tombent SANS que l'app ait
//  changé d'une ligne — correction d'instrument, jamais un progrès de l'app.
//
//  La carte se lit au FICHIER et non au `beleg` du registre : le beleg coupe à
//  la ligne du `torWache(`, et la carte est écrite aux lignes suivantes.
/** Le domaine que la carte `je` d'une garde donne à CETTE méthode, ou null.
 *  Deux cartes qui ne s'accordent pas sur la même méthode rendent null : un
 *  domaine ne se devine pas, il rend l'essai injouable. */
function bereichAusJe(datei, methode) {
  if (!datei || !methode || !/^[A-Za-z_$][\w$]*$/.test(methode)) return null;
  let text;
  try { text = readFileSync(join(RACINE, datei), "utf8"); } catch { return null; }
  const gefunden = new Set();
  for (const m of text.matchAll(/\bje\s*:\s*\{/g)) {
    const auf = m.index + m[0].length - 1;
    let tiefe = 0; let ende = -1;
    for (let i = auf; i < text.length; i++) {
      if (text[i] === "{") tiefe++;
      else if (text[i] === "}") { tiefe--; if (!tiefe) { ende = i; break; } }
    }
    if (ende < 0) continue;
    const inner = text.slice(auf + 1, ende);
    const tr = new RegExp(`(?:^|[,{\\s])["']?${methode}["']?\\s*:\\s*["']([^"']+)["']`).exec(inner);
    if (tr) gefunden.add(tr[1]);
  }
  return gefunden.size === 1 ? [...gefunden][0] : null;
}

/** Le domaine de la matrice que la garde de cette porte juge, ou null. */
export function torBereich(name) {
  const z = torZeile(name);
  // La carte `je` d'abord : elle nomme le domaine de CETTE porte, là où le
  // `torWache("…")` du fichier ne nomme que celui de ses sœurs.
  const methode = String(name).split(".").slice(1).join(".");
  const jeBereich = z && z.datei ? bereichAusJe(z.datei, methode) : null;
  if (jeBereich) return jeBereich;
  const aus = (k) => {
    const b = z && z.kontrollen && z.kontrollen[k] && z.kontrollen[k].beleg;
    const m = b && String(b).match(/torWache\(\s*["']([^"']+)["']/);
    return m ? m[1] : null;
  };
  const direkt = aus("WRONG ACTOR") || aus("LIVE RIGHT REMOVED");
  if (direkt) return direkt;
  if (!z) return null;
  // La garde posée sur le repository, dans son fichier (`torWache("…")`).
  try {
    const text = readFileSync(join(RACINE, z.datei), "utf8");
    // Le même domaine nommé deux fois reste UN domaine (planung.js, 24.12.2026 : une porte ajoutée après coup).
    const alle = [...new Set([...text.matchAll(/torWache\(\s*["']([^"']+)["']/g)].map((m) => m[1]))];   // 25.12. : deux gardes du MÊME domaine (planung.js) n'en font qu'un ; deux domaines restent injouables
    return alle.length === 1 ? alle[0] : null;
  } catch { return null; }
}

/** Le stand d'un contrôle pour cette porte : { stand, grund, zeile, beleg } ou null. */
export function kontrollStand(name, kontrolle) {
  const z = torZeile(name);
  return (z && z.kontrollen && z.kontrollen[kontrolle]) || null;
}

/** La porte du Rückweg que le registre nomme, ou null. */
export function rueckwegTor(name) {
  const s = kontrollStand(name, "RÜCKWEG");
  const b = s && s.beleg ? String(s.beleg) : "";
  const m = b.match(/Symmetrisches Tor:\s*([A-Za-z_$][\w$]*)/) || b.match(/@rueckweg\s+([A-Za-z_$][\w$]*)/);
  if (!m) return null;
  const [repository] = String(name).split(".");
  return `${repository}.${m[1]}`;
}
