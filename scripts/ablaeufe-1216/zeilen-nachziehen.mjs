#!/usr/bin/env node
// LOTS-RESTES · 25.12.2026 — LES LIGNES CITÉES SUIVENT LE CODE.
//  Les dissections (docs/ablaeufe-1216/dissection) citent « fichier:ligne ». Quand le code bouge, un geste perd sa ligne : le scan ne le reconnaît plus, et le
//  catalogue perd un vrai pas et en gagne un faux (25.12. : « Mietmaterial erfassen » était parti). Ce script relit, pour chaque ligne d'un relevé, le code du commit qui
//  l'a écrite (git blame), et suit chaque ligne jusqu'au code d'aujourd'hui (git diff). Une ligne réécrite se retrouve par ressemblance dans son propre bloc ;
//  une ligne vraiment partie reste telle quelle et est NOMMÉE : elle se relit à la main. Il n'invente rien et ne touche que des numéros.
//  Usage : node scripts/ablaeufe-1216/zeilen-nachziehen.mjs [--schreiben] [--ab <commit>]     puis rassembler.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 29 });
const SCHREIBEN = process.argv.includes("--schreiben"), AB = process.argv.includes("--ab") ? process.argv[process.argv.indexOf("--ab") + 1] : null;
const ZITAT = /\b((?:src|scripts|supabase|public|tests|workers)\/[A-Za-z0-9_./-]+\.(?:jsx?|mjs|sql|css|ts|json)):(\d+)(?:-(\d+))?/g;

const wege = new Map(), paare = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const p = s.slice(i, i + 2); m.set(p, (m.get(p) || 0) + 1); } return m; };
/** Ressemblance 0–1 de deux lignes (paires de signes). */
export const aehnlich = (a, b) => { a = a.trim(); b = b.trim(); if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0; const x = paare(a), y = paare(b); let n = 0; for (const [p, k] of x) n += Math.min(k, y.get(p) || 0); return (2 * n) / (a.length + b.length - 2); };
/** Le chemin des lignes d'un fichier entre un commit et l'arbre d'aujourd'hui : n → n', ou null. */
function weg(basis, datei) {
  const k = basis + ":" + datei; if (wege.has(k)) return wege.get(k);
  let alt; try { alt = execFileSync("git", ["show", k], { encoding: "utf8", maxBuffer: 1 << 29, stdio: ["ignore", "pipe", "ignore"] }).split("\n"); } catch { wege.set(k, null); return null; }
  if (!existsSync(datei)) { wege.set(k, null); return null; }
  const neu = readFileSync(datei, "utf8").split("\n"), stuecke = [...git("diff", "-U0", "--no-color", basis, "--", datei).matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => [+m[1], m[2] === undefined ? 1 : +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]);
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

const liste = git("ls-files", "docs/ablaeufe-1216/dissection").split("\n").filter((f) => /\.(json|md)$/.test(f) && !/PROMPT/.test(f));
let bewegt = 0; const offen = [];
/** Pour chaque ligne du relevé, le commit qui l'a écrite (git blame) : c'est dans le code de CE commit que son numéro est juste. Une ligne pas encore posée : juste aujourd'hui. */
const basen = (f) => [...git("blame", "--line-porcelain", "HEAD", "--", f).matchAll(/^([0-9a-f]{40}) \d+ \d+/gm)].map((m) => m[1]);
for (const f of liste) {
  if (execFileSync("git", ["status", "--porcelain", "--", f], { encoding: "utf8" }).trim()) { console.error(`${f} a des changements pas encore posés : laissé tel quel`); continue; }
  const t = readFileSync(f, "utf8"); if (!t.match(ZITAT)) continue; const von_ = AB ? null : basen(f); let n = 0;
  const neu = t.split("\n").map((z, i) => z.replace(ZITAT, (g, d, von, bis) => {
    const w = weg(AB || von_[i], d); if (!w) return g; const a = w(+von), b = bis === undefined ? undefined : w(+bis);
    if (a == null || b === null) { offen.push(`${f} : ${g}`); return g; }
    const r = `${d}:${a}${b === undefined ? "" : `-${Math.max(a, b)}`}`; if (r !== g) n += 1; return r; })).join("\n");
  bewegt += n; if (n && SCHREIBEN) writeFileSync(f, neu);
}
console.log(`${bewegt} lignes citées ${SCHREIBEN ? "suivies" : "à suivre"} dans ${liste.length} relevés ; ${new Set(offen.map((x) => x.split(" : ")[1])).size} ligne(s) parties, à relire :`);
for (const x of [...new Set(offen)]) console.log("  " + x);
