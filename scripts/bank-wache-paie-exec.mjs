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
//  GARDE NATIVE (K-NATIF-GARDE, 19.12.2026) : esbuild (Go), rolldown (Rust) et rollup lisent les sources hors de Node fs. Dès leur
//  chargement (import ET require, par le hook resolve de ce fichier, sur l'URL RÉSOLUE de l'entrée du paquet), leurs appels
//  esbuild.build / context, rolldown / build / watch, rollup / watch et vite build reçoivent EN PREMIER le greffon « bank-wache-natif-vor »
//  (filtre /.*/) : refus de la paie (istPaie || /lohn/i) et de PGlite par importeur + spécifieur AVANT toute résolution native, puis par
//  le chemin résolu, et au chargement. En DERNIER (avant le repli natif de vite), « bank-wache-natif-nach » lit par Node fs tout fichier
//  de code que personne n'a chargé : la wache voit la lecture. esbuild.buildSync (pas de greffons en synchrone) est REFUSÉ, toujours.
//  MODE BOUCHON (étape 2) : seulement avec NATIF_MODUS=bouchon, la paie désignée par son NOM est remplacée par un module virtuel vide,
//  sans aucun accès fs à son chemin (voir plus bas). Sans cette variable : refus. Aucune variable ne coupe ni n'affaiblit la garde.
//  Chaque refus est écrit SUR-LE-CHAMP au journal PAIE_GARDE_JOURNAL (heure, pid, fil, chemin ou spécifieur, pile ; jamais de contenu).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { syncBuiltinESMExports } from "node:module";
import cp from "node:child_process";
import crypto from "node:crypto";
import wt from "node:worker_threads";
import { Readable, PassThrough } from "node:stream";
import { istPaie, istOhneAusnahme, PaieGelesen, gardeKind, journalPfad, refusJournal, refusZahl, PAIE_TOUT } from "./paie-garde.mjs";
// VARIANTE n°80/n°81/n°82 (Chef, 20.12.2026, confirmé dans la session COORD3) : bancs NON PROUVÉ exécutés avec le VRAI code de paie.
// Copie de bank-wache.mjs ; seule différence : avec PAIE_ECHT=1 ET PAIE_EXEC_1220=1, la LECTURE/le CHARGEMENT d'un fichier de paie
// n'est plus refusé (istGesperrt et les 2 crochets de résolution). PGlite, natif, serveur, git sur la paie : refusés comme avant.
// Sans ces 2 variables, cette variante refuse la paie exactement comme bank-wache.mjs. Outil de banc : ne part jamais en prod.
const PAIE_EXEC = process.env.PAIE_ECHT === "1" && process.env.PAIE_EXEC_1220 === "1";
// MODE « TOUT PERMIS » (C3 K-PAIE-TOUT, 20.12.2026, décision du Chef « droit à tout pour corriger tous les rouges », via COORD3) :
// avec en PLUS PAIE_TOUT_1220=1 (PAIE_TOUT de paie-garde.mjs : 3 variables ET cette variante chargée), cette wache ne refuse plus
// PGlite (résolution, lecture, listage) ni le natif (esbuild / rolldown / rollup / vite build, CLI, bindings, binaire, processus fils :
// rien n'est enveloppé, l'outil tourne tel quel). RESTENT : le journal, git / grep / rg sur la paie (gardeKind), et la GARDE RÉSEAU,
// ÉTENDUE ici à TOUT processus node de l'arbre (fetch et net.Socket.connect vers un hôte non local → refus + journal) et à chromium
// (lancé avec un proxy mort et des règles DNS qui ne résolvent que la boucle locale). Sans PAIE_TOUT_1220 : rien ne change.
const TOUT = PAIE_EXEC && PAIE_TOUT;

const SELBST = fileURLToPath(import.meta.url);
const IMPORT_ARG = /\s/.test(SELBST) ? `--import "${SELBST}"` : `--import ${SELBST}`;
process.env.PAIE_GARDE_JOURNAL = journalPfad();
const JOURNAL = process.env.PAIE_GARDE_JOURNAL;
if (!process.env.BANK_WACHE_WURZEL) process.env.BANK_WACHE_WURZEL = String(process.pid);   // seul le processus racine écrit la ligne de sortie
// K-REVUE-4 D1 (b) : le mode bouchon (NATIF_MODUS) ne passe qu'aux fils DIRECTS du processus racine (les workers vitest). Un petit-fils
// (npm run build, vite build, node … lancé par un banc) ne l'a JAMAIS, même si on le lui passe explicitement : il refuse.
if (process.env.NATIF_MODUS && process.env.BANK_WACHE_WURZEL !== String(process.pid) && String(process.ppid) !== process.env.BANK_WACHE_WURZEL) delete process.env.NATIF_MODUS;

