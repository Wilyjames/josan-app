// ============================================================
//  WACHE DES BANCS, STRICTE ET TRANSMISE AUX FILS (C3 K-WACHE-FILS, 19.12.2026, train 6)
//  `BANK_AUSSCHLUSS='…' node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1`
//  Module UNIQUE qui remplace la « copie locale stricte » (scratchpad) de scripts/paie-garde.wache.mjs. Il refuse, AVANT toute lecture :
//    · tout chemin de paie : istPaie(p) || /lohn/i sur le chemin ENTIER (brut, décodé, URL file:// convertie, résolu), migrations
//      comprises, sauf les 2 chemins EXACTS de OHNE_AUSNAHMEN (règle 13:18Z) ;
//    · readdir / opendir (sync, callback, promises) d'un dossier dont le chemin est de la paie ou contient « lohn » : REFUS, jamais
//      de filtre des entrées (n°41, 18:33Z) ;
//    · @electric-sql/pglite : à la résolution (spécifieur ou URL résolue) et à toute lecture / ouverture / listage d'un chemin sous
//      node_modules/@electric-sql/pglite (n°46, 19:45Z) ;
//    · les processus fils git / grep / rg qui visent la paie (gardeKind de scripts/paie-garde.mjs, pathspec stricte).
//  Il TRANSMET la garde à tout processus node descendant (le filet de K-GARDE-ABS) :
//    (a) process.env.NODE_OPTIONS reçoit UNE fois « --import <ce fichier> » (l'existant est gardé) ; c'est l'env HÉRITÉ par tout fils
//        lancé sans option env. Il est revérifié avant chaque lancement sans env (un banc qui aurait retiré la valeur la retrouve).
//    (b) child_process (spawn, spawnSync, execFile, execFileSync, fork, exec, execSync) et process.execve : une option env
//        EXPLICITE (même env: {}) reçoit en plus « --import <ce fichier> » dans NODE_OPTIONS, et PAIE_GARDE_JOURNAL. Rien n'est retiré.
//    (c) worker_threads : un Worker dont execArgv (explicite, ou hérité de process.execArgv) n'a pas la wache la reçoit ; un Worker
//        « eval » commence par l'import de la wache ; un env explicite est complété comme en (b).
//  AUCUN interrupteur : aucune variable d'env ne coupe ni n'affaiblit la garde (pas de « modus laden » ici).
//  Chaque refus est écrit SUR-LE-CHAMP au journal PAIE_GARDE_JOURNAL (heure, pid, fil, chemin ou spécifieur, pile ; jamais de contenu).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { syncBuiltinESMExports } from "node:module";
import cp from "node:child_process";
import wt from "node:worker_threads";
import { istPaie, istOhneAusnahme, PaieGelesen, gardeKind, journalPfad, refusJournal, refusZahl } from "./paie-garde.mjs";

const SELBST = fileURLToPath(import.meta.url);
const IMPORT_ARG = /\s/.test(SELBST) ? `--import "${SELBST}"` : `--import ${SELBST}`;
process.env.PAIE_GARDE_JOURNAL = journalPfad();
const JOURNAL = process.env.PAIE_GARDE_JOURNAL;
if (!process.env.BANK_WACHE_WURZEL) process.env.BANK_WACHE_WURZEL = String(process.pid);   // seul le processus racine écrit la ligne de sortie

// ---------- reconnaissance par le NOM seul (jamais par le contenu) ----------
const LOHN = /lohn/i;
const PGLITE_SPEC = /^@electric-sql\/pglite(\/|$)/i;
const PGLITE_PFAD = /(^|\/)node_modules\/@electric-sql\/pglite(\/|$)/i;
const brut = (p) => (p && typeof p === "object" && typeof p.href === "string" ? p.href : Buffer.isBuffer(p) ? p.toString() : String(p));
/** Toutes les formes d'un chemin : brute, %-décodée, URL file:// convertie, résolue contre cwd. Une de plus ne retire rien. */
function formen(p) {
  const f = [brut(p)];
  try { f.push(decodeURIComponent(f[0])); } catch { /* forme brute gardée */ }
  for (const x of [...f]) if (/^file:/i.test(x)) { try { f.push(fileURLToPath(x)); } catch { /* forme brute gardée */ } }
  for (const x of [...f]) if (!/^[a-z][a-z0-9+.-]*:/i.test(x)) { try { f.push(path.resolve(x)); } catch { /* formes brutes */ } }
  return f.map((x) => x.split("\\").join("/"));
}
const ohnePunkte = (s) => !String(s).split(/[\\/]/).some((x) => /^(\.|%2e){1,2}$/i.test(x));
/** Exception (règle 13:18Z) : SEULEMENT si le chemin désigne exactement un des 2 fichiers de OHNE_AUSNAHMEN, sans « . » ni « .. ». */
function ausnahme(p) {
  const b = brut(p); const pf = /^file:/i.test(b) ? (() => { try { return fileURLToPath(b); } catch { return null; } })() : b;
  return pf != null && ohnePunkte(b) && ohnePunkte(pf) && istOhneAusnahme(pf);
}
/** Refus strict : istPaie(p) || « lohn » (toute casse) dans une forme du chemin ENTIER, sauf les 2 exceptions exactes. */
export function istGesperrt(p) {
  if (p == null || typeof p === "number") return false;
  if (istPaie(p)) return true;
  const f = formen(p);
  if (f.some((x) => istPaie(x))) return true;
  if (!f.some((x) => LOHN.test(x))) return false;
  return !ausnahme(p);
}
const realDir = new Map();
/** Chemin sous node_modules/@electric-sql/pglite (toute forme ; dossier parent résolu par realpath, mis en cache ; jamais sur un nom « lohn »). */
export function istPglitePfad(p) {
  if (p == null || typeof p === "number") return false;
  const f = formen(p);
  if (f.some((x) => PGLITE_PFAD.test(x))) return true;
  if (f.some((x) => LOHN.test(x))) return false;   // un nom « lohn » est refusé ailleurs, sans toucher au disque
  const abs = f[f.length - 1]; if (!path.isAbsolute(abs)) return false;
  try { if (PGLITE_PFAD.test(fs.realpathSync.native(abs).split("\\").join("/"))) return true; } catch { /* absent : dossier parent ci-dessous */ }   // lien symbolique vers un FICHIER du paquet (parité garde-pglite-1219)
  const d = path.dirname(abs);
  if (!realDir.has(d)) { let r = d; try { r = fs.realpathSync.native(d); } catch { /* absent : forme brute */ } realDir.set(d, r.split("\\").join("/")); }
  return PGLITE_PFAD.test(`${realDir.get(d)}/${path.basename(abs)}`);
}

