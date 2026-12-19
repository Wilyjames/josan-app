#!/usr/bin/env node
// =============================================================================
// QUELLEN · AUDIT DE COMPATIBILITÉ VIEUX SAFARI (iOS 15.x) sur ce qui est RÉELLEMENT servi (dist/assets/*.js), 18.12.2026.
// Suite de l'incident « écran blanc » (lookbehind dans le morceau partagé). Pour chaque morceau émis :
//   ① SYNTAXE qui jette au PARSE (tout le morceau tombe) : expression régulière LITTÉRALE avec lookbehind, drapeau v,
//      groupes nommés dupliqués ; bloc `static {}` ; `#x in obj` (lus par le tokenizer acorn, pas par un grep) ;
//   ② API absentes d'iOS 15.0 (avec la version qui les apporte) : celles que src/lib/kompat.js pose (polyfill chargé en
//      premier) sont notées « kompat », les autres « manque » ; une garde visible (typeof / existence testée juste avant)
//      est signalée ;
//   ③ chaînes contenant un lookbehind (données compilées à l'exécution : un `new RegExp` jette sur iOS < 16.4).
// « Démarrage » = l'entrée de index.html, ses modulepreload et ses imports statiques (récursifs). Source d'origine : la
// sourcemap du morceau (si le build en a).
// Usage : node scripts/quellen-1218/compat-ios.mjs [--dist <dossier>] [--bauen] [--ziel docs/…md] [--json]
//   --bauen : build factice (VITE_SUPABASE_* = https://faux.supabase.co) avec sourcemaps dans un dossier temporaire.
// =============================================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import * as acorn from "acorn";
import { SourceMapConsumer } from "source-map-js";

const WURZEL = process.cwd();
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

