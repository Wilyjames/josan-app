// ============================================================
//  LAUF 4 · K9 · LA GARDE RÉSEAU DU JEU À BLANC (Wortlaut 540, Wortlaut 541).
//
//  MESURE DU LOT M3, 12.10.2026, sur la machine de le propriétaire : le jeu à blanc
//  n'écrivait rien de son propre chef, et le staging RECEVAIT quand même trois
//  écritures à la première passe — POST /rest/v1/rpc/glocke_senden,
//  POST /rest/v1/rpc/glocke_zurueckziehen, PATCH /rest/v1/app_state. Ce ne
//  sont pas des gestes du joueur : c'est la cascade que l'APP rejoue d'elle-
//  même en se chargeant. « Ne rien cliquer » ne suffit donc pas.
//
//  DEMANDE DU DIRIGEANT DE LA PHASE F (12.10) : à blanc, l'exécuteur doit
//  refuser TOUTE sortie réseau PAR CONSTRUCTION, et non par une liste de
//  chemins connus. Une liste de chemins est une promesse : elle vaut ce que
//  valent les mesures de la veille, et la requête que personne n'a encore vue
//  passe. La garde est donc RENVERSÉE depuis le 12.10 :
//
//    · une seule adresse répond : l'ORIGINE DE LA COPIE FIGÉE, servie en
//      local (http://lauf4.staging.localhost:<port>) ;
//    · tout le reste est ABANDONNÉ, quel que soit l'hôte, la méthode et le
//      chemin, qu'on l'ait mesuré ou non, y compris une adresse illisible ;
//    · chaque refus est NOTÉ (hôte, méthode, chemin, geste), et la preuve est
//      écrite à côté du BEWEIS : ABGEWIESEN-<jour>.json. Jamais une valeur de
//      requête, jamais un en-tête : seuls les NOMS des paramètres.
//
//  CE QU'UNE GARDE SCELLÉE NE MESURE PAS, ET IL FAUT LE DIRE : les écrans
//  arrivent sans leurs données. Le jeu à blanc scellé prouve que les écrans
//  s'ouvrent, que les pas se résolvent et que les ancres de la coque existent ;
//  il ne prouve pas l'existence d'une ancre qui n'apparaît qu'une fois les
//  données chargées. Pour cette répétition-là, et SEULEMENT sur demande
//  explicite (`--lesen-durchlassen`), les LECTURES de la base repassent — et
//  le tri ne se fait alors jamais par la méthode seule : chez Supabase une
//  lecture se fait en POST dès qu'elle passe par une fonction
//  (POST /rest/v1/rpc/plan_woche_lesen est une lecture, 36 appels mesurés par
//  M3 sur dix gestes). Ce mode est noté dans la preuve : il n'est pas scellé.
//
//  Cette garde ne vit QU'À BLANC. Au jeu réel, rien n'est routé : les gestes
//  doivent écrire.
// ============================================================

import { writeFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RACINE } from "../geste-schema.mjs";
import { geheimnisSpur } from "./beweis.mjs";

/** Les hôtes de la base (le mode non scellé, et le banc de M3). */
export const istBasisHost = (host) => /(^|\.)supabase\.co$/i.test(String(host || "").toLowerCase());

/** Les méthodes qui ne peuvent rien écrire. */
export const LESE_METHODEN = Object.freeze(["GET", "HEAD", "OPTIONS"]);

/**
 * Les fonctions qui LISENT bien qu'elles s'appellent en POST. Le nom le dit :
 * la maison nomme ses fonctions de lecture `…_lesen`. Ne sert qu'au mode
 * `--lesen-durchlassen` ; la garde scellée n'en a pas besoin.
 */
export const LESEN_MUSTER = Object.freeze([/(^|_)lesen(_|$)/i, /(^|_)laden(_|$)/i, /(^|_)holen(_|$)/i]);

/** Les chemins d'écriture mesurés par M3 le 12.10 : le banc les garde fermés. */
export const GEMESSENE_SCHREIBPFADE = Object.freeze([
  "/rest/v1/app_state", "/rest/v1/rpc/glocke_senden", "/rest/v1/rpc/glocke_zurueckziehen",
  "/rest/v1/rpc/app_speicher_statistik", "/functions/v1/admin-accounts",
]);

