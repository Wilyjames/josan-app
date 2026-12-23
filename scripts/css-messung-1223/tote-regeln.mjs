// CSS-MESSUNG 1223 — les règles de la feuille de l'app (src/styles.js) qu'AUCUN écran ne peut porter.
// Une classe est « possible » si son nom entier est écrit quelque part hors des feuilles et des bancs (src, public, index.html,
// docs/planspiel-1215), ou si un morceau de nom construit à la volée (`x-${…}`, "x-" + …, `${…}-x`) peut la produire. Une règle est
// morte quand CHACUN de ses sélecteurs exige une classe impossible (hors :not, :is, :where, :has). Prudent : dans le doute, vivante.
//   node scripts/css-messung-1223/tote-regeln.mjs [--liste <f.json>]
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import postcss from "postcss";
/** les listes et classes d'un sélecteur, sans ce qui est entre parenthèses (:not, :is, :where, :has) */
const teile = (sel) => { let t = 0, aus = "", l = []; for (const c of sel) { if (c === "(") { t++; continue; } if (c === ")") { t--; continue; } if (t) continue; if (c === ",") { l.push(aus); aus = ""; } else aus += c; } return [...l, aus]; };
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const { css } = await import(path.join(W, "src/styles.js"));
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => { const p = path.join(d, e.name); if (e.isDirectory()) return /__tests__|node_modules/.test(e.name) ? [] : dateien(p); return /\.(m?jsx?|html|svg|json)$/.test(e.name) && fs.statSync(p).size < 4e6 ? [p] : []; });
const blatt = (p) => /\/src\/styles(\.js$|\/)/.test(p); const alle = [...dateien(path.join(W, "src")), ...dateien(path.join(W, "public")), path.join(W, "index.html"), ...(fs.existsSync(path.join(W, "docs/planspiel-1215")) ? dateien(path.join(W, "docs/planspiel-1215")) : [])];
const da = new Set(), vor = new Set(), nach = new Set();
for (const f of alle) { const t = fs.readFileSync(f, "utf8"); if (blatt(f)) continue; for (const m of t.matchAll(/[A-Za-z_][\w-]*/g)) da.add(m[0]);
  for (const m of t.matchAll(/([A-Za-z_][\w-]*)\$\{/g)) vor.add(m[1]); for (const m of t.matchAll(/([A-Za-z_][\w-]*)["'`]\s*\+/g)) vor.add(m[1]); for (const m of t.matchAll(/([A-Za-z_][\w-]*)["'`]\s*,/g)) if (/[-_]$/.test(m[1])) vor.add(m[1]); for (const m of t.matchAll(/([A-Za-z_][\w-]*[-_])["'`]/g)) vor.add(m[1]);
  for (const m of t.matchAll(/\}([\w-]*[A-Za-z][\w-]*)/g)) nach.add(m[1]); for (const m of t.matchAll(/\+\s*["'`]([\w-]+)/g)) nach.add(m[1]); }
const vorL = [...vor].filter((x) => x.length >= 2), nachL = [...nach].filter((x) => /^[-_]/.test(x) && x.length >= 3), merk = new Map();
const moeglich = (k) => { if (!merk.has(k)) merk.set(k, da.has(k) || vorL.some((v) => k.startsWith(v) && k.length > v.length) || nachL.some((n) => k.endsWith(n))); return merk.get(k); };
const root = postcss.parse(css); let n = 0, tot = 0, bytes = 0; const liste = [], klassen = new Map();
root.walkRules((r) => { if (r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return; n++; let alleTot = true; const weg = []; for (const t of teile(r.selector)) { const u = [...t.replace(/\[[^\]]*\]/g, "").matchAll(/\.([A-Za-z_][\w-]*)/g)].map((x) => x[1]).find((k) => !moeglich(k)); if (u) weg.push(u); else alleTot = false; } if (!alleTot) return; tot++; const l = r.toString().length; bytes += l; for (const k of new Set(weg)) klassen.set(k, (klassen.get(k) || 0) + l); liste.push(r.selector); });
const rest = postcss.parse(css); const m = new Set(liste); rest.walkRules((r) => { if (m.has(r.selector) && !(r.parent.type === "atrule" && /keyframes/.test(r.parent.name))) r.remove(); });
console.log(`${n} règles ; ${tot} impossibles (${Math.round(bytes / 1024)} Ko, ${Math.round((zlib.gzipSync(css).length - zlib.gzipSync(rest.toString()).length) / 1024)} Ko compressés) ; ${klassen.size} classes`); console.log([...klassen].sort((a, b) => b[1] - a[1]).slice(0, 40).map((x) => x.join(" ")).join(" · ")); if (arg("liste")) fs.writeFileSync(arg("liste"), JSON.stringify({ klassen: [...klassen.keys()], regeln: liste }, null, 1)); process.exit(0);
