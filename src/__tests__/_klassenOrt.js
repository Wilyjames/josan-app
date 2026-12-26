// MA-TELEFON (26.12.2026) — d'où vient une classe, et sa feuille est-elle là quand l'écran s'affiche ? (design.klassen-existieren)
//  Avant, chaque feuille nouvelle devait être ajoutée à la main à une liste : 861 classes bien définies étaient signalées, et une vraie faute
//  s'y serait perdue. Ici le code répond lui-même. Une règle = un nom dans un sélecteur, juste avant « { » ; un querySelector ne compte pas.
import fs from "node:fs";
import path from "node:path";

const JS = /=>|\b(?:if|for|while|switch|catch|function|return|const|let|class|import|export|else|try|do|async|null|true|false)\b|[=?|]\s*$|\$$/;
/** Les classes qu'un texte (feuille, ou feuille écrite dans un .js) définit. */
export function regeln(text, istCss) {
  const raus = new Set(); let von = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "{") { if (i - von < 4000) { const s = text.slice(von, i); if (istCss || !JS.test(s)) for (const k of s.matchAll(/\.([a-zA-Z][\w-]*)/g)) raus.add(k[1]); } von = i + 1; }
    else if (c === "}" || c === ";" || c === "`" || c === '"' || c === "'") von = i + 1;
  }
  return raus;
}
/** Tout src/ (sans les essais) : les textes, les définitions, et qui charge quoi. `ausser(chemin)` : jamais ouvert. */
export function klassenOrt(wurzel, ausser = () => false) {
  const text = new Map(), wo = new Map(), fest = new Map(), faul = new Map();
  const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.name.startsWith(".") || ausser(f)) continue; if (e.isDirectory()) { if (e.name !== "__tests__") lauf(f); } else if (/\.(jsx?|css)$/.test(e.name)) text.set(f, fs.readFileSync(f, "utf8")); } };
  lauf(wurzel);
  const ziel = (f, s) => { if (!s.startsWith(".")) return null; const b = path.join(path.dirname(f), s.split("?")[0]); return [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((x) => text.has(x)) || null; };
  for (const [f, t] of text) {
    const css = f.endsWith(".css");
    for (const k of regeln(t, css)) { if (!wo.has(k)) wo.set(k, new Set()); wo.get(k).add(f); }
    const a = new Set(), b = new Set(), nimm = (s, x) => { const z = ziel(f, x); if (z) s.add(z); };
    if (css) for (const m of t.matchAll(/@import\s+["']([^"']+)/g)) nimm(a, m[1].startsWith(".") ? m[1] : `./${m[1]}`);
    else {
      for (const m of t.matchAll(/(?:\bfrom\s*|\bimport\s+)["']([^"']+)["']/g)) nimm(a, m[1]);
      for (const m of t.matchAll(/\bimport\(\s*(?:\/\*[^*]*\*\/\s*)?["'`]([^"'`]+)["'`]/g)) nimm(b, m[1]);
    }
    fest.set(f, a); faul.set(f, b);
  }
  const merk = new Map();
  /** Ce qui arrive avec ce fichier, en un seul paquet. */
  const mit = (f) => { if (!merk.has(f)) { const s = new Set([f]); for (const x of s) for (const y of fest.get(x) || []) s.add(y); merk.set(f, s); } return merk.get(f); };
  /** Par fichier atteint depuis `start` : ce qui est chargé à coup sûr quand il s'affiche, quel que soit le chemin. */
  const sicher = (start) => {
    const reihe = new Set([start]); for (const x of reihe) for (const y of [...fest.get(x), ...faul.get(x)]) reihe.add(y);
    const hoch = new Map([...reihe].map((f) => [f, []])); for (const f of reihe) for (const y of [...fest.get(f), ...faul.get(f)]) hoch.get(y).push(f);
    const L = new Map([[start, mit(start)]]);
    for (let neu = true, n = 0; neu && n < 20; n++) {
      neu = false;
      for (const f of reihe) {
        if (f === start) continue; let s = null;
        for (const u of hoch.get(f)) { const l = L.get(u); if (!l) continue; if (!s) s = new Set(l); else for (const x of s) if (!l.has(x)) s.delete(x); }
        if (!s) continue; for (const x of mit(f)) s.add(x);
        const alt = L.get(f); if (!alt || alt.size !== s.size) { L.set(f, s); neu = true; }
      }
    }
    return L;
  };
  return { text, wo, sicher, faul, mit };
}
