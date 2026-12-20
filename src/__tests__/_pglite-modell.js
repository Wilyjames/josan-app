// ============================================================
//  LOT H (11.11.2026) — LA BASE MODÈLE DES BANCS PGLITE.
//
//  Constat mesuré : ~580 bancs *-pglite construisent chacun leur base en
//  rejouant le décor puis les ~730 migrations du dépôt (init + rejeu : 5 à 8 s
//  par base sous la charge du banc entier, plusieurs bases dans certains
//  fichiers). Le résultat est le même à l'octet d'un fichier à l'autre.
//
//  Ce module se pose à la place de "@electric-sql/pglite" POUR LES BANCS
//  (test.alias de vite.config.js) et ne change RIEN à ce qu'un banc écrit :
//    · `new PGlite(...)` rend une base PARESSEUSE ;
//    · tant que le banc ne fait que `db.exec(<texte>)` et que la SUITE EXACTE
//      des textes joués depuis la naissance est le début de la suite du
//      modèle (décor, puis migrations dans l'ordre officiel, puis la graine
//      et les droits de table), l'appel est NOTÉ, pas joué ;
//    · au premier autre geste (une requête, un texte inconnu, une migration
//      sautée…), la base NAÎT : elle charge l'image du modèle prise au plus
//      long début commun (PGlite `loadDataDir`, la copie physique de la
//      grappe : mêmes OID, mêmes droits, mêmes statistiques), rejoue en vrai
//      ce qui a été noté après cette image, puis le geste demandé. À partir
//      de là, c'est une PGlite ordinaire, privée à ce fichier.
//
//  L'isolation entre fichiers est intacte : chaque base est une copie en
//  mémoire, personne n'écrit dans l'image. La clé d'une image est l'empreinte
//  CHAÎNÉE de tous les textes joués avant elle (et de la version de PGlite,
//  et des extensions demandées) : une migration modifiée, ajoutée ou
//  réordonnée change la clé — l'image périmée n'est simplement plus trouvée.
//
//  Sans modèle prêt (premier fichier d'une course, autre décor, options
//  inconnues, horloge feinte pendant le rejeu), tout se joue en vrai, comme
//  avant. Le modèle est fabriqué À CÔTÉ, par un processus détaché
//  (_pglite-modell-bau.mjs), jamais dans la base d'un banc.
//
//  PGLITE_MODELL=aus   → ce module ne fait rien (la PGlite d'origine).
//  PGLITE_MODELL_SPUR=<fichier> → une ligne JSON par base née (mesure).
//  Sentinelle : src/__tests__/lot-h/pglite-modell.test.js
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as echtModul from "../../node_modules/@electric-sql/pglite/dist/index.js";

export * from "../../node_modules/@electric-sql/pglite/dist/index.js";

const Echt = echtModul.PGlite;
const EchtesDatum = globalThis.Date;
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.join(HIER, "..", "..");
export const MODELL_ORT = process.env.PGLITE_MODELL_ORT || path.join(WURZEL, "node_modules", ".cache", "josan-pglite-modell");
/** Une image vit au plus ce temps : les lignes qu'une migration date par now() ne vieillissent pas au-delà. */
export const MODELL_ALTER_MS = 3 * 3600 * 1000;
export const MODELL_FORMAT = "h1";
const AUS = process.env.PGLITE_MODELL === "aus";
const SPUR = process.env.PGLITE_MODELL_SPUR || "";

/** Ce que ce worker a fait naître (sentinelle et mesure) : bases chargées d'une image, bases nées vides. */
export const MODELL_STAND = { geladen: 0, frisch: 0, letzte: null };

/** Les appels SQL en cours dans ce worker, toutes bases confondues (lu par _stille.js : « la base est-elle au repos ? »). */
export const PG_LAUF = { laufend: 0, begonnen: 0, hoerer: null };
const GEZAEHLT = new Set(["query", "exec", "sql", "transaction", "describeQuery"]);
function gezaehlt(fn, echt) {
  return function (...a) {
    PG_LAUF.laufend++; PG_LAUF.begonnen++;
    if (PG_LAUF.hoerer) PG_LAUF.hoerer("pg");
    const fertig = () => { PG_LAUF.laufend--; if (PG_LAUF.hoerer) PG_LAUF.hoerer("pg-ende"); };
    let r;
    try { r = fn.apply(echt, a); } catch (e) { fertig(); throw e; }
    if (r && typeof r.then === "function") r.then(fertig, fertig); else fertig();
    return r;
  };
}

