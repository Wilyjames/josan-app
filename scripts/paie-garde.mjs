// ============================================================
//  GARDE DE PAIE COMMUNE DES SCRIPTS (C, 19.12.2026, ordre COORD 06:52Z) — aucun outil ne lit la paie.
//  Un chemin de paie est reconnu par son NOM (jamais par son contenu) : « lohn » N'IMPORTE OÙ dans le chemin (C2 1219e), lohn*, lohnsaetze*, src/lib/lohn*,
//  src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js
//  (docs/schalter/lohn-* compris, par lohn*).
//  `gardeFs(fs)` rend un objet fs où :
//    · readdirSync ne montre AUCUNE entrée de paie (chaînes ou Dirent), existsSync la dit absente : jamais vue, jamais lue ;
//    · readFileSync / readFile / openSync / createReadStream LÈVENT sur un chemin de paie demandé en dur (jamais une lecture
//      silencieuse) ;
//    · le reste passe tel quel.
//  Contrôle : scripts/paie-garde.wache.mjs (node --import) lève sur toute lecture de paie, quel que soit le module.
// ============================================================
import path from "node:path";
import fsRoh from "node:fs";
import { fileURLToPath } from "node:url";
import { threadId } from "node:worker_threads";

/** Racine du dépôt (le dossier qui contient scripts/). L'exception « …lOhne… » se compare au chemin EXACT relatif à elle. */
export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
/** C2 1219e : l'ANCIENNE règle étroite, gardée SEULEMENT pour l'exemption « ce banc EST de la paie » du setup
 *  (src/__tests__/setup-paie-wache.mjs) : avec la règle large, tout banc dont le nom contient « lohn » serait exempté = affaiblissement. */
export const PAIE_REGEL_ENG = PAIE_REGEL;

const norm = (p) => String(p && p.href ? new URL(p.href).pathname : p).split(path.sep).join("/");
// K-GARDE-ABS 1219 : une URL file:// (objet URL OU chaîne « file:///… ») devient un CHEMIN (fileURLToPath, %XX décodés) ; tout autre
// argument reste tel quel. Sert à l'exception exacte (relative à WURZEL) et, EN PLUS de norm, au refus (jamais à sa place).
const enPfad = (p) => {
  const s = p && typeof p === "object" && typeof p.href === "string" ? p.href : Buffer.isBuffer(p) ? p.toString() : String(p);
  if (/^file:/i.test(s)) { try { return fileURLToPath(s); } catch { return s; } }
  return s;
};
/** K-GARDE-ABS 1219 : le chemin (relatif → contre process.cwd(), absolu, ou URL file://) rendu RELATIF à la racine du dépôt (WURZEL), en « / ». */
export const relZurWurzel = (p) => path.relative(WURZEL, path.resolve(enPfad(p))).split(path.sep).join("/");

