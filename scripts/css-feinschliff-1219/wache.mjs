// K-CSS (19.12) — WACHE stricte locale des bancs : `node --import ./scripts/css-feinschliff-1219/wache.mjs …` (et NODE_OPTIONS
// pour les processus fils). Refuse AVANT lecture toute ouverture / lecture / liste d'un chemin de paie :
// istPaie(p) || /lohn/i sur le chemin ENTIER (absolu). Exceptions au chemin EXACT relatif à la racine du dépôt :
// src/modules/ln/digitalOhneDokument.js et src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js.
// Chaque refus est écrit TOUT DE SUITE (appendFileSync, sans passer par la garde) dans WACHE_JOURNAL : pid + chemin + pile.
// Le refus lève une erreur ENOENT-like (code EACCES) : le module appelant voit l'échec, rien n'est lu.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { syncBuiltinESMExports, registerHooks } from "node:module";

const WURZEL = process.env.WACHE_WURZEL || process.cwd();
const JOURNAL = process.env.WACHE_JOURNAL || path.join(WURZEL, "node_modules", ".wache-css-1219.log");
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)src\/styles\/refonte\/lohn\.js$|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const appendRoh = fs.appendFileSync.bind(fs);

function pfadText(p) {
  try {
    if (p == null) return "";
    if (typeof p === "number") return "";
    if (p instanceof URL) return p.pathname;
    if (Buffer.isBuffer(p)) return p.toString();
    return String(p);
  } catch { return ""; }
}
const PGLITE_PFAD = /node_modules\/@electric-sql\/pglite/;   // règle n°46 (COORD2 19:12Z) : PGlite refusé, niveau 2 (chemin)
const PGLITE_SPEC = /^@electric-sql\/pglite(\/|$)/;           // niveau 1 (spécifieur)
export function verboten(p) {
  const roh = pfadText(p); if (!roh) return false;
  const abs = path.resolve(roh.replace(/^file:\/\//, "")).split("\\").join("/");
  if (PGLITE_PFAD.test(abs)) return true;
  const rel = path.relative(WURZEL, abs).split("\\").join("/");
  if (AUSNAHMEN.has(rel)) return false;
  return PAIE_NAME.test(abs) || /lohn/i.test(abs);
}
function melden(p) {
  try { appendRoh(JOURNAL, `${process.pid}\t${pfadText(p)}\t${(new Error().stack || "").split("\n").slice(2, 14).join(" | ")}\n`); } catch { /* journal indisponible */ }
  const e = new Error("wache: refus (paie)"); e.code = "EACCES"; return e;
}
const SYNC = ["readFileSync", "openSync", "createReadStream", "readdirSync", "opendirSync"];   // lecture / ouverture de fichier ; liste d'un DOSSIER dont le chemin porte « lohn » (règle 18:33Z) — refus entier, jamais de filtrage des entrées d'un dossier neutre
const ASYNC = ["readFile", "open", "readdir", "opendir"];
for (const n of SYNC) {
  const orig = fs[n]; if (typeof orig !== "function") continue;
  fs[n] = function (p, ...r) { if (verboten(p)) { const e = melden(p); throw e; } return orig.call(this, p, ...r); };
  if (orig.native) fs[n].native = orig.native;
}
for (const n of ASYNC) {
  const orig = fs[n]; if (typeof orig !== "function") continue;
  fs[n] = function (p, ...r) { if (verboten(p)) { const e = melden(p); const cb = r[r.length - 1]; if (typeof cb === "function") { process.nextTick(cb, e); return; } throw e; } return orig.call(this, p, ...r); };
  if (orig.native) fs[n].native = orig.native;
}
for (const n of ["readFile", "open", "readdir", "opendir"]) {
  const orig = fsp[n]; if (typeof orig !== "function") continue;
  fsp[n] = function (p, ...r) { if (verboten(p)) return Promise.reject(melden(p)); return orig.call(this, p, ...r); };
}
syncBuiltinESMExports();
// Règle n°46, niveau 1 : la résolution du spécifieur « @electric-sql/pglite » (et sous-chemins) est refusée, avec journal.
if (typeof registerHooks === "function") registerHooks({ resolve(spec, ctx, next) { if (PGLITE_SPEC.test(spec)) throw melden(spec); return next(spec, ctx); } });
