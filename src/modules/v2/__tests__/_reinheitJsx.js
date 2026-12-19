// C2-PAIE-JSX (compte 2, I40) · voisin de kern/__tests__/reinheit.js, pour les ÉCRANS (.jsx) — reinheit.js n'est pas modifié.
// Même expression d'import et même résolution que reinheit.js, plus deux choses :
//   · `.jsx` / `index.jsx` sont résolus (reinheit ne prend que .js, .mjs, index.js) ;
//   · un fichier de PAIE est reconnu par son CHEMIN, noté, et JAMAIS ouvert ni suivi (reinheit lit chaque fichier atteint ;
//     on ne peut donc pas l'appeler sur un écran dont la clôture touche la paie sans lire la paie).
// En plus de la liste des fichiers atteints, rend les « sorties » : chaque import d'un fichier de src/modules/v2 vers un fichier
// hors de v2 (ou de paie) dont la suite atteint la paie, avec la chaîne la plus courte jusqu'à elle.
// `reinheit` est ré-exporté : les bancs qui n'ont pas d'écran gardent l'aide d'origine.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
export { reinheit } from "../kern/__tests__/reinheit.js";

const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
// Même expression que keine-paie.test.js, plus tout `lohn*` (toute extension) pour ne JAMAIS ouvrir.
export const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
export const NIE_OEFFNEN = (p) => PAIE.test(p) || /\/lohn[^/]*$/.test(p) || /lohnPruefung\.js$/.test(p);
const CODE = /\.(m?jsx?|tsx)$/;

function aufloesen(von, spec) {
  if (!spec.startsWith(".")) return null;
  const basis = resolve(dirname(von), spec.split("?")[0]);
  for (const e of ENDUNGEN) { const k = basis + e; try { if (existsSync(k) && statSync(k).isFile()) return k; } catch { /* rien */ } }
  return null;
}
const MEMO = new Map();
function importe(f) {
  if (!MEMO.has(f)) {
    const l = [];
    if (CODE.test(f) && !NIE_OEFFNEN(f)) for (const m of readFileSync(f, "utf8").matchAll(IMPORT)) { const z = aufloesen(f, m[1] || m[2] || m[3]); if (z) l.push(z); }
    MEMO.set(f, l);
  }
  return MEMO.get(f);
}
/** Chaîne la plus courte de `von` jusqu'à un fichier de paie (paie jamais ouverte), ou null. */
export function paieKette(von) {
  if (NIE_OEFFNEN(von)) return [von];
  const par = new Map([[von, null]]); const q = [von];
  while (q.length) {
    const f = q.shift();
    for (const z of importe(f)) {
      if (par.has(z)) continue;
      par.set(z, f);
      if (NIE_OEFFNEN(z)) { const c = [z]; for (let p = f; p; p = par.get(p)) c.unshift(p); return c; }
      q.push(z);
    }
  }
  return null;
}
const KETTEN = new Map();
const kette = (z) => { if (!KETTEN.has(z)) KETTEN.set(z, paieKette(z)); return KETTEN.get(z); };

/** Clôture de `einstieg` dans src/modules/v2 et ses sorties vers la paie. `v2` : chemin absolu de src/modules/v2. */
export function reinheitJsx(einstieg, v2) {
  const innen = (p) => p.startsWith(v2 + sep) && !NIE_OEFFNEN(p);
  const besucht = new Set([resolve(einstieg)]); const stapel = [resolve(einstieg)]; const ausgaenge = [];
  while (stapel.length) {
    const f = stapel.pop();
    for (const z of importe(f)) {
      if (innen(z)) { if (!besucht.has(z)) { besucht.add(z); stapel.push(z); } continue; }
      const c = kette(z);
      if (c) ausgaenge.push({ von: f, nach: z, kette: c });
    }
  }
  return { dateien: [...besucht], ausgaenge };
}

/** C2-ROUGES-ESSAI-2 (I86) : clôture d'un fichier HORS de v2 (ex. zwillingZustand/assistenten.js), sans jamais ouvrir la paie.
 *  `halt(f)` vrai → `f` est noté mais pas suivi (maillon coupé par le banc). Remplace l'option `halt` que reinheit.js n'a plus
 *  (rendue à la base par C2-PAIE-JSX 20c064e1ea) : sans elle, reinheit OUVRAIT chaque fichier lohn* atteint. */
export function erreichbar(einstieg, { halt = () => false } = {}) {
  const start = resolve(einstieg);
  const besucht = new Set([start]); const stapel = [start];
  while (stapel.length) {
    const f = stapel.pop();
    if (f !== start && (halt(f) || NIE_OEFFNEN(f))) continue;   // noté, jamais ouvert ni suivi
    for (const z of importe(f)) if (!besucht.has(z)) { besucht.add(z); stapel.push(z); }
  }
  return [...besucht];
}
