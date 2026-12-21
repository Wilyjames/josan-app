// ============================================================
//  M1.ba-02 · 12.11.2026 — GARDE p099 DES BANCS NAVIGATEUR parcours-015 (lot M1 16:36Z, verdict M2 …a4o0).
//  Un banc navigateur ne tourne QUE sous le lanceur-piège de M2 et SANS les variables Supabase du conteneur.
//  Appelée en PREMIÈRE ligne du beforeAll de tl-abwesenheiten-schirm et tl-antraege-schirm : elle LÈVE avant
//  tout build et tout navigateur, et le fichier rougit en nommant la raison.
//
//  CE QUI EST REFUSÉ (pruefen rend la liste des raisons ; vide = permis) :
//   ① HORS DU PIÈGE : HTTPS_PROXY, HTTP_PROXY, https_proxy, http_proxy, ALL_PROXY doivent TOUS viser
//      http://127.0.0.1:<port> (ce que pose lanceur-sur.sh). Absents, ou vers un autre hôte (le proxy de la
//      session) : refus.
//   ② PROXYS D'OUTILS À CÔTÉ DU PIÈGE (règle M1 16:00Z) : npm_config_https_proxy, npm_config_proxy,
//      NPM_CONFIG_HTTPS_PROXY, NPM_CONFIG_PROXY, YARN_HTTPS_PROXY, YARN_HTTP_PROXY, GLOBAL_AGENT_HTTPS_PROXY,
//      GLOBAL_AGENT_HTTP_PROXY, DOCKER_HTTPS_PROXY, DOCKER_HTTP_PROXY : une valeur qui ne vise pas le piège = refus.
//   ②bis NODE_USE_ENV_PROXY ≠ « 1 » (règle M2 16:45Z, ordre M1 16:55Z) : sous Node 22, fetch() ignore HTTPS_PROXY sans
//      lui, et sortirait à côté du piège : refus.
//   ③ VITE_SUPABASE_* PRÉSENTES : toute valeur RÉELLE (ni l'adresse morte de banc-ohne-prod, ni la clé morte)
//      est refusée. ET les variables de STAGING, même mortes : le plugin bancOhneProd ne les pose que si le
//      conteneur les portait (il remplace la valeur, il n'efface pas la trace) ; sous le lanceur (env -u), elles
//      n'existent pas. La production morte, elle, est toujours posée par le plugin : elle est permise.
//  Banc de la garde (node, sans navigateur) : src/__tests__/parcours-015-1111/garde-p015.test.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";

// Les constantes MORTES de scripts/lib/banc-ohne-prod.mjs, REPRISES ici (pas importées : ce module-là charge le
// pilote du navigateur, et le filtre transitif marquerait la garde et son banc). Le banc de la garde vérifie, en
// LISANT le texte de banc-ohne-prod.mjs, qu'elles sont identiques.
export const FAUX_URL = "http://127.0.0.1:9";
export const FAUX_KEY = "sb_publishable_banc_ohne_prod";
const FAUX_HOTES = new Set(["127.0.0.1", "localhost", "::1", "[::1]", "0.0.0.0", "bank.supabase.co"]);
function istFalscheAdresse(url) {
  let h;
  try { h = new URL(String(url)).hostname.toLowerCase(); } catch { return false; }
  return FAUX_HOTES.has(h) || h.endsWith(".invalid") || h.endsWith(".test") || h.endsWith(".localhost");
}

export const PIEGE = /^http:\/\/127\.0\.0\.1:\d{2,5}\/?$/;
export const NETZ = ["HTTPS_PROXY", "HTTP_PROXY", "https_proxy", "http_proxy", "ALL_PROXY"];
export const WERKZEUG = ["npm_config_https_proxy", "npm_config_proxy", "NPM_CONFIG_HTTPS_PROXY", "NPM_CONFIG_PROXY",
  "YARN_HTTPS_PROXY", "YARN_HTTP_PROXY", "GLOBAL_AGENT_HTTPS_PROXY", "GLOBAL_AGENT_HTTP_PROXY", "DOCKER_HTTPS_PROXY", "DOCKER_HTTP_PROXY"];

const tot = (k, v) => (/_URL/.test(k) ? istFalscheAdresse(v) : v === FAUX_KEY);

/** Les raisons de refus pour cet environnement ; [] = le banc peut tourner. Ne nomme jamais une valeur. */
export function pruefen(env = process.env) {
  const nein = [];
  const leer = (v) => v == null || String(v).trim() === "";
  const ausserhalb = NETZ.filter((k) => leer(env[k]) || !PIEGE.test(String(env[k]).trim()));
  if (ausserhalb.length) nein.push(`hors du lanceur-piège (${ausserhalb.join(", ")} ne visent pas http://127.0.0.1:<port>)`);
  const werkzeug = WERKZEUG.filter((k) => !leer(env[k]) && !PIEGE.test(String(env[k]).trim()));
  if (werkzeug.length) nein.push(`proxy d'outil à côté du piège (${werkzeug.join(", ")})`);
  if (String(env.NODE_USE_ENV_PROXY ?? "").trim() !== "1") nein.push("NODE_USE_ENV_PROXY n'est pas « 1 » (fetch de Node 22 ignorerait HTTPS_PROXY, donc le piège ; règle M2 16:45Z)");
  const supa = Object.keys(env).filter((k) => /^VITE_SUPABASE_/.test(k) && !leer(env[k]))
    .filter((k) => /_STAGING$/.test(k) || !tot(k, String(env[k]).trim())).sort();
  if (supa.length) nein.push(`variables Supabase du conteneur présentes (${supa.join(", ")})`);
  return nein;
}

/** À appeler en première ligne du beforeAll : lève si le lancement n'est pas permis. */
export function gardeP015(env = process.env) {
  const nein = pruefen(env);
  if (nein.length) throw new Error(`[garde p015] REFUS — ce banc navigateur ne tourne que sous lanceur-sur.sh, sans VITE_SUPABASE_* : ${nein.join(" ; ")}`);
}

// ============================================================
//  TRAIN 36 (verdict M2 …rjeg, via M1 17:16Z) — LE BUILD DES DEUX BANCS : plus de « npx vite build ».
//  viteBin(root) : ./node_modules/.bin/vite, après vérification qu'il est exécutable (équivalent de test -x) ;
//  sinon REFUS (jamais npx : npx peut télécharger un paquet à côté du piège).
//  bauUmgebung(env) : l'environnement du build enfant — les 11 proxys d'outils RETIRÉS, HTTPS_PROXY & co
//  (le piège) GARDÉS, NODE_USE_ENV_PROXY=1 posé ; les VITE_SUPABASE_* que le banc passe lui-même (adresses
//  mortes, faux hôte) sont gardées, le banc les ayant déjà filtrées du conteneur.
// ============================================================
export const WERKZEUG_ALLE = [...WERKZEUG, "ELECTRON_GET_USE_PROXY"];

export function viteBin(root) {
  const bin = path.join(root, "node_modules", ".bin", "vite");
  try { fs.accessSync(bin, fs.constants.X_OK); } catch {
    throw new Error(`[garde p015] REFUS — ${bin} absent ou non exécutable : pas de build (jamais npx)`);
  }
  return bin;
}

export function bauUmgebung(env) {
  const aus = Object.fromEntries(Object.entries(env).filter(([k]) => !WERKZEUG_ALLE.includes(k)));
  aus.NODE_USE_ENV_PROXY = "1";
  return aus;
}
