// ============================================================
//  12.11.2026 · SONDES-GARDE (M3.chef-perf, feu vert M3 …bets, règles A …1mqz).
//  Première ligne de chaque script navigateur de scripts/css-mobil et scripts/maquette.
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
const { sondeGardeFehler } = require("./regel.cjs");
const fehler = sondeGardeFehler();
if (fehler.length) {
  const e = new Error("[sondes-garde] refus, aucun navigateur lancé : " + fehler.join(" ; "));
  e.code = "SONDE_HORS_GARDE";
  throw e;
}
