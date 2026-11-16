// ============================================================
//  SIM5-2026-10-21 · LOT 0 · LA GARDE RÉSEAU DU JEU RÉEL (pas le jeu à blanc).
//
//  scripts/v10/lauf4/ecran/netz.mjs porte déjà UNE garde réseau, mais pour le
//  JEU À BLANC : elle scelle tout sauf une copie figée locale, et ne laisse
//  passer les lectures de la base que sur demande (--lesen-durchlassen). Ici
//  c'est l'inverse : on JOUE POUR DE VRAI sur le staging EN LIGNE, les
//  écritures doivent réussir sur CE monde, et la seule chose qui ne doit
//  JAMAIS passer est une requête vers l'autre monde — la PRODUCTION
//  (Supabase de production, josan-cockpit.de/www.) — ou vers un hôte non
//  reconnu qui n'a aucune raison d'être appelé par cette app.
//
//  CE QUI PASSE :
//    · l'origine du staging en ligne elle-même (assets, index.html) ;
//    · l'hôte Supabase DU STAGING (lu dans .env, jamais imprimé), toutes
//      méthodes — les écritures du jeu réel doivent écrire ;
//    · un petit allowlist de ressources statiques MESURÉES comme
//      nécessaires (vide au départ : l'app ne charge aucune police externe,
//      cf. mesure du 21.10 — grep de src/ ne trouve fonts.googleapis.com que
//      dans des tests). Toute addition se fait ici, nommément, après mesure.
//
//  CE QUI N'ESSAIE PAS DE PASSER DANS LE JEU RÉEL : les API externes que
//  l'app appelle par ailleurs (OSRM, Photon/Nominatim, FCM) ne sont PAS dans
//  l'allowlist par défaut — aucune étape des 144 ne les exige a priori ; une
//  étape qui en aurait besoin le dira, nommément, et l'ajoutera ici au lieu
//  de l'ouvrir en silence.
//
//  CE QUI EST ABANDONNÉ, ET FAIT ÉCHOUER LE GESTE EN COURS :
//    · toute requête vers l'hôte Supabase de PRODUCTION ;
//    · toute requête vers josan-cockpit.de / www.josan-cockpit.de ;
//    · toute adresse illisible ;
//    · tout le reste, par défaut (liste blanche, pas liste noire).
//
//  Chaque refus est noté (host, méthode, chemin — JAMAIS une valeur ni un
//  en-tête, même doctrine que netz.mjs) et remonté à l'appelant, qui doit
//  faire échouer le pas en cours : une garde qui note sans faire échouer le
//  geste n'est qu'un journal.
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
// RACINE = la racine de l'arbre de campagne (…/josan-sim5), pas RUN.
export const RACINE = join(ICI, "..", "..", "..", "..", "..", "..");

export const STAGING_ORIGIN = "https://josan-app-staging.josan-cockpit.workers.dev";
export const PRODUKTION_ORIGINS = Object.freeze([
  "https://josan-cockpit.de", "https://www.josan-cockpit.de",
]);

/** Les hôtes Supabase des deux mondes, lus dans .env — jamais la clé, jamais
 *  affichés par cette fonction (seul le nom d'hôte est rendu). */
export function supabaseHosts({ lire = (p) => readFileSync(p, "utf8"), racine = RACINE } = {}) {
  const env = lire(join(racine, ".env"));
  const hote = (n) => {
    const m = env.match(new RegExp(n + "\\s*=\\s*\"?https://([a-z0-9.-]+\\.supabase\\.co)"));
    return m ? m[1] : null;
  };
  const staging = hote("VITE_SUPABASE_URL_STAGING");
  const produktion = hote("VITE_SUPABASE_URL_PRODUKTION") || hote("VITE_SUPABASE_URL");
  if (!staging) throw new Error("hôte Supabase STAGING introuvable dans .env (VITE_SUPABASE_URL_STAGING)");
  if (!produktion) throw new Error("hôte Supabase PRODUCTION introuvable dans .env (VITE_SUPABASE_URL_PRODUKTION / VITE_SUPABASE_URL)");
  return { staging, produktion };
}

/** Ressources statiques EXTERNES mesurées comme nécessaires à l'app. Mesure
 *  du 21.10.2026 (lot 0) : aucune — pas de police Google Fonts chargée hors
 *  tests (grep de src/**.css/js/jsx). Liste tenue à jour ici si une mesure
 *  ultérieure en trouve une (préciser le motif dans le commentaire).
 *
 *  Ajout du 25.10.2026 (S1B remesure, S073 Kraftstoff) : `nominatim.
 *  openstreetmap.org` et `photon.komoot.io` sont les deux services de
 *  géocodage que l'assistant Kraftstoff interroge pour valider Startadresse
 *  et Ziel-Adresse (étape START). Sans eux dans l'allowlist, l'écran rend
 *  honnêtement « Adressdienst: Kein Netz » puis bloque l'envoi avec
 *  « Anfrage blockiert — Adresse prüfen » sur une adresse pourtant réelle et
 *  exacte (preuve : evidence/s1b-S073-fix-p-sim5-m01/apres-correction.png,
 *  log `[GARDE] ABANDONNÉ : GET nominatim.openstreetmap.org/search` /
 *  `GET photon.komoot.io/api/`) — un manque du harnais, pas un défaut de
 *  Josan : l'app elle-même dit honnêtement l'échec réseau au lieu de le
 *  taire. Lecture seule (GET /search, GET /api/) : aucune écriture. */
