// ============================================================
//  BUGS-947 · L15 — LA MATRICE D'ECRITURE DE app_state, RECALCULEE DEPUIS LE
//  CODE.
//
//  POURQUOI CE FICHIER. La migration 20261016090000 seme 132 lignes « cle ->
//  domaine ». Semees a la main, elles deriveraient au premier magasin qui
//  change de domaine, et un semis perime est pire qu'un semis absent : il a
//  l'air d'une regle. Ce module DERIVE la matrice du depot, et le banc la
//  compare au SQL. L'outil ecrit le registre ; le registre ne se repeint pas.
//
//  LA REGLE DE CONSTRUCTION, et c'est elle qui garantit qu'aucun ecran ne
//  casse : une cle n'entre dans la matrice que si TOUS ses ecrivains de
//  production passent par une porte declaree, et son droit est l'UNION des
//  domaines de ces portes. Le serveur refuse donc moins finement que la porte
//  (il ne voit que la cle, jamais la methode) ; il ne refuse jamais PLUS.
//
//  TROIS EXEMPTIONS, chacune verifiee :
//   - la DEMO : `sSet` (lib/storage.js) rend la main avant le reseau quand
//     DEMO, donc une ecriture de demonstration n'atteint jamais la base ;
//   - la RESTAURATION (lib/backup.js) : « restauration chez master et
//     chefin », deux profils que TOUS les domaines portent ;
//   - le SEMIS (modules/einsatzsteuerung/saat.js) : meme ecran.
//
//  LES CONSTANTES SE RESOLVENT PAR FICHIER, JAMAIS PAR NOM GLOBAL. Mesure du
//  16.10 : `FAELLE_KEY` vaut `state:steuerfaelle` dans einsatzsteuerung et
//  `state:planungsfaelle` dans bestaetigung. Une table nom -> cle commune a
//  tout le depot donne donc la cle du DERNIER fichier lu, c'est-a-dire une
//  cle au hasard de l'ordre de parcours — et une ligne de RLS sur le mauvais
//  magasin. Chaque fichier resout donc ses propres `const`, puis ses imports
//  nommes chez le fichier qui les exporte.
//
//  UNE DECLARATION : la cascade de suppression de Baustelle
//  (lib/baustelleCascade.js) ecrit dix-huit cles de sept modules sans porte
//  propre — c'est voulu (torwache.js, en-tete : « la Verwaltung qui retire un
//  homme n'est pas du Fuhrpark, et pourtant c'est elle qui rend la voiture »).
//  Elle n'est atteinte que par la suppression de Baustelle du plan legacy et
//  par deux ecrans d'administration : son domaine est donc `plan`.
// ============================================================
import fs from "node:fs";
import path from "node:path";
// ============================================================
//  16.10.2026 · BUGS-947 · L15 — LA MATRICE DEMANDE AU BALAYAGE, AU LIEU DE
//  REFAIRE SON TRAVAIL MOINS BIEN.
//
//  Ma detection des methodes exclues de leur porte (`ausnahmenDieSchreiben`,
//  en bas de ce fichier) suivait UN niveau de delegation, et seulement sous
//  la forme `objet.methode(`. Elle a donc manque
//  `chatRepository.abteilungPosteingang` — declaree `nurLesen`, qui ecrit
//  `state:chatindex` par `chatIndexEintragen(…)`, un appel de fonction NUE.
//  La cle restait dans la matrice, et le defaut que je venais de nommer
//  m'avait echappe une seconde fois sur une autre cle.
//
//  Le balayage, lui, assemble le corps reel de chaque porte (`korpusVon`,
//  objets et fonctions auxiliaires compris) et connait les deux listes
//  d'exclusion. Il mesure VINGT-SIX portes qui ecrivent sans qu'aucune garde
//  ne juge leur droit, la ou j'en voyais vingt-trois. On lui demande donc, et
//  on garde ma detection comme SECONDE source : deux mesures qui se
//  completent valent mieux qu'une qui se croit complete.
// ============================================================
import { balayen } from "../../../../scripts/v10/gardes/gate-sweep.mjs";

const EXEMPT = /^src\/(modules\/demo\/|lib\/demo|lib\/backup\.js$|modules\/einsatzsteuerung\/saat\.js$)/;
export const KASKADE = { "src/lib/baustelleCascade.js": ["plan"] };
/** 27.10.2026 (W4, A14) — UNE PORTE À GARDE MANUELLE, déclarée et VÉRIFIÉE : `punktGeprueft`
 *  juge `checkliste_abzeichnen` par `darfSchreiben` (pas de torWache : la route ② donnerait ce
 *  domaine à TOUTES les clés de projekte/repository.js). La paire n'entre que si le `beleg` est
 *  dans le fichier — une déclaration que le code ne porte plus tombe d'elle-même. */
