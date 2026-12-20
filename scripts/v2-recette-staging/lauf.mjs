#!/usr/bin/env node
// ============================================================
//  V2-RECETTE · R7 — LA RECETTE RÉELLE SUR STAGING (concurrence, coupure, reprise ailleurs, deux sessions).
//  À lancer APRÈS la pose k, SUR ORDRE DE LA COORDINATION seulement. Écrit UNIQUEMENT la semaine de TEST KW02-2031
//  (deux Kästen « R7 Kasten A/B »), par la porte normale de l'app (plan_woche_lesen / plan_woche_schreiben).
//  Variables (jamais affichées) :
//    STAGING_URL      = https://<ref>.supabase.co   (refusée si ce n'est pas cette forme, ou si c'est la prod)
//    STAGING_ANON_KEY = clé publique du staging
//    STAGING_JWT_A    = jeton de session d'un compte de TEST qui écrit le Wochenplan (ex. Einsatzleitung)
//    STAGING_JWT_B    = jeton de session d'un AUTRE compte de TEST (ex. Geschäftsführung) — « l'autre appareil »
//    PROD_REF         = (facultatif) la référence de prod, refusée en plus de celle connue du dépôt
//  Usage :  node scripts/v2-recette-staging/lauf.mjs --ja-staging [--json <fichier>]
//  Sortie MASQUÉE : identifiant du scénario, ok/ABWEICHUNG, codes, versions — aucun jeton, aucune adresse, aucun nom.
//  Code de sortie : 0 si les cinq scénarios passent, 1 sinon, 2 si l'appel est refusé.
// ============================================================
import { writeFileSync } from "node:fs";
import process from "node:process";
import { alleSpielen } from "./szenarien.mjs";

const PROD_BEKANNT = "uvtruhrykxkvjutbzkup";   // la prod (scripts/staging-konten.mjs) : jamais visée

/** L'adresse est-elle un staging acceptable ? Rend la raison du refus, ou null. */
export function adresseRefus(url, { prodRef = "" } = {}) {
  const u = String(url || "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(u)) return "STAGING_URL fehlt oder hat nicht die Form https://<ref>.supabase.co";
  if (u.includes(PROD_BEKANNT) || (prodRef && u.includes(prodRef))) return "Das ist die Prod-URL — abgebrochen.";
  return null;
}

/** Une session = un jeton : rpc(nom, args) par PostgREST (/rest/v1/rpc/<nom>), réponse JSON ; erreur HTTP = exception. */
export function sitzungUeberRest(url, anon, jwt, holen = fetch) {
  const basis = String(url).replace(/\/+$/, "");
  return async (name, args) => {
    if (!/^plan_woche_(lesen|schreiben)$/.test(name)) throw new Error(`nicht erlaubt: ${name}`);   // la recette n'appelle rien d'autre
    const r = await holen(`${basis}/rest/v1/rpc/${name}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: anon, Authorization: `Bearer ${jwt}` }, body: JSON.stringify(args) });
    const t = await r.text();
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}${/"code"\s*:\s*"([A-Z0-9]+)"/.test(t) ? ` ${t.match(/"code"\s*:\s*"([A-Z0-9]+)"/)[1]}` : ""}`);
    return t ? JSON.parse(t) : null;
  };
}

/** Une ligne masquée par scénario. */
export const zeile = (e) => `${e.ok ? "ok         " : "ABWEICHUNG "} ${e.id.padEnd(12)} ${e.cas} — ${e.befund}`;

async function main() {
  const env = process.env;
  if (!process.argv.includes("--ja-staging")) { console.error("Bestätigung fehlt: --ja-staging (nur auf Anweisung der Koordination)."); process.exit(2); }
  const refus = adresseRefus(env.STAGING_URL, { prodRef: env.PROD_REF || "" });
  if (refus) { console.error(refus); process.exit(2); }
  for (const k of ["STAGING_ANON_KEY", "STAGING_JWT_A", "STAGING_JWT_B"]) if (!env[k]) { console.error(`${k} fehlt`); process.exit(2); }
  if (env.STAGING_JWT_A === env.STAGING_JWT_B) { console.error("STAGING_JWT_A und STAGING_JWT_B müssen zwei verschiedene Sitzungen sein."); process.exit(2); }
  const a = sitzungUeberRest(env.STAGING_URL, env.STAGING_ANON_KEY, env.STAGING_JWT_A);
  const b = sitzungUeberRest(env.STAGING_URL, env.STAGING_ANON_KEY, env.STAGING_JWT_B);
  const ergebnisse = await alleSpielen({ a, b });
  for (const e of ergebnisse) console.log(zeile(e));
  const i = process.argv.indexOf("--json");
  if (i > 0 && process.argv[i + 1]) writeFileSync(process.argv[i + 1], `${JSON.stringify({ am: new Date().toISOString(), ergebnisse }, null, 1)}\n`);
  process.exit(ergebnisse.every((e) => e.ok) ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
