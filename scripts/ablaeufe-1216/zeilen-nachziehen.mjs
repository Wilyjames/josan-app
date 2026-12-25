#!/usr/bin/env node
// LOTS-RESTES · 25.12.2026 — LES LIGNES CITÉES SUIVENT LE CODE.
//  Les dissections (docs/ablaeufe-1216/dissection) citent « fichier:ligne ». Quand le code bouge, un geste perd sa ligne : le scan ne le reconnaît plus, et le
//  catalogue perd un vrai pas et en gagne un faux (25.12. : « Mietmaterial erfassen » était parti). Ce script relit, pour chaque ligne d'un relevé, le code du commit qui
//  l'a écrite (git blame), et suit chaque ligne jusqu'au code d'aujourd'hui (git diff). Une ligne réécrite se retrouve par ressemblance dans son propre bloc ;
//  une ligne vraiment partie reste telle quelle et est NOMMÉE : elle se relit à la main. Il n'invente rien et ne touche que des numéros.
//  Usage : node scripts/ablaeufe-1216/zeilen-nachziehen.mjs [--schreiben] [--ab <commit>]     puis rassembler.mjs
import { execFile, execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 29 });
const gitSpaeter = (...a) => new Promise((ja, nein) => execFile("git", a, { encoding: "utf8", maxBuffer: 1 << 29 }, (e, o) => (e ? nein(e) : ja(o))));
const SCHREIBEN = process.argv.includes("--schreiben"), AB = process.argv.includes("--ab") ? process.argv[process.argv.indexOf("--ab") + 1] : null;
const ZITAT = /\b((?:src|scripts|supabase|public|tests|workers)\/[A-Za-z0-9_./-]+\.(?:jsx?|mjs|sql|css|ts|json)):(\d+)(?:-(\d+))?/g;

const wege = new Map(), paare = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const p = s.slice(i, i + 2); m.set(p, (m.get(p) || 0) + 1); } return m; };
/** Ressemblance 0–1 de deux lignes (paires de signes). */
export const aehnlich = (a, b) => { a = a.trim(); b = b.trim(); if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0; const x = paare(a), y = paare(b); let n = 0; for (const [p, k] of x) n += Math.min(k, y.get(p) || 0); return (2 * n) / (a.length + b.length - 2); };
/** Tous les textes d'un coup : un seul « git cat-file --batch ». Rend « commit:fichier » → lignes, ou null si le fichier n'y était pas. */
function texteLesen(schluessel) {
  const aus = execFileSync("git", ["cat-file", "--batch"], { input: schluessel.join("\n") + "\n", maxBuffer: 1 << 30 }), m = new Map(); let p = 0;
  for (const k of schluessel) { const e = aus.indexOf(10, p), kopf = aus.toString("utf8", p, e), g = / blob (\d+)$/.exec(kopf); p = e + 1; if (!g) { m.set(k, null); continue; } m.set(k, aus.toString("utf8", p, p + +g[1])); p += +g[1] + 1; }
  return m;
}
const HEUTE = new Map(), heute = (d) => { if (!HEUTE.has(d)) HEUTE.set(d, existsSync(d) ? readFileSync(d, "utf8") : null); return HEUTE.get(d); };
let ALT = new Map(); const DIFF = new Map();
/** Les différences d'un commit à l'arbre d'aujourd'hui, pour tous les fichiers cités à la fois : un seul « git diff » par commit. */
function diffLesen(basis, dateien) {
  const aus = git("diff", "-U0", "--no-color", "--no-renames", "--no-ext-diff", "--src-prefix=a/", "--dst-prefix=b/", basis, "--", ...dateien); let d = null, l = null;
  for (const z of aus.split("\n")) {
    if (z.startsWith("diff --git a/")) { l = []; const g = /^diff --git a\/(.+) b\/\1$/.exec(z); if (!g) throw new Error(z); d = g[1]; DIFF.set(`${basis}:${d}`, l); continue; }
    const m = l && /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(z); if (m) l.push([+m[1], m[2] === undefined ? 1 : +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]);
  }
}
/** Le chemin des lignes d'un fichier entre un commit et l'arbre d'aujourd'hui : n → n', ou null. */
function weg(basis, datei) {
  const k = basis + ":" + datei; if (wege.has(k)) return wege.get(k);
  const vorher = ALT.get(k), jetzt = heute(datei); if (vorher == null || jetzt == null) { wege.set(k, null); return null; }
  const alt = vorher.split("\n"), neu = jetzt.split("\n"), stuecke = DIFF.get(k) || [];
  const f = (n) => {
    if (n < 1 || n > alt.length) return null; let v = 0;
    for (const [a, la, b, lb] of stuecke) {
      if (la === 0 ? n <= a : n < a) break;
      if (la > 0 && n < a + la) {
        let best = null, wert = 0.45; for (let i = 0; i < lb; i++) { const w = aehnlich(alt[n - 1], neu[b - 1 + i] || ""); if (w > wert) { wert = w; best = b + i; } } return best; }
      v = (b + lb) - (a + la) + (la === 0 ? -1 : 0) + (lb === 0 ? 1 : 0);
    }
    return n + v;
  };
  wege.set(k, f); return f;
}

