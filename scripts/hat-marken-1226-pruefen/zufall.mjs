// K7 · 26.12.2026 — une page vide, et des blocs au hasard faits des mots de TOUTES les questions (perf:hat_marken_1226) : ils arrivent, bougent, changent de classe, partent.
//  Après chaque geste, chaque attribut doit dire ce que `:has()` dirait. Couvre les questions qu'aucun écran du banc ne montre (hors ligne, tutoriel, …).
//  node scripts/hat-marken-1226-pruefen/zufall.mjs [--schritte 6000] [--saat 1]
import fs from "node:fs"; import { createRequire } from "node:module";
import { HAT_MARKEN } from "../../src/lib/hatMarken1226.gen.js"; import { schritte } from "../../src/lib/hatMarken1226.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const zahl = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? +process.argv[i + 1] : d; };
const teile = (s) => { const l = []; let t = 0, c = ""; for (const x of s) { if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--; if (!t && x === ",") { l.push(c); c = ""; } else c += x; } l.push(c); return l; };
/** Un maillon → les éléments qu'il peut vouloir dire : { tag, klassen, attr, id }. */
function bauplan(m) {
  const aus = { tag: "", klassen: [], attr: [], id: "" }; let r = m.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, "");
  for (let k; (k = /:(?:is|where)\(((?:[^()]|\([^()]*\))*)\)/.exec(r)); ) { const l = teile(k[1]); r = r.slice(0, k.index) + r.slice(k.index + k[0].length); return l.flatMap((x) => { const y = bauplan(x.split(/[\s>]+/).at(-1)); return y.map((z) => ({ tag: z.tag || (/^[a-z]+/.exec(r) || [""])[0], klassen: [...z.klassen, ...(r.match(/\.[\w-]+/g) || []).map((c) => c.slice(1))], attr: z.attr, id: z.id })); }); }
  r = r.replace(/\[([\w-]+)(?:([~^*$|]?)=["']?([^\]"']*)["']?)?\]/g, (_, n, _o, w) => { aus.attr.push([n, w || ""]); return ""; }); aus.id = (/#([\w-]+)/.exec(r) || [])[1] || ""; aus.klassen = (r.match(/\.[\w-]+/g) || []).map((c) => c.slice(1)); aus.tag = (/^[a-z]+/.exec(r) || [""])[0]; return [aus];
}
const wege = HAT_MARKEN.flatMap(([, r, a]) => teile(a).map((x) => ({ rahmen: (r[0] === "*" ? [r.slice(1) || "div"] : r.split(",")).flatMap((q) => bauplan(q)), weg: schritte(x).map(([k, m]) => [k, bauplan(m), +(/:nth-child\((\d+)\)/.exec(m) || [])[1] || 0]) })));
const b = await chromium.launch(), p = await b.newPage(); await p.setContent("<!doctype html><html><body></body></html>");
const code = fs.readFileSync(new URL("../../src/lib/hatMarken1226.js", import.meta.url), "utf8").replace(/^import .*$/m, "").replace(/^if \(typeof document.*$/m, "").replace(/^export /gm, "");
await p.evaluate(`(() => { ${code}; window.__halt = hatMarkenStarten(document, ${JSON.stringify(HAT_MARKEN)}); })()`);
const r = await p.evaluate(async ({ M, wege, N, saat }) => {
  let z = saat * 7919 + 1; const f = () => (z = (z * 48271) % 2147483647) / 2147483647, w = (l) => l[Math.floor(f() * l.length)];
  const el = (x) => { const e = document.createElement(/^(html|body|)$/.test(x.tag) ? "div" : x.tag); x.klassen.forEach((c) => e.classList.add(c)); x.attr.forEach(([n, v]) => e.setAttribute(n, v)); if (x.id) e.id = x.id; return e; };
  const bauen = (g) => { const oben = el(w(g.rahmen)); let e = oben; for (const [k, l, n] of g.weg) { let neu = el(w(l)); if (k === " " && f() < 0.5) { const m = document.createElement("div"); e.append(m); e = m; } if (k === ">" || k === " ") { const v = n ? n - 1 - Math.floor(f() * 2) : Math.floor(f() * 2); for (let i = 0; i < v; i++) e.append(neu.cloneNode(false)); e.append(neu); } else { if (!e.parentElement) document.createElement("section").append(e); if (k === "~" && f() < 0.6) e.after(document.createElement("i")); (k === "~" ? e.parentElement.lastElementChild : e).after(neu); } e = neu; } let t = oben; while (t.parentElement) t = t.parentElement; return t; };
  const falsch = [], ja = new Map(), nein = new Set(); let n = 0; const lager = [];
  const pruefen = (tat) => { for (const [name, r, a] of M) { const q = (r[0] === "*" ? r.slice(1) : "") + `:has(${a})`; for (const e of r[0] === "*" ? document.querySelectorAll(`[${name}],${q}`) : document.querySelectorAll(r)) { n++; const ist = e.hasAttribute(name), soll = e.matches(q); if (soll) ja.set(name, (ja.get(name) || 0) + 1); else nein.add(name); if (ist !== soll) falsch.push(`${tat} : ${e.tagName}.${e.className} ${a} ist ${ist}`); } } };
  for (let i = 0; i < N; i++) {
    const alle = document.body.querySelectorAll("*"), x = f(), e = alle.length ? w(alle) : null; let tat = "neu";
    if (!e || x < 0.34) { const o = e && f() < 0.5 ? e : document.body, t = bauen(w(wege)); if (f() < 0.3) o.prepend(t); else o.append(t); }
    else if (x < 0.5) { tat = "weg"; if (f() < 0.4) lager.push(e); e.remove(); }
    else if (x < 0.58 && lager.length) { tat = "zurück"; const l = lager.pop(); if (!l.contains(document.body)) document.body.append(l); }
    else if (x < 0.68) { tat = "umziehen"; const o = w(alle); if (!e.contains(o)) o.append(e); }
    else if (x < 0.8 && e.classList.length) { tat = "Klasse weg"; const c = w([...e.classList]); e.classList.remove(c); if (f() < 0.5) { await Promise.resolve(); e.classList.add(c); } }
    else if (x < 0.9) { tat = "Klasse dazu"; const g = w(wege), t = w(w(g.weg)[1]); t.klassen.forEach((c) => e.classList.add(c)); }
    else { tat = "Attribut"; const g = w(wege), t = w(w(g.weg)[1]); t.attr.forEach(([a, v]) => { if (e.hasAttribute(a) && f() < 0.5) e.removeAttribute(a); else e.setAttribute(a, v); }); if (t.id) e.id = e.id === t.id ? "" : t.id; }
    if (document.body.querySelectorAll("*").length > 900) document.body.replaceChildren();
    await new Promise((r) => { queueMicrotask(() => queueMicrotask(r)); }); pruefen(tat); if (falsch.length > 40) break;
  }
  return { n, falsch: [...new Set(falsch)].slice(0, 12), viele: falsch.length, ja: ja.size, nie: M.filter((m) => !ja.has(m[0])).map((m) => m[1] + " " + m[2]) };
}, { M: HAT_MARKEN, wege, N: zahl("schritte", 6000), saat: zahl("saat", 1) });
console.log(r.viele ? "FALSCH " + r.viele : "GLEICH", r.n, "Vergleiche,", r.ja, "von", HAT_MARKEN.length, "Fragen auch mit Ja beantwortet"); r.falsch.forEach((x) => console.log("  " + x)); if (r.nie.length) console.log("nie Ja:", r.nie.join(" | ")); await b.close(); process.exit(r.viele ? 1 : 0);
