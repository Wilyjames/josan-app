// M2.smart-f3 · 12.11.2026 — inventaire des fonds et traits FIGÉS clairs sans règle sombre (lecture seule, aucun navigateur, aucun réseau).
// node scripts/m2-css/inventaire-sombre.mjs <racine> <sortie.json> ; puis node scripts/m2-css/inventaire-sombre-rapport.mjs <racine> <sortie.json> <tables.md>
// Inventaire : fonds et traits FIGÉS (couleurs claires de C, ou blanc) sans règle sombre, dans src/styles.js.
// Usage : node inventaire.mjs <racine du dépôt> <sortie.json>
import fs from "node:fs";
import path from "node:path";

const ROOT = process.argv[2];
const OUT = process.argv[3];
const { css, C } = await import(path.join(ROOT, "src/styles.js"));

// --- couleurs claires de la palette (ratio contre le noir > 13) ---
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const HELL = Object.entries(C).filter(([, v]) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) && (lum(v) + 0.05) / 0.05 > 13).map(([k]) => k);

// --- règles de la FEUILLE CALCULÉE (couleurs résolues), avec leur contexte @media ---
const HEX = new Map(HELL.map((k) => [C[k].toUpperCase(), k]));
const regeln = [];
{
  const s = String(css).replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = []; let buf = "";
  for (const ch of s) {
    if (ch === "{") { stack.push(buf.trim()); buf = ""; }
    else if (ch === "}") { const sel = stack.pop() || ""; if (!sel.startsWith("@")) regeln.push({ sel, decl: buf, media: stack.filter((x) => x.startsWith("@")) }); buf = ""; }
    else buf += ch;
  }
}
// --- les sources, pour retrouver fichier:ligne d'une règle par son sélecteur ---
const QUELLEN = [path.join(ROOT, "src/styles.js")];
const walkS = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/__tests__/.test(e.name)) walkS(p); } else if (/\.js$/.test(e.name)) QUELLEN.push(p); } };
walkS(path.join(ROOT, "src/styles"));
const TEXTE = QUELLEN.map((f) => ({ f: path.relative(ROOT, f), t: fs.readFileSync(f, "utf8") }));
/** fichier:ligne de la règle : l'occurrence du sélecteur dont le corps pose `prop` avec une couleur figée claire. */
function ort(sel, prop) {
  let erste = null;
  for (const { f, t } of TEXTE) {
    let i = -1;
    while ((i = t.indexOf(sel, i + 1)) >= 0) {
      const nach = t.slice(i + sel.length, i + sel.length + 2);
      if (!(nach.startsWith("{") || nach.startsWith(" {") || nach.startsWith(","))) continue;
      const auf = t.indexOf("{", i), zu = t.indexOf("}", auf);
      const koerper = t.slice(auf, zu);
      const ln = t.slice(0, i).split("\n").length;
      if (!erste) erste = { f, line: ln };
      if (new RegExp("(^|[;{\\s])" + prop + "\\s*:[^;]*(\\$\\{C\\.|#fff|white)", "i").test(koerper)) return { f, line: ln };
    }
  }
  return erste || { f: "?", line: 0 };
}