/** API → [version iOS/Safari qui l'apporte, polyfill de kompat.js ?] */
export const APIS = Object.freeze([
  ["findLast", /\.findLast\(/, "15.4"], ["findLastIndex", /\.findLastIndex\(/, "15.4"],
  ["toSorted", /\.toSorted\(/, "16"], ["toReversed", /\.toReversed\(/, "16"], ["toSpliced", /\.toSpliced\(/, "16"],
  ["Object.groupBy", /\bObject\.groupBy\(/, "17.4"], ["Map.groupBy", /\bMap\.groupBy\(/, "17.4"],
  ["Promise.withResolvers", /\bPromise\.withResolvers\(/, "17.4"], ["AbortSignal.any", /\bAbortSignal\.any\(/, "17.4"],
  ["AbortSignal.timeout", /\bAbortSignal\.timeout\(/, "16"], ["Array.fromAsync", /\bArray\.fromAsync\(/, "16.4"],
  ["isWellFormed", /\.(?:is|to)WellFormed\(/, "16.4"], ["Set-Methoden", /\.(?:isSubsetOf|isSupersetOf|isDisjointFrom|symmetricDifference)\(/, "17"],
  ["BroadcastChannel", /\bnew BroadcastChannel\(/, "15.4", "kompat"], ["dialog.showModal", /\.showModal\(/, "15.4"], ["navigator.locks", /\bnavigator\.locks\b/, "15.4"],
  ["checkVisibility", /\.checkVisibility\(/, "17.4"], ["URL.canParse", /\bURL\.canParse\(/, "17"],
  ["structuredClone", /\bstructuredClone\(/, "15.4", "kompat"], ["Object.hasOwn", /\bObject\.hasOwn\(/, "15.4", "kompat"],
  ["randomUUID", /\.randomUUID\(/, "15.4", "kompat"], ["requestIdleCallback", /\brequestIdleCallback\(/, "—", "kompat"],
]);
const LB = /\(\?<[!=]/;

export function bauen({ karten = true } = {}) {
  const ziel = fs.mkdtempSync(path.join(os.tmpdir(), "compat-ios-"));
  const env = { ...process.env, NODE_ENV: "production" };
  for (const k of Object.keys(env)) if (/^VITE_SUPABASE_/.test(k)) env[k] = "https://faux.supabase.co";
  for (const k of ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"]) env[k] = "https://faux.supabase.co";
  execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", ...(karten ? ["--sourcemap"] : []), "--outDir", ziel, "--emptyOutDir"], { cwd: WURZEL, env, stdio: "ignore" });
  return ziel;
}

/** Les morceaux du démarrage : l'entrée, ses modulepreload, et leurs imports statiques. */
function startMorceaux(dist) {
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const offen = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  const start = new Set();
  while (offen.length) {
    const f = offen.pop();
    if (start.has(f) || !fs.existsSync(path.join(dist, f))) continue;
    start.add(f);
    const s = fs.readFileSync(path.join(dist, f), "utf8");
    for (const m of s.matchAll(/(?:^|[;}\n])\s*import\s*(?:[\w$*{}\s,]+from\s*)?["']\.\/([^"']+\.js)["']/g)) offen.push(`assets/${m[1]}`);
  }
  return start;
}
/** Les morceaux que l'entrée importe DYNAMIQUEMENT (son __vite__mapDeps : App, geteilt, …) : chargés aussitôt après. */
function frueheMorceaux(dist, start) {
  const index = [...start].find((f) => /^assets\/index-/.test(f));
  if (!index) return new Set();
  const s = fs.readFileSync(path.join(dist, index), "utf8");
  const m = s.match(/__vite__mapDeps=[^\n]*?m\.f=\[([^\]]*)\]/);
  return new Set(m ? [...m[1].matchAll(/"(assets\/[^"]+\.js)"/g)].map((x) => x[1]).filter((f) => !start.has(f)) : []);
}

const KARTEN = new Map();
function quelleVon(dist, datei, s, idx) {
  const map = path.join(dist, `${datei}.map`);
  if (!fs.existsSync(map)) return "—";
  try {
    const vor = s.slice(0, idx); const zeile = vor.split("\n").length; const spalte = idx - vor.lastIndexOf("\n") - 1;
    if (!KARTEN.has(map)) KARTEN.set(map, new SourceMapConsumer(JSON.parse(fs.readFileSync(map, "utf8"))));
    const c = KARTEN.get(map);
    const o = c.originalPositionFor({ line: zeile, column: spalte });
    return o && o.source ? `${o.source.replace(/^(\.\.\/)+/, "").replace(/^.*?\/(src|node_modules)\//, "$1/")}${o.line ? `:${o.line}` : ""}` : "—";
  } catch { return "—"; }
}

function doppelteNamen(muster) {
  const namen = [...muster.matchAll(/\(\?<([A-Za-z_$][\w$]*)>/g)].map((m) => m[1]);
  return namen.length !== new Set(namen).size;
}

export function pruefen(dist) {
  const start = startMorceaux(dist), frueh = frueheMorceaux(dist, start);
  const befunde = [];
  for (const n of fs.readdirSync(path.join(dist, "assets")).filter((x) => /\.m?js$/.test(x))) {
    const datei = `assets/${n}`, s = fs.readFileSync(path.join(dist, datei), "utf8");
    const plus = (art, form, idx, extra = {}) => befunde.push({ datei: n, start: start.has(datei), frueh: frueh.has(datei), art, form, quelle: quelleVon(dist, datei, s, idx), kontext: s.slice(Math.max(0, idx - 60), idx + 60).replace(/\s+/g, " "), ...extra });
    // ① tokens : regex littérales, chaînes, `static {`, `#x in`
    let vorher = null, vorvorher = null; const hist = [];
    try {
      for (const t of acorn.tokenizer(s, { ecmaVersion: "latest", sourceType: "module", allowHashBang: true })) {
        const typ = t.type.label;
        if (typ === "regexp") {
          const { pattern, flags } = t.value;
          if (LB.test(pattern)) plus("syntaxe", "regex littérale avec lookbehind (iOS 16.4)", t.start);
          if (flags.includes("v")) plus("syntaxe", "regex littérale drapeau v (iOS 17)", t.start);
          if (doppelteNamen(pattern)) plus("syntaxe", "groupes nommés dupliqués (iOS 17)", t.start);
        } else if (typ === "string" || typ === "template") {
          const direkt = /^RegExp\(`?$/.test(hist.slice(-3).map((x) => (x.type.label === "name" ? x.value : x.type.label)).join("").replace(/^.*?(RegExp)/, "$1"));
          if (typeof t.value === "string" && LB.test(t.value)) plus(direkt ? "syntaxe" : "chaine", direkt ? "RegExp(…) avec lookbehind (regex littérale réécrite par le compilateur : jette à l'évaluation, iOS < 16.4)" : "chaîne avec lookbehind (si compilée : new RegExp jette sur iOS < 16.4)", t.start);
        } else if (typ === "{" && vorher && vorher.type.label === "name" && vorher.value === "static" && vorvorher && ["{", ";", "}"].includes(vorvorher.type.label)) {
          plus("syntaxe", "bloc static {} (iOS 16.4)", vorher.start);
        } else if (typ === "in" && vorher && vorher.type.label === "privateId" && !(vorvorher && vorvorher.type.label === ".")) {
          plus("syntaxe", "#x in obj (iOS 15)", vorher.start);
        }
        vorvorher = vorher; vorher = t; hist.push(t); if (hist.length > 4) hist.shift();
      }
    } catch (e) { plus("parse", `non lisible par acorn : ${String(e.message).slice(0, 80)}`, 0); }
    // ② API
    for (const [name, rx, ab, kompat] of APIS) {
      const g = new RegExp(rx.source, "g");
      for (const m of s.matchAll(g)) {
        const davor = s.slice(Math.max(0, m.index - 160), m.index);
        const kurz = name.split(".").pop();
        const garde = new RegExp(`typeof[^;]{0,40}${kurz}|${kurz}\\s*(?:\\)|&&|\\?|!=|in\\b)|["'\`]${kurz}["'\`]\\s*in\\b`).test(davor);
        plus(kompat ? "kompat" : "api", `${name} (iOS ${ab})`, m.index, { garde });
      }
    }
  }
  return { start: [...start], frueh: [...frueh], befunde };
}

function md(r, kopf) {
  const z = (x) => String(x).replace(/\|/g, "\\|");
  const zeilen = r.befunde.map((b) => `| ${z(b.datei)} | ${b.start ? "**oui** (entrée)" : b.frueh ? "**oui** (import dynamique de l'entrée)" : "non (à la demande)"} | ${b.art} | ${z(b.form)}${b.garde ? " · garde visible" : ""} | \`${z(b.quelle)}\` | \`${z(b.kontext)}\` |`);
  return [kopf, "", `Morceaux du démarrage : ${r.start.map((x) => `\`${x}\``).join(", ")} ; importés aussitôt par l'entrée : ${r.frueh.map((x) => `\`${x}\``).join(", ")}.`, "",
    "| morceau | démarrage | art | forme | source (sourcemap) | contexte |", "|---|---|---|---|---|---|", ...zeilen, ""].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dist = arg("--dist") || (process.argv.includes("--bauen") ? bauen() : path.join(WURZEL, "dist"));
  const r = pruefen(dist);
  if (process.argv.includes("--json")) { console.log(JSON.stringify(r)); process.exit(0); }
  const ziel = path.join(WURZEL, arg("--ziel") || "docs/plan-1217/audit/COMPAT-IOS-ROH.md");
  fs.writeFileSync(ziel, md(r, "# COMPAT iOS 15 — relevé brut des morceaux servis (généré par scripts/quellen-1218/compat-ios.mjs)"));
  const zaehl = (a) => r.befunde.filter((b) => b.art === a).length;
  console.log(`compat-ios : ${r.befunde.length} constats (syntaxe ${zaehl("syntaxe")}, api ${zaehl("api")}, kompat ${zaehl("kompat")}, chaine ${zaehl("chaine")}) → ${path.relative(WURZEL, ziel)}`);
}
