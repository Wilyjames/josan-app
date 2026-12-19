// V2 · aide de banc (R-A) : suit TRANSITIVEMENT les imports d'un fichier et rend la liste des fichiers atteints et des
// imports interdits (supabase, paquet externe, réseau). Réutilisable par chaque lot : import { reinheit } from ".../kern/__tests__/reinheit.js".
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { PAIE } from "../../__tests__/_paieSpur.js";

// C2-SEUL-REINHEIT (I117, 19.12.2026) — GARDE DE PAIE : avant TOUTE lecture, un chemin de paie (même liste que keine-paie /
// _paieSpur.js, plus tout nom « lohn* » quelle que soit l'extension) est reconnu par son NOM, jamais ouvert ni suivi ; il est
// noté dans `verboten` (« Lohn … (nie geöffnet) ») et dans `lohn` : le banc qui l'atteint échoue en le nommant.
// L'existence d'un fichier se teste par statSync (avant : readFileSync, qui lisait aussi la paie). « x.jsx » et « x/index.jsx »
// sont résolus APRÈS les formes d'avant (.js, .mjs, /index.js gardent la priorité).
export const NIE_OEFFNEN = (p) => PAIE.test(p) || /\/lohn[^/]*$/.test(p);
const datei = (k) => { try { return existsSync(k) && statSync(k).isFile(); } catch { return false; } };

const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;

function aufloesen(von, spec) {
  const basis = resolve(dirname(von), spec);
  for (const k of [basis, `${basis}.js`, `${basis}.mjs`, `${basis}/index.js`, `${basis}.jsx`, `${basis}/index.jsx`]) if (!k.endsWith("/") && datei(k)) return k;
  return null;
}

export function reinheit(einstieg, { erlaubtUnter = null } = {}) {
  const besucht = new Set(), verboten = [], lohn = [];
  const stapel = [resolve(einstieg)];
  while (stapel.length) {
    const f = stapel.pop();
    if (besucht.has(f)) continue;
    if (NIE_OEFFNEN(f)) { lohn.push(f); verboten.push(`Lohn ${f} (nie geöffnet)`); continue; }   // le départ lui-même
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
      if (NIE_OEFFNEN(z)) { if (!lohn.includes(z)) { lohn.push(z); verboten.push(`${f}: Lohn ${z} (nie geöffnet)`); } continue; }
      stapel.push(z);
    }
  }
  return { dateien: [...besucht], verboten, lohn };
}