export const STATIQUES_EXTERNES = Object.freeze([
  "nominatim.openstreetmap.org",
  "photon.komoot.io",
]);

export const originVonUrl = (url) => { try { const u = new URL(String(url)); return `${u.protocol}//${u.host}`; } catch { return null; } };

/**
 * Cette requête du jeu RÉEL peut-elle partir ? Rend { durch, grund, ziel }.
 * `hotes` = { staging, produktion } (supabaseHosts()).
 */
export function darfDurchJeu(methode, url, { hotes, stagingOrigin = STAGING_ORIGIN, produktionOrigins = PRODUKTION_ORIGINS, statiques = STATIQUES_EXTERNES } = {}) {
  const m = String(methode || "GET").toUpperCase();
  let u;
  try { u = new URL(String(url)); } catch {
    return { durch: false, grund: "adresse illisible : refusée par construction", ziel: null };
  }
  if (!/^https?:$/.test(u.protocol)) return { durch: true, grund: `${u.protocol} ne sort pas vers un des deux mondes`, ziel: null };
  const host = u.hostname.toLowerCase();
  const o = `${u.protocol}//${u.host}`;

  // 1) LE MONDE INTERDIT, EN PREMIER — même si par malheur il recoupait
  //    aussi le staging un jour (deux projets Supabase ne se recoupent
  //    jamais, mais la garde se lit dans l'ordre qui protège le pire cas).
  if (produktionOrigins.some((p) => originVonUrl(p) === o) || host === hotes.produktion) {
    return { durch: false, grund: `MONDE INTERDIT : ${host} est la PRODUCTION — aucune écriture de test n'y va jamais`, ziel: o };
  }
  // 2) L'origine du staging en ligne elle-même.
  if (o === stagingOrigin) return { durch: true, grund: "l'origine du staging en ligne", ziel: o };
  // 3) L'hôte Supabase du staging — toutes méthodes, le jeu réel écrit.
  if (host === hotes.staging) return { durch: true, grund: "l'hôte Supabase du staging (jeu réel : les écritures passent)", ziel: o };
  // 4) Les ressources statiques mesurées nécessaires.
  if (statiques.some((s) => host === s || host.endsWith(`.${s}`))) return { durch: true, grund: `ressource statique mesurée (${host})`, ziel: o };
  // 5) Tout le reste : liste BLANCHE, pas liste noire.
  return { durch: false, grund: `${m} ${u.pathname} vers ${host} : hors allowlist du jeu réel (ni staging, ni Supabase du staging, ni ressource statique mesurée)`, ziel: o };
}

/** La note d'une requête jugée — jamais une valeur, jamais un en-tête. */
export function noteRequete(methode, url, d, { geste = null, compte = null, uhr = null } = {}) {
  let host = null, pfad = String(url).slice(0, 160), abfrage = [];
  try { const u = new URL(String(url)); host = u.host; pfad = u.pathname; abfrage = [...new Set([...u.searchParams.keys()])].sort(); } catch { /* illisible, tronquée */ }
  return { compte, geste, uhr, methode: String(methode || "GET").toUpperCase(), host, pfad, abfrage, grund: d.grund, blockiert: !d.durch, ziel: d.ziel };
}

/**
 * Pose la garde du jeu RÉEL sur un contexte Playwright. `surEchec(note)` est
 * appelé pour CHAQUE requête abandonnée ; il doit faire échouer le pas en
 * cours (le harnais fournit un compteur que `aides.mjs` relit après chaque
 * action). Rend true si la garde a pu se poser (un contexte sans `route` le
 * DIT au lieu de laisser croire à une garde posée).
 */
export async function gardeJeuPoser(context, { hotes = supabaseHosts(), compte = null, melde = () => {}, geste = () => null } = {}) {
  if (!context || typeof context.route !== "function") return false;
  await context.route("**/*", async (route) => {
    const req = route.request();
    const url = req.url();
    const d = darfDurchJeu(req.method(), url, { hotes });
    const g = geste() || {};
    const note = noteRequete(req.method(), url, d, { geste: g.id || null, compte, uhr: g.uhr || null });
    if (d.durch) { await route.continue(); return; }
    melde(note);
    await route.abort("blockedbyclient");
  });
  return true;
}

