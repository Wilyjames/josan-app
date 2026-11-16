// ============================================================
//  M2.s-droits · P021-F6 — BANC ROUGE (côté CLIENT, propriétaire A.l-supakv).
//  node src/__tests__/m2-s-droits/p021-f6-client.rouge.mjs  → code 1 tant que la faute est là.
//  La faute : `SUPABASE_SPEICHER.set` (src/supabase.js:353) n'écrit « en part »
//  (eigenSchreiben → app_state_eigen_schreiben) QUE si la clé a déjà été lue en part par ce
//  compte (`eigenGelesen.hat`). Une clé d'EIGEN_SCHLUESSEL écrite avant d'être lue (Präsenz-
//  Kontrolle → state:zeitbefunde) prend le chemin table : `insert … returning` → 42501, que la
//  RLS rend sans message. Le banc serveur p021-f6-zeitbefunde-einsatzleiter-pglite.test.js
//  prouve que le chemin part passe (et que la table refuse, à dessein).
//  Correction proposée : pour `eigenSchluessel(key)` non encore lu, `eigenLesen` (version) puis
//  `eigenSchreiben` — jamais le chemin table.
// ============================================================
import fs from "node:fs";
const src = fs.readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const debut = src.indexOf("async set(key, value, erwartung)");
const set = debut < 0 ? "" : src.slice(debut, src.indexOf("n°339", debut));
if (!set) { console.error("ROUGE P021-F6 : SUPABASE_SPEICHER.set introuvable — banc à revoir"); process.exit(2); }
const porte = /if \(eigenGelesen\.hat\(aktuellesKonto, key\)\) return eigenSchreiben\(/.test(set);
const parSchluessel = /if \([^)]*eigenSchluessel\(key\)[^)]*\)\s*(\{[^}]*)?(return )?[^;]*eigenSchreiben\(/.test(set);
if (porte && !parSchluessel) {
  console.error("ROUGE P021-F6 : set() n'écrit en part que si la clé a été lue en part (eigenGelesen.hat) — une clé eigen écrite avant lecture tombe sur la table → 42501 muet.");
  process.exit(1);
}
console.log("VERT P021-F6 : une clé eigen s'écrit toujours en part.");