// ---------- C2 1219e (ordre COORD2 13:30Z/13:38Z) : « lohn » N'IMPORTE OÙ dans le chemin = paie (refus de lecture) ----------
// L'ancienne règle ne prenait qu'un nom qui COMMENCE par lohn (bLohnC.js, x-lohn-y.md, austrittLohnGlocke.js passaient).
// Règle large : /lohn/i sur le chemin ENTIER, sauf
//   · une migration ou son inverse (supabase/migrations|rollback/<fichier>) : elle reste à istPaieMigration + anwendenOhneLesen
//     (sinon gardeFs la cacherait aux mondes PGlite, qui perdraient leur schéma) ;
//   · faux positifs « …lOhne… » : LISTE FERMÉE de chemins EXACTS (règle COORD2 13:18Z), et seulement si le reste du chemin
//     n'a pas de « lohn ».
export const LOHN_BREIT = /lohn/i;
export const OHNE_AUSNAHMEN = Object.freeze(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const MIG_DATEI = /(^|\/)supabase\/(migrations|rollback)\/[^/]+$/;
const lohnBreit = (n) => {
  if (!LOHN_BREIT.test(n)) return false;
  const mig = MIG_DATEI.exec(n);
  if (mig && !LOHN_BREIT.test(n.slice(0, mig.index + mig[1].length))) return false;   // migration : istPaieMigration
  return !istOhneAusnahme(n);
};
// K-GARDE 1219 (ordre n°30 COORD2) : l'exception compare le chemin EXACT relatif à la racine du dépôt (WURZEL). Avant : tout chemin qui
// FINISSAIT par l'exception passait (x/src/modules/ln/digitalOhneDokument.js, /tmp/…/src/modules/ln/…). Maintenant :
//   · aucun segment « . » ou « .. » dans le chemin brut (« a/../b » est refusé, même s'il désigne le bon fichier) ;
//   · seules les barres doublées sont fondues (« src//modules/… ») ;
//   · un chemin relatif se résout contre process.cwd() ; le résultat, relatif à WURZEL, doit ÉGALER une entrée de OHNE_AUSNAHMEN ;
//   · aucun « lohn » dans les dossiers du chemin brut.
// K-GARDE-ABS 1219 (relecture K-REVUE-2 D1) : les 2 vérifications (aucun segment « . »/« .. », aucun « lohn » dans les dossiers) portent sur
// la chaîne BRUTE (href ou chaîne reçue), sur sa forme %-décodée, ET sur le chemin converti — AVANT toute normalisation par fileURLToPath
// (qui effaçait « xLohnY/.. » ou « %6Cohn/.. »). « %2e » compte comme un point.
const vorPruefungOk = (t) => {
  const u = String(t).split("\\").join("/");
  if (u.split("/").some((x) => /^(\.|%2e){1,2}$/i.test(x))) return false;
  return !LOHN_BREIT.test(u.slice(0, u.lastIndexOf("/") + 1));
};
export const istOhneAusnahme = (n) => {
  const brut = n && typeof n === "object" && typeof n.href === "string" ? n.href : Buffer.isBuffer(n) ? n.toString() : String(n);
  let dekodiert = brut; try { dekodiert = decodeURIComponent(brut); } catch { return false; }
  if (!vorPruefungOk(brut) || !vorPruefungOk(dekodiert)) return false;
  const roh = enPfad(n).split(path.sep).join("/");   // K-GARDE-ABS 1219 : une URL file:// est d'abord un chemin (sinon « file:/… » se résolvait sous cwd = refus à tort)
  if (!vorPruefungOk(roh)) return false;
  const z = roh.replace(/\/{2,}/g, "/");
  return OHNE_AUSNAHMEN.includes(relZurWurzel(z));   // relatif à WURZEL, puis égalité EXACTE (casse comprise) ; hors racine → « ../… » ≠ exception
};
/** Le chemin (absolu ou relatif) est-il de la paie ? Par le nom seul : ancienne règle OU « lohn » n'importe où (règle large). */
export const istPaie = (p) => { const n = norm(p); const d = enPfad(p).split(path.sep).join("/"); return PAIE_REGEL.test(n) || lohnBreit(n) || PAIE_REGEL.test(d) || lohnBreit(d); };   // K-GARDE-ABS : + la forme décodée d'une URL file:// (« %6Cohn » = lohn) — un test DE PLUS, aucun retiré
/** K-GARDE-ABS 1219 — refus STRICT (règle 13:08Z/13:18Z) pour les copies locales strictes de la wache : istPaie, OU « lohn » (toute casse)
 *  n'importe où dans le chemin ENTIER tel que reçu (et décodé s'il est une URL file://), migrations comprises, SAUF les 2 chemins exacts de
 *  OHNE_AUSNAHMEN comparés APRÈS passage en relatif à WURZEL (un absolu qui désigne exactement ce fichier sous la racine = le même chemin ;
 *  hors racine, jamais). */
export const istPaieStrikt = (p) => {
  if (istPaie(p)) return true;
  const roh = p && typeof p === "object" && typeof p.href === "string" ? p.href : Buffer.isBuffer(p) ? p.toString() : String(p);
  if (!LOHN_BREIT.test(roh) && !LOHN_BREIT.test(enPfad(p))) return false;
  return !istOhneAusnahme(p);
};
/** L'ancienne règle étroite seule (exemption « banc de paie » du setup ; jamais pour un refus de lecture). */
export const istPaieEng = (p) => PAIE_REGEL_ENG.test(norm(p));

// ---------- JOURNAL DES REFUS (K-GARDE 1219, ordre n°30 COORD2) ----------
// Chaque refus (lecture : PaieGelesen ; processus fils : PaieKind) écrit SUR-LE-CHAMP (appendFileSync, synchrone, avant le throw)
// une ligne JSON : { t, pid, threadId, art, chemin, message, pile } dans le journal. Tous les processus l'écrivent : le fil principal,
// les workers (worker_threads, même process.env) et les processus fils (le surveillant pose PAIE_GARDE_JOURNAL dans process.env,
// hérité). Le chemin est un NOM (jamais un contenu). Si le journal ne peut être écrit, le refus a lieu quand même et stderr le dit.
export const JOURNAL_STANDARD = path.join(WURZEL, ".paie-garde-journal.ndjson");
export const journalPfad = () => process.env.PAIE_GARDE_JOURNAL || JOURNAL_STANDARD;
const appendRoh = fsRoh.appendFileSync;   // pris AVANT que le surveillant n'enveloppe fs (appendFileSync n'est jamais enveloppé)
let refusHier = 0; let imJournal = false;
/** Nombre de refus de ce fil (thread) depuis son début. */
export const refusZahl = () => refusHier;
export function refusJournal(art, chemin, err) {
  refusHier++;
  if (imJournal) return; imJournal = true;
  try {
    const ziel = journalPfad();
    // K-REVUE-2 R2 : le journal n'écrit JAMAIS dans un fichier de paie (code, migration, ou « lohn » n'importe où dans le chemin entier).
    if (istPaie(ziel) || istPaieMigration(ziel) || istPaieStreng(ziel) || /lohn/i.test(String(ziel))) throw new Error("chemin de journal refusé (chemin de paie)");
    const zeile = JSON.stringify({ t: new Date().toISOString(), pid: process.pid, threadId, art, chemin: String(chemin), message: err.message, pile: String(err.stack) });
    appendRoh(ziel, zeile + "\n");
  } catch (e) { try { process.stderr.write(`[paie-garde] journal des refus NON écrit (${e && e.message}) ; refus : ${String(chemin)}\n`); } catch { /* rien */ } }
  finally { imJournal = false; }
}
export class PaieGelesen extends Error {
  constructor(p) { super(`garde de paie : lecture refusée (${norm(p).split("/").pop()})`); this.code = "PAIE"; refusJournal("lecture", norm(p), this); }
}

export function gardeFs(fs) {
  const lesen = (orig) => (p, ...r) => { if (istPaie(p)) throw new PaieGelesen(p); return orig(p, ...r); };
  const readdirSync = (d, opt) => {
    const ein = fs.readdirSync(d, opt);
    return ein.filter((e) => !istPaie(path.join(norm(d), typeof e === "string" ? e : e.name)));
  };
  return {
    ...fs,
    readdirSync,
    existsSync: (p) => !istPaie(p) && fs.existsSync(p),   // un fichier de paie est INVISIBLE (comme absent) : jamais suivi, jamais lu
    readFileSync: lesen(fs.readFileSync),
    readFile: lesen(fs.readFile),
    openSync: lesen(fs.openSync),
    createReadStream: lesen(fs.createReadStream),
    promises: { ...fs.promises, readFile: lesen(fs.promises.readFile), readdir: async (d, opt) => (await fs.promises.readdir(d, opt)).filter((e) => !istPaie(path.join(norm(d), typeof e === "string" ? e : e.name))) },
  };
}

/** Importe un module de l'app (ex. src/lib/roles.js) SANS charger la paie : les hooks (paie-garde.hooks.mjs) remplacent tout module
 *  de paie qu'il importe par un bouchon aux noms déclarés par l'importeur ; une fonction de paie appelée lève. */
let hooksPoses = false;
export async function importOhnePaie(url) {
  if (!hooksPoses) { const { register } = await import("node:module"); register("./paie-garde.hooks.mjs", import.meta.url); hooksPoses = true; }
  return import(url);
}

// ---------- migrations de paie (décision COORD 19.12 07:14Z) ----------
// Une migration (ou son inverse) dont le NOM contient « lohn » est une migration de paie. Son TEXTE n'est jamais lu, affiché ni
// affirmé par un outil ou un banc. L'APPLIQUER dans un monde PGlite (pour bâtir le schéma) n'est pas la lire. Ce n'est permis
// que dans `anwendenOhneLesen` (ci-dessous) : le texte va droit au moteur et n'est jamais gardé.
// istPaie ne les couvre PAS (gardeFs les cacherait aux mondes de banc qui bâtissent le schéma).
export const MIGRATION_PAIE = /(^|\/)supabase\/(migrations|rollback)\/[^/]*lohn[^/]*$/i;
export const istPaieMigration = (p) => MIGRATION_PAIE.test(norm(p));
const ANWENDEN = Symbol.for("paie-garde.anwenden");
/** Fait tourner `f` (synchrone) avec la seule permission d'aller chercher le texte de migrations de paie pour les APPLIQUER. */
export function anwendenOhneLesen(f) { const vor = globalThis[ANWENDEN]; globalThis[ANWENDEN] = true; try { return f(); } finally { globalThis[ANWENDEN] = vor; } }

// ---------- processus fils (git, grep) ----------
// Le surveillant fs ne voit pas ce que lit un processus fils. `gardeKind(cp)` enveloppe child_process : un git cat-file / show /
// grep / diff / log -p / blame / archive, ou un grep / rg, qui VISE un chemin de paie (code ou migration) est refusé AVANT de partir ;
// la sortie d'un git grep / grep / show / diff / log est relue : une ligne qui vient d'un fichier de paie lève. Un blob de
// cat-file --batch est reconnu par les ls-tree vus passer dans le même processus.
export class PaieKind extends Error {
  constructor(was, chemin = was) { super(`garde de paie : processus fils refusé (${was})`); this.code = "PAIE"; refusJournal("processus", chemin, this); }
}
const vise = (s) => { const t = String(s); const p = t.includes(":") && !/^[a-z]+:\/\//i.test(t) ? t.slice(t.indexOf(":") + 1) : t; return istPaie(p) || istPaieMigration(p) || istPaie(t) || istPaieMigration(t); };
const pfadartig = (a) => !a.startsWith("-") && !/^:(\([^)]*exclude[^)]*\)|!|\^)/.test(a) && (a.includes("/") || /\.[A-Za-z]\w*$/.test(a));   // un MOTIF (« lohnKonto ») n'est pas un chemin
const INHALT_GIT = new Set(["cat-file", "show", "grep", "diff", "log", "blame", "archive", "format-patch", "whatchanged"]);
const paieBlobs = new Set();
function zerlegen(cmd, args) {
  if (args === undefined || !Array.isArray(args)) { const teile = String(cmd).trim().split(/\s+/); return { bin: teile[0], argv: teile.slice(1) }; }
  return { bin: String(cmd), argv: args.map(String) };
}
// C 1219d (rappel COORD2 11:39Z, incident QUELLEN) — sous le SURVEILLANT (gardeKind(cp, …, { pathspecStreng: true })) un `git grep`
// n'est permis que si ses pathspecs EXCLUENT la paie (« :(exclude,icase,glob)**/lohn* », tout dossier *lohn*
// « :(exclude,icase,glob)**/*lohn*/** » — src/__tests__/app-audit-lohn-*/ compris —, et « :!src/lib/woche.js »), ou s'il ne vise QUE des chemins dont aucun nom
// de fichier n'est de la paie (git ls-files : des NOMS, jamais un contenu). Sinon : refusé avant de partir.
const AUSSCHLUSS = (a) => /^:(\([^)]*exclude[^)]*\)|!|\^)/.test(a);
function grepPathspecsOk(argv, lsFiles) {
  const i = argv.indexOf("grep"); const rest = argv.slice(i + 1);
  const dd = rest.indexOf("--");
  let specs;
  if (dd >= 0) specs = rest.slice(dd + 1);
  else {
    const mitE = rest.some((a) => a === "-e" || a === "-f" || /^--(regexp|file)(=|$)/.test(a));
    const pos = []; for (let k = 0; k < rest.length; k++) { const a = rest[k]; if (a === "-e" || a === "-f" || a === "--and" || a === "--or") { if (a === "-e" || a === "-f") k++; continue; } if (a.startsWith("-")) continue; pos.push(a); }
    specs = (mitE ? pos : pos.slice(1)).filter((a) => AUSSCHLUSS(a) || a.includes("/") || a.includes("*") || a.includes("."));   // un rev (HEAD, sha) n'est pas un chemin
  }
  const aus = specs.filter(AUSSCHLUSS), ein = specs.filter((a) => !AUSSCHLUSS(a));
  const hat = (re) => aus.some((a) => re.test(a));
  const voll = hat(/icase[^)]*\)\*\*\/lohn\*$|^:\([^)]*icase[^)]*glob[^)]*\)\*\*\/lohn\*$|^:\([^)]*glob[^)]*icase[^)]*\)\*\*\/lohn\*$/)
    && hat(/icase[^)]*\)\*\*\/\*lohn\*\/\*\*$|^:\([^)]*glob[^)]*icase[^)]*\)\*\*\/\*lohn\*\/\*\*$/)   // tout DOSSIER *lohn* (src/modules/lohn, src/__tests__/app-audit-lohn-*/…)
    && hat(/src\/lib\/woche\.js$/);
  if (voll) return true;
  if (!ein.length) return false;                                   // tout l'arbre sans exclusion complète
  if (ein.some((a) => istPaieStreng(a))) return false;
  const namen = lsFiles(ein); return !namen.some((n) => istPaieStreng(n));
}
function vorher({ bin, argv }, input, streng = null) {
  const name = bin.split("/").pop();
  if (name === "git") {
    const sub = argv.find((a) => !a.startsWith("-")) || "";
    if (!INHALT_GIT.has(sub) || (sub === "log" && !argv.some((a) => /^(-p|-u|--patch|-L.*|--word-diff.*|--full-diff)$/.test(a)))) return { name, sub: sub === "log" ? "log-meta" : sub };   // log sans patch : métadonnées seules
    const erlaubt = globalThis[ANWENDEN] === true;
    if (streng && sub === "grep" && !grepPathspecsOk(argv, streng)) throw new PaieKind("git grep sans exclusion de la paie (pathspec :(exclude,icase,glob)**/lohn* …)", `git ${argv.join(" ")}`);
    for (const a of argv) if (pfadartig(a) && vise(a) && !(erlaubt && !istPaie(a.slice(a.indexOf(":") + 1)))) throw new PaieKind(`git ${sub} ${a.split("/").pop()}`, `git ${sub} ${a}`);
    if (sub === "cat-file" && input != null) for (const z of String(input).split("\n").filter(Boolean)) {
      const code = istPaie(z.slice(z.indexOf(":") + 1)) || paieBlobs.has(z.trim() + "#code");
      if ((vise(z) || paieBlobs.has(z.trim())) && !(erlaubt && !code)) throw new PaieKind("git cat-file (blob de paie)", `git cat-file ${z.trim()}`);
    }
    return { name, sub };
  }
  if (name === "grep" || name === "rg" || name === "egrep") { for (const a of argv) if (pfadartig(a) && vise(a)) throw new PaieKind(`${name} ${a.split("/").pop()}`, `${name} ${a}`); }
  return { name, sub: "" };
}
// verstecken (garde de la suite, COORD 07:38Z) : la sortie d'un ls-files / ls-tree, ou d'un grep non ciblé, perd ses lignes de paie
// au lieu de lever ; rend la sortie filtrée (même type), ou undefined si rien n'est changé.
function verstecken(k, out) {
  const nurNamen = k.name === "git" && (k.sub === "ls-files" || k.sub === "ls-tree");
  const greppt = (k.name === "git" && k.sub === "grep") || k.name === "grep" || k.name === "rg" || k.name === "egrep";
  if (out == null || (!nurNamen && !greppt)) return undefined;
  const text = Buffer.isBuffer(out) ? out.toString("utf8") : String(out);
  const zeilen = text.split("\n");
  const pfadVon = (l) => nurNamen ? (l.includes("\t") ? l.slice(l.indexOf("\t") + 1) : l) : l.split(":").slice(0, 2).find((x) => x && istPaie(x)) || l.split(":")[0];
  const behalten = zeilen.filter((l) => !l || !istPaie(pfadVon(l)));
  if (behalten.length === zeilen.length) return undefined;
  const neu = behalten.join("\n");
  return Buffer.isBuffer(out) ? Buffer.from(neu) : neu;
}
function nachher(k, out) {
  if (out == null) return;
  const text = Buffer.isBuffer(out) ? out.toString("utf8") : String(out);
  if (k.name === "git" && k.sub === "ls-tree") {
    for (const l of text.split("\n")) { const m = /^\d+ blob ([0-9a-f]+)\t(.*)$/.exec(l); if (m && (istPaie(m[2]) || istPaieMigration(m[2]))) { paieBlobs.add(m[1]); if (istPaie(m[2])) paieBlobs.add(m[1] + "#code"); } }
    return;
  }
  const liest = (k.name === "git" && ["grep", "show", "diff", "log", "blame"].includes(k.sub)) || k.name === "grep" || k.name === "rg" || k.name === "egrep";
  if (!liest || globalThis[ANWENDEN] === true) return;
  for (const l of text.split("\n")) {
    const d = /^(?:diff --git a\/|\+\+\+ b\/|--- a\/)(\S+)/.exec(l); const greppt = k.sub === "grep" || k.name !== "git"; const felder = d ? [d[1]] : greppt ? l.split(":").slice(0, 2) : [];   // « pfad:… » ou « ref:pfad:… »
    const f = felder.find((x) => x && (istPaie(x) || istPaieMigration(x)));
    // K-REVUE-2 R1 : un champ de SORTIE n'est jamais recopié (grep -h : le « champ » est la ligne elle-même = du contenu). Ni le message
    // ni le journal ne le portent ; le journal ne garde un chemin que s'il vient d'un en-tête de diff ou d'un champ reconnu comme chemin
    // (sans blanc, et qui existe sur le disque : un NOM, vérifié sans lecture) ; sinon un marqueur fixe.
    if (f) {
      const erkannt = d ? d[1] : (!/\s/.test(f) && (() => { try { return fsRoh.existsSync(f); } catch { return false; } })() ? f : null);
      throw new PaieKind(`${k.name} ${k.sub} : sortie d'un fichier de paie`, erkannt ?? "(sortie de processus)");
    }
  }
}
export function gardeKind(cp, aktiv = () => true, { verstecken: versteckt = false, pathspecStreng = false } = {}) {   // aktiv() faux → passe tel quel (banc de paie lui-même)
  const lsRoh = cp.execFileSync; const streng = pathspecStreng ? (specs) => String(lsRoh.call(cp, "git", ["ls-files", "-z", "--", ...specs], { encoding: "utf8", maxBuffer: 1 << 28 })).split("\0").filter(Boolean) : null;
  const syncs = { execFileSync: (f, a, o) => [zerlegen(f, Array.isArray(a) ? a : []), (Array.isArray(a) ? o : a) || {}],
    execSync: (c, o) => [zerlegen(c), o || {}],
    spawnSync: (f, a, o) => [zerlegen(f, Array.isArray(a) ? a : []), (Array.isArray(a) ? o : a) || {}] };
  for (const [n, parse] of Object.entries(syncs)) {
    const orig = cp[n];
    cp[n] = function (...r) {
      if (!aktiv()) return orig.apply(this, r);
      const [c, o] = parse(...r); const k = vorher(c, o.input, streng);
      let res = orig.apply(this, r);
      if (versteckt) { const roh = n === "spawnSync" ? res && res.stdout : res; const v = verstecken(k, roh); if (v !== undefined) { if (n === "spawnSync") res = { ...res, stdout: v }; else res = v; } }
      nachher(k, n === "spawnSync" ? res && res.stdout : res);
      return res;
    };
  }
  for (const n of ["execFile", "exec", "spawn"]) {
    const orig = cp[n];
    cp[n] = function (f, a, ...r) { if (aktiv()) vorher(n === "exec" ? zerlegen(f) : zerlegen(f, Array.isArray(a) ? a : []), undefined, streng); return orig.call(this, f, a, ...r); };
  }
  return cp;
}

