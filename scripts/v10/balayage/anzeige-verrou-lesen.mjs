// ============================================================
//  LE VERROU DE L'AFFICHAGE SE LIT DANS LA BASE, PAS DANS UN COMPTEUR.
//
//  13.09.2026. La migration 20260913110000 ferme la cle « app:ui » — le
//  standard de police, de taille et de langue de la maison — sur la permission
//  `anzeige.write`, donnee au seul role `administrator`. Le lanceur a rendu
//  « permissions 509 → 510 » : c'est le signe qu'UNE ligne est entree, pas la
//  preuve que le verrou tient.
//
//  CE LECTEUR DEMANDE A LA BASE LES TROIS FAITS QUI COMPTENT, en LECTURE
//  SEULE :
//   ① qui porte `anzeige.write` — et personne d'autre que `administrator` ;
//   ② le predicat `app_state_schreibbar` cite-t-il vraiment cette permission
//     pour « app:ui » (une fonction peut etre inscrite au registre sans avoir
//     ete remplacee : `create or replace` ne cree aucun objet neuf, et la
//     garde des migrations, qui juge par l'existence, s'y laisse prendre) ;
//   ③ la LECTURE reste-t-elle ouverte a tous — sinon plus personne ne
//     recevrait le standard au demarrage, et on aurait ferme la mauvaise porte.
//
//  usage : node scripts/v10/balayage/anzeige-verrou-lesen.mjs [--staging]
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const STAGING = process.argv.includes("--staging");

function jetonLesen() {
  try {
    const j = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
      { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
    return j.startsWith("sbp_") ? j : null;
  } catch { return null; }
}

function refLesen() {
  const RE = (n) => new RegExp(n + "\s*=\s*\"?https:\/\/([a-z0-9]+)\.supabase\.co");
  const env = readFileSync(join(repo, ".env"), "utf8");
  const m = STAGING ? env.match(RE("VITE_SUPABASE_URL_STAGING"))
    : (env.match(RE("VITE_SUPABASE_URL_PRODUKTION")) || env.match(RE("VITE_SUPABASE_URL")));
  return m ? m[1] : null;
}

async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(60_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

const jeton = jetonLesen(), ref = refLesen();
if (!jeton || !ref) {
  console.log(`VERROU: ACCES PERDU — ${jeton ? "reference du projet illisible" : "jeton du coffre indisponible"}.`);
  process.exit(1);
}

const monde = STAGING ? "staging" : "production";
let manques = 0;
try {
  // ① qui porte la permission
  const porteurs = await sql(jeton, ref,
    "select rolle::text as rolle from public.role_permissions where permission = 'anzeige.write' order by 1");
  const noms = (porteurs || []).map((x) => x.rolle);
  const ok1 = noms.length === 1 && noms[0] === "administrator";
  if (!ok1) manques++;
  console.log(`  ${ok1 ? "OUI" : "NON"}  anzeige.write n'est portee que par « administrator » — lu : ${noms.length ? noms.join(", ") : "PERSONNE"}`);

  // ② le predicat cite-t-il la permission pour app:ui
  const fn = await sql(jeton, ref,
    "select pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace"
    + " where n.nspname='public' and p.proname='app_state_schreibbar'");
  const def = String(((fn || [])[0] || {}).def || "");
  const ok2 = /app:ui/.test(def) && /anzeige\.write/.test(def);
  if (!ok2) manques++;
  console.log(`  ${ok2 ? "OUI" : "NON"}  app_state_schreibbar ferme « app:ui » sur anzeige.write${ok2 ? "" : " — le create or replace n'a PAS ete pose"}`);

  // ③ la lecture reste ouverte
  const fl = await sql(jeton, ref,
    "select pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace"
    + " where n.nspname='public' and p.proname='app_state_lesbar'");
  const defL = String(((fl || [])[0] || {}).def || "");
  const ok3 = defL.length > 0 && !/app:ui/.test(defL);
  if (!ok3) manques++;
  console.log(`  ${ok3 ? "OUI" : "NON"}  la LECTURE de « app:ui » reste ouverte a tous (chacun doit recevoir le standard)`);
} catch (e) {
  console.log(`VERROU (${monde}): la porte SQL n'a pas repondu — ${e.message}`);
  process.exit(1);
}

console.log(manques
  ? `VERROU (${monde}): ROUGE — ${manques} fait(s) manquant(s). Le standard de la maison n'est pas garde.`
  : `VERROU (${monde}): VERT — seul le master peut poser la police, la taille et la langue de la maison ; tout le monde les lit.`);
process.exit(manques ? 1 : 0);
