// ============================================================
//  12.11.2026 · SONDES-GARDE (M3.chef-perf, feu vert M3 …bets, règles A …1mqz).
//  Règle commune (regel.cjs), appelée par nur-vitest.cjs, première ligne de chaque script navigateur de scripts/css-mobil et scripts/maquette.
//  Le script REFUSE de tourner (exception avant tout lancement de navigateur) sauf si :
//   ① il est lancé par VITEST, par le lanceur src/__tests__/sondes-garde/sonde-lauf.test.js (SONDE_GARDE_LAUF) ;
//   ② la garde navigateur d'A.chef-lib est en place sur le module playwright (setup-banc-ohne-prod.mjs,
//      gardeNavigateur → playwright.__bancOhneProd) ;
//   ③ tout le trafic sortant passe par le lanceur-piège M2 (HTTP(S)_PROXY = 127.0.0.1 / localhost) ;
//   ④ aucune adresse Supabase réelle dans l'environnement (seules 127.0.0.1, localhost, bank.supabase.co, *.invalid, *.test).
//  Aucune valeur d'environnement n'est imprimée : seulement le NOM de la variable fautive.
//  `node scripts/css-mobil/x.mjs` sort donc en erreur. Sentinelle : sonde-lauf.test.js (sans SONDE).
// ============================================================
"use strict";
function sondeGardeFehler(env = process.env, pw = undefined, glob = globalThis) {
  const f = [];
  if (!env.VITEST) f.push("lancé hors vitest");
  if (!env.SONDE_GARDE_LAUF) f.push("pas lancé par le lanceur sondes-garde (src/__tests__/sondes-garde/sonde-lauf.test.js)");
  let p = pw;
  if (p === undefined) { try { p = require("playwright"); } catch { p = null; } }
  if (!p || !p.__bancOhneProd || !Array.isArray(glob.__bancOhneProdVersuche)) f.push("garde navigateur absente (setup-banc-ohne-prod / gardeNavigateur)");
  // ③ la SIGNATURE du lanceur-piège M2 (lanceur-sur.sh) : HTTPS_PROXY = HTTP_PROXY = ALL_PROXY, la même adresse 127.0.0.1,
  //    et NO_PROXY réduit à la boucle locale. Le proxy du conteneur écoute AUSSI sur 127.0.0.1 : « loopback » seul ne suffit pas.
  const lokal = (u) => /^http:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(String(u || ""));
  const px = ["HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY"].map((k) => env[k]);
  if (!px.every(lokal) || new Set(px).size !== 1) f.push("lanceur-piège absent (HTTPS_PROXY / HTTP_PROXY / ALL_PROXY ne sont pas le même proxy 127.0.0.1)");
  const np = String(env.NO_PROXY || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (!np.length || np.some((h) => !["127.0.0.1", "localhost", ".localhost"].includes(h))) f.push("lanceur-piège absent (NO_PROXY ouvre autre chose que la boucle locale)");
  const falsch = (u) => { try { const h = new URL(u).hostname; return h === "127.0.0.1" || h === "localhost" || h === "bank.supabase.co" || h.endsWith(".invalid") || h.endsWith(".test"); } catch { return true; } };
  for (const k of Object.keys(env)) if (/^VITE_SUPABASE_URL/.test(k) && env[k] && !falsch(env[k])) f.push(`adresse Supabase réelle dans l'environnement (${k})`);
  return f;
}
module.exports = { sondeGardeFehler };
