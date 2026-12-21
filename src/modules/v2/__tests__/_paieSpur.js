// V2 · A61 (QUELLEN, 19.12.2026) — TRACEUR « sans paie » qui NE LIT JAMAIS un fichier de paie : il s'arrête à son NOM.
// Suit transitivement import/export … from, import("…") et import "…" (relatifs seulement ; un paquet n'est pas suivi).
// Résout « x », « x.js », « x.jsx », « x.mjs », « x/index.js(x) ». Rend { paie: [chemins de paie atteints], kette: [premier
// chemin d'imports du fichier de départ jusqu'à la première paie] } — le chemin dit le PREMIER MAILLON à couper.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";

export const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?|tsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$/;
const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;
const datei = (k) => { try { return existsSync(k) && statSync(k).isFile(); } catch { return false; } };

export function aufloesen(von, spec) {
  const b = resolve(dirname(von), spec);
  for (const k of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, `${b}.ts`, `${b}.tsx`, `${b}/index.js`, `${b}/index.jsx`]) if (datei(k)) return k;
  return null;
}

export function paieSpur(einstieg) {
  const start = resolve(einstieg);
  const vor = new Map([[start, null]]);
  const stapel = [start], paie = [];
  while (stapel.length) {
    const f = stapel.shift();   // en largeur : le premier chemin trouvé est le plus court
    if (PAIE.test(f)) { paie.push(f); continue; }   // le NOM suffit : jamais lu
    let src = "";
    try { src = readFileSync(f, "utf8"); } catch { continue; }
    for (const m of src.matchAll(IMPORT)) {
      const spec = m[1] || m[2] || m[3];
      if (!spec || !spec.startsWith(".")) continue;
      const z = aufloesen(f, spec);
      if (!z || vor.has(z)) continue;
      vor.set(z, f);
      stapel.push(z);
    }
  }
  let kette = [];
  if (paie.length) { for (let x = paie[0]; x; x = vor.get(x)) kette.unshift(x); }
  return { paie, kette };
}
