// V2 · aide de banc (R-A) : suit TRANSITIVEMENT les imports d'un fichier et rend la liste des fichiers atteints et des
// imports interdits (supabase, paquet externe, réseau). Réutilisable par chaque lot : import { reinheit } from ".../kern/__tests__/reinheit.js".
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";

const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;

function aufloesen(von, spec) {
  const basis = resolve(dirname(von), spec);
  for (const k of [basis, `${basis}.js`, `${basis}.mjs`, `${basis}/index.js`]) if (existsSync(k) && !k.endsWith("/")) { try { readFileSync(k); return k; } catch { /* dossier */ } }
  return null;
}

export function reinheit(einstieg, { erlaubtUnter = null } = {}) {
  const besucht = new Set(), verboten = [];
  const stapel = [resolve(einstieg)];
  while (stapel.length) {
    const f = stapel.pop();
    if (besucht.has(f)) continue;
    besucht.add(f);
    const src = readFileSync(f, "utf8");
    if (/supabase/i.test(src.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""))) verboten.push(`${f}: nennt supabase`);
    if (/\bfetch\s*\(|localStorage|sessionStorage|XMLHttpRequest|WebSocket/.test(src.replace(/\/\/.*$/gm, ""))) verboten.push(`${f}: Netz oder Speicher`);
    for (const m of src.matchAll(IMPORT)) {
      const spec = m[1] || m[2] || m[3];
      if (!spec.startsWith(".")) { verboten.push(`${f}: Paket ${spec}`); continue; }
      const z = aufloesen(f, spec);
      if (!z) { verboten.push(`${f}: unauflösbar ${spec}`); continue; }
      if (/supabase/i.test(z)) verboten.push(`${f}: importiert ${z}`);
      if (erlaubtUnter && relative(resolve(erlaubtUnter), z).startsWith("..")) verboten.push(`${f}: verlässt ${erlaubtUnter} → ${z}`);
      stapel.push(z);
    }
  }
  return { dateien: [...besucht], verboten };
}