// ---------- refus (exception + ligne de journal, avant toute lecture) ----------
export class PgliteRefus extends Error {
  constructor(was, art) { const w = brut(was); super(`garde : PGlite refusé (n°46) (${w})`); this.code = "PGLITE"; refusJournal(art, w, this); }
}
export class PaieVerzeichnis extends Error {
  constructor(d) { super(`garde de paie : listage refusé (${formen(d)[0].split("/").filter(Boolean).pop()})`); this.code = "PAIE"; refusJournal("listage", formen(d)[0], this); }
}
const pruefeLesen = (p) => { if (typeof p === "number") return; if (istPglitePfad(p)) throw new PgliteRefus(p, "pglite-lecture"); if (istGesperrt(p)) throw new PaieGelesen(formen(p)[0]); };
const pruefeDir = (d) => { if (typeof d === "number") return; if (istPglitePfad(d) || istPglitePfad(path.join(brut(d), "x"))) throw new PgliteRefus(d, "pglite-listage"); if (istGesperrt(d)) throw new PaieVerzeichnis(d); };
const sync = (orig, pruefe) => function (p, ...r) { pruefe(p); return orig.call(this, p, ...r); };
const prom = (orig, pruefe) => function (p, ...r) { try { pruefe(p); } catch (e) { return Promise.reject(e); } return orig.call(this, p, ...r); };
// lectures et ouvertures (et copies : la source est lue)
for (const f of ["readFileSync", "readFile", "openSync", "open", "createReadStream", "copyFileSync", "copyFile", "cpSync", "cp"]) if (typeof fs[f] === "function") fs[f] = sync(fs[f], pruefeLesen);
for (const f of ["readFile", "open", "copyFile", "cp"]) if (typeof fs.promises[f] === "function") fs.promises[f] = prom(fs.promises[f], pruefeLesen);
// listages : REFUS, jamais de filtre
for (const f of ["readdirSync", "readdir", "opendirSync", "opendir"]) fs[f] = sync(fs[f], pruefeDir);
for (const f of ["readdir", "opendir"]) fs.promises[f] = prom(fs.promises[f], pruefeDir);
// effacement récursif = listage
const rekursiv = (o) => !!(o && typeof o === "object" && o.recursive);
fs.rmSync = ((o) => function (p, opt, ...r) { if (rekursiv(opt)) pruefeDir(p); return o.call(this, p, opt, ...r); })(fs.rmSync);
fs.rm = ((o) => function (p, opt, ...r) { if (rekursiv(opt)) pruefeDir(p); return o.call(this, p, opt, ...r); })(fs.rm);
fs.promises.rm = ((o) => function (p, opt, ...r) { try { if (rekursiv(opt)) pruefeDir(p); } catch (e) { return Promise.reject(e); } return o.call(this, p, opt, ...r); })(fs.promises.rm);