export const HANDGARDE = [{ datei: "src/modules/projekte/repository.js", schluessel: "state:akten",
  bereich: "checkliste_abzeichnen", beleg: 'darfSchreiben("checkliste_abzeichnen"' },
// 27.10.2026 (R35, Koordinator Variante 1) — `konsolidieren` juge `akte` (darfSchreiben) et écrit les
// deux magasins : l'entrée (state:akten) et le compteur akte|* (state:dokumentationen). 20261029170100.
{ datei: "src/modules/projekte/repository.js", schluessel: "state:akten", bereich: "akte", beleg: 'darfSchreiben("akte"' },
{ datei: "src/modules/projekte/repository.js", schluessel: "state:dokumentationen", bereich: "akte", beleg: 'darfSchreiben("akte"' },
  // r35 (28.10.2026, Inhaber, Option A) : le Stammdaten-Import (Excel, SharePoint) est jugé par
  // `importDarf` (Stammdaten, App.jsx) ; il écrit app:stammdaten par stammdatenSchreiben, commun à
  // tous les écrans — la clé reçoit donc le domaine nommé, migration 20261029180900.
  { datei: "src/modules/stammdaten/StammdatenSchirm.jsx", schluessel: "app:stammdaten", bereich: "stammdaten_import",   // T36 : l'écran a quitté App.jsx
    beleg: 'darfSchreiben("stammdaten_import",drole,schreibRechte)' },
  // Hotfix 03.11.2026 (audit serveur) : state:fuelwk s'écrit par le miroir de l'hôte
  // (spiegelSchreiben, que la dérivation ne lit pas) depuis les DEUX seuls gestes qui le
  // calculent — KraftstoffView.calc et FinanzenView.computeFuel — tous deux jugés par
  // `darfSchreiben("kraftstoff", …)`. `spiegel` : la clé entre même si aucune porte de
  // fichier ne la nomme ; `anzahl` : le beleg doit tenir aux deux gestes. 20261103160000.
  { datei: "src/legacy/App.jsx", schluessel: "state:fuelwk", bereich: "kraftstoff", spiegel: true, anzahl: 2,
    beleg: 'if(!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)){toast&&toast(tt("Kraftstoff-Woche: nur mit Schreibrecht Kraftstoff"),"err");return;}' }];
/** 27.10.2026 (R33, coordination : variante A) — UNE CASCADE HORS PORTE COUVERTE PAR LA PORTE
 *  DE SON APPELANT, déclarée et VÉRIFIÉE. `materialRepository.mitarbeiterEntfernt` (ohneWache)
 *  n'est atteinte que par l'Austritt de la Verwaltung, sous `torWache("verwaltung")` : sa clé
 *  entre donc dans la matrice avec le domaine de l'appelant. La déclaration tombe d'elle-même si
 *  un autre fichier l'appelle, si l'appelant perd sa porte, ou s'il exempte sa propre méthode. */
export const KASKADE_GEDECKT = [{ datei: "src/modules/material/repository.js", methode: "mitarbeiterEntfernt",
  schluessel: "state:material", bereich: "verwaltung", aufrufer: "src/modules/verwaltung/repository.js",
  aufruf: "materialRepository.mitarbeiterEntfernt(", seit: "27.10.2026 (R33, Koordinator Variante A)" }];
/** 10.12.2026 (rot-f) — UNE PORTE JUGÉE MÉTHODE PAR MÉTHODE, déclarée et VÉRIFIÉE.
 *  `nachtragTerrainRepository` (1b269350b1, projekte:nachtrag_terrain_1208, migration 20261208011700)
 *  ne passe ni par `seriellesRepository({ wache })` ni par `mitWache(…)` : chaque méthode s'ouvre sur
 *  `pruefen(wacheX, "methode")`, avec `wacheVoll = torWache("nachtrag")` et `wacheTerrain` = le circuit
 *  complet, sinon `torWache(NACHWEIS_BEREICH)` (« nachtrag_nachweis »). La grammaire ci-dessous ne lit pas
 *  cette forme : le fichier tombait dans `offen` et emportait ses deux clés — dont `state:nachtraege`,
 *  semée depuis le 16.10. La déclaration sort le fichier de `offen` pour ses clés, et n'entre que si
 *  CHAQUE `beleg` est dans le fichier ET que le fichier compte EXACTEMENT `schreibt` appels `sSet(` :
 *  une écriture ajoutée sans sa ligne ici rouvre la porte, une garde retirée fait tomber la déclaration. */