// ---------- garde STRICTE des parcours de banc (C 1219d, ordre COORD2 : « PAIE_NAME /i || /(^|\/)lohn/i AVANT toute lecture ») ----------
// Copie EXACTE de PAIE_NAME (docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs ; égalité vérifiée par src/__tests__/paie-garde-streng-1219d.test.js).
export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const LOHN_SEGMENT = /(^|\/)lohn/i;
const relDepot = (p) => { const a = path.resolve(norm(p)).split(path.sep).join("/"); const w = process.cwd().split(path.sep).join("/"); return a.startsWith(w + "/") ? a.slice(w.length + 1) : norm(p); };
/** Plus strict que istPaie : istPaie || PAIE_NAME (chemin relatif au dépôt) || un segment qui commence par « lohn » (toute casse). Par le NOM seul. */
export const istPaieStreng = (p) => { const r = relDepot(p); return istPaie(p) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`) || LOHN_SEGMENT.test(r); };
/** gardeFs avec istPaieStreng : un parcours (readdirSync/readdir/promises.readdir, récursif compris) ne voit AUCUNE entrée de paie,
 *  existsSync la dit absente, toute lecture (readFileSync, readFile, openSync, createReadStream, promises.readFile) d'un chemin de paie LÈVE. */
export function gardeFsStreng(fs, { migrationen = false } = {}) {   // migrationen : un banc qui BALAIE le texte des migrations ne voit ni ne lit une migration *lohn* (COORD2 11:58Z)
  const istPaieStreng_ = migrationen ? (p) => istPaieStreng(p) || istPaieMigration(p) : istPaieStreng;
  const lesen = (orig) => function (p, ...r) { if (typeof p !== "number" && istPaieStreng_(p)) throw new PaieGelesen(p); return orig.call(this, p, ...r); };
  const dirStr = (d) => (d && d.href ? new URL(d.href).pathname : Buffer.isBuffer(d) ? d.toString() : String(d));
  const pfad = (d, e) => (typeof e === "string" ? path.join(dirStr(d), e) : Buffer.isBuffer(e) ? path.join(dirStr(d), e.toString())
    : e && typeof e.name === "string" ? path.join(String(e.parentPath || e.path || dirStr(d)), e.name) : dirStr(d));
  const ohne = (d, ein) => (Array.isArray(ein) ? ein.filter((e) => !istPaieStreng_(pfad(d, e))) : ein);
  return {
    ...fs,
    readdirSync: (d, ...r) => ohne(d, fs.readdirSync(d, ...r)),
    readdir: (d, ...r) => { const cb = r.pop(); return fs.readdir(d, ...r, (err, ein) => cb(err, ohne(d, ein))); },
    existsSync: (p) => !istPaieStreng_(p) && fs.existsSync(p),
    readFileSync: lesen(fs.readFileSync),
    readFile: lesen(fs.readFile),
    openSync: lesen(fs.openSync),
    createReadStream: lesen(fs.createReadStream),
    promises: { ...fs.promises, readFile: lesen(fs.promises.readFile), readdir: async (d, ...r) => ohne(d, await fs.promises.readdir(d, ...r)) },
  };
}

// ---------- cadres d'erreur (C 1219d, incident RECETTE / COORD2 11:35Z) ----------
/** Filtre vitest `test.onStackTrace` : un cadre de pile dont le fichier est de la paie (istPaieStreng) est RETIRÉ ; vitest n'en imprime
 *  donc ni la ligne ni le cadre de code (5 lignes du fichier). Rend false pour retirer. */
export const paieStackFilter = (_err, frame) => !istPaieStreng(String((frame && frame.file) || "").replace(/^file:\/\//, ""));

// ---------- PGlite REFUSÉ (ordre n°46 COORD2, lot K-GARDE-ABS / c3/garde-pglite-1219) ----------
// Aucun banc PGlite : il applique les migrations « …lohn… ». Deux niveaux, en PLUS de tout le reste (rien n'est relâché) :
//   (1) RÉSOLUTION : spécifieur « @electric-sql/pglite » ou « @electric-sql/pglite/… » (ou une résolution qui aboutit sous
//       node_modules/@electric-sql/pglite) → PgliteRefus. Node : module.registerHooks (synchrone, import ET require, par fil :
//       fil principal, workers et fils, qui chargent la wache) ; vite/vitest : resolveId du plugin paie-bouchon.
//   (2) LECTURE / OUVERTURE d'un chemin qui contient « node_modules/@electric-sql/pglite » (wasm, data) → PgliteRefus.
// Chaque refus : exception « garde : PGlite refusé (n°46) » + ligne de journal (spécifieur ou chemin, et pile ; jamais de contenu).
// MODE « TOUT PERMIS » (C3 K-PAIE-TOUT, 20.12.2026, décision du Chef « droit à tout pour corriger tous les rouges », via COORD3) :
// SEULEMENT si PAIE_ECHT=1, PAIE_EXEC_1220=1 et PAIE_TOUT_1220=1 ET la wache chargée est la variante scripts/bank-wache-paie-exec.mjs
// (NODE_OPTIONS), PGlite n'est plus refusé (résolution, lecture) et la paie n'est plus refusée en lecture par setup-paie-wache.
// git/grep/rg sur la paie restent refusés (gardeKind). Sans les 3 variables : rien ne change. Outil de banc : ne part jamais en prod.
export const PAIE_TOUT = process.env.PAIE_ECHT === "1" && process.env.PAIE_EXEC_1220 === "1" && process.env.PAIE_TOUT_1220 === "1"
  && /bank-wache-paie-exec\.mjs/.test(String(process.env.NODE_OPTIONS || "") + " " + process.execArgv.join(" "));
export const PGLITE_SPEC = PAIE_TOUT ? { test: () => false } : /^@electric-sql\/pglite(\/|$)/i;
export const PGLITE_PFAD = /(^|\/)node_modules\/@electric-sql\/pglite(\/|$)/i;
/** Le chemin (chaîne, Buffer, URL ou chaîne file://, %-encodé ou non) est-il sous node_modules/@electric-sql/pglite ? */
export const istPglitePfad = (p) => {
  if (PAIE_TOUT) return false;   // mode tout permis (voir PAIE_TOUT)
  if (typeof p === "number" || p == null) return false;
  const formen = [norm(p), enPfad(p)];
  for (const f of [...formen]) { try { formen.push(decodeURIComponent(f)); } catch { /* forme brute gardée */ } }
  // durcissement K-REVUE-3 : chemin RELATIF résolu contre cwd (cwd sous node_modules/@electric-sql) ; LIEN symbolique résolu par
  // realpathSync.native (résolution de NOM, jamais de contenu) quand le chemin existe. Échec de realpath : les formes brutes restent.
  // Jamais de realpath sur un nom de paie (« lohn » n'importe où, ou istPaie) : ce nom est refusé ailleurs, sans toucher au disque.
  const brut = enPfad(p);
  try { formen.push(path.resolve(brut)); } catch { /* formes brutes */ }
  if (!LOHN_BREIT.test(brut) && !LOHN_BREIT.test(norm(p)) && !istPaie(p)) { try { formen.push(fsRoh.realpathSync.native(brut)); } catch { /* absent ou illisible : formes brutes */ } }
  return formen.some((f) => PGLITE_PFAD.test(String(f).split("\\").join("/")));
};
/** Le spécifieur d'import désigne-t-il PGlite (nom de paquet, ou chemin/URL sous node_modules/@electric-sql/pglite) ? */
export const istPgliteSpez = (s) => PGLITE_SPEC.test(String(s)) || istPglitePfad(s);
export class PgliteRefus extends Error {
  constructor(was, art = "pglite") { const w = String(was && was.href ? was.href : was); super(`garde : PGlite refusé (n°46) (${w})`); this.code = "PGLITE"; refusJournal(art, w, this); }
}
const PGLITE_HOOKS = Symbol.for("paie-garde.pglite-hooks");
/** Pose (une fois par fil) le hook de résolution Node qui refuse PGlite. Rend true si posé (ou déjà posé). */
export function pgliteHooksSetzen() {
  if (globalThis[PGLITE_HOOKS]) return true;
  const m = process.getBuiltinModule("node:module");
  if (typeof m.registerHooks !== "function") return false;
  m.registerHooks({
    resolve(spec, ctx, next) {
      if (istPgliteSpez(spec)) throw new PgliteRefus(spec, "pglite-resolution");
      const r = next(spec, ctx);
      if (r && typeof r.url === "string" && istPglitePfad(r.url)) throw new PgliteRefus(r.url, "pglite-resolution");
      return r;
    },
  });
  globalThis[PGLITE_HOOKS] = true;
  return true;
}
