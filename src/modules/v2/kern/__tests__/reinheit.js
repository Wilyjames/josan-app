// V2 · aide de banc (R-A) : suit TRANSITIVEMENT les imports d'un fichier et rend la liste des fichiers atteints.
// Réutilisable par chaque lot : import { reinheit } from ".../kern/__tests__/reinheit.js".
//
// 22.12.2026 (C2-GARDES-RETRAIT-4, point 1, approuvé par le Chef) : la PURETÉ est retirée. `verboten` et `lohn` restent
// dans le résultat (les ~70 bancs importeurs ne changent pas) mais sont toujours vides : un fichier V2 peut nommer supabase,
// importer un paquet, sortir de son dossier ou atteindre la paie. La paie est suivie comme le reste (plus de NIE_OEFFNEN).
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** Gardé pour les importeurs : plus aucun chemin n'est fermé. */
export const NIE_OEFFNEN = () => false;
const datei = (k) => { try { return existsSync(k) && statSync(k).isFile(); } catch { return false; } };

const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;

function aufloesen(von, spec) {
  const basis = resolve(dirname(von), spec);
  for (const k of [basis, `${basis}.js`, `${basis}.mjs`, `${basis}/index.js`, `${basis}.jsx`, `${basis}/index.jsx`]) if (!k.endsWith("/") && datei(k)) return k;
  return null;
}

// eslint-disable-next-line no-unused-vars
export function reinheit(einstieg, _optionen = {}) {
  const besucht = new Set();
  const stapel = [resolve(einstieg)];
  while (stapel.length) {
    const f = stapel.pop();
    if (besucht.has(f)) continue;
    besucht.add(f);
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(IMPORT)) {
      const spec = m[1] || m[2] || m[3];
      if (!spec.startsWith(".")) continue;   // paquet : non suivi
      const z = aufloesen(f, spec);
      if (z) stapel.push(z);
    }
  }
  return { dateien: [...besucht], verboten: [], lohn: [] };
}
