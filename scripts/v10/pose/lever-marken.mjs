// OUTIL D UN SEUL GESTE : lever des marques de divergence.
// N accepte qu un `update divergenz_marken` qui pose `aufgehoben_*`, et EXIGE
// trois bornes : `aufgehoben_am is null` (ne jamais relever une marque deja
// levee), un filtre sur `geste` ou une liste d id (ne jamais tout prendre), et
// un `returning` (un update qui ne dit pas son compte ne se relit pas).
// usage : node lever-marken.mjs <fichier.sql> [--ziel staging] [--a-blanc]
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
const BALAYAGE = "C:/Users/wilfr/AppData/Local/Temp/josan-train2/scripts/v10/balayage";
const REPO = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";

const fichier = process.argv[2];
if (!fichier) { console.log("usage : node lever-marken.mjs <fichier.sql>"); process.exit(2); }
const requete = readFileSync(fichier, "utf8");
const nu = requete.replace(/--[^\r\n]*/g, "");

if (/\b(delete|drop|truncate|alter|grant|revoke|insert|create)\b/i.test(nu)) {
  console.log("REFUS : verbe destructeur ou createur."); process.exit(2); }
const majs = [...nu.matchAll(/update\s+(?:public\.)?([a-z_]+)\s+set\s+([a-z_]+)\s*=/gi)];
if (majs.length !== 1) { console.log("REFUS : il faut EXACTEMENT une mise a jour, j en vois " + majs.length); process.exit(2); }
if (majs[0][1].toLowerCase() !== "divergenz_marken") { console.log("REFUS : table " + majs[0][1]); process.exit(2); }
if (!/^aufgehoben_/.test(majs[0][2].toLowerCase())) { console.log("REFUS : colonne " + majs[0][2]); process.exit(2); }
if (/\bdivergenz_aufheben\s*\(/i.test(nu)) { console.log("REFUS : la fonction globale n a aucun filtre."); process.exit(2); }
if (!/aufgehoben_am\s+is\s+null/i.test(nu)) { console.log("REFUS : sans `aufgehoben_am is null`, on releverait une marque deja levee."); process.exit(2); }
if (!/geste\s*=/i.test(nu) && !/id\s+in\s*\(/i.test(nu) && !/id\s*=/i.test(nu)) {
  console.log("REFUS : ni filtre `geste`, ni liste d id — cet update prendrait TOUT."); process.exit(2); }
if (!/returning/i.test(nu)) { console.log("REFUS : sans `returning`, l update ne dit pas son compte."); process.exit(2); }
console.log("garde : 1 mise a jour, bornee (is null + filtre + returning).");
if (process.argv.includes("--a-blanc")) { console.log("ESSAI A BLANC : rien n a ete envoye."); process.exit(0); }

const jeton = (() => { try {
    const b = execSync("powershell.exe -NoProfile -ExecutionPolicy Bypass -File \"" + join(BALAYAGE,"jeton-lesen.ps1") + "\"",
      { encoding:"utf8", timeout:60000, windowsHide:true });
    const j = String(b).trim(); return j.startsWith("sbp_") ? j : null;
  } catch { return null; } })();
if (!jeton) { console.log("ACCES PERDU : jeton indisponible."); process.exit(1); }
const zi = process.argv.indexOf("--ziel");
let ref = null;
if (zi >= 0) { const { refs } = await import(new URL("file:///" + BALAYAGE + "/sql-mondes.mjs").href); ref = refs[process.argv[zi+1]] || null; }
else { const env = readFileSync(join(REPO, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/); ref = m ? m[1] : null; }
if (!ref) { console.log("ACCES PERDU : reference de projet illisible."); process.exit(1); }

const r = await fetch("https://api.supabase.com/v1/projects/" + ref + "/database/query", {
  method:"POST", headers:{ Authorization:"Bearer " + jeton, "Content-Type":"application/json" },
  body: JSON.stringify({ query: requete }), signal: AbortSignal.timeout(120000) });
const t = await r.text();
if (!r.ok) { console.log("la porte SQL a refuse : " + r.status + " " + t.slice(0,400)); process.exit(1); }
const lignes = JSON.parse(t);
console.log("monde " + ref + " — " + (Array.isArray(lignes) ? lignes.length : 0) + " ligne(s) rendues par RETURNING");
for (const l of (Array.isArray(lignes) ? lignes : [lignes]).slice(0, 20)) console.log("  " + JSON.stringify(l));
