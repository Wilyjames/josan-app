// ============================================================
//  30.10.2026 · K1-OFFLINE (Audit GESAMT Nr. 12, G35/G36, 02-H3) —
//  « KEIN NETZ » EST UN FAIT, PAS UNE RÉPONSE DU SERVEUR.
//
//  Trois portes de l'app jugeaient une coupure réseau comme un refus :
//    · la lecture du plan (`plan_woche_lesen`) levait, et le Mitarbeiter qui
//      ouvre l'app sans réseau ne voyait aucune semaine, alors que la copie
//      de l'appareil était là (planung.js, readWeek) ;
//    · le rejeu de la semaine vers les tables tombait sans que personne ne le
//      sache (planung.js, rejeuInDieTabellen) ;
//    · la Krankmeldung avec photo n'était pas écrite du tout, parce que la
//      photo ne peut pas attendre (files.js, n°416).
//
//  Cette règle dit UNE chose : la requête n'a reçu aucune réponse du serveur
//  (fetch coupé, borne de lecture échue, navigateur hors ligne). Un refus du
//  serveur — droit, contrainte, délai d'instruction (57014), session morte —
//  n'est PAS une coupure : il garde son chemin d'avant.
// ============================================================

const NETZ_WORTE = /Failed to fetch|NetworkError|Network request failed|Load failed|fetch failed|ERR_INTERNET_DISCONNECTED|ERR_NETWORK|Lesen hat nicht geantwortet|Keine Verbindung/i;

/** Vrai si le serveur a répondu qu'il est EN PANNE (5xx, trop de demandes) : il n'a rien jugé, la même demande passera plus tard.
 *  Un refus (4xx : droit, mois clos, contrainte) n'en est pas un. 23.12.2026, A1 (fix:plan_funkloch_1223). */
export function istServerPanne(fehler) { const st = Number(fehler && fehler.status); return (st >= 500 && st < 600) || st === 429; }

/** MA-3 24.12.2026 — la réponse d'un appel `supabase.rpc` : le serveur est-il EN PANNE ? supabase-js met le statut à côté de l'erreur, pas dedans.
 *  Une règle de la maison peut aussi sortir en 500 (raise … errcode 55000) : son code SQL dit que c'est une décision, donc pas une panne.
 *  Restent des pannes : pas de code, PGRST000 à 003 (base injoignable), et les classes 08, 53, 57, 58 (connexion, ressources, arrêt, système). */
export function rpcPanne(res) {
  if (!res || !res.error || !istServerPanne({ status: res.status })) return false;
  const code = String(res.error.code || "");
  return !code || /^PGRST00[0-3]$/.test(code) || /^(08|53|57|58)[0-9A-Z]{3}$/.test(code) || /^\d{3}$/.test(code);
}
/** L'erreur levée après un appel : porte-t-elle une panne du serveur ? (`serverPanne` posé par `rpcFehler`, ou un statut 5xx sans code de règle.) */
export const istPanne = (f) => !!f && (f.serverPanne === true || rpcPanne({ error: f, status: f.status }));
/** Le refus d'un appel `supabase.rpc`, avec sa phrase et son code ; `serverPanne` si le serveur n'a rien jugé. */
export const rpcFehler = (res, text) => Object.assign(new Error((res && res.error && res.error.message) || text), { ...(res && res.error && res.error.code != null ? { code: res.error.code } : {}), ...(rpcPanne(res) ? { serverPanne: true } : {}) });

/** Vrai si l'erreur dit « aucune réponse du serveur ». */
export function istNetzAusfall(fehler) {
  if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) return true;
  if (!fehler) return false;
  if (fehler.frist === true) return true;                      // la borne des lectures (planLeseFrist, mitLeseFrist)
  const code = String(fehler.code || "");
  const st = Number(fehler.status);
  if (Number.isFinite(st) && st > 0 && st !== 408) return false; // le serveur a répondu
  if (code && !/^(ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)$/.test(code)) return false;   // un code PostgreSQL / PostgREST est une réponse
  if (st === 408) return true;
  const text = `${fehler.name || ""} ${fehler.message || fehler}`;
  return NETZ_WORTE.test(text) || /^(ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)$/.test(code);
}
