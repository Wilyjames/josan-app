// ============================================================
//  VERDICT CSS R2 (19.12, COORD2 10:40Z) · la table des NOMS que le code hors paie importe des modules de paie.
//  Aucun fichier de paie n'est ouvert : le parcours écarte le nom de paie AVANT toute lecture, puis ne lit que les
//  IMPORTEURS. Sert à remplacer chaque module de paie par une attrape par nom dans l'assemblage Chromium du banc.
//  Usage : node src/modules/v2/recette/cssverdict/paieNamen.mjs > src/modules/v2/recette/cssverdict/paieNamen.json
// ============================================================
import fs from "node:fs";
import path from "node:path";

export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)src\/styles\/refonte\/lohn\.js$|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
export const istPaie = (p) => PAIE_NAME.test(String(p).split("\\").join("/")) || /(^|\/)lohn/i.test(String(p).split("\\").join("/"));

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\"'`])\/\/[^\n]*/g, "$1");
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];
function aufloesen(von, spec) {
  if (!spec.startsWith(".")) return null;
  const roh = path.normalize(path.join(path.dirname(von), spec));
  for (const e of ENDUNGEN) { const p = roh + e; if (istPaie(p)) return p.endsWith(".js") || p.endsWith(".jsx") || p.endsWith(".mjs") ? p : null; if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; }
  return null;
}
export function paieNamen(wurzel = "src") {
  const tafel = {};
  const dazu = (ziel, n) => { const k = ziel.split("\\").join("/"); (tafel[k] ||= new Set()).add(n); };
  const geh = (d) => {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      if (istPaie(p) || n === "node_modules") continue;   // nom de paie écarté AVANT lecture
      if (fs.statSync(p).isDirectory()) { geh(p); continue; }
      if (!/\.(m?js|jsx)$/.test(n)) continue;
      const s = ohneKommentar(fs.readFileSync(p, "utf8"));
      for (const m of s.matchAll(/\b(?:import|export)\s+([^;]*?)\s*from\s*["']([^"']+)["']/g)) {
        const ziel = aufloesen(p, m[2]); if (!ziel || !istPaie(ziel)) continue;
        const spec = m[1];
        const b = spec.match(/\{([^}]*)\}/);
        if (b) for (const x of b[1].split(",")) { const t = x.trim().split(/\s+as\s+/)[0].trim(); if (/^[A-Za-z_$][\w$]*$/.test(t)) dazu(ziel, t); }
        const vor = spec.split("{")[0].replace(/,\s*$/, "").trim();
        const ns = vor.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
        if (ns) { for (const u of s.matchAll(new RegExp(`\\b${ns[1]}\\.([A-Za-z_$][\\w$]*)`, "g"))) dazu(ziel, u[1]); }
        else if (/^import$/.test(m[0].split(/\s/)[0]) && /^[A-Za-z_$][\w$]*$/.test(vor)) dazu(ziel, "default");
      }
      for (const m of s.matchAll(/\{([^{}]*)\}\s*=\s*await\s+import\(\s*["']([^"']+)["']\s*\)/g)) {
        const ziel = aufloesen(p, m[2]); if (!ziel || !istPaie(ziel)) continue;
        for (const x of m[1].split(",")) { const t = x.trim().split(":")[0].trim(); if (/^[A-Za-z_$][\w$]*$/.test(t)) dazu(ziel, t); }
      }
      for (const m of s.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) { const ziel = aufloesen(p, m[1]); if (ziel && istPaie(ziel)) tafel[ziel.split("\\").join("/")] ||= new Set(); }
    }
  };
  geh(wurzel);
  return Object.fromEntries(Object.keys(tafel).sort().map((k) => [k, [...tafel[k]].sort()]));
}
if (process.argv[1] && process.argv[1].endsWith("paieNamen.mjs")) process.stdout.write(JSON.stringify(paieNamen(), null, 1) + "\n");
