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

const EXEMPT = /^src\/(modules\/demo\/|lib\/demo|lib\/backup\.js$|modules\/einsatzsteuerung\/saat\.js$)/;
export const KASKADE = { "src/lib/baustelleCascade.js": ["plan"] };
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
  for (const w of ["src/modules", "src/lib", "src/legacy"]) {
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
 *   - `befreit` : Map cle -> Set(fichiers) des ecrivains exemptes.
 */
export function matrixAusDemCode(root) {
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

  const perKey = new Map();
  const offen = new Map();
  const befreit = new Map();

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
    for (const m of t2.matchAll(/mitWache\([^;]*?torWache\(\s*"([a-z_]+)"/g)) alle.add(m[1]);
    for (const m of t2.matchAll(/wache\s*:\s*torWache\(\s*"([a-z_]+)"/g)) alle.add(m[1]);
    if (KASKADE[f]) KASKADE[f].forEach((b) => alle.add(b));

    const keys = new Set();
    for (const m of t2.matchAll(SCHREIB_PRIMITIVE)) {
      const k = aufloesen(m[1]);
      if (k) keys.add(k);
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
    }
  }

  const paare = [];
  for (const [k, bs] of perKey) {
    if (offen.has(k)) continue;        // un chemin sans porte l'ecrit encore
    for (const b of bs) paare.push([k, b]);
  }
  paare.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  return { paare, offen, befreit };
}