/** L'origine d'une adresse (« http://hôte:port »), ou null si elle ne se lit pas. */
export function originVonUrl(url) {
  try { const u = new URL(String(url)); return `${u.protocol}//${u.host}`; } catch { return null; }
}

/**
 * Cette requête peut-elle partir pendant un jeu à blanc ?
 * `basis` est l'adresse de la copie figée : la seule origine qui répond.
 * Rend { durch, grund, ziel }.
 */
export function darfDurch(methode, url, { basis = null, lesenOffen = false } = {}) {
  const m = String(methode || "GET").toUpperCase();
  let u;
  try { u = new URL(String(url)); } catch {
    return { durch: false, grund: "adresse illisible : à blanc, ce qui ne se lit pas ne part pas", ziel: null };
  }
  if (!/^https?:$/.test(u.protocol)) return { durch: true, grund: `${u.protocol} ne sort pas de la machine`, ziel: null };
  const o = `${u.protocol}//${u.host}`;
  const basisOrigin = originVonUrl(basis);
  if (basisOrigin && o === basisOrigin) return { durch: true, grund: "la copie figée, servie en local", ziel: o };
  if (!basisOrigin) return { durch: false, grund: "la copie figée n'est pas nommée : à blanc, aucune origine n'est permise", ziel: o };
  if (lesenOffen && istBasisHost(u.hostname)) {
    const ouvert = (g) => ({ durch: true, grund: `${g} (mode --lesen-durchlassen : non scellé)`, ziel: o });
    if (LESE_METHODEN.includes(m)) return ouvert(`${m} ne peut rien écrire`);
    if (/^\/auth\/v1\//.test(u.pathname)) return ouvert("la porte des sessions, sans laquelle le jeton ne se rafraîchit plus");
    const rpc = /^\/rest\/v1\/rpc\/([A-Za-z0-9_]+)$/.exec(u.pathname);
    if (rpc && LESEN_MUSTER.some((r) => r.test(rpc[1]))) return ouvert(`${rpc[1]} est une lecture faite en ${m}`);
    return { durch: false, grund: `${m} ${u.pathname} : écriture arrêtée par la garde du jeu à blanc`, ziel: o };
  }
  return { durch: false, grund: `${m} ${u.pathname} vers ${o} : arrêtée par la garde, seule la copie figée répond à blanc`, ziel: o };
}

/**
 * La note d'une requête jugée. Elle ne porte JAMAIS une valeur de requête ni
 * un en-tête : seuls les NOMS des paramètres, parce qu'une valeur peut être
 * un jeton. PURE.
 */
export function anfrageNotiz(methode, url, d, { geste = null, uhr = null } = {}) {
  let host = null, pfad = String(url).slice(0, 120), abfrage = [];
  try {
    const u = new URL(String(url));
    host = u.host; pfad = u.pathname;
    abfrage = [...new Set([...u.searchParams.keys()])].sort();
  } catch { /* adresse illisible : elle reste telle quelle, tronquée */ }
  return {
    geste, uhr, methode: String(methode || "GET").toUpperCase(), host, pfad, abfrage,
    grund: d.grund, blockiert: !d.durch,
  };
}

/** Le même refus deux fois ? (la clef de regroupement de la preuve) */
const zielClef = (z) => `${z.blockiert ? "x" : "o"} ${z.methode} ${z.host || "?"}${z.pfad}`;

/**
 * La preuve du jeu à blanc : la liste des requêtes abandonnées, groupées par
 * cible, et les fuites (ce qui est SORTI malgré la garde). PURE.
 */
export function netzBericht({ tag, basis, lesenOffen = false, maschine = null, zeilen = [], gesten = null } = {}) {
  const ziele = new Map();
  for (const z of zeilen) {
    const c = zielClef(z);
    let e = ziele.get(c);
    if (!e) { e = { methode: z.methode, host: z.host, pfad: z.pfad, blockiert: z.blockiert, grund: z.grund, zahl: 0, abfrage: [], gesten: [] }; ziele.set(c, e); }
    e.zahl += 1;
    for (const a of z.abfrage) if (!e.abfrage.includes(a)) e.abfrage.push(a);
    if (z.geste && !e.gesten.includes(z.geste) && e.gesten.length < 10) e.gesten.push(z.geste);
  }
  const nach_ziel = [...ziele.values()].sort((a, b) => b.zahl - a.zahl || a.pfad.localeCompare(b.pfad));
  const fuite = zeilen.filter((z) => !z.blockiert);
  return {
    erzeugt: new Date().toISOString(), tag, maschine, basis,
    modus: lesenOffen ? "trocken-lesen-offen" : "trocken-scelle",
    regel: lesenOffen
      ? "Jeu à blanc NON SCELLÉ, demandé par --lesen-durchlassen : seules les LECTURES de la base repassent, en plus de la copie figée. Toute écriture reste abandonnée."
      : "Jeu à blanc SCELLÉ : une seule origine répond, celle de la copie figée servie en local. Toute autre requête est abandonnée par construction, quel que soit son hôte, sa méthode et son chemin.",
    anzahl: {
      abgewiesen: zeilen.filter((z) => z.blockiert).length,
      durchgelassen: fuite.length,
      ziele: nach_ziel.length,
      gesten: gesten === null ? null : gesten,
    },
    nach_ziel, zeilen,
  };
}

/**
 * Pose la garde sur un contexte. Elle route TOUT (`**\/*`), pas seulement la
 * base : c'est ce qui la rend scellée par construction.
 * `melde(note)` est appelé pour chaque requête abandonnée, et pour chaque
 * requête laissée passer vers une autre origine que la copie figée.
 * Rend true si la garde est posée (un contexte sans `route` le DIT, au lieu de
 * laisser croire à une garde).
 */
export async function gardeSetzen(context, melde = () => {}, { basis = null, lesenOffen = false, geste = () => null } = {}) {
  if (!context || typeof context.route !== "function") return false;
  const basisOrigin = originVonUrl(basis);
  await context.route("**/*", async (route) => {
    const req = route.request();
    const url = req.url();
    if (basisOrigin && originVonUrl(url) === basisOrigin) { await route.continue(); return; }
    const d = darfDurch(req.method(), url, { basis, lesenOffen });
    const g = geste() || {};
    melde(anfrageNotiz(req.method(), url, d, { geste: g.id || null, uhr: g.uhr || null }));
    if (d.durch) { await route.continue(); return; }
    await route.abort("blockedbyclient");
  });
  return true;
}

/** Le dossier de la preuve : celui du BEWEIS. */
export const ABGEWIESEN_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");

/** La preuve d'un jour de jeu à blanc, à côté de son TROCKEN-<jour>.jsonl.
 *  Le chemin RENDU est toujours en « / » : la preuve se cite dans des rapports
 *  lus sur les deux systèmes, et le banc l'exige tel quel (un join de Windows
 *  rendait \tmp\d\… — réquisition coordination 12.10, K9 reprend à contenu égal). */
export const abgewiesenDatei = (tag, { dir = ABGEWIESEN_DIR } = {}) => join(dir, `ABGEWIESEN-${tag}.json`).replace(/\\/g, "/");

/**
 * Écrit la preuve. Elle ne part JAMAIS avec un secret : si la trace d'un
 * jeton ou d'un en-tête s'y trouve, rien n'est écrit et la raison est dite.
 */
export function abgewiesenSchreiben(datei, bericht, { schreiben = writeFileSync, mkdir = mkdirSync } = {}) {
  const spur = geheimnisSpur(bericht);
  if (spur) throw new Error(`preuve réseau non écrite : ${spur} (la garde ne note que les NOMS des paramètres)`);
  mkdir(dirname(datei), { recursive: true });
  schreiben(datei, JSON.stringify(bericht, null, 2) + "\n");
  return datei;
}

// ------------------------------------------------------------
//  LA PREUVE SANS NAVIGATEUR : la garde jugée sur les adresses que l'APP
//  ELLE-MÊME construit. On ne lui soumet pas une liste choisie par K9 : on lit
//  dans `src/` tous les hôtes extérieurs nommés, toutes les fonctions rpc et
//  toutes les tables appelées, et on demande à la garde ce qu'elle en fait.
//  C'est ce qui distingue « par construction » de « par promesse » : la mesure
//  se refait, sans réseau, sans base et sans navigateur.
// ------------------------------------------------------------

/** Tous les fichiers de code sous une racine (sans node_modules). */
function dateienUnter(wurzel, endungen = [".js", ".jsx", ".mjs", ".ts", ".tsx"], aus = []) {
  let eintraege = [];
  try { eintraege = readdirSync(wurzel, { withFileTypes: true }); } catch { return aus; }
  for (const e of eintraege) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const pfad = join(wurzel, e.name);
    if (e.isDirectory()) dateienUnter(pfad, endungen, aus);
    else if (endungen.some((x) => e.name.endsWith(x))) aus.push(pfad);
  }
  return aus;
}

