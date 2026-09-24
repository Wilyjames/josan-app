// ============================================================
//  DÉPLOYER UNE FONCTION DE BORD, ET LE PROUVER PAR SA VERSION.
//  Le dépôt n'avait aucun outil pour cela : la fonction du remplissage portait
//  encore la version du 07.09 alors que sa source était corrigée le 12.
//  Un correctif non déployé n'existe pas.
//    node scripts/v10/balayage/rz-fonction-deployer.mjs <staging|production> <slug> [--no-verify-jwt|--verify-jwt]
//
//  24.09.2026 — LA PORTE JWT SE DIT, ELLE NE SE DEVINE PAS. L'outil reprenait
//  le `verify_jwt` de la version en ligne, et `true` quand la fonction
//  n'existait pas encore. Or push-dispatch est appelée PAR LA BASE, qui ne
//  présente aucun JWT : elle s'authentifie par un horodatage signé
//  (`x-push-zeit` / `x-push-sig`, vérifiés par `push_dispatch_tor` —
//  supabase/functions/push-dispatch/index.ts et son README §3) ; un premier
//  déploiement par cet outil
//  l'aurait posée derrière une porte JWT que l'appel planifié ne franchit pas,
//  et chaque envoi serait mort en 401 avant d'atteindre son code. Le drapeau
//  se donne donc explicitement ; sans lui, rien ne change (l'existant, sinon
//  true). Et la version relue doit porter la porte demandée.
// ============================================================
import { refs, jeton } from "./sql-mondes.mjs";
import { readFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const [env, slug] = args.filter((a) => !a.startsWith("--"));
const drapeaux = args.filter((a) => a.startsWith("--"));
const inconnus = drapeaux.filter((a) => !["--no-verify-jwt", "--verify-jwt"].includes(a));
if (!["staging", "production"].includes(env) || !slug || inconnus.length
  || (drapeaux.includes("--no-verify-jwt") && drapeaux.includes("--verify-jwt"))) {
  console.log("node rz-fonction-deployer.mjs <staging|production> <slug> [--no-verify-jwt|--verify-jwt]"); process.exit(1);
}
const repo = "C:/Users/wilfr/josan-app";
const src = readFileSync(path.join(repo, "supabase", "functions", slug, "index.ts"), "utf8");

const lire = async () => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions/${slug}`,
    { headers: { Authorization: `Bearer ${jeton()}` } });
  return r.ok ? await r.json() : null;
};
const avant = await lire();
console.log(`AVANT  ${slug} @ ${env} : v${avant && avant.version} du ${avant && new Date(avant.updated_at).toISOString().slice(0, 16)} verify_jwt=${avant ? avant.verify_jwt : "—"}`);

const verifyJwt = drapeaux.includes("--no-verify-jwt") ? false
  : drapeaux.includes("--verify-jwt") ? true
    : (avant ? avant.verify_jwt : true);
const forme = new FormData();
forme.append("file", new Blob([src], { type: "application/typescript" }), "index.ts");
forme.append("metadata", JSON.stringify({ name: slug, entrypoint_path: "index.ts", verify_jwt: verifyJwt }));
const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions/deploy?slug=${encodeURIComponent(slug)}`,
  { method: "POST", headers: { Authorization: `Bearer ${jeton()}` }, body: forme });
const corps = await r.text();
if (!r.ok) { console.log(`ECHEC ${r.status} : ${corps.slice(0, 300)}`); process.exit(1); }

const apres = await lire();
console.log(`APRES  ${slug} @ ${env} : v${apres && apres.version} du ${apres && new Date(apres.updated_at).toISOString().slice(0, 16)} verify_jwt=${apres ? apres.verify_jwt : "—"}`);
const versionOk = !!(apres && (avant ? apres.version > avant.version : apres.version >= 1));
const porteOk = !!(apres && apres.verify_jwt === verifyJwt);
console.log(!versionOk ? "→ la version n'a pas bouge : ne pas dire deployee"
  : !porteOk ? `→ DEPLOYEE, mais la porte JWT relue (${apres.verify_jwt}) n'est pas celle demandee (${verifyJwt})`
    : "→ DEPLOYEE");
if (!versionOk || !porteOk) process.exitCode = 1;