const sha = (s) => createHash("sha256").update(s).digest("hex");
export const pgliteVersion = () => JSON.parse(fs.readFileSync(path.join(WURZEL, "node_modules", "@electric-sql", "pglite", "package.json"), "utf8")).version;
/** L'empreinte de départ d'une base : format, version de PGlite, extensions demandées. */
export const kettenStart = (sig) => sha([MODELL_FORMAT, pgliteVersion(), sig, "tz:" + modellZone()].join("|"));
/** rouge-t1 (13.12) : le fuseau de la base. initdb l’écrit dans la configuration de la base (TimeZone, source
 *  « configuration file ») et l’image le garde : une image fabriquée sous TZ=UTC servie sous TZ=Europe/Berlin donnait une
 *  base en Etc/GMT0 (banc lot-h ① : défauts timestamptz de audit_g6_funktionen_aus_spur rendus en +00). Une image ne sert
 *  donc que le fuseau qui l’a fabriquée — empreinte, pointeur et verrou portent le fuseau. */
export function modellZone() { return process.env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone || ""; }
export const zeigerKurz = (sig) => sha(sig + "|tz:" + modellZone()).slice(0, 12);
/** L'empreinte après un texte de plus. */
export const kettenGlied = (h, sql) => sha(h + "|" + sha(sql));

/** Les options qu'on sait reproduire : rien, ou seulement `extensions` (par nom). Sinon `null` : PGlite d'origine. */
export function optionenSignatur(args) {
  if (args.length > 1) return null;
  const o = args[0];
  if (o === undefined) return "ext:";
  if (!o || typeof o !== "object") return null;
  const ks = Object.keys(o);
  if (ks.some((k) => k !== "extensions")) return null;
  const ext = o.extensions || {};
  if (typeof ext !== "object") return null;
  return "ext:" + Object.keys(ext).sort().join(",");
}

// ------------------------------------------------------------
//  Le registre des modèles sur le disque (lu une fois par signature et par worker)
// ------------------------------------------------------------
const register = new Map();
let bauGestartet = false;

function bauAnstossen() {
  if (bauGestartet || process.env.PGLITE_MODELL_BAU === "nie") return;
  bauGestartet = true;
  try {
    const kind = spawn(process.execPath, [path.join(HIER, "_pglite-modell-bau.mjs")], {
      cwd: WURZEL, detached: true, stdio: "ignore", env: { ...process.env, PGLITE_MODELL_ORT: MODELL_ORT },
    });
    kind.unref();
  } catch { /* sans fabrique, tout se joue en vrai */ }
}

/** Le modèle valable de cette signature : { glieder: Map(empreinte → rang), bilder: [{ rang, datei, gzip, sitzung }] } ou null. */
export function modellLesen(sig) {
  const rk = sig + "|tz:" + modellZone();   // rouge-t1 (13.12) : un worker qui change de fuseau (_berlin.js) relit le bon modèle
  if (register.has(rk)) return register.get(rk);
  let m = null;
  try {
    const zeiger = JSON.parse(fs.readFileSync(path.join(MODELL_ORT, "aktuell-" + zeigerKurz(sig) + ".json"), "utf8"));
    const frisch = EchtesDatum.now() - zeiger.gebaut < MODELL_ALTER_MS;
    if (frisch && zeiger.start === kettenStart(sig)) {
      const dir = path.join(MODELL_ORT, zeiger.ordner);
      const plan = JSON.parse(fs.readFileSync(path.join(dir, "plan.json"), "utf8"));
      m = { dir, glieder: new Map(Object.entries(plan.glieder)), bilder: plan.bilder };
    }
  } catch { m = null; }
  // Un modèle absent ou périmé : on demande sa fabrication (à côté) et ce worker
  // relira le registre à la prochaine base — jamais d'attente.
  if (m) register.set(rk, m); else bauAnstossen();
  return m;
}

function spur(zeile) {
  if (!SPUR) return;
  try { fs.appendFileSync(SPUR, JSON.stringify(zeile) + "\n"); } catch { /* mesure seulement */ }
}