// ------------------------------------------------------------
//  LA PREUVE SANS NAVIGATEUR (point B de la mission) — la garde jugée sur
//  les adresses que l'app construit elle-même (hôtes externes, rpc, tables),
//  exactement comme netz.mjs#appAdressen/gardeMessen, mais avec la règle du
//  jeu réel. On y ajoute une requête VOLONTAIRE vers la production, pour
//  prouver qu'elle est bien abandonnée et pas seulement « non rencontrée ».
// ------------------------------------------------------------
import { readdirSync } from "node:fs";
function fichiersSousRacine(wurzel, endungen = [".js", ".jsx", ".mjs"], aus = []) {
  let eintraege = [];
  try { eintraege = readdirSync(wurzel, { withFileTypes: true }); } catch { return aus; }
  for (const e of eintraege) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const pfad = join(wurzel, e.name);
    if (e.isDirectory()) fichiersSousRacine(pfad, endungen, aus);
    else if (endungen.some((x) => e.name.endsWith(x))) aus.push(pfad);
  }
  return aus;
}

/** Les adresses que l'app construit, lues dans src/ (hôtes externes, rpc, tables). */
export function appAdressesJeu({ wurzel = join(RACINE, "src"), basisStaging = STAGING_ORIGIN, hotes = supabaseHosts() } = {}) {
  const hosts = new Set(), rpc = new Set(), tabellen = new Set();
  for (const d of fichiersSousRacine(wurzel)) {
    let t = ""; try { t = readFileSync(d, "utf8"); } catch { continue; }
    for (const m of t.matchAll(/https?:\/\/[a-zA-Z0-9._-]+/g)) { try { hosts.add(new URL(m[0]).host); } catch { /* ignorée */ } }
    for (const m of t.matchAll(/\brpc\(\s*["'`]([a-z0-9_]+)/gi)) rpc.add(m[1]);
    for (const m of t.matchAll(/\bfrom\(\s*["'`]([a-z0-9_]+)["'`]\s*\)/gi)) tabellen.add(m[1]);
  }
  const basisSupa = `https://${hotes.staging}`;
  const versuche = [];
  for (const h of [...hosts].sort()) versuche.push(["GET", `https://${h}/`]);
  for (const f of [...rpc].sort()) for (const m of ["POST", "GET"]) versuche.push([m, `${basisSupa}/rest/v1/rpc/${f}`]);
  for (const t of [...tabellen].sort()) for (const m of ["GET", "POST", "PATCH", "DELETE"]) versuche.push([m, `${basisSupa}/rest/v1/${t}?select=*`]);
  // La requête volontaire vers la production : DOIT être bloquée.
  versuche.push(["POST", `https://${hotes.produktion}/rest/v1/profiles?select=*`]);
  versuche.push(["GET", `${basisStaging}/index.html`]);
  return { hosts: [...hosts].sort(), rpc: [...rpc].sort(), tabellen: [...tabellen].sort(), versuche, basisSupa };
}

/** Juge `appAdressesJeu()` par `darfDurchJeu` : rend le compte passé/bloqué
 *  et la preuve que la requête volontaire vers la production EST bloquée. */
export function gardeJeuMesurer(opts = {}) {
  const hotes = opts.hotes || supabaseHosts();
  const a = appAdressesJeu({ ...opts, hotes });
  const jugements = a.versuche.map(([m, u]) => ({ methode: m, url: u, ...darfDurchJeu(m, u, { hotes }) }));
  const prodVolontaire = jugements.find((j) => j.url.includes(hotes.produktion));
  return {
    hotes_staging_mesure_le: new Date().toISOString(),
    versuche: jugements.length,
    passes: jugements.filter((j) => j.durch).length,
    bloques: jugements.filter((j) => !j.durch).length,
    preuve_production_bloquee: !!(prodVolontaire && !prodVolontaire.durch),
    details_bloques: jugements.filter((j) => !j.durch).map((j) => ({ methode: j.methode, host: originVonUrl(j.url), pfad: new URL(j.url).pathname, grund: j.grund })),
    hosts_lus_dans_src: a.hosts, rpc_lus_dans_src: a.rpc, tabelles_lues_dans_src: a.tabellen,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const r = gardeJeuMesurer();
    console.log(`garde du jeu réel (sans navigateur) : ${r.passes} passée(s), ${r.bloques} bloquée(s) sur ${r.versuche} adresse(s) construites par l'app`);
    console.log(`requête volontaire vers la production : ${r.preuve_production_bloquee ? "BLOQUÉE (preuve faite)" : "PAS BLOQUÉE — GARDE DÉFAILLANTE"}`);
    for (const b of r.details_bloques.slice(0, 20)) console.log(`  bloqué : ${b.methode} ${b.host}${b.pfad} — ${b.grund}`);
    process.exitCode = r.preuve_production_bloquee ? 0 : 1;
  } catch (e) { console.error(`garde-reseau.mjs : ${e.message}`); process.exitCode = 2; }
}
