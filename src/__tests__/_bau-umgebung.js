// ============================================================
//  12.11.2026 · FAUTE d'outillage nz0r — L'ENVIRONNEMENT D'UN BUILD LANCÉ DEPUIS UN BANC.
//
//  Sous vitest, le travailleur porte `NODE_ENV=test`. Un `spawnSync(npm, ["run","build"])`
//  sans `env` en hérite : le découpage du build double (assets/ 135 → 280) et le plugin
//  `k4-asset-grenze` (vite.config.js, MAX_ASSETS lu dans public/sw.js) refuse le build.
//  Le déploiement construit en production : un banc qui construit doit faire de même.
//  Seul NODE_ENV change ; le reste de l'environnement est transmis tel quel.
// ============================================================
export function bauUmgebung(env = process.env) {
  return { ...env, NODE_ENV: "production" };
}