// ---------- chargeur de modules (import ET require, ce fil) : PGlite et paie refusés à la RÉSOLUTION ----------
{
  const m = process.getBuiltinModule("node:module");
  if (typeof m.registerHooks !== "function") throw new Error("bank-wache : module.registerHooks absent (node ≥ 22.15 requis) — garde PGlite impossible, arrêt");
  const urlPfad = (u) => (typeof u === "string" && u.startsWith("file:") ? u : null);
  m.registerHooks({
    resolve(spec, ctx, next) {
      if (PGLITE_SPEC.test(String(spec)) || istPglitePfad(spec)) throw new PgliteRefus(spec, "pglite-resolution");
      if (!String(spec).startsWith("node:") && istGesperrt(spec)) throw new PaieGelesen(String(spec));
      const r = next(spec, ctx);
      const u = r && urlPfad(r.url);
      if (u && istPglitePfad(u)) throw new PgliteRefus(u, "pglite-resolution");
      if (u && istGesperrt(u)) throw new PaieGelesen(fileURLToPath(u));
      return r;
    },
    load(url, ctx, next) {
      const u = urlPfad(url);
      if (u && istPglitePfad(u)) throw new PgliteRefus(u, "pglite-chargement");
      if (u && istGesperrt(u)) throw new PaieGelesen(fileURLToPath(u));
      return next(url, ctx);
    },
  });
}

// ---------- processus fils git / grep / rg (garde commune, pathspec stricte) ----------
gardeKind(cp, () => true, { pathspecStreng: true });

// ---------- (a) l'env HÉRITÉ porte la wache ----------
const hatWache = (no) => typeof no === "string" && no.split(/\s+/).some((t, i, a) => (t === SELBST || t === `"${SELBST}"`) && a[i - 1] === "--import" || t === `--import=${SELBST}`) || (typeof no === "string" && no.includes(IMPORT_ARG));
function erbeSichern() {   // (a)
  if (!hatWache(process.env.NODE_OPTIONS)) process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ""} ${IMPORT_ARG}`.trim();
  if (!process.env.PAIE_GARDE_JOURNAL) process.env.PAIE_GARDE_JOURNAL = JOURNAL;
}
erbeSichern();

// ---------- (b) un env EXPLICITE reçoit la wache en plus ----------
function envMit(env) {   // (b)
  const e = { ...env };
  if (!hatWache(e.NODE_OPTIONS)) e.NODE_OPTIONS = `${e.NODE_OPTIONS || ""} ${IMPORT_ARG}`.trim();
  if (!e.PAIE_GARDE_JOURNAL) e.PAIE_GARDE_JOURNAL = JOURNAL;
  if (!e.BANK_WACHE_WURZEL) e.BANK_WACHE_WURZEL = process.env.BANK_WACHE_WURZEL;
  return e;
}
const istOpt = (o) => o != null && typeof o === "object" && !Array.isArray(o);
/** Complète l'option env à l'index `i` de `r` (crée l'objet d'options s'il manque, avant un callback). */
function optionen(r, i) {
  const o = r[i];
  if (istOpt(o)) { if (o.env != null) r[i] = { ...o, env: envMit(o.env) }; else erbeSichern(); return r; }
  erbeSichern();
  return r;
}
const datei = (r) => {   // (file, args?, options?, cb?) → l'index des options
  if (Array.isArray(r[1])) return 2;
  if (r[1] == null) return r.length > 2 ? 2 : 1;
  return istOpt(r[1]) ? 1 : 2;
};
for (const n of ["spawn", "spawnSync", "execFile", "execFileSync", "fork"]) {
  const orig = cp[n]; cp[n] = function (...r) { return orig.apply(this, optionen(r, datei(r))); };
}
for (const n of ["exec", "execSync"]) {
  const orig = cp[n]; cp[n] = function (...r) { return orig.apply(this, optionen(r, 1)); };
}
if (typeof process.execve === "function") {
  const orig = process.execve;
  process.execve = function (file, args, env) { if (env != null) return orig.call(this, file, args, envMit(env)); erbeSichern(); return orig.call(this, file, args, process.env); };
}

// ---------- (c) worker_threads ----------
{
  const Orig = wt.Worker;
  const hatImport = (a) => Array.isArray(a) && a.some((x, i) => (String(x) === SELBST && a[i - 1] === "--import") || String(x) === `--import=${SELBST}`);
  const GardeWorker = class Worker extends Orig {
    constructor(f, o) {   // (c)
      const opt = o ? { ...o } : {};
      const basis = Array.isArray(opt.execArgv) ? opt.execArgv : process.execArgv;
      if (!hatImport(basis)) opt.execArgv = ["--import", SELBST, ...basis];
      if (istOpt(opt.env)) opt.env = envMit(opt.env);
      if (opt.eval === true && typeof f === "string") {
        const args = opt.execArgv;
        const esm = args.some((a, i) => a === "--input-type=module" || (a === "--input-type" && args[i + 1] === "module")) || /^\s*(import\s*[\w{*"']|export\s)/m.test(f);
        f = esm ? `import ${JSON.stringify(import.meta.url)};${f}` : `process.getBuiltinModule("node:module").createRequire(${JSON.stringify(SELBST)})(${JSON.stringify(SELBST)});${f}`;
      }
      super(f, opt);
    }
  };
  wt.Worker = GardeWorker;
}
syncBuiltinESMExports();

process.on("exit", () => {
  if (process.env.BANK_WACHE_WURZEL === String(process.pid) && wt.isMainThread) process.stderr.write(`[bank-wache] ${refusZahl() ? `${refusZahl()} REFUS (journal : ${JOURNAL})` : "0 refus dans ce fil"} — le compte de tous les processus est au journal\n`);
});
