// OUTIL D UN SEUL GESTE : relier des lignes de Schicht a une fiche EXISTANTE.
// Ce n est pas un lecteur desserre. Il n accepte QUE des `update schicht_zeilen`
// qui posent un `*_mitarbeiter_id`, et il EXIGE trois bornes par mise a jour :
// une liste d id explicites, un `is null`, et un controle du nom ecrit sur la
// ligne. Tout le reste est refuse. La requete est transportee PAR FICHIER.
// usage : node relier.mjs <fichier.sql> [--ziel staging]
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const BALAYAGE = "C:/Users/wilfr/AppData/Local/Temp/josan-train2/scripts/v10/balayage";
const REPO = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";

const fichier = process.argv[2];
if (!fichier) { console.log("usage : node relier.mjs <fichier.sql> [--ziel staging]"); process.exit(2); }
const requete = readFileSync(fichier, "utf8");
const nu = requete.replace(/--[^\r\n]*/g, "");

if (/\b(delete|drop|truncate|alter|grant|revoke|insert|create)\b/i.test(nu)) {
  console.log("REFUS : verbe destructeur ou createur. Cet outil ne fait que RELIER."); process.exit(2); }

const majs = [...nu.matchAll(/update\s+(?:public\.)?([a-z_]+)\s+set\s+([a-z_]+)\s*=/gi)];
if (!majs.length) { console.log("REFUS : aucune mise a jour reconnue."); process.exit(2); }
for (const m of majs) {
  if (m[1].toLowerCase() !== "schicht_zeilen") { console.log("REFUS : table " + m[1] + ", seule schicht_zeilen est permise."); process.exit(2); }
  if (!/^(gemeldet|abgerechnet)_mitarbeiter_id$/.test(m[2].toLowerCase())) {
    console.log("REFUS : colonne " + m[2] + ", seuls les deux liens sont permis."); process.exit(2); }
}
const bornes = [...nu.matchAll(/where[\s\S]*?returning/gi)].map((x) => x[0]);
if (bornes.length !== majs.length) { console.log("REFUS : chaque mise a jour doit avoir son where ... returning."); process.exit(2); }
for (const b of bornes) {
  if (!/id\s+in\s*\(/i.test(b)) { console.log("REFUS : une borne sans liste d id explicite."); process.exit(2); }
  if (!/is\s+null/i.test(b)) { console.log("REFUS : une borne qui ne protege pas les lignes DEJA reliees."); process.exit(2); }
  if (!/_name\s*(=|in)/i.test(b)) { console.log("REFUS : une borne qui ne controle pas le nom de la ligne."); process.exit(2); }
}
console.log("garde : " + majs.length + " mise(s) a jour, toutes bornees (ids + is null + nom).");
if (process.argv.includes("--a-blanc")) { console.log("ESSAI A BLANC : rien n a ete envoye."); process.exit(0); }

const jeton = (() => {
  try {
    const b = execFileSync("powershell.exe", ["-NoProfile","-ExecutionPolicy","Bypass","-File", join(BALAYAGE,"jeton-lesen.ps1")],
      { encoding:"utf8", timeout:60000, windowsHide:true });
    const j = String(b).trim();
    return j.startsWith("sbp_") ? j : null;
  } catch { return null; }
})();
if (!jeton) { console.log("ACCES PERDU : jeton du coffre indisponible."); process.exit(1); }
const zi = process.argv.indexOf("--ziel");
const ZIEL = zi >= 0 ? process.argv[zi+1] : null;
let ref = null;
if (ZIEL) { try { const { refs } = await import(new URL("file:///" + BALAYAGE + "/sql-mondes.mjs").href); ref = refs[ZIEL] || null; } catch {} }
else { const env = readFileSync(join(REPO, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/); ref = m ? m[1] : null; }
if (!ref) { console.log("ACCES PERDU : reference de projet illisible."); process.exit(1); }

const r = await fetch("https://api.supabase.com/v1/projects/" + ref + "/database/query", {
  method:"POST", headers:{ Authorization:"Bearer " + jeton, "Content-Type":"application/json" },
  body: JSON.stringify({ query: requete }), signal: AbortSignal.timeout(120000),
});
const t = await r.text();
if (!r.ok) { console.log("la porte SQL a refuse : " + r.status + " " + t.slice(0,400)); process.exit(1); }
const lignes = JSON.parse(t);
console.log("monde " + ref + " — " + (Array.isArray(lignes) ? lignes.length : 0) + " ligne(s)");
for (const l of (Array.isArray(lignes) ? lignes : [lignes]).slice(0, 40)) console.log("  " + JSON.stringify(l));