// ---------- reconnaissance par le NOM seul (jamais par le contenu) ----------
const LOHN = /lohn/i;
const PGLITE_SPEC = TOUT ? { test: () => false } : /^@electric-sql\/pglite(\/|$)/i;   // TOUT : PGlite permis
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
  if (PAIE_EXEC) return false;   // n°80/n°82 : paie exécutée (lecture et chargement permis), le reste de la wache inchangé
  if (istPaie(p)) return true;
  const f = formen(p);
  if (f.some((x) => istPaie(x))) return true;
  if (!f.some((x) => LOHN.test(x))) return false;
  return !ausnahme(p);
}
const realDir = new Map();
/** Chemin sous node_modules/@electric-sql/pglite (toute forme ; dossier parent résolu par realpath, mis en cache ; jamais sur un nom « lohn »). */
export function istPglitePfad(p) {
  if (TOUT || p == null || typeof p === "number") return false;   // TOUT : PGlite permis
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
// K-REVUE-3 R4 : un LIEN symbolique à nom neutre peut mener à la paie. Après le test du NOM, le chemin RÉEL (realpathSync.native :
// résolution de nom, jamais de contenu) est jugé aussi, quand le chemin existe. Jamais de realpath sur un nom déjà refusé.
const ROH_REALPATH = fs.realpathSync.native;
const echt = (p) => { try { return ROH_REALPATH(p); } catch { return null; } };   // R4
const echtGesperrt = (p) => { const r = echt(p); return r != null && r !== formen(p)[formen(p).length - 1] && istGesperrt(r) ? r : null; };   // R4
// K-REVUE-3 R6 : le BINAIRE natif (esbuild/bin/esbuild, @esbuild/*/bin/*) ne se lit ni ne se copie : une copie hors de node_modules
// porterait un nom neutre et échapperait au refus des processus fils. Par le NOM (toutes formes) puis le chemin RÉEL.
// LIMITE (déclarée) : un lien DUR vers le binaire n'a pas d'autre nom à juger.
const NATIF_BIN = /\/node_modules\/(?:esbuild\/bin\/esbuild|@esbuild\/[^/]+\/bin\/[^/]+)$/;
const natifBinPruefen = (p) => { if (TOUT || p == null || typeof p === "number") return; for (const k of [...formen(p), echt(p)]) if (k && NATIF_BIN.test(k.split("\\").join("/"))) throw new NatifRefus(k, "natif-binaire-lecture", "binaire natif lu ou copié"); };
const pruefeLesen = (p) => { if (typeof p === "number") return; natifBinPruefen(p); if (istPglitePfad(p)) throw new PgliteRefus(p, "pglite-lecture"); if (istGesperrt(p)) throw new PaieGelesen(formen(p)[0]); const r = echtGesperrt(p); if (r) throw new PaieGelesen(r); };
const pruefeDir = (d) => { if (typeof d === "number") return; if (istPglitePfad(d) || istPglitePfad(path.join(brut(d), "x"))) throw new PgliteRefus(d, "pglite-listage"); if (istGesperrt(d)) throw new PaieVerzeichnis(d); const r = echtGesperrt(d); if (r) throw new PaieVerzeichnis(r); };
const sync = (orig, pruefe) => function (p, ...r) { pruefe(p); return orig.call(this, p, ...r); };
// K-TRAIN-5 22:40Z : API À CALLBACK (dernier argument = fonction) → le refus est rendu PAR LE CALLBACK (process.nextTick), jamais levé
// en synchrone (fdir / tinyglobby ne rattrapent pas un throw et le processus vitest mourait). Le refus reste au journal (écrit par le
// constructeur de l'erreur) et l'original n'est PAS appelé : rien n'est lu ni listé. API sync : throw ; API promesse : rejet.
const mitRueckruf = (orig, pruefe) => function (p, ...r) {
  if (typeof r[r.length - 1] !== "function") { pruefe(p, ...r); return orig.call(this, p, ...r); }
  try { pruefe(p, ...r.slice(0, -1)); } catch (e) { process.nextTick(r[r.length - 1], e); return undefined; }
  return orig.call(this, p, ...r);
};
const prom = (orig, pruefe) => function (p, ...r) { try { pruefe(p); } catch (e) { return Promise.reject(e); } return orig.call(this, p, ...r); };
// lectures et ouvertures (et copies d'un fichier : la source est lue)
for (const f of ["readFileSync", "openSync", "copyFileSync"]) if (typeof fs[f] === "function") fs[f] = sync(fs[f], pruefeLesen);
// K-REVUE-3 R10 : createReadStream refusé → un flux DÉTRUIT qui émet « error » au tick suivant (comme un ENOENT de Node), jamais un throw
// synchrone ; le refus est au journal (constructeur) et l'original n'est pas appelé : rien n'est ouvert.
fs.createReadStream = ((o) => function (p, ...r) {
  try { pruefeLesen(p); } catch (e) { const s = new Readable({ read() {} }); s.path = brut(p); process.nextTick(() => s.destroy(e)); return s; }
  return o.call(this, p, ...r);
})(fs.createReadStream);
for (const f of ["readFile", "open", "copyFile"]) if (typeof fs[f] === "function") fs[f] = mitRueckruf(fs[f], pruefeLesen);
for (const f of ["readFile", "open", "copyFile"]) if (typeof fs.promises[f] === "function") fs.promises[f] = prom(fs.promises[f], pruefeLesen);
// ---------- listages : REFUS, jamais de filtre ----------
// K-REVUE-3 D1 : avec { recursive: true }, l'original listerait TOUT le sous-arbre (un dossier « lohn » sous un parent neutre compris).
// Avant de l'appeler, on DESCEND par le readdir non récursif, dossier par dossier : chaque sous-dossier passe pruefeDir AVANT d'être
// listé ; le 1er dossier « lohn » ou PGlite lève. L'original récursif n'est appelé que si tout le sous-arbre est permis.
const ROH_READDIR_SYNC = fs.readdirSync;
const rekursiv = (o) => !!(o && typeof o === "object" && o.recursive);
const pfadVon = (d) => { const b = brut(d); return /^file:/i.test(b) ? fileURLToPath(b) : b; };
function abstieg(d, gesehen = new Set()) {   // D1
  pruefeDir(d);
  const r = echt(d) || formen(d)[formen(d).length - 1]; if (gesehen.has(r)) return; gesehen.add(r);   // R4 : une boucle de liens ne tourne pas
  let ein; try { ein = ROH_READDIR_SYNC.call(fs, d, { withFileTypes: true }); } catch (e) { if (e && (e.code === "ENOENT" || e.code === "ENOTDIR")) return; throw e; }
  for (const e of ein) {
    const kind = path.join(pfadVon(d), e.name);
    if (e.isDirectory()) abstieg(kind, gesehen);
    else if (e.isSymbolicLink()) { let st = null; try { st = fs.statSync(kind); } catch { /* lien cassé */ } if (st && st.isDirectory()) abstieg(kind, gesehen); else pruefeLesen(kind); }   // R4 : un lien vers un dossier est descendu, un lien vers un fichier est jugé
  }
}
const pruefeListe = (d, opt) => { pruefeDir(d); if (rekursiv(opt)) abstieg(d); };
for (const f of ["readdirSync", "opendirSync"]) { const o = fs[f]; fs[f] = function (d, opt, ...r) { pruefeListe(d, opt); return o.call(this, d, opt, ...r); }; }
for (const f of ["readdir", "opendir"]) fs[f] = mitRueckruf(fs[f], (d, opt) => pruefeListe(d, opt));
for (const f of ["readdir", "opendir"]) { const o = fs.promises[f]; fs.promises[f] = function (d, opt, ...r) { try { pruefeListe(d, opt); } catch (e) { return Promise.reject(e); } return o.call(this, d, opt, ...r); }; }
// effacement récursif = listage du sous-arbre (même descente)
fs.rmSync = ((o) => function (p, opt, ...r) { if (rekursiv(opt)) abstieg(p); return o.call(this, p, opt, ...r); })(fs.rmSync);
fs.rm = mitRueckruf(fs.rm, (p, opt) => { if (rekursiv(opt)) abstieg(p); });
fs.promises.rm = ((o) => function (p, opt, ...r) { try { if (rekursiv(opt)) abstieg(p); } catch (e) { return Promise.reject(e); } return o.call(this, p, opt, ...r); })(fs.promises.rm);
// ---------- copie d'arbre (cpSync, cp, promises.cp) ----------
// K-REVUE-3 D2 : la racine seule ne suffit pas. Une fonction filter est injectée : elle LÈVE (PaieGelesen / PgliteRefus /
// PaieVerzeichnis) pour chaque source refusée, AVANT que l'élément soit lu ou listé, puis chaîne le filter déjà fourni.
const pruefeQuelle = (q) => { natifBinPruefen(q); if (istPglitePfad(q)) throw new PgliteRefus(q, "pglite-lecture"); if (istGesperrt(q)) throw new PaieGelesen(formen(q)[0]); const r = echtGesperrt(q); if (r) throw new PaieGelesen(r); };
const mitFilter = (opt) => { const o = opt && typeof opt === "object" ? opt : {}; const vor = typeof o.filter === "function" ? o.filter : null; return { ...o, filter: (q, z) => { pruefeQuelle(q); return vor ? vor(q, z) : true; } }; };   // D2
fs.cpSync = ((o) => function (q, z, opt) { pruefeQuelle(q); return o.call(this, q, z, mitFilter(opt)); })(fs.cpSync);
fs.cp = ((o) => function (q, z, opt, cb) { if (typeof opt === "function") { cb = opt; opt = undefined; } try { pruefeQuelle(q); } catch (e) { if (typeof cb === "function") { process.nextTick(cb, e); return undefined; } throw e; } return o.call(this, q, z, mitFilter(opt), cb); })(fs.cp);
fs.promises.cp = ((o) => function (q, z, opt) { try { pruefeQuelle(q); } catch (e) { return Promise.reject(e); } return o.call(this, q, z, mitFilter(opt)); })(fs.promises.cp);
// ---------- glob (K-REVUE-3 R1) : glob AVALE l'erreur d'un readdir refusé (= filtre silencieux). On rend le refus VISIBLE : ----------
// si un refus a été compté dans ce fil pendant l'appel, l'appel lève (PaieVerzeichnis), même si glob a continué.
const globRefus = (muster) => new PaieVerzeichnis(`glob:${Array.isArray(muster) ? muster.join(",") : String(muster)}`);
if (typeof fs.globSync === "function") fs.globSync = ((o) => function (m, ...r) { const n0 = refusZahl(); const res = o.call(this, m, ...r); if (refusZahl() > n0) throw globRefus(m); return res; })(fs.globSync);
if (typeof fs.glob === "function") fs.glob = ((o) => function (m, ...r) {
  const cb = r.pop(); const n0 = refusZahl();
  return o.call(this, m, ...r, (err, res) => { if (!err && refusZahl() > n0) return cb(globRefus(m)); return cb(err, res); });
})(fs.glob);
if (typeof fs.promises.glob === "function") fs.promises.glob = ((o) => function (m, ...r) {
  const n0 = refusZahl(); const it = o.call(this, m, ...r);
  return (async function* () { for await (const x of it) { if (refusZahl() > n0) throw globRefus(m); yield x; } if (refusZahl() > n0) throw globRefus(m); })();
})(fs.promises.glob);

// ---------- GARDE NATIVE (K-NATIF-GARDE) : esbuild, rolldown, rollup, vite build ----------
export class NatifRefus extends Error {
  constructor(was, art = "natif-sync", grund = "aucun greffon possible en synchrone") { super(`garde native : ${was} refusé (${grund})`); this.code = "NATIF"; refusJournal(art, was, this); }
}
// ---------- R1 (K-REVUE-3) : formes natives que l'enveloppe ne peut pas garder → REFUS ----------
//  · module : CLI rolldown (bin/cli.mjs, dist/cli.mjs) et CLI rollup (dist/bin/rollup) ; @rolldown/binding-* et @esbuild/* chargés hors
//    de leur propre paquet ; rolldown/experimental : scan et dev REFUSÉS (le reste — greffons natifs de vite, minify… — passe) ;
//  · processus fils : un fichier ou une commande qui nomme le binaire esbuild (esbuild/bin/esbuild, @esbuild/…/bin/esbuild,
//    .bin/esbuild, npx esbuild) ou le CLI rolldown / rollup. Seule exception : esbuild/lib (le service d'esbuild lancé par son API,
//    gardée par l'enveloppe), reconnue par l'appelant immédiat dans la pile.
const reEscW = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const CLI_MODUL = /\/node_modules\/(?:rolldown\/(?:bin\/cli\.mjs|dist\/cli\.mjs)|rollup\/dist\/bin\/rollup)$/;
const BINDING = /\/node_modules\/(@rolldown\/binding-[^/]+|@esbuild\/[^/]+)\//;
const BINDING_EIGEN = { "@rolldown": /\/node_modules\/rolldown\//, "@esbuild": /\/node_modules\/esbuild\// };
function natifModulPruefen(u, parentURL) {
  if (TOUT) return;   // TOUT : natif permis
  let p; try { p = fileURLToPath(u).split("\\").join("/"); } catch { return; }
  if (CLI_MODUL.test(p)) throw new NatifRefus(p.slice(p.lastIndexOf("/node_modules/") + 14), "natif-cli", "CLI natif non enveloppé");
  const b = BINDING.exec(p);
  if (b) {
    const von = String(parentURL || ""); const eigen = BINDING_EIGEN[b[1].split("/")[0]];
    if (!(eigen && eigen.test(von)) && !BINDING.test(von)) throw new NatifRefus(b[1], "natif-binding", "binding natif chargé hors de son paquet");
  }
}
const NATIF_KOMMANDO = [
  [/(?:^|[\s/"'=])(?:esbuild\/bin\/esbuild|@esbuild\/[^\s"']+\/bin\/esbuild|\.bin\/esbuild)(?=$|[\s"';&|])|(?:^|[\s"';&|])npx\s+(?:-\S+\s+)*esbuild(?=$|[\s"'@;&|])|^esbuild$/, "binaire esbuild"],
  [/(?:rolldown\/bin\/cli\.mjs|rolldown\/dist\/cli\.mjs|\.bin\/rolldown)(?=$|[\s"';&|])|(?:^|[\s"';&|])npx\s+(?:-\S+\s+)*rolldown(?=$|[\s"'@;&|])|^rolldown$/, "CLI rolldown"],
  [/(?:rollup\/dist\/bin\/rollup|\.bin\/rollup)(?=$|[\s"';&|])|(?:^|[\s"';&|])npx\s+(?:-\S+\s+)*rollup(?=$|[\s"'@;&|])|^rollup$/, "CLI rollup"],
];
const GARDE_RAHMEN = new RegExp(`^${reEscW(path.dirname(path.dirname(SELBST)))}/(?:scripts/paie-garde[^/]*\\.mjs|src/__tests__/setup-paie-wache\\.mjs)$`);
/** Premier appelant hors de ce fichier et hors de node:internal (chemin), d'après la pile. */
function aufrufer() {
  for (const z of String(new Error().stack || "").split("\n").slice(1)) {
    const m = /\(?((?:file:\/\/)?\/[^():]+):\d+:\d+\)?\s*$/.exec(z); if (!m) continue;
    const f = m[1].replace(/^file:\/\//, "");
    if (f === SELBST || GARDE_RAHMEN.test(f)) continue;   // couches de garde connues (elles enveloppent aussi child_process)
    return f;
  }
  return "";
}
// K-REVUE-3 D6 : une commande en CHAÎNE (exec / execSync, option shell, sh|bash -c "…") qui nomme l'outil en position de mot, avec ou
// sans npx ni chemin. Plus large que la forme fichier : « git grep esbuild » passé en CHAÎNE est refusé aussi (faux positif DÉCLARÉ ;
// la forme execFile("git", [...]) reste libre). LIMITE : alias, variable ($X) et eval du shell ne sont pas décidés.
const NATIF_KETTE = /(?:^|[\s;&|("'`])(?:npx\s+(?:-\S+\s+)*)?(?:[^\s;&|("'`]*\/)?(esbuild|rolldown|rollup)(?=$|[\s;&|)"'`@])/;
const SHELL = /^(?:ba|da|z|k|a)?sh$/;
const optVon = (r) => r.slice(1).find((x) => x != null && typeof x === "object" && !Array.isArray(x));
/** Les commandes en chaîne d'un appel child_process (nom de l'API, arguments). */
function ketten(n, r) {
  if (n === "exec" || n === "execSync") return [String(r[0] ?? "")];
  const args = Array.isArray(r[1]) ? r[1].map(String) : []; const k = [];
  const o = optVon(r); if (o && o.shell) k.push([String(r[0] ?? ""), ...args].join(" "));
  if (SHELL.test(path.basename(String(r[0] ?? "")))) { const i = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a)); if (i >= 0 && args[i + 1] != null) k.push(args[i + 1]); }
  return k;
}
// K-REVUE-3 D7 : le service d'esbuild n'est admis que (1) lancé depuis le chemin RÉEL d'un esbuild/lib/main.js ENVELOPPÉ par cette garde
// (inscrit par natifHuelle) ET (2) avec EXACTEMENT ["--service=<version de ce paquet>", "--ping"]. Tout autre appelant ou argument : refus.
const ESBUILD_DIENST = new Map();   // chemin réel de lib/main.js → version
function dienst(teile, k) {
  if (k.length) return false;
  const a = aufrufer(); const v = ESBUILD_DIENST.get(echt(a) || a); const args = teile[1];
  return v != null && Array.isArray(args) && args.length === 2 && args[0] === `--service=${v}` && args[1] === "--ping";
}
function natifKindPruefen(teile, k = []) {
  if (TOUT) return;   // TOUT : natif permis
  const roh = teile.filter((x) => x != null).map((x) => (typeof x === "string" ? x : Array.isArray(x) ? x.join(" ") : "")).join(" ").trim();
  const namen = teile.filter((x) => typeof x === "string").map((x) => path.basename(x));
  for (const [re, was] of NATIF_KOMMANDO) {
    if (!re.test(roh) && !namen.some((n) => re.test(n)) && !k.some((c) => re.test(c))) continue;
    if (was === "binaire esbuild" && dienst(teile, k)) return;   // D7 : le service d'esbuild, lancé par son API enveloppée
    throw new NatifRefus(was, "natif-kind", "processus natif non enveloppé");
  }
  for (const c of k) { const m = NATIF_KETTE.exec(c); if (m) throw new NatifRefus(`${m[1]} (commande en chaîne)`, "natif-kind", "processus natif non enveloppé"); }   // D6
}
const NATIF_PRAEFIX = `${pathToFileURL(SELBST).href}.natif/`;   // URL des enveloppes générées (aucun fichier sur disque)
const NATIF_NAMEN = { esbuild: ["build", "context", "buildSync"], rolldown: ["rolldown", "build", "watch"], rollup: ["rollup", "watch"], vite: ["build"], "rolldown-experimental": ["scan", "dev"] };
const eintraege = new Map();
const blaetter = (x, out) => { if (typeof x === "string") out.push(x); else if (x && typeof x === "object") for (const v of Object.values(x)) blaetter(v, out); return out; };
/** Fichiers d'ENTRÉE d'un paquet (exports["."] — toutes conditions —, main, module). Illisible → arrêt (jamais d'enveloppe manquée en silence). */
function paketEintraege(dir) {
  if (eintraege.has(dir)) return eintraege.get(dir);
  const pj = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  const ex = pj.exports; const out = [];
  if (ex && typeof ex === "object" && !Array.isArray(ex) && Object.keys(ex).some((k) => k.startsWith("."))) blaetter(ex["."], out); else blaetter(ex, out);
  out.push(pj.main || "index.js"); if (typeof pj.module === "string") out.push(pj.module);
  const s = new Set();
  for (const e of out) for (const k of [e, `${e}.js`, `${e}/index.js`]) s.add(path.resolve(dir, k).split("\\").join("/"));
  eintraege.set(dir, s); return s;
}
/** URL résolue = entrée d'un des 4 paquets natifs → son nom ; sinon null. */
function natifWerkzeug(url) {
  if (TOUT) return null;   // TOUT : aucune enveloppe, l'outil natif tourne tel quel
  if (typeof url !== "string" || !url.startsWith("file:")) return null;
  let p; try { p = fileURLToPath(url).split("\\").join("/"); } catch { return null; }
  const i = p.lastIndexOf("/node_modules/"); if (i < 0) return null;
  const name = p.slice(i + 14).split("/")[0];
  if (name === "rolldown" && p.endsWith("/node_modules/rolldown/dist/experimental-index.mjs")) return "rolldown-experimental";
  if (!Object.hasOwn(NATIF_NAMEN, name)) return null;
  return paketEintraege(p.slice(0, i + 14 + name.length)).has(p) ? name : null;
}
function natifQuelle(w, ziel) {
  const z = JSON.stringify(ziel);
  return [`import * as echt from ${z};`, `import { natifHuelle } from ${JSON.stringify(pathToFileURL(SELBST).href)};`, `export * from ${z};`,
    `const h = natifHuelle(${JSON.stringify(w)}, echt, ${z});`, ...NATIF_NAMEN[w].map((n) => `export const ${n} = h.api.${n};`),
    "export default h.standard;", "const cjs = h.cjs;", 'export { cjs as "module.exports" };', ""].join("\n");
}
// --- contrôles par le NOM, avant toute lecture ---
const ohneAnhang = (s) => String(s).replace(/^\0+/, "").replace(/[?#].*$/s, "");
const RELATIV = /^\.{1,2}(\/|$)/;
function natifSperre(k, art) {
  if (PGLITE_SPEC.test(k) || istPglitePfad(k)) throw new PgliteRefus(k, `pglite-${art}`);
  if (istGesperrt(k)) throw new PaieGelesen(k);
}
/** Importeur + spécifieur, AVANT la résolution native. `basis` = dossier de l'importeur (absolu) ou rien. */
function zielPruefen(spec, basis) {
  const s = ohneAnhang(spec);
  if (PGLITE_SPEC.test(String(spec)) || PGLITE_SPEC.test(s)) throw new PgliteRefus(String(spec), "pglite-natif-resolution");
  if (RELATIV.test(s)) { natifSperre(basis && path.isAbsolute(basis) ? path.resolve(basis, s) : s, "natif-resolution"); return; }
  if (path.isAbsolute(s) || /^file:/i.test(s)) { natifSperre(s, "natif-resolution"); return; }
  if (!PAIE_EXEC && (istPaie(s) || LOHN.test(String(spec)))) throw new PaieGelesen(String(spec));   // nu ou alias (« @/… ») : le nom seul, sans exception
}
/** Id résolu ou chargé (chemin absolu, URL, ou id virtuel). */
function idPruefen(id) {
  const s = ohneAnhang(id);
  if (PGLITE_SPEC.test(s)) throw new PgliteRefus(s, "pglite-natif");
  if (path.isAbsolute(s) || /^file:/i.test(s)) { natifSperre(s, "natif"); return; }
  if (!PAIE_EXEC && (istPaie(s) || LOHN.test(String(id)))) throw new PaieGelesen(String(id));
}
// --- MODE BOUCHON (étape 2, choix EXPLICITE : NATIF_MODUS=bouchon ; sans lui, refus comme à l'étape 1) ---
// Décision par le NOM seul, AVANT toute résolution native, SANS AUCUN appel fs sur le chemin de paie (ni stat, ni realpath, ni lecture) :
// le module servi est virtuel et déterministe, sans donnée. Exports PAR MODULE (jamais de shimMissingExports global, qui cacherait un
// vrai export manquant d'un module non paie) : rolldown, rollup, vite → le bouchon déclare exactement les noms que l'IMPORTEUR (non
// paie, lu par Node fs sous la wache) lui demande, chacun = void 0 ; id = empreinte de cette liste (aucun nom dans l'id) ; importeur
// illisible → refus. esbuild → module CommonJS vide (tout nom importé y est permis, il vaut undefined). PGlite reste REFUSÉ (n°46).
// Journal : 1 ligne « natif-bouchon » par module et par build (nom de base) ; stderr « paie bouchonnée » une fois par processus.
export const BOUCHON_ID = "\0bank-wache-natif-bouchon";
const BOUCHON_NS = "bank-wache-natif-bouchon";
const bouchonQuellen = new Map();   // id → source du bouchon (déterministe : même importeur → même id, même source)
const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ID_RE = /^[A-Za-z_$][\w$]*$/;
/** Noms que `text` (l'importeur) demande au spécifieur `spec` : { namen:Set, standard:bool }. Lecture de la SYNTAXE d'import seulement. */
const ohneKomm = (x) => x.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");   // R12 (K-REVUE-4) : commentaires dans les accolades
export function importNamen(text, spec) {
  const q = `["'\`]${reEsc(spec)}["'\`]`;
  const namen = new Set(); let standard = false;
  const nimm = (n) => { n = n.trim().replace(/^["']|["']$/g, ""); if (!n) return; if (n === "default") standard = true; else namen.add(n); };
  for (const m of text.matchAll(new RegExp(`\\bimport\\s+(?:type\\s+)?([^;'"\`]*?)\\s*from\\s*${q}`, "g"))) {
    let k = m[1].trim();
    const ns = /\*\s*as\s+([A-Za-z_$][\w$]*)/.exec(k);
    if (ns) for (const u of text.matchAll(new RegExp(`(?:^|[^\\w$.])${reEsc(ns[1])}\\s*\\.\\s*([A-Za-z_$][\\w$]*)`, "g"))) nimm(u[1]);
    const br = /\{([^}]*)\}/.exec(k);
    if (br) for (const t of ohneKomm(br[1]).split(",")) { const n = t.replace(/^\s*type\s+/, "").split(/\s+as\s+/)[0]; nimm(n); }   // R12 : commentaires ôtés
    k = k.replace(/\{[^}]*\}/, "").replace(/\*\s*as\s+[A-Za-z_$][\w$]*/, "").replace(/,/g, " ").trim();
    if (k) standard = true;
  }
  for (const m of text.matchAll(new RegExp(`\\bexport\\s*\\{([^}]*)\\}\\s*from\\s*${q}`, "g"))) for (const t of ohneKomm(m[1]).split(",")) nimm(t.split(/\s+as\s+/)[0]);
  return { namen, standard };
}
/** Id et source du bouchon pour (importeur, spécifieur). Importeur illisible ou de paie → REFUS (jamais de bouchon « à l'aveugle »). */
function bouchonModul(spec, importer) {
  const imp = importer ? ohneAnhang(importer) : "";
  if (!imp || !path.isAbsolute(imp) || istGesperrt(imp) || istPglitePfad(imp)) {
    const e = new Error(`garde native : bouchon impossible, importeur illisible (${ohneAnhang(spec).split("/").pop()})`); e.code = "PAIE"; refusJournal("natif-bouchon-impossible", ohneAnhang(spec).split("/").pop(), e); throw e;
  }
  const { namen, standard } = importNamen(fs.readFileSync(imp, "utf8"), spec);
  const z = ["const __bouchon = void 0;"];
  for (const n of [...namen].sort()) z.push(`export { __bouchon as ${ID_RE.test(n) ? n : JSON.stringify(n)} };`);
  if (standard) z.push("export default __bouchon;");
  const quelle = `${z.join("\n")}\n`;
  const id = `${BOUCHON_ID}:${crypto.createHash("sha256").update(quelle).digest("hex").slice(0, 16)}`;
  bouchonQuellen.set(id, quelle);
  return id;
}
const BOUCHON_CJS = "module.exports = {};\n";
const bouchonModus = () => process.env.NATIF_MODUS === "bouchon";
/** Le spécifieur désigne-t-il la paie, par le NOM seul ? (istGesperrt / istPaie ne touchent jamais au disque.) PGlite : jamais bouchonné. */
function bouchonNachName(spec, basis) {
  const s = ohneAnhang(spec);
  if (PGLITE_SPEC.test(String(spec)) || PGLITE_SPEC.test(s)) return false;
  if (RELATIV.test(s)) return istGesperrt(basis && path.isAbsolute(basis) ? path.resolve(basis, s) : s);
  if (path.isAbsolute(s) || /^file:/i.test(s)) return istGesperrt(s);
  return istPaie(s) || LOHN.test(String(spec));
}
let bouchonGewarnt = false;
let bouchonZahl = 0;
/** Journal des bouchons : à côté du journal des refus, jamais dedans. */
export const bouchonJournal = () => `${journalPfad()}.bouchons.ndjson`;
export const bouchonAnzahl = () => bouchonZahl;
function bouchonNotieren(spec, gesehen) {
  const base = ohneAnhang(spec).split("/").pop();
  if (gesehen.has(base)) return;
  gesehen.add(base);
  bouchonZahl++;
  // Journal À PART (COORD3 22:24Z) : « N REFUS » reste le vrai nombre de refus ; les bouchons vont dans <journal>.bouchons.ndjson.
  const ziel = bouchonJournal();
  const pile = String(new Error().stack || "").split("\n").slice(1, 8).map((z) => z.trim()).join(" | ");
  try {
    if (istGesperrt(ziel) || /lohn/i.test(ziel)) throw new Error("chemin de journal refusé (chemin de paie)");
    fs.appendFileSync(ziel, `${JSON.stringify({ t: new Date().toISOString(), pid: process.pid, threadId: wt.threadId, art: "natif-bouchon", chemin: base, message: `garde native : paie bouchonnée (${base})`, pile })}\n`);
  } catch (err) { process.stderr.write(`[bank-wache] journal des bouchons non écrit (${err.message})\n`); }
  if (!bouchonGewarnt) { bouchonGewarnt = true; process.stderr.write("[bank-wache] NATIF_MODUS=bouchon : paie bouchonnée — résultat valable pour les écrans sans paie seulement\n"); }
}
const CODE = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".mts", ".cts", ".tsx", ".json", ".css", ".html"]);
/** Fichier de code ordinaire (chemin absolu existant, sans ?query ni id virtuel) → son chemin ; sinon null (laissé à l'outil, DÉCLARÉ). */
function codePfad(id) {
  const s = String(id);
  if (s.startsWith("\0") || /[?#]/.test(s) || !path.isAbsolute(s) || !CODE.has(path.extname(s).toLowerCase())) return null;
  try { return fs.statSync(s).isFile() ? s : null; } catch { return null; }
}
// --- greffons rolldown / rollup / vite ---
function rollVor(name, extra = {}) {
  const gesehen = new Set();
  return {
    name, ...extra,
    async resolveId(source, importer, opts) {
      const basis = importer && path.isAbsolute(ohneAnhang(importer)) ? path.dirname(ohneAnhang(importer)) : undefined;
      if (bouchonModus() && importer && bouchonNachName(source, basis)) { const id = bouchonModul(source, importer); bouchonNotieren(source, gesehen); return { id, moduleSideEffects: false }; }
      zielPruefen(source, basis);
      const r = await this.resolve(source, importer, { ...(opts || {}), skipSelf: true });
      if (r && r.id) idPruefen(r.id);
      return r;
    },
    load(id) { if (bouchonQuellen.has(id)) return { code: bouchonQuellen.get(id), moduleSideEffects: false }; idPruefen(id); return null; },
  };
}
/** Lecture d'un fichier par Node fs pour un assembleur natif (enveloppée par la wache). Si BANK_WACHE_NATIF_LESEN nomme un fichier
 *  (jamais de paie), une ligne { t, pid, art: "natif-lecture", chemin } y est ajoutée : un NOM, jamais de contenu. Rien n'est affaibli. */
function natifLesen(p, enc) {
  const inhalt = fs.readFileSync(p, enc);
  const j = process.env.BANK_WACHE_NATIF_LESEN;
  if (j && !istGesperrt(j)) fs.appendFileSync(j, `${JSON.stringify({ t: new Date().toISOString(), pid: process.pid, art: "natif-lecture", chemin: String(p).split("\\").join("/") })}\n`);
  return inhalt;
}
const rollNach = () => ({
  name: "bank-wache-natif-nach",
  load(id) { const p = codePfad(id); if (!p) return null; idPruefen(p); return { code: natifLesen(p, "utf8") }; },   // lecture Node : la wache la voit
});
async function flach(x) { x = await x; if (Array.isArray(x)) { const o = []; for (const e of x) o.push(...(await flach(e))); return o; } return x ? [x] : []; }
/** plugins → [vor, …plugins, nach] ; « nach » passe AVANT un repli de chargement natif (builtin:vite-load-fallback). */
async function rollPlugins(plugins) {
  const l = await flach(plugins);
  const i = l.findIndex((p) => p && /load[-_]?fallback/i.test(String(p.name || "")));
  if (i < 0) l.push(rollNach()); else l.splice(i, 0, rollNach());
  return [rollVor("bank-wache-natif-vor"), ...l];
}
const rollMit = (o) => ({ ...(o || {}), plugins: rollPlugins(o && o.plugins) });
// --- K-REVUE-4 D1 (a)(c) : en mode bouchon, AUCUN build écrit (une sortie bouchonnée ne rejoint jamais un dist) et une BANNIÈRE ---
export const BOUCHON_BANNER = "/* BOUCHON PAIE — pas un build */";
const schreibVerboten = () => bouchonModus();
const schreibRefus = (was) => new NatifRefus(`${was} (build écrit)`, "natif-bouchon-ecrit", "mode bouchon : aucun build écrit");
const bannerMit = (b) => (typeof b === "function" ? async (...a) => `${BOUCHON_BANNER}\n${(await b(...a)) || ""}` : `${BOUCHON_BANNER}\n${b || ""}`);
// R20 (K-REVUE-4, mesuré) : rollup n'a pas de postBanner et terser (défaut) ôte « banner » ; un greffon de SORTIE posé en DERNIER remet
// la bannière après tout renderChunk (minification comprise). Sourcemap : la ligne ajoutée n'est pas cartographiée (déclaré).
const BANNER_NACH = { name: "bank-wache-bouchon-banniere", renderChunk(code) { return code.startsWith(BOUCHON_BANNER) ? null : { code: `${BOUCHON_BANNER}\n${code}`, map: null }; } };
function bundleHuelle(b, post = true) {
  if (!bouchonModus() || !b || typeof b.generate !== "function") return b;
  b.write = () => Promise.reject(schreibRefus("bundle.write"));
  const g = b.generate.bind(b);
  b.generate = (o, ...r) => g({ ...(o || {}), ...(post ? { postBanner: bannerMit(o && o.postBanner) } : { plugins: [...[].concat((o && o.plugins) || []), BANNER_NACH] }), banner: bannerMit(o && o.banner) }, ...r);
  return b;
}
// rolldown : postBanner est posé APRÈS renderChunk et la minification (vite retire le début d'un morceau, bannière comprise) ;
// rollup n'a que banner. Les deux sont posés quand l'outil les connaît.
const mitBanner = (x) => ({ ...(x || {}), output: { ...((x && x.output) || {}), postBanner: bannerMit(x && x.output && x.output.postBanner), banner: bannerMit(x && x.output && x.output.banner) } });
const rollMitAlle = (o) => (Array.isArray(o) ? o.map(rollMit) : rollMit(o));
// --- greffons esbuild ---
const ESB_MARKE = Symbol.for("bank-wache.natif");
const ESB_LOADER = { ".js": "js", ".mjs": "js", ".cjs": "js", ".jsx": "jsx", ".ts": "ts", ".mts": "ts", ".cts": "ts", ".tsx": "tsx", ".css": "css", ".json": "json", ".txt": "text" };
const esbVor = () => ({
  name: "bank-wache-natif-vor",
  setup(b) {
    const gesehen = new Set();
    b.onResolve({ filter: /.*/ }, async (a) => {
      if (a.pluginData && a.pluginData[ESB_MARKE]) return undefined;
      const basis = a.resolveDir || (a.importer && path.isAbsolute(a.importer) ? path.dirname(a.importer) : undefined);
      if (bouchonModus() && bouchonNachName(a.path, basis)) { bouchonNotieren(a.path, gesehen); return { path: "bouchon", namespace: BOUCHON_NS, sideEffects: false }; }
      zielPruefen(a.path, basis);
      const pd = a.pluginData && typeof a.pluginData === "object" ? { ...a.pluginData, [ESB_MARKE]: true } : { [ESB_MARKE]: true };
      const r = await b.resolve(a.path, { kind: a.kind, importer: a.importer, resolveDir: a.resolveDir, namespace: a.namespace, pluginData: pd, with: a.with });
      if (r.errors && r.errors.length) return { errors: r.errors, warnings: r.warnings };
      if (r.path) idPruefen(r.namespace === "file" || !r.namespace ? r.path : `${r.namespace}:${r.path}`);
      return { path: r.path, namespace: r.namespace, external: r.external, sideEffects: r.sideEffects, suffix: r.suffix, pluginData: r.pluginData, warnings: r.warnings };
    });
    b.onLoad({ filter: /.*/, namespace: BOUCHON_NS }, () => ({ contents: BOUCHON_CJS, loader: "js" }));
    b.onLoad({ filter: /.*/ }, (a) => { idPruefen(a.namespace === "file" ? a.path : `${a.namespace}:${a.path}`); return undefined; });
  },
});
const esbNach = (loader) => ({
  name: "bank-wache-natif-nach",
  setup(b) {
    b.onLoad({ filter: /.*/, namespace: "file" }, (a) => {
      if (a.suffix) return undefined;
      const n = path.basename(a.path).toLowerCase(); const e = path.extname(n);
      const modul = n.endsWith(".module.css");
      const l = (loader && ((modul && loader[".module.css"]) || loader[e])) || (modul ? "local-css" : ESB_LOADER[e]);
      if (!l || !path.isAbsolute(a.path)) return undefined;
      idPruefen(a.path);
      return { contents: natifLesen(a.path), loader: l };   // lecture Node : la wache la voit
    });
  },
});
const esbMit = (o) => ({ ...(o || {}), plugins: [esbVor(), ...((o && o.plugins) || []), esbNach(o && o.loader)] });
/** Enveloppe d'un des 4 paquets (appelée par le module généré). */
export function natifHuelle(w, echt, ziel) {
  const basis = echt.default && (typeof echt.default === "object" || typeof echt.default === "function") ? echt.default : echt;
  if (w === "esbuild" && typeof ziel === "string" && ziel.startsWith("file:")) {   // D7 : ce lib/main.js (chemin RÉEL) et sa version
    const v = echt.version ?? basis.version; try { if (v != null) ESBUILD_DIENST.set(ROH_REALPATH(fileURLToPath(ziel)), String(v)); } catch { /* absent : pas de service admis */ }
  }
  const orig = (n) => (typeof echt[n] === "function" ? echt[n] : typeof basis[n] === "function" ? basis[n].bind(basis) : undefined);
  const api = {};
  for (const n of NATIF_NAMEN[w]) {
    const f = orig(n);
    if (w === "esbuild" && n === "buildSync") { api[n] = function buildSync() { throw new NatifRefus("esbuild.buildSync"); }; continue; }
    if (w === "rolldown-experimental") { api[n] = function () { throw new NatifRefus(`rolldown/experimental.${n}`, "natif-experimental", "scan / dev non enveloppés"); }; continue; }
    if (!f) { api[n] = undefined; continue; }
    if (w === "esbuild") api[n] = (o, ...r) => {
      if (bouchonModus()) {
        if (schreibVerboten() && (!o || o.write !== false)) return Promise.reject(schreibRefus(`esbuild.${n}`));
        const ban = (o && o.banner) || {}; o = { ...o, banner: { ...ban, js: `${BOUCHON_BANNER}\n${ban.js || ""}`, css: `${BOUCHON_BANNER}\n${ban.css || ""}` } };
      }
      return f(esbMit(o), ...r);
    };
    else if (w === "vite") api[n] = (c, ...r) => {
      if (schreibVerboten() && !(c && c.build && c.build.write === false)) return Promise.reject(schreibRefus("vite.build"));
      return f({ ...(c || {}), plugins: [rollVor("bank-wache-natif-vite", { enforce: "pre" }), ...(((c && c.plugins) || []))] }, ...r);
    };
    else if (n === "watch") api[n] = (o, ...r) => { if (schreibVerboten()) throw schreibRefus(`${w}.watch`); return f(rollMitAlle(o), ...r); };
    else if (w === "rolldown" && n === "build") api[n] = (o, ...r) => {
      if (bouchonModus()) {
        if (schreibVerboten() && (Array.isArray(o) ? o : [o]).some((x) => !x || x.write !== false)) return Promise.reject(schreibRefus("rolldown.build"));
        o = Array.isArray(o) ? o.map(mitBanner) : mitBanner(o);
      }
      return f(rollMitAlle(o), ...r);
    };
    else api[n] = (o, ...r) => Promise.resolve(f(rollMit(o), ...r)).then((b) => bundleHuelle(b, w === "rolldown"));
  }
  const voll = {}; for (const k of Object.keys(basis)) voll[k] = basis[k];
  for (const [k, v] of Object.entries(api)) if (v) voll[k] = v;
  return { api, cjs: voll, standard: echt.default === undefined ? undefined : (typeof echt.default === "object" ? voll : echt.default) };
}

// ---------- chargeur de modules (import ET require, ce fil) : PGlite et paie refusés à la RÉSOLUTION ----------
{
  const m = process.getBuiltinModule("node:module");
  if (typeof m.registerHooks !== "function") throw new Error("bank-wache : module.registerHooks absent (node ≥ 22.15 requis) — garde PGlite impossible, arrêt");
  const urlPfad = (u) => (typeof u === "string" && u.startsWith("file:") ? u : null);
  m.registerHooks({
    resolve(spec, ctx, next) {
      const vonHuelle = typeof ctx.parentURL === "string" && ctx.parentURL.startsWith(NATIF_PRAEFIX);
      if (PGLITE_SPEC.test(String(spec)) || istPglitePfad(spec)) throw new PgliteRefus(spec, "pglite-resolution");
      if (!String(spec).startsWith("node:") && istGesperrt(spec)) throw new PaieGelesen(String(spec));
      const r = next(spec, ctx);
      const u = r && urlPfad(r.url);
      if (u && istPglitePfad(u)) throw new PgliteRefus(u, "pglite-resolution");
      if (u && istGesperrt(u)) throw new PaieGelesen(fileURLToPath(u));
      if (u && !vonHuelle) natifModulPruefen(u, ctx.parentURL);   // R1
      const w = u && !vonHuelle ? natifWerkzeug(u) : null;   // K-NATIF-GARDE : l'entrée d'esbuild / rolldown / rollup / vite → son enveloppe
      if (w) return { url: `${NATIF_PRAEFIX}${w}?ziel=${encodeURIComponent(u)}`, format: "module", shortCircuit: true };
      return r;
    },
    load(url, ctx, next) {
      if (typeof url === "string" && url.startsWith(NATIF_PRAEFIX)) {
        const q = new URL(url); const w = q.pathname.split("/").pop();
        if (!Object.hasOwn(NATIF_NAMEN, w)) throw new Error(`garde native : enveloppe inconnue (${w})`);
        return { format: "module", source: natifQuelle(w, q.searchParams.get("ziel")), shortCircuit: true };
      }
      const u = urlPfad(url);
      if (u && istPglitePfad(u)) throw new PgliteRefus(u, "pglite-chargement");
      if (u && istGesperrt(u)) throw new PaieGelesen(fileURLToPath(u));
      return next(url, ctx);
    },
  });
}

// ---------- processus fils git / grep / rg (garde commune, pathspec stricte) ----------
gardeKind(cp, () => true, { pathspecStreng: true });

// ---------- GARDE RÉSEAU du mode TOUT (C3 K-PAIE-TOUT) : aucun hôte non local, dans TOUT processus node et dans chromium ----------
const LOKAL = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0", "::ffff:127.0.0.1"]);
const lointain = (h) => { if (h == null || h === "") return false; const n = String(h).trim().replace(/^\[/, "").replace(/\]$/, "").toLowerCase(); return !!n && !LOKAL.has(n) && !n.endsWith(".localhost"); };
export class ReseauRefus extends Error {
  constructor(h) { super(`garde réseau (mode tout permis) : sortie refusée vers ${h}`); this.code = "ECONNREFUSED"; this.syscall = "connect"; this.address = String(h); refusJournal("reseau", String(h), this); }
}
const CHROM = /^(?:chrome|chromium|chromium-browser|headless_shell|chrome-headless-shell)(?:\.exe)?$/;
const CHROM_SPERRE = ["--proxy-server=http://127.0.0.1:9", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1"];
/** chromium lancé (Playwright, Puppeteer…) : ses arguments reçoivent EN DERNIER un proxy mort et des règles DNS (la dernière valeur gagne). */
function chromSperre(r) {
  if (!TOUT || typeof r[0] !== "string" || !CHROM.test(path.basename(r[0]))) return;
  r[1] = [...(Array.isArray(r[1]) ? r[1] : []), ...CHROM_SPERRE];
}
if (TOUT) {
  const net = process.getBuiltinModule("node:net");
  const vrai = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...a) {
    const p = a[0]; const o = Array.isArray(p) ? p[0] : p;   // forme interne ([options, cb]) comprise
    const h = o && typeof o === "object" ? (o.path ? "" : (o.host || o.hostname || "")) : (typeof o === "string" && !/^\d+$/.test(o) ? "" : (typeof a[1] === "string" ? a[1] : ""));
    if (lointain(h)) { const e = new ReseauRefus(h); process.nextTick(() => { try { this.destroy(e); } catch { /* déjà mort */ } }); return this; }
    return vrai.apply(this, a);
  };
  const vraiFetch = globalThis.fetch;
  if (typeof vraiFetch === "function") globalThis.fetch = function (u, o) {
    let h = ""; try { const x = u && typeof u === "object" && u.url ? u.url : (u && u.href) || u; if (typeof x === "string" && /^[a-z][a-z0-9+.-]*:\/\//i.test(x)) h = new URL(x).hostname; } catch { /* relatif */ }
    if (lointain(h)) return Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: new ReseauRefus(h) }));
    return vraiFetch.call(this, u, o);
  };
  if (process.env.BANK_WACHE_WURZEL === String(process.pid) && wt.isMainThread) process.stderr.write("[bank-wache] MODE TOUT PERMIS (PAIE_TOUT_1220) : PGlite et natif permis ; garde réseau dans tout processus node et chromium ; git sur la paie refusé\n");
}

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
  const orig = cp[n]; cp[n] = function (...r) { natifKindPruefen([r[0], Array.isArray(r[1]) ? r[1] : null], ketten(n, r)); chromSperre(r); return orig.apply(this, optionen(r, datei(r))); };
}
for (const n of ["exec", "execSync"]) {
  const orig = cp[n]; cp[n] = function (...r) { natifKindPruefen([r[0]], ketten(n, r)); return orig.apply(this, optionen(r, 1)); };
}
// K-REVUE-3 D8 : les API ASYNCHRONES ne lèvent jamais un refus (paie, PGlite, natif — de cette garde OU de gardeKind) : exec / execFile
// avec callback → callback(err) au tick suivant ; sans callback, et spawn / fork → un ChildProcess qui émet « error » au tick suivant
// (comme un ENOENT de Node : tubes stdin / stdout / stderr présents, vides, puis « close »). L'original n'est PAS appelé. Une erreur qui n'est pas un refus (TypeError d'arguments) est levée telle quelle.
// L'enveloppe reste la PLUS EXTÉRIEURE : une couche posée plus tard (setup-paie-wache) est ré-enveloppée à l'affectation.
{
  const istRefus = (e) => e instanceof Error && (e.code === "PAIE" || e.code === "NATIF" || e.code === "PGLITE");
  const MARKE = Symbol("bank-wache-asynchron");
  const asynchron = (n, f) => {
    const h = function (...r) {
      try { return f.apply(this, r); } catch (e) {
        if (!istRefus(e)) throw e;
        const c = new cp.ChildProcess(); const cb = (n === "exec" || n === "execFile") && typeof r[r.length - 1] === "function" ? r[r.length - 1] : null;
        c.stdin = new PassThrough(); c.stdout = new PassThrough(); c.stderr = new PassThrough(); c.stdio = [c.stdin, c.stdout, c.stderr];   // comme un ENOENT : des tubes vides, fermés
        process.nextTick(() => { if (cb) cb(e, "", ""); else c.emit("error", e); for (const t of c.stdio) t.destroy(); c.emit("close", null, null); });
        return c;
      }
    };
    h[MARKE] = true; return h;
  };
  for (const n of ["spawn", "execFile", "exec", "fork"]) {
    let akt = asynchron(n, cp[n]);
    Object.defineProperty(cp, n, { configurable: true, enumerable: true, get: () => akt, set: (v) => { akt = typeof v === "function" && !v[MARKE] ? asynchron(n, v) : v; } });
  }
}
if (typeof process.execve === "function") {
  const orig = process.execve;
  process.execve = function (file, args, env) { natifKindPruefen([file, Array.isArray(args) ? args : null], ketten("execve", [file, args])); if (env != null) return orig.call(this, file, args, envMit(env)); erbeSichern(); return orig.call(this, file, args, process.env); };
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
  if (process.env.BANK_WACHE_WURZEL === String(process.pid) && wt.isMainThread) process.stderr.write(`[bank-wache] ${refusZahl() ? `${refusZahl()} REFUS (journal : ${JOURNAL})` : "0 refus dans ce fil"}${bouchonZahl ? ` ; ${bouchonZahl} BOUCHONS (paie bouchonnée, journal : ${bouchonJournal()})` : ""} — le compte de tous les processus est au journal\n`);
});