// ------------------------------------------------------------
//  La base paresseuse
// ------------------------------------------------------------
function faul(args, sig) {
  const z = {
    echt: null, wird: null, h: kettenStart(sig), offen: [], bild: null, vor: null,
    modell: undefined,
  };
  const modell = () => (z.modell === undefined ? (z.modell = modellLesen(sig)) : z.modell);

  async function geboren(grund) {
    const m = z.offen.length ? modell() : null;
    let ab = 0;
    let echt;
    if (m && z.bild) {
      // l'image la plus avancée qui ne dépasse pas ce que le banc a joué
      const b = z.bild;
      const roh = fs.readFileSync(path.join(m.dir, b.datei));
      const blob = new Blob([roh], b.gzip ? { type: "application/x-gzip" } : {});
      echt = new Echt({ ...(args[0] || {}), loadDataDir: blob });
      await echt.waitReady;
      for (const [name, wert] of b.sitzung || []) await echt.query("select set_config($1, $2, false)", [name, wert]);
      ab = b.rang;
    } else {
      echt = new Echt(...args);
    }
    if (ab) MODELL_STAND.geladen++; else MODELL_STAND.frisch++;
    MODELL_STAND.letzte = { notiert: z.offen.length, bild: ab, grund };
    spur({ sig, notiert: z.offen.length, bild: ab, grund });
    for (let i = ab; i < z.offen.length; i++) await echt.exec(z.offen[i]);
    z.offen = [];
    if (z.vor) for (const k of Reflect.ownKeys(z.vor)) Object.defineProperty(echt, k, Object.getOwnPropertyDescriptor(z.vor, k));
    z.echt = echt;
    return echt;
  }
  const werden = (grund) => z.echt ? Promise.resolve(z.echt) : (z.wird || (z.wird = geboren(grund)));

  function exec(sql, optionen) {
    if (z.echt) return z.echt.exec(sql, optionen);
    if (z.wird) return z.wird.then((e) => e.exec(sql, optionen));
    // Noté seulement si : texte nu, horloge vraie, et la suite reste le début du modèle.
    if (typeof sql === "string" && optionen === undefined && globalThis.Date === EchtesDatum) {
      const m = modell();
      const h2 = kettenGlied(z.h, sql);
      const rang = m ? m.glieder.get(h2) : undefined;
      if (rang !== undefined && rang === z.offen.length + 1) {
        z.h = h2; z.offen.push(sql);
        const b = m.bilder.find((x) => x.rang === rang);
        if (b) z.bild = b;
        return Promise.resolve([]);
      }
    }
    return werden("exec").then((e) => e.exec(sql, optionen));
  }

  const proto = Echt.prototype;
  return new Proxy({}, {
    get(_t, p) {
      if (z.echt) { const v = z.echt[p]; return typeof v !== "function" ? v : GEZAEHLT.has(p) ? gezaehlt(v, z.echt) : v.bind(z.echt); }
      if (z.vor && Object.prototype.hasOwnProperty.call(z.vor, p)) return z.vor[p];
      if (p === "exec") return gezaehlt(exec, null);
      if (p === "then") return undefined;
      if (p === "waitReady") return Promise.resolve();
      if (p === "ready") return true;
      if (p === "closed") return false;
      if (p === "close") return () => (z.wird ? z.wird.then((e) => e.close()) : Promise.resolve());
      if (typeof p === "symbol") return proto[p];
      if (typeof proto[p] === "function") { const f = (...a) => werden(String(p)).then((e) => e[p](...a)); return GEZAEHLT.has(p) ? gezaehlt(f, null) : f; }
      return undefined;
    },
    set(_t, p, v) { if (z.echt) { z.echt[p] = v; return true; } (z.vor || (z.vor = {}))[p] = v; return true; },
    defineProperty(_t, p, d) { Object.defineProperty(z.echt || z.vor || (z.vor = {}), p, d); return true; },
    getOwnPropertyDescriptor(_t, p) { const d = Object.getOwnPropertyDescriptor(z.echt || z.vor || {}, p); if (d) d.configurable = true; return d; },
    has(_t, p) { return z.echt ? p in z.echt : p in proto || !!(z.vor && p in z.vor); },
    ownKeys() { return Reflect.ownKeys(z.echt || z.vor || {}); },
    deleteProperty(_t, p) { return delete (z.echt || z.vor || {})[p]; },
    getPrototypeOf() { return proto; },
  });
}

/** La PGlite des bancs : paresseuse quand ses options sont reproductibles, celle d'origine sinon. */
export const PGlite = AUS ? Echt : new Proxy(Echt, {
  construct(_Z, args) {
    const sig = optionenSignatur(args);
    return sig === null ? new Echt(...args) : faul(args, sig);
  },
  get(Z, p) {
    if (p === "create") return async (...args) => { const sig = optionenSignatur(args); return sig === null ? Echt.create(...args) : faul(args, sig); };
    return Reflect.get(Z, p);
  },
});