const RELEVES = ["docs/ablaeufe-1216/dissection", "docs/c3/RECETTE-60.md"];   // + la recette : chaque cas cite la ligne de son essai
const liste = git("ls-files", ...RELEVES).split("\n").filter((f) => /\.(json|md)$/.test(f) && !/PROMPT/.test(f));
let bewegt = 0; const offen = [];
/** Le repère : chaque passage y écrit le commit d'où il part. Après un passage, TOUTES les lignes des relevés sont justes dans le code de ce passage ; sans lui, « :567 » devenu
 *  « :569 » à côté d'un « :565 » devenu « :567 » se lisait comme l'ancien « :567 » (même texte pour git blame) et se décalait une deuxième fois (25.12., trois fois en un jour).
 *  Une ligne écrite avant un passage se suit donc depuis le dernier passage qui la contient ; une ligne écrite après, depuis son propre commit. */
const REPERE = "docs/ablaeufe-1216/dissection/zeilen-stand.txt";
const passages = existsSync(REPERE) ? git("log", "-20", "--no-merges", "--format=%H", "HEAD", "--", REPERE).split("\n").filter(Boolean).map((r) => ({ r, danach: new Set(git("rev-list", "HEAD", "--not", r).split("\n")) })) : [];
const gueltigIn = (b) => { const p = passages.find((x) => !x.danach.has(b)); return p ? p.r : b; };
/** Pour chaque ligne du relevé, le commit qui l'a écrite (git blame) : c'est dans le code de CE commit que son numéro est juste. Une ligne pas encore posée : juste aujourd'hui. */
const basen = async (f) => [...(await gitSpaeter("blame", "--porcelain", "HEAD", "--", f)).matchAll(/^([0-9a-f]{40}) \d+ \d+/gm)].map((m) => gueltigIn(m[1]));
// zuerst alles sammeln, was gebraucht wird ; dann git einmal je Sache fragen
const schmutzig = new Set(git("status", "--porcelain", "-uno", "--", ...RELEVES).split("\n").filter(Boolean).map((z) => z.slice(3))), arbeit = [], braucht = new Map();
await Promise.all(Array.from({ length: 8 }, async (_x, k) => { for (let i = k; i < liste.length; i += 8) {
  const f = liste[i]; if (schmutzig.has(f)) { console.error(`${f} a des changements pas encore posés : laissé tel quel`); continue; }
  const t = readFileSync(f, "utf8"); if (!t.match(ZITAT)) continue; const zeilen = t.split("\n"), von_ = AB ? null : await basen(f);
  zeilen.forEach((z, n) => { for (const m of z.matchAll(ZITAT)) { const b = AB || von_[n]; if (!braucht.has(b)) braucht.set(b, new Set()); braucht.get(b).add(m[1]); } });
  arbeit.push([i, f, zeilen, von_]);
} }));
ALT = texteLesen([...braucht].flatMap(([b, l]) => [...l].map((d) => `${b}:${d}`)));
for (const [b, l] of braucht) { const da = [...l].filter((d) => ALT.get(`${b}:${d}`) != null && heute(d) != null && ALT.get(`${b}:${d}`) !== heute(d)); if (da.length) diffLesen(b, da); }
for (const [, f, zeilen, von_] of arbeit.sort((a, b) => a[0] - b[0])) {
  let n = 0;
  const neu = zeilen.map((z, i) => z.replace(ZITAT, (g, d, von, bis) => {
    const w = weg(AB || von_[i], d); if (!w) return g; const a = w(+von), b = bis === undefined ? undefined : w(+bis);
    if (a == null || b === null) { offen.push(`${f} : ${g}`); return g; }
    const r = `${d}:${a}${b === undefined ? "" : `-${Math.max(a, b)}`}`; if (r !== g) n += 1; return r; })).join("\n");
  bewegt += n; if (n && SCHREIBEN) writeFileSync(f, neu);
}
if (SCHREIBEN) writeFileSync(REPERE, `${git("rev-parse", "HEAD").trim()}\n`);
console.log(`${bewegt} lignes citées ${SCHREIBEN ? "suivies" : "à suivre"} dans ${liste.length} relevés ; ${new Set(offen.map((x) => x.split(" : ")[1])).size} ligne(s) parties, à relire :`);
for (const x of [...new Set(offen)]) console.log("  " + x);
