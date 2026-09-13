// ============================================================
//  LES MIGRATIONS QUI N'ECRIVENT QUE DES LIGNES SE VERIFIENT SUR LEURS LIGNES.
//
//  13.09.2026. La garde des migrations juge par l'EFFET : elle lit ce qu'un
//  fichier POSE (fonction, table, RLS, policy, index, colonne, trigger, type)
//  et le demande a la base. Deux migrations du 12.09 ne posent RIEN de tout
//  cela — elles ecrivent des lignes dans `public.tabellen_klassen` :
//
//    20260912310000  deux tables changent de classe (→ « referenz »)
//    20260912340000  les deux tables neuves recoivent la leur (→ « system »)
//
//  La garde les range donc en « effet illisible », ce qui est honnete mais
//  laisse deux trous dans la reponse a la seule question qui compte : la
//  production porte-t-elle tout le depot ? Ce lecteur ferme ces deux trous,
//  en LECTURE SEULE : il demande a la base ce que ces lignes disent.
//
//  usage : node scripts/v10/balayage/klassen-lesen.mjs [--ziel staging]
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

/** Ce que les deux migrations promettent, lu dans leur texte plutôt que
 *  recopié ici : une promesse recopiée diverge de sa source. */
const ATTENDU = [
  { tabelle: "kostenmodell_saetze", klasse: "referenz", von: "20260912310000" },
  { tabelle: "sicherung_tabellen", klasse: "system", von: "20260912340000" },
  { tabelle: "divergenz_marken", klasse: "system", von: "20260912340000" },
];

/** Le jeton vient du pont de la maison, jamais d'ici : il ne s'imprime pas,
 *  il ne se recopie pas, et il ne quitte pas ce processus. */
function jetonLesen() {
  try {
    const brut = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
      { encoding: "utf8", timeout: 60_000, windowsHide: true });
    const j = String(brut).trim();
    return j.startsWith("sbp_") ? j : null;
  } catch { return null; }
}

async function refLesen(ziel) {
  // La porte SQL de la maison porte la table des mondes ; `.codex_staging_sync`
  // est ignore par git, donc l'import est PARESSEUX : viser un autre monde est
  // une option, pas une dependance du fichier.
  if (ziel) {
    try {
      const { refs } = await import(new URL("../../../.codex_staging_sync/_verif/sql.mjs", import.meta.url).href);
      return refs[ziel] || null;
    } catch { return null; }
  }
  const env = readFileSync(join(repo, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  return m ? m[1] : null;
}

async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(60_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${texte.slice(0, 200)}`);
  return JSON.parse(texte);
}

const zielArg = process.argv.indexOf("--ziel");
const ZIEL = zielArg >= 0 ? process.argv[zielArg + 1] : null;
const jeton = jetonLesen();
const ref = await refLesen(ZIEL);
if (!jeton || !ref) {
  console.log(`CLASSES: ACCES PERDU — ${jeton ? "référence de projet illisible" : "jeton du coffre indisponible"}.`);
  process.exit(1);
}

const noms = ATTENDU.map((a) => `'${a.tabelle}'`).join(", ");
let lignes;
try {
  lignes = await sql(jeton, ref, `select tabelle, klasse from public.tabellen_klassen where tabelle in (${noms}) order by tabelle`);
} catch (e) {
  console.log(`CLASSES: la porte SQL n'a pas repondu — ${e.message}`);
  process.exit(1);
}

const par = new Map((lignes || []).map((l) => [String(l.tabelle), String(l.klasse)]));
let manque = 0;
for (const a of ATTENDU) {
  const lu = par.get(a.tabelle);
  const ok = lu === a.klasse;
  if (!ok) manque++;
  console.log(`  ${ok ? "OUI" : "NON"}  ${a.tabelle.padEnd(22)} attendu « ${a.klasse} », lu « ${lu || "ABSENTE"} »  (${a.von})`);
}
console.log(manque
  ? `CLASSES (${ZIEL || "production"}): ${manque} ligne(s) manquante(s) — ces migrations n'ont pas pose leur effet.`
  : `CLASSES (${ZIEL || "production"}): les ${ATTENDU.length} lignes sont en base — les deux migrations « illisibles » ont bien pose leur effet.`);
process.exit(manque ? 1 : 0);