export const TOR_JE_METHODE = [{ datei: "src/modules/projekte/nachtragTerrainRepository.js", schreibt: 4,
  beleg: ['const wacheEng = torWache(NACHWEIS_BEREICH);', 'const wacheVoll = torWache("nachtrag");',
    'if (wacheVoll.still(porte) === null) return null;\n  return wacheEng(porte);',
    'const f = wache(porte);\n  if (f) throw new Error(f);'],
  schluessel: {
    "state:mehrleistungen": { bereiche: ["nachtrag", "nachtrag_nachweis"],
      methoden: ['pruefen(wacheTerrain, "mehrleistungMelden")', 'pruefen(wacheVoll, "mehrleistungUebernehmen")'] },
    "state:nachtraege": { bereiche: ["nachtrag", "nachtrag_nachweis"],
      methoden: ['pruefen(wacheTerrain, "nachtragNachweisErgaenzen")', 'pruefen(wacheTerrain, "mehrleistungBestaetigen")'] },
  } },
  // 25.12.2026 (Wily, Verwaltung) : l'absence saisie ou décidée par une phrase. Son écriture n'est jamais appelée d'ici : elle est REMISE aux deux portes de
  // abwesenheit/repository.js (torWache("abwesenheit")), qui jugent avant de l'appeler ; les droits « abwesenheit » et « antraege » sont relus avant.
  { datei: "src/modules/abwesenheit/ohneSchirm1224.js", schreibt: 3,
    beleg: ['const antraegeSchreiben = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };', '["abwesenheit", "antraege"].every((b) => darfSchreiben(b, drole, schreibRechteAktuell()))'],
    schluessel: { "state:antraege": { bereiche: ["abwesenheit"],
      methoden: ["abwesenheitTor.entscheiden({ id, status, grund, vorschlag, schreibe: antraegeSchreiben }", "abwesenheitTor.erfassen({ neu, schreibe: antraegeSchreiben })"] } } }];
const SCHREIB_PRIMITIVE = /\b(?:sSet|schreibe|setzeRoh)\s*\(\s*("(?:demo:)?(?:state|app):[A-Za-z0-9_]+"|[A-Z][A-Z0-9_]*)\s*,/g;
const KEY_KONSTANTE = /(?:export\s+)?const\s+([A-Z][A-Z0-9_]*)\s*=\s*"((?:demo:)?(?:state|app):[A-Za-z0-9_]+)"/g;
const IMPORT_SATZ = /import\s*\{([^}]*)\}\s*from\s*"([^"]+)"/g;

/** Retire commentaires de ligne et de bloc, garde les chaines.
 *  Sans cela, un `torWache("ln")` cite dans un commentaire donnerait une
 *  porte a un fichier qui n'en a pas — mesure sur legacy/App.jsx, qui parle
 *  de sept domaines qu'il ne garde pas. */
export function ohneKommentar(t) {
  let out = "", i = 0;
  const n = t.length;
  while (i < n) {
    const c = t[i], d = t[i + 1];
    if (c === "/" && d === "/") { while (i < n && t[i] !== "\n") i++; continue; }
    if (c === "/" && d === "*") { i += 2; while (i < n && !(t[i] === "*" && t[i + 1] === "/")) i++; i += 2; continue; }
    if (c === '"' || c === "'" || c === "`") {
      const q = c; out += c; i++;
      while (i < n && t[i] !== q) { if (t[i] === "\\") { out += t[i]; i++; } out += t[i]; i++; }
      out += q; i++; continue;
    }
    out += c; i++;
  }
  return out;
}

function quellDateien(root) {
  const aus = [];
  const gehe = (p) => {
    for (const e of fs.readdirSync(p)) {
      if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
      const q = path.join(p, e);
      if (fs.statSync(q).isDirectory()) gehe(q);
      else if (e.endsWith(".js") || e.endsWith(".jsx"))
        aus.push(path.relative(root, q).split(path.sep).join("/"));
    }
  };
  // 28.10.2026 · EXT-03 — + src/data : `data/repositories/auditMappe.js` porte
  // torWache("audit_mappe") sur state:auditmappen, et la dérivation ne le voyait
  // pas ; la clé n'était donc semée nulle part et le serveur la laissait à tous.
  for (const w of ["src/modules", "src/lib", "src/legacy", "src/data"]) {
    const p = path.join(root, w);
    if (fs.existsSync(p)) gehe(p);
  }
  return aus.sort();
}

