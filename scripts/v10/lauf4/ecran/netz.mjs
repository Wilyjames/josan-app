// ============================================================
//  LAUF 4 · K9 · LA GARDE RÉSEAU DU JEU À BLANC (Wortlaut 540, Wortlaut 541).
//
//  MESURE DU LOT M3, 12.10.2026, sur la machine de Wilfrid : le jeu à blanc
//  n'écrivait rien de son propre chef, et le staging RECEVAIT quand même trois
//  écritures à la première passe — POST /rest/v1/rpc/glocke_senden,
//  POST /rest/v1/rpc/glocke_zurueckziehen, PATCH /rest/v1/app_state. Ce ne
//  sont pas des gestes du joueur : c'est la cascade que l'APP rejoue d'elle-
//  même en se chargeant (les Wächter de la barre déposent leurs relances dès
//  le montage). « Ne rien cliquer » ne suffit donc pas : à blanc, la garde est
//  sur le réseau, et elle ferme la porte du côté du navigateur.
//
//  LE TRI NE SE FAIT JAMAIS PAR LA MÉTHODE SEULE. Chez Supabase, une LECTURE
//  se fait en POST dès qu'elle passe par une fonction :
//  POST /rest/v1/rpc/plan_woche_lesen est une lecture (36 appels mesurés par
//  M3 sur dix gestes), et la bloquer vide les écrans qu'on vient vérifier. On
//  laisse donc passer, en POST : les fonctions dont le nom dit qu'elles lisent
//  (`…_lesen`, `…_lesen_…`) et tout `/auth/v1/…` (sans le rafraîchissement du
//  jeton, la session meurt au bout d'une heure). Tout le reste qui n'est pas
//  une lecture HTTP est abandonné, et chaque refus est COMPTÉ : le BEWEIS
//  porte ce que l'app a tenté d'écrire pendant le jeu à blanc.
//
//  Cette garde ne vit QU'À BLANC. Au jeu réel, rien n'est routé : les gestes
//  doivent écrire.
// ============================================================

/** Les hôtes que la garde surveille (la base du staging, et elle seule). */
export const istBasisHost = (host) => /(^|\.)supabase\.co$/i.test(String(host || "").toLowerCase());

/** Les méthodes qui ne peuvent rien écrire. */
export const LESE_METHODEN = Object.freeze(["GET", "HEAD", "OPTIONS"]);

/**
 * Les fonctions qui LISENT bien qu'elles s'appellent en POST. Le nom le dit :
 * la maison nomme ses fonctions de lecture `…_lesen`. La coordination peut
 * allonger cette liste ; elle ne se devine pas par la méthode.
 */
export const LESEN_MUSTER = Object.freeze([/(^|_)lesen(_|$)/i, /(^|_)laden(_|$)/i, /(^|_)holen(_|$)/i]);

/** Les chemins d'écriture mesurés par M3 le 12.10 : le banc les garde fermés. */
export const GEMESSENE_SCHREIBPFADE = Object.freeze([
  "/rest/v1/app_state", "/rest/v1/rpc/glocke_senden", "/rest/v1/rpc/glocke_zurueckziehen",
  "/rest/v1/rpc/app_speicher_statistik", "/functions/v1/admin-accounts",
]);

/**
 * Cette requête peut-elle partir pendant un jeu à blanc ?
 * Rend { durch: true } ou { durch: false, grund }.
 */
export function darfDurch(methode, url) {
  let u;
  try { u = new URL(String(url)); } catch { return { durch: true, grund: "adresse illisible : la garde ne juge pas ce qu'elle ne lit pas" }; }
  if (!istBasisHost(u.hostname)) return { durch: true, grund: "hors de la base" };
  const m = String(methode || "GET").toUpperCase();
  if (LESE_METHODEN.includes(m)) return { durch: true, grund: `${m} ne peut rien écrire` };
  if (/^\/auth\/v1\//.test(u.pathname)) return { durch: true, grund: "la porte des sessions (sans elle, le jeton ne se rafraîchit plus)" };
  const rpc = /^\/rest\/v1\/rpc\/([A-Za-z0-9_]+)$/.exec(u.pathname);
  if (rpc && LESEN_MUSTER.some((r) => r.test(rpc[1]))) return { durch: true, grund: `${rpc[1]} est une lecture faite en ${m}` };
  return { durch: false, grund: `${m} ${u.pathname} : écriture arrêtée par la garde du jeu à blanc` };
}

/**
 * Pose la garde sur un contexte. `melde({ methode, pfad, grund })` est appelé
 * pour CHAQUE requête arrêtée, pour que le BEWEIS la porte.
 * Rend true si la garde est posée (un contexte sans `route` le dit).
 */
export async function gardeSetzen(context, melde = () => {}) {
  if (!context || typeof context.route !== "function") return false;
  await context.route((url) => istBasisHost(url.hostname), async (route) => {
    const req = route.request();
    const u = (() => { try { return new URL(req.url()).pathname; } catch { return req.url(); } })();
    const d = darfDurch(req.method(), req.url());
    if (d.durch) { await route.continue(); return; }
    melde({ methode: req.method(), pfad: u, grund: d.grund, blockiert: true });
    await route.abort("blockedbyclient");
  });
  return true;
}
