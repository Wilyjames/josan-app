// LECTURE SEULE sur un monde. La requete est transportee PAR FICHIER : une
// requete glissee dans une chaine perd ses antislashs et ment.
// usage : node lire.mjs <fichier.sql> [--ziel staging]
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const BALAYAGE = "C:/Users/wilfr/AppData/Local/Temp/josan-train2/scripts/v10/balayage";
const REPO = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";

const fichier = process.argv[2];
if (!fichier) { console.log("usage : node lire.mjs <fichier.sql> [--ziel staging]"); process.exit(2); }
const requete = readFileSync(fichier, "utf8");
// GARDE : ce lecteur ne doit jamais ecrire. On refuse tout verbe d ecriture.
const interdit = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|call|do)\b/i;
if (interdit.test(requete.replace(/--[^\n]*/g, ""))) {
  console.log("REFUS : la requete porte un verbe d ecriture. Ce lecteur ne fait que lire.");
  process.exit(2);
}

const jeton = (() => {
  try {
    const b = execFileSync("powershell.exe", ["-NoProfile","-ExecutionPolicy","Bypass","-File", join(BALAYAGE,"jeton-lesen.ps1")],
      { encoding:"utf8", timeout:60_000, windowsHide:true });
    const j = String(b).trim();
    return j.startsWith("sbp_") ? j : null;
  } catch { return null; }
})();
if (!jeton) { console.log("ACCES PERDU : jeton du coffre indisponible."); process.exit(1); }

const zi = process.argv.indexOf("--ziel");
const ZIEL = zi >= 0 ? process.argv[zi+1] : null;
let ref = null;
if (ZIEL) {
  try { const { refs } = await import(new URL("file:///" + BALAYAGE + "/sql-mondes.mjs").href); ref = refs[ZIEL] || null; } catch {}
} else {
  const env = readFileSync(join(REPO, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  ref = m ? m[1] : null;
}
if (!ref) { console.log("ACCES PERDU : reference de projet illisible."); process.exit(1); }

const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method:"POST",
  headers:{ Authorization:`Bearer ${jeton}`, "Content-Type":"application/json" },
  body: JSON.stringify({ query: requete }),
  signal: AbortSignal.timeout(120_000),
});
const t = await r.text();
if (!r.ok) { console.log(`la porte SQL a refuse : ${r.status} ${t.slice(0,300)}`); process.exit(1); }
const lignes = JSON.parse(t);
console.log(`monde ${ref} — ${Array.isArray(lignes) ? lignes.length : 0} ligne(s)`);
for (const l of (Array.isArray(lignes) ? lignes : [lignes]).slice(0, 80)) console.log("  " + JSON.stringify(l));
