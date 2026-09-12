// ============================================================
//  DÉPLOYER UNE FONCTION DE BORD, ET LE PROUVER PAR SA VERSION.
//  Le dépôt n'avait aucun outil pour cela : la fonction du remplissage portait
//  encore la version du 07.09 alors que sa source était corrigée le 12.
//  Un correctif non déployé n'existe pas.
//    node scripts/v10/tmp/rz-fonction-deployer.mjs <staging|production> <slug>
// ============================================================
import { refs, token } from "../../../.codex_staging_sync/_verif/sql.mjs";
import { readFileSync } from "node:fs";
import path from "node:path";

const [, , env, slug] = process.argv;
if (!["staging", "production"].includes(env) || !slug) {
  console.log("node rz-fonction-deployer.mjs <staging|production> <slug>"); process.exit(1);
}
const repo = "C:/Users/wilfr/josan-app";
const src = readFileSync(path.join(repo, "supabase", "functions", slug, "index.ts"), "utf8");

const lire = async () => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions/${slug}`,
    { headers: { Authorization: `Bearer ${token}` } });
  return r.ok ? await r.json() : null;
};
const avant = await lire();
console.log(`AVANT  ${slug} @ ${env} : v${avant && avant.version} du ${avant && new Date(avant.updated_at).toISOString().slice(0, 16)}`);

const forme = new FormData();
forme.append("file", new Blob([src], { type: "application/typescript" }), "index.ts");
forme.append("metadata", JSON.stringify({ name: slug, entrypoint_path: "index.ts", verify_jwt: avant ? avant.verify_jwt : true }));
const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions/deploy?slug=${encodeURIComponent(slug)}`,
  { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: forme });
const corps = await r.text();
if (!r.ok) { console.log(`ECHEC ${r.status} : ${corps.slice(0, 300)}`); process.exit(1); }

const apres = await lire();
console.log(`APRES  ${slug} @ ${env} : v${apres && apres.version} du ${apres && new Date(apres.updated_at).toISOString().slice(0, 16)}`);
console.log((apres && avant && apres.version > avant.version) ? "→ DEPLOYEE" : "→ la version n'a pas bouge : ne pas dire deployee");