/** Le contenu d'un `{ … }` qui suit `je:`, accolades appariees. */
function jeDomaenen(body) {
  const m = body.match(/\bje\s*:\s*\{/);
  if (!m) return [];
  let i = m.index + m[0].length, depth = 1, inner = "";
  while (i < body.length && depth > 0) {
    const c = body[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    if (depth > 0) inner += c;
    i++;
  }
  return [...inner.matchAll(/:\s*"([a-z_-]+)"/g)].map((x) => x[1]);
}

/** Les paires [methode, domaine] d'un `je: { … }`. */
function jeMethoden(body) {
  const m = body.match(/\bje\s*:\s*\{/);
  if (!m) return [];
  let i = m.index + m[0].length, depth = 1, inner = "";
  while (i < body.length && depth > 0) {
    const c = body[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    if (depth > 0) inner += c;
    i++;
  }
  return [...inner.matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"([a-z_-]+)"/g)].map((x) => [x[1], x[2]]);
}

/** Les clés qu'ÉCRIT le corps de la méthode `async <nom>(…) { … }` du fichier. */
function methodenSchluessel(t, nom, aufloesen) {
  const keys = new Set();
  const re = new RegExp(`\\basync\\s+${nom}\\s*\\(`, "g");
  for (const m of t.matchAll(re)) {
    const { ende } = aufrufKorpus(t, m.index + m[0].length);
    const auf = t.indexOf("{", ende);
    if (auf === -1) continue;
    let i = auf + 1, depth = 1;
    while (i < t.length && depth > 0) { if (t[i] === "{") depth++; else if (t[i] === "}") depth--; i++; }
    for (const w of t.slice(auf, i).matchAll(SCHREIB_PRIMITIVE)) {
      const k = aufloesen(w[1]);
      if (k) keys.add(k);
    }
  }
  return keys;
}

/** Les arguments d'un appel, parentheses appariees. */
function aufrufKorpus(t, ab) {
  const s = ab;
  let depth = 1, j = s;
  while (j < t.length && depth > 0) {
    const c = t[j];
    if (c === "(") depth++;
    else if (c === ")") depth--;
    j++;
  }
  return { body: t.slice(s, j - 1), ende: j };
}

/**
 *  Rend { paare, offen, befreit } :
 *   - `paare` : les couples [cle, domaine] de la matrice, tries ;
 *   - `offen` : Map cle -> Set(fichiers) des cles qu'un chemin SANS porte
 *     ecrit encore, donc exclues ;
 *   - `befreit` : Map cle -> Set(fichiers) des ecrivains exemptes ;
 *   - `ausnahmen` : Map cle -> Set("fichier · methode") des methodes exclues
 *     de leur porte (nurLesen, ohneWache) qui ecrivent quand meme, donc des
 *     cles exclues de la matrice.
 */
export function matrixAusDemCode(root) {
  /** Toute declaration EXACTE rencontree : { datei, schluessel, bereich }. */
  const exaktAlle = [];
  const dateien = quellDateien(root);
  const lies = (f) => ohneKommentar(fs.readFileSync(path.join(root, f), "utf8"));
  const quelle = new Map(dateien.map((f) => [f, lies(f)]));

  // ① les `const` propres a chaque fichier
  const eigen = new Map();
  for (const f of dateien) {
    const m = new Map();
    for (const x of quelle.get(f).matchAll(KEY_KONSTANTE)) m.set(x[1], x[2].replace(/^demo:/, ""));
    eigen.set(f, m);
  }
  // ② ses imports nommes, resolus chez le fichier qui exporte
  const nachbar = (von, spez) => {
    if (!spez.startsWith(".")) return null;
    const ziel = path.posix.normalize(path.posix.join(path.posix.dirname(von), spez));
    return quelle.has(ziel) ? ziel : null;
  };
  const tabelle = new Map();
  for (const f of dateien) {
    const m = new Map(eigen.get(f));
    for (const imp of quelle.get(f).matchAll(IMPORT_SATZ)) {
      const ziel = nachbar(f, imp[2]);
      if (!ziel) continue;
      const dort = eigen.get(ziel);
      for (const roh of imp[1].split(",")) {
        const teile = roh.trim().split(/\s+as\s+/);
        const name = teile[0].trim(), unter = (teile[1] || teile[0]).trim();
        if (dort.has(name) && !m.has(unter)) m.set(unter, dort.get(name));
      }
    }
    tabelle.set(f, m);
  }

  // ------------------------------------------------------------
  //  La table du balayage : fichier -> [porte, cles que SON corps ecrit].
  //
  //  On n'exclut PAS toutes les cles du fichier : `unterkunft/repository.js`
  //  porte une cascade sans garde (`mitarbeiterEntfernt`) et HUIT magasins,
  //  dont sept que cette cascade ne touche pas. Exclure les huit rendrait la
  //  migration inutile par prudence mal placee. On lit donc le CORPS de la
  //  porte sans garde — celui que le balayage assemble lui-meme — et on
  //  n'exclut que les cles qu'il ecrit.
  // ------------------------------------------------------------
  const vomBalayage = new Map();
  for (const tor of balayen(path.join(root, "src"), { mitKorpus: true })) {
    if (!tor.schreibend || !tor.ohneGarde) continue;
    // `z.code` est la ligne DESHABILLEE (le balayage vide les chaines pour que
    // ses motifs ne s'y trompent pas) : la cle y est devenue `""`. On lit donc
    // le TEXTE, et on retire les commentaires soi-meme.
    const korpus = (tor.korpus || []).map((z) => z.txt || "").join("\n");
    const konst = tabelle.get(tor.datei) || new Map();
    const cles = new Set();
    for (const m of ohneKommentar(korpus).matchAll(SCHREIB_PRIMITIVE)) {
      const tok = m[1];
      const k = tok.startsWith('"') ? tok.slice(1, -1).replace(/^demo:/, "") : konst.get(tok);
      if (k) cles.add(k);
    }
    if (!vomBalayage.has(tor.datei)) vomBalayage.set(tor.datei, []);
    vomBalayage.get(tor.datei).push({ porte: tor.porte, cles });
  }

  const perKey = new Map();
  const offen = new Map();
  const befreit = new Map();
  // Les methodes EXCLUES de leur porte qui ecrivent : leur cle n'entre pas
  // dans la matrice (voir le bloc en bas de ce fichier).
  const ausnahmen = new Map();
  // R3.4 (28.10.2026, ohne Geste) — `confGeladen`/`conf2Geladen` (App.jsx) schrieben die
  // normalisierte Karte BEIM LADEN, ohne Garde : das machte state:conf/conf2 zu Ausnahmen.
  // Die Lade-Schreibung ist weg ; die Server-Matrix bleibt unverändert (Auftrag : keine
  // Rechte ändern). Ob conf/conf2 in die Matrix gehen, ist ein Rechte-Entscheid → 3.5.
  for (const k of ["state:conf", "state:conf2"]) {
    ausnahmen.set(k, new Set(["src/legacy/App.jsx · confGeladen/conf2Geladen (R3.4 : Lade-Schreibung entfernt, Matrix unverändert, Entscheid 3.5)"]));
  }

  for (const f of dateien) {
    const t2 = quelle.get(f);
    const konst = tabelle.get(f);
    const aufloesen = (tok) =>
      tok.startsWith('"') ? tok.slice(1, -1).replace(/^demo:/, "") : konst.get(tok);
    const exakt = new Map();
    const alle = new Set();

    // ① seriellesRepository(<cle>, repo, { wache: torWache(<domaine>, { je }) })
    //    — la seule source EXACTE : la cle et son domaine dans le meme appel.
    let i = 0;
    while ((i = t2.indexOf("seriellesRepository(", i)) !== -1) {
      const { body, ende } = aufrufKorpus(t2, i + "seriellesRepository(".length);
      const km = body.match(/^\s*("(?:demo:)?(?:state|app):[A-Za-z0-9_]+"|[A-Z][A-Z0-9_]*)\s*,/);
      const wm = body.match(/wache\s*:\s*torWache\(\s*"([a-z_]+)"/);
      if (wm) {
        const bs = new Set([wm[1], ...jeDomaenen(body)]);
        bs.forEach((b) => alle.add(b));
        const k = km && aufloesen(km[1]);
        if (k) {
          if (!exakt.has(k)) exakt.set(k, new Set());
          bs.forEach((b) => exakt.get(k).add(b));
        }
      }
      i = ende;
    }
    // ② mitWache(repo, torWache(<domaine>)) et les objets nus : le domaine est
    //    connu, la cle non — il vaut pour toutes les cles du fichier.
    //    07.11.2026 (gf-projekte, relecture C.aud-gf vh7e) — LA PORTE PAR MÉTHODE.
    //    Un domaine qui ne vaut que pour des méthodes nommées — `je: { m: "x" }` d'un
    //    mitWache, ou `mitWache({ m: … }, torWache("x"))` — ne vaut que pour les clés
    //    que CES méthodes écrivent (corps lu dans le fichier), pas pour tout le fichier.
    //    Sans cela, `projekte/repository.js` donnait « nachtrag » à state:projekte,
    //    akten, dokumentationen, kundenkataloge : la matrice jugeant en OU, le semis
    //    aurait ouvert ces clés à tout porteur de schreiben.nachtrag.
    const parMethode = [];   // [{ bereich, methoden: [..] }]
    let wi = 0;
    while ((wi = t2.indexOf("mitWache(", wi)) !== -1) {
      const { body, ende } = aufrufKorpus(t2, wi + "mitWache(".length);
      const tw = body.match(/torWache\(\s*"([a-z_]+)"/);
      const objekt = body.match(/^\s*\{\s*([A-Za-z_$][\w$]*)\s*:/);
      if (tw && objekt) parMethode.push({ bereich: tw[1], methoden: [objekt[1]] });
      else if (tw) alle.add(tw[1]);
      for (const [mth, b] of jeMethoden(body)) parMethode.push({ bereich: b, methoden: [mth] });
      wi = ende;
    }
    for (const m of t2.matchAll(/wache\s*:\s*torWache\(\s*"([a-z_]+)"/g)) alle.add(m[1]);
    const parMethodeKeys = new Map();   // cle -> Set(domaines)
    for (const { bereich, methoden } of parMethode) {
      for (const mth of methoden) {
        for (const k of methodenSchluessel(t2, mth, aufloesen)) {
          if (!parMethodeKeys.has(k)) parMethodeKeys.set(k, new Set());
          parMethodeKeys.get(k).add(bereich);
        }
      }
    }
    if (KASKADE[f]) KASKADE[f].forEach((b) => alle.add(b));

    const keys = new Set();
    for (const m of t2.matchAll(SCHREIB_PRIMITIVE)) {
      const k = aufloesen(m[1]);
      if (k) keys.add(k);
    }
    // ① ce que le BALAYAGE mesure sur ce fichier : une porte qui ecrit et
    //    qu'aucune garde ne juge. Toutes les cles du fichier sortent alors.
    for (const { porte, cles } of vomBalayage.get(f) || []) {
      for (const k of cles) {
        if (!ausnahmen.has(k)) ausnahmen.set(k, new Set());
        ausnahmen.get(k).add(`${f} · ${porte} (balayage: ecrit sans garde)`);
      }
    }
    // ② et ma propre detection, gardee comme seconde source.
    for (const [zielKey, methoden] of ausnahmenDieSchreiben(t2, konst)) {
      for (const k of zielKey === "*" ? keys : [zielKey]) {
        if (!k) continue;
        if (!ausnahmen.has(k)) ausnahmen.set(k, new Set());
        for (const m of methoden) ausnahmen.get(k).add(`${f} · ${m}`);
      }
    }

    for (const k of keys) {
      if (EXEMPT.test(f)) {
        if (!befreit.has(k)) befreit.set(k, new Set());
        befreit.get(k).add(f);
        continue;
      }
      if (alle.size === 0) {
        if (!offen.has(k)) offen.set(k, new Set());
        offen.get(k).add(f);
        continue;
      }
      if (!perKey.has(k)) perKey.set(k, new Set());
      for (const b of exakt.get(k) || alle) perKey.get(k).add(b);
      for (const b of (exakt.has(k) ? [] : parMethodeKeys.get(k) || [])) perKey.get(k).add(b);
    }

    //  ============================================================
    //  24.10.2026 — JE TROUVAIS LA PORTE, ET JE LA JETAIS.
    //
    //  La boucle ci-dessus ne lit `exakt` que pour les clefs de `keys`, et
    //  `keys` vient de `SCHREIB_PRIMITIVE` — une heuristique sur les
    //  ECRITURES du fichier. Un depot dont les ecritures passent par l'objet
    //  `kv` enveloppe par `seriellesRepository` n'en declenche AUCUNE : `keys`
    //  sort vide, la boucle ne tourne pas, et la declaration que j'appelle
    //  moi-meme « la seule source EXACTE » (route ①, l.222 : la clef ET son
    //  domaine dans le MEME appel) est perdue.
    //
    //  MESURE, AVANT DE CORRIGER — l'ecart porte sur UN cas dans tout le
    //  depot, pas sur une famille :
    //    src/modules/abwesenheit/repository.js  state:antraege  abwesenheit
    //      keys = []   exakt = { state:antraege -> abwesenheit }
    //  (`ABWESENHEIT_KEY = "state:antraege"`, repository.js:57 ; la garde est
    //  `wache: torWache("abwesenheit")`, l.161.)
    //
    //  CE QUE CA A COUTE : le semis SQL portait la paire, ma recomputation ne
    //  la portait plus, et le banc l15 ⑥ a ete lu comme « le semis est en
    //  retard ». Deux migrations l'ont retiree du semis. Pour `state:qualis`
    //  et `state:statistik` c'etait juste (elles venaient de la route ②, le
    //  domaine du FICHIER `verwaltung/repository.js`, qui a bien perdu
    //  `abwesenheit`). Pour `state:antraege`, NON : la porte existe toujours.
    //  Le banc disait vrai — « le semis du SQL ne peut pas deriver du code » —
    //  et c'est la derivation qui etait fausse.
    //
    //  UNE DECLARATION EXACTE N'A PAS BESOIN D'ETRE CONFIRMEE PAR UNE
    //  HEURISTIQUE. Les deux gardes qui comptent restent EN AMONT de la sortie
    //  (`offen`, `ausnahmen` : une clef ecrite hors porte, ou par une methode
    //  exclue, est ecartee a l'assemblage final) — donc rien ne se relache
    //  ici : on cesse seulement de perdre ce qu'on avait deja vu.
    //  ============================================================
    //  LE REGISTRE DES DECLARATIONS EXACTES, rendu au lecteur : c'est ce qui
    //  permet a un banc d'exiger qu'AUCUNE ne se perde en silence. Sans lui,
    //  la perte du 24.10 n'etait visible que par une sonde posee a la main.
    for (const [k, bs] of exakt)
      for (const b of bs) exaktAlle.push({ datei: f, schluessel: k, bereich: b });
    if (!EXEMPT.test(f))
      for (const [k, bs] of exakt) {
        if (keys.has(k)) continue;              // deja traite par la boucle
        if (!perKey.has(k)) perKey.set(k, new Set());
        bs.forEach((b) => perKey.get(k).add(b));
      }
  }

  for (const h of HANDGARDE) {
    if (!quelle.has(h.datei) || quelle.get(h.datei).split(h.beleg).length - 1 < (h.anzahl || 1)) continue;
    if (h.spiegel && !perKey.has(h.schluessel)) perKey.set(h.schluessel, new Set());
    if (perKey.has(h.schluessel)) perKey.get(h.schluessel).add(h.bereich);
  }

  // KASKADE_GEDECKT : la cascade est couverte seulement si la verification tient.
  for (const g of KASKADE_GEDECKT) {
    if (!kaskadeGedeckt(g, quelle) || !ausnahmen.has(g.schluessel) || !perKey.has(g.schluessel)) continue;
    const rest = [...ausnahmen.get(g.schluessel)].filter((x) => !(x.startsWith(g.datei + " · ") && x.includes(g.methode)));
    if (rest.length) ausnahmen.set(g.schluessel, new Set(rest));
    else ausnahmen.delete(g.schluessel);
    perKey.get(g.schluessel).add(g.bereich);
  }

  for (const t of TOR_JE_METHODE) {
    const roh = quelle.get(t.datei);
    if (!roh || (roh.match(/\bsSet\(/g) || []).length !== t.schreibt) continue;
    const alleMethoden = Object.values(t.schluessel).flatMap((x) => x.methoden);
    if (![...t.beleg, ...alleMethoden].every((b) => roh.includes(b))) continue;
    for (const [k, { bereiche }] of Object.entries(t.schluessel)) {
      const o = offen.get(k);
      if (!o || !o.has(t.datei)) continue;
      o.delete(t.datei);
      if (!o.size) offen.delete(k);
      if (!perKey.has(k)) perKey.set(k, new Set());
      bereiche.forEach((b) => perKey.get(k).add(b));
    }
  }

  const paare = [];
  for (const [k, bs] of perKey) {
    if (offen.has(k)) continue;        // un chemin sans porte l'ecrit encore
    if (ausnahmen.has(k)) continue;    // une methode exclue de la porte ecrit
    for (const b of bs) paare.push([k, b]);
  }
  paare.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  return { paare, offen, befreit, ausnahmen, exaktAlle };
}

// ============================================================
//  16.10.2026 · BUGS-947 · L15, CORRECTION DE MA PROPRE MATRICE — UNE
//  METHODE EXCLUE DE LA PORTE EST UN CHEMIN SANS PORTE, MEME QUAND LE
//  FICHIER EN A UNE.
//
//  CE QUE J'AVAIS MANQUE, et c'est le defaut que cette migration etait censee
//  eviter : la regle de construction demandait que TOUS les ecrivains d'une
//  cle passent par une porte declaree, et je l'avais implementee comme « le
//  FICHIER porte une porte ». Or `seriellesRepository` et `mitWache`
//  acceptent deux listes d'EXCLUSION, et une methode qui y figure n'est PAS
//  gardee :
//   - `nurLesen` : la methode sort de la file d'ecriture ET de la garde —
//     declarée lecture pure ;
//   - `ohneWache` : la methode reste dans la file mais la garde ne la juge
//     pas (une cascade, un geste systeme, un acte du lecteur).
//
//  MESURE DU 16.10 : VINGT-TROIS methodes exclues de leur porte ECRIVENT,
//  sur ONZE cles. Le cas le plus grave n'est pas une cascade :
//  `materialRepository.uebersicht` est declaree `nurLesen` et appelle
//  `sSet(MATERIAL_KEY, …)` (elle complete l'inventaire depuis les
//  Stammdaten). Elle s'execute donc a la simple OUVERTURE de l'ecran, pour
//  n'importe qui — et le `qm` ouvre « material » sans etre dans la liste
//  d'ecriture du domaine. Matrice armee, le serveur lui aurait refuse une
//  ecriture que l'ecran ne lui demandait meme pas : un ecran casse en
//  production, par la garde censee le proteger.
//
//  LES CASCADES SONT DU MEME BOIS. `mitarbeiterEntfernt` (material, fuhrpark,
//  unterkunft, fahrgemeinschaft, fahrgemeinschaften) est l'Austritt conduit
//  par la Verwaltung ; `baustelleArchivieren` la fermeture d'un chantier ;
//  `statusSetzen` est appelee depuis le Datencenter, les Aushaenge et un
//  composant (`FgVorschlaege.jsx`) ; les quatre portes de `notation` depuis
//  la Durchfuehrung, les Antraege et un hook. Leurs appelants ne portent pas
//  tous une porte, et `src/legacy/App.jsx` en appelle trois sans aucune.
//
//  DONC : une cle dont UNE methode exclue ecrit sort de la matrice, comme une
//  cle qu'un chemin sans porte ecrit encore. Onze cles sortent. Le serveur
//  continue de ne jamais refuser plus que l'ecran — c'est la seule promesse
//  qui rend cette migration applicable sans la jouer.
//
//  CE QU'IL FAUT POUR LES RECUPERER (hors de ce lot) : que la methode cesse
//  d'ecrire (cas `uebersicht` : le complement depuis les Stammdaten appartient
//  a une porte gardee), ou qu'elle porte la porte de son appelant.
// ============================================================
const AUSNAHME_LISTE = /\b(?:nurLesen|ohneWache)\s*:\s*\[([^\]]*)\]/g;
const SCHREIB_RUMPF = /\b(?:sSet|setzeRoh|schreibe)\s*\(/;

/** Le corps de chaque methode nommee EXACTEMENT `name` dans `t`. */
function methodenRumpf(t, name) {
  const re = new RegExp("(?:^|[^A-Za-z0-9_$.])(?:async\\s+)?" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\(", "g");
  const aus = [];
  let m;
  while ((m = re.exec(t)) !== null) {
    const ab = m.index + m[0].length;
    const { ende } = aufrufKorpus(t, ab);
    const k = t.slice(ende, ende + 12).match(/^\s*\{/);
    if (!k) continue;
    let d = 1, j = ende + k[0].length;
    while (j < t.length && d > 0) { const c = t[j]; if (c === "{") d++; else if (c === "}") d--; j++; }
    aus.push(t.slice(ende + k[0].length, j - 1));
  }
  return aus;
}

/** Rend Map cle -> [ "methode (nurLesen|ohneWache)" ] pour un fichier : les
 *  methodes exclues de la porte qui ecrivent quand meme. `t` est le texte
 *  SANS commentaire, `konst` la table des constantes du fichier. */
export function ausnahmenDieSchreiben(t, konst) {
  const aus = new Map();
  const schreibt = (name) => {
    const rumpf = methodenRumpf(t, name);
    if (rumpf.some((r) => SCHREIB_RUMPF.test(r))) return "directement";
    for (const r of rumpf)
      for (const d of r.matchAll(/\b([A-Za-z0-9_$]+)\.([A-Za-z0-9_$]+)\s*\(/g)) {
        if (d[2] === name || ["Math", "JSON", "Object", "Array", "String", "Number"].includes(d[1])) continue;
        if (methodenRumpf(t, d[2]).some((x) => SCHREIB_RUMPF.test(x))) return `via ${d[1]}.${d[2]}`;
      }
    return null;
  };
  for (const auf of ["seriellesRepository(", "mitWache("]) {
    let i = 0;
    while ((i = t.indexOf(auf, i)) !== -1) {
      const { body, ende } = aufrufKorpus(t, i + auf.length);
      i = ende;
      // la cle : premier argument de seriellesRepository ; pour mitWache elle
      // n'est pas dans l'appel, et vaut alors pour toutes les cles du fichier.
      let key = null;
      if (auf === "seriellesRepository(") {
        const km = body.match(/^\s*("(?:demo:)?(?:state|app):[A-Za-z0-9_]+"|[A-Z][A-Z0-9_]*)\s*,/);
        key = km ? (km[1].startsWith('"') ? km[1].slice(1, -1).replace(/^demo:/, "") : konst.get(km[1])) : null;
      }
      for (const liste of body.matchAll(AUSNAHME_LISTE))
        for (const n of liste[1].matchAll(/"([^"]+)"/g)) {
          const wie = schreibt(n[1]);
          if (!wie) continue;
          const ziel = key || "*";
          if (!aus.has(ziel)) aus.set(ziel, []);
          aus.get(ziel).push(`${n[1]} ${wie}`);
        }
    }
  }
  return aus;
}

/** KASKADE_GEDECKT : un seul fichier appelant, porte du domaine declare, methode
 *  appelante ni exemptee (ohneWache/nurLesen) ni deportee (je). */
export function kaskadeGedeckt(g, quelle) {
  const aufrufer = [...quelle.entries()].filter(([, t]) => t.includes(g.aufruf)).map(([f]) => f);
  if (aufrufer.length !== 1 || aufrufer[0] !== g.aufrufer) return false;
  const t = quelle.get(g.aufrufer);
  if (!t.includes(`wache: torWache("${g.bereich}"`)) return false;
  const methode = g.aufruf.split(".")[1].replace("(", "");
  for (const m of t.matchAll(AUSNAHME_LISTE)) if (m[1].includes(`"${methode}"`)) return false;
  if (new RegExp(`\\bje\\s*:\\s*\\{[^}]*\\b${methode}\\s*:`).test(t)) return false;
  return true;
}