/**
 * Les adresses que l'app construit : les hôtes extérieurs qu'elle nomme, les
 * fonctions rpc et les tables qu'elle appelle. PURE au sens où elle ne lit que
 * du code source.
 */
export function appAdressen({ wurzel = join(RACINE, "src"), basisUrl = "https://sbiwnyrmfroabvnbjslj.supabase.co" } = {}) {
  const hosts = new Set(), rpc = new Set(), tabellen = new Set();
  for (const d of dateienUnter(wurzel)) {
    let t = "";
    try { t = readFileSync(d, "utf8"); } catch { continue; }
    for (const m of t.matchAll(/https?:\/\/[a-zA-Z0-9._-]+/g)) { try { hosts.add(new URL(m[0]).host); } catch { /* adresse construite : ignorée */ } }
    for (const m of t.matchAll(/\brpc\(\s*["'`]([a-z0-9_]+)/gi)) rpc.add(m[1]);
    for (const m of t.matchAll(/\bfrom\(\s*["'`]([a-z0-9_]+)["'`]\s*\)/gi)) tabellen.add(m[1]);
  }
  const versuche = [];
  for (const h of [...hosts].sort()) versuche.push(["GET", `https://${h}/`]);
  for (const f of [...rpc].sort()) for (const m of ["POST", "GET"]) versuche.push([m, `${basisUrl}/rest/v1/rpc/${f}`]);
  for (const t of [...tabellen].sort()) for (const m of ["GET", "POST", "PATCH", "DELETE"]) versuche.push([m, `${basisUrl}/rest/v1/${t}?select=*`]);
  return { hosts: [...hosts].sort(), rpc: [...rpc].sort(), tabellen: [...tabellen].sort(), versuche };
}

/** La garde jugée sur ces adresses, plus celles de la copie figée. */
export function gardeMessen({ basis, wurzel = undefined, lesenOffen = false } = {}) {
  const a = appAdressen(wurzel ? { wurzel } : {});
  const versuche = [...a.versuche, ["GET", `${basis}/index.html`], ["GET", `${basis}/assets/index-abc.js`]];
  const durchgelassen = [];
  let gestoppt = 0;
  for (const [m, u] of versuche) {
    const d = darfDurch(m, u, { basis, lesenOffen });
    if (d.durch) durchgelassen.push({ methode: m, url: u, grund: d.grund }); else gestoppt += 1;
  }
  return { ...a, versuche: versuche.length, gestoppt, durchgelassen };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--basis");
  const basis = i >= 0 && args[i + 1] ? args[i + 1] : "http://lauf4.staging.localhost:4609";
  for (const lesenOffen of [false, true]) {
    const r = gardeMessen({ basis, lesenOffen });
    console.log(`${lesenOffen ? "non scellé (--lesen-durchlassen)" : "scellé"} : ${r.versuche} adresse(s) construite(s) par l'app, ${r.gestoppt} arrêtée(s), ${r.durchgelassen.length} passée(s)`);
    if (!lesenOffen) for (const d of r.durchgelassen) console.log(`    passe : ${d.methode} ${d.url} (${d.grund})`);
  }
  const r = gardeMessen({ basis });
  console.log(`lues dans src/ : ${r.hosts.length} hôte(s) extérieur(s), ${r.rpc.length} fonction(s) rpc, ${r.tabellen.length} table(s)`);
  process.exit(r.durchgelassen.length === 2 ? 0 : 1);
}