// --- règles sombres de TOUTE la feuille calculée (fichiers src/styles/** compris) ---
const dunkel = new Map();   // sélecteur sans préfixe sombre → Set("bg","bd")
{
  const extra = []; const walkC = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) walkC(p); } else if (/\.css$/.test(e.name)) extra.push(fs.readFileSync(p, "utf8")); } }; walkC(path.join(ROOT, "src"));
  const s = (String(css) + "\n" + extra.join("\n")).replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = []; let buf = "";
  for (const ch of s) {
    if (ch === "{") { stack.push(buf.trim()); buf = ""; }
    else if (ch === "}") {
      const sel = stack.pop() || "";
      if (!sel.startsWith("@") && /data-theme=["']?dark/.test(sel)) {
        const art = new Set();
        if (/(^|;)\s*background(-color)?\s*:/.test(buf)) art.add("bg");
        if (/(^|;)\s*border(-[a-z]+)*\s*:/.test(buf)) art.add("bd");
        for (const p of sel.split(",")) {
          const n = p.trim().replace(/^(?::root|html)?\[data-theme=["']?dark["']?\]\s*/, "").trim();
          if (!dunkel.has(n)) dunkel.set(n, new Set());
          for (const a of art) dunkel.get(n).add(a);
        }
      }
      buf = "";
    } else buf += ch;
  }
}

// --- index des classes dans le JSX ---
const klassen = new Map();
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) walk(p); } else if (/\.(jsx|js)$/.test(e.name) && !/styles/.test(p)) { const t = fs.readFileSync(p, "utf8"); for (const m of t.matchAll(/className=\{?[^>]{0,200}?["'`]([^"'`]{1,200})["'`]/g)) for (const k of m[1].split(/\s+/)) if (/^[a-zA-Z][\w-]*$/.test(k)) { if (!klassen.has(k)) klassen.set(k, new Set()); klassen.get(k).add(path.relative(ROOT, p)); } } } };
walk(path.join(ROOT, "src"));

const nurBuero = (media) => media.some((m) => /print/.test(m) || /min-width:\s*(\d+)px/.test(m) && +m.match(/min-width:\s*(\d+)px/)[1] >= 621);
const PROPS = /(?:^|;)\s*(background(?:-color)?|border(?:-(?:top|bottom|left|right))?(?:-color)?|outline|box-shadow)\s*:\s*([^;]+)/g;

const helle = (v) => { const m = [...v.matchAll(/#[0-9a-fA-F]{6}\b|#fff\b|\bwhite\b/gi)].map((x) => x[0].toUpperCase()); for (const h of m) { if (h === "#FFF" || h === "WHITE") return "card (#FFF)"; if (HEX.has(h)) return HEX.get(h) + " (" + h + ")"; } return null; };
const funde = [];
const vu = new Set();
for (const r of regeln) {
  if (/data-theme=["']?dark|data-theme=["']?light|:not\(\[data-theme|prefers-color-scheme/.test(r.sel + r.media.join(" "))) continue;
  if (nurBuero(r.media)) continue;
  const props = [...r.decl.matchAll(PROPS)].filter(([, p, v]) => helle(v) && !/^(box-shadow|outline)$/.test(p));
  if (!props.length) continue;
  const teile = r.sel.split(",").map((x) => x.trim()).filter(Boolean);
  for (const [, p, v] of props) {
    const art = p.startsWith("background") ? "bg" : "bd";
    const offen = teile.filter((t) => !(dunkel.get(t) && dunkel.get(t).has(art)));
    if (!offen.length) continue;
    const o = ort(r.sel.split(",")[0].trim(), p);
    const key = o.f + o.line + p + offen[0]; if (vu.has(key)) continue; vu.add(key);
    const letzte = (offen[0].match(/\.[a-zA-Z][\w-]*/g) || []).map((x) => x.slice(1));
    const k = letzte[letzte.length - 1];
    const dateien = k && klassen.has(k) ? [...klassen.get(k)] : [];
    const sticky = /position:\s*(sticky|fixed)/.test(r.decl);
    const flaeche = /(leiste|bar|kopf|head|card|karte|panel|modal|sheet|liste|box|wrap|seite|page|body|main|content|hero|band|zeile|tabelle|table|grid|rahmen|frame|blatt|tile|kachel)/i.test(offen[0]);
    // une règle sombre qui vise la MÊME classe finale avec un autre préfixe : couverte peut-être (à vérifier)
    const fin = k ? "." + k : null;
    // ... ou une règle sombre dont le DERNIER composé n'a que des classes du nôtre (p. ex. sombre « .wa-card » pour « .wa-card.sent ») :
    // même spécificité ou moins, l'ordre décide — on ne tranche pas, on le dit.
    const kompos = (x) => { const c = x.trim().split(/[\s>+~]+/).pop() || ""; return (c.match(/\.[a-zA-Z][\w-]*/g) || []).map((y) => y.slice(1)); };
    const unsere = new Set(kompos(offen[0]));
    const vielleicht = (!!fin && [...dunkel.entries()].some(([sd, arts]) => arts.has(art) && new RegExp("\\" + fin + "(?![\\w-])[^ >+~]*$").test(sd)))
      || [...dunkel.entries()].some(([sd, arts]) => arts.has(art) && (() => { const k2 = kompos(sd); return k2.length > 0 && k2.every((x) => unsere.has(x)); })());
    const grav = art === "bd" ? 3 : dateien.length === 0 ? 4 : (sticky || flaeche) ? 1 : 2;
    funde.push({ f: o.f, line: o.line, sel: offen.join(", ").slice(0, 140), prop: p, farbe: helle(v), media: r.media.join(" ").slice(0, 60), dateien: dateien.slice(0, 3), sticky, vielleicht, grav });
  }
}
funde.sort((a, b) => a.grav - b.grav || a.f.localeCompare(b.f) || a.line - b.line);
fs.writeFileSync(OUT, JSON.stringify({ hell: HELL, n: funde.length, funde }, null, 1));
console.log("règles lues", regeln.length, "· dont styles.js", funde.filter((f) => f.f === "src/styles.js").length, "· sélecteurs sombres", dunkel.size, "· classes JSX", klassen.size, "· trouvés", funde.length,
  "· à vérifier (règle sombre voisine)", funde.filter((f) => f.vielleicht).length, "· par gravité", [1, 2, 3, 4].map((g) => g + ":" + funde.filter((f) => f.grav === g).length).join(" "));
