// ============================================================
//  K1-ABGEMELDET-POLL (30.10.2026) — KEIN POLLING OHNE SITZUNG.
//
//  Deploy-Meldung 22:22Z : ein abgemeldeter Tab schickte seit 21:10Z genau
//  1× GET je 5 min mit 401 an `/rest/v1/app_config`. Die Relektüre der
//  `read_from`-Karte (backendFlag.js) lief einmal an und dann für immer, ohne
//  je nach der Sitzung zu fragen.
//
//  Die Regel, und nur sie :
//    · ohne gültige Sitzung startet kein Takt und geht kein Request hinaus ;
//    · ein 401 (`lesen()` rendet `true`) stoppt den Takt — keine Schleife ;
//    · `SIGNED_OUT` stoppt ihn ebenso ;
//    · erst `SIGNED_IN` / `TOKEN_REFRESHED` starten ihn wieder (sofort eine
//      Lesung, dann wie gewohnt im Takt) ;
//    · läuft er schon, ändern diese Ereignisse nichts : angemeldet bleibt
//      alles wie bisher (eine Lesung beim Start, dann alle `ms`).
//  Kein Zwangs-Logout, nichts wird gelöscht : der zuletzt gelesene Stand
//  bleibt, wie er war.
//
//  Ohne Import : `lesen` reicht den Auth-Client, den es ohnehin holt
//  (dynamischer Import, n°98), an `darf` ; der Takt wird gereicht — ein Banc
//  liest ihn mit Fake-Timern.
// ============================================================

export const POLL_NEUSTART_EREIGNISSE = ["SIGNED_IN", "TOKEN_REFRESHED"];

/** @param lesen  async (darf) => true bei 401, "aus" ohne Sitzung ; `lesen` ruft
 *                `await darf(client.auth)` mit dem Client, den es ohnehin holt —
 *                kein zweiter Import, kein Umweg vor der ersten Lesung.
 *  @param ms     Takt in Millisekunden */
export function sitzungsPoll({ lesen, ms, takt = (fn, t) => setInterval(fn, t), stopp = (id) => clearInterval(id) }) {
  let uhr = null; let tot = false; let abo = null;
  // Der Stand der Sitzung : null = unbekannt, true/false = bekannt (Auth-Ereignisse
  // setzen ihn, sonst `getSession`). Bekannt-angemeldet : keine Prüfung mehr im Takt.
  let stand = null;

  const halt = () => { if (uhr != null) { stopp(uhr); uhr = null; } };
  const abonnieren = (a) => {
    if (abo || !a || typeof a.onAuthStateChange !== "function") return;
    abo = true;
    try {
      const r = a.onAuthStateChange((ereignis, s) => {
        if (ereignis === "SIGNED_OUT" || !s) { stand = false; halt(); return; }
        stand = true;
        if (POLL_NEUSTART_EREIGNISSE.includes(ereignis) || (ereignis === "INITIAL_SESSION" && !tot)) starten(s);
      });
      abo = (r && r.data && r.data.subscription) || true;
    } catch { /* ohne Ereignisse : der Takt hält trotzdem bei 401 und ohne Sitzung */ }
  };
  /** Darf jetzt gelesen werden ? Synchron, wenn der Stand bekannt ist. */
  const darf = (a) => {
    abonnieren(a);
    if (stand !== null) return stand;
    // Client ohne Auth-API (kein `getSession`) : keine Auskunft über die Sitzung → wie bisher, der 401-Stopp gilt weiter.
    if (!a || typeof a.getSession !== "function") return true;
    const vorher = stand;
    return Promise.resolve().then(() => a.getSession()).then(({ data } = {}) => {
      const r = !!(data && data.session);
      if (stand === vorher) stand = r;       // ein Ereignis WÄHREND der Prüfung hat Vorrang
      return stand === true;
    }, () => false);
  };
  const lauf = async () => {
    let r = false;
    try { r = await lesen(darf); } catch { /* lesen fängt selbst */ }
    if (r === true) { tot = true; halt(); } else if (r === "aus") halt();
  };
  const schlag = () => {
    if (uhr == null) return undefined;
    if (stand === false) { halt(); return undefined; }
    return lauf();
  };

  /** Wie bisher : der Takt steht SOFORT, die erste Lesung folgt im selben Zug —
   *  ohne Sitzung fällt der Takt vor dem ersten Request.
   *  @param sitzung  die Sitzung aus dem Ereignis, falls bekannt */
  const starten = (sitzung) => {
    if (sitzung) stand = true;
    if (uhr != null) return Promise.resolve();
    tot = false;
    uhr = takt(schlag, ms);
    return Promise.resolve(schlag());
  };

  return { starten, halt, darf, nochmal: schlag, laeuft: () => uhr != null };
}

// ============================================================
//  L-REFUS (11.11.2026) — « permission denied for table » en prod.
//
//  `app_config`, `plan_wochen`, `role_permissions`, `rechte_katalog`,
//  `profiles` : AUCUN GRANT pour `anon` (manifeste prod : « anon : - »),
//  SELECT pour `authenticated`. Un 42501 sur ces tables est donc toujours
//  une requête partie SANS session (supabase-js envoie la clé anon quand
//  `getSession()` est vide) : écran monté pendant qu'une session meurt
//  (jeton de rafraîchissement refusé, deuxième onglet), minuterie qui part
//  après la déconnexion, écran lu avant le login.
//
//  La règle : un lecteur de ces tables demande d'abord la session, au moment
//  même de la requête. Pas de session → pas de requête (l'état d'avant reste).
//  Client sans API d'auth (bancs, outils) : pas d'avis → comme avant.
// ============================================================
/** @param auth  `supabase.auth` (ou rien)
 *  @returns Promise<boolean>  true si une session est là (ou si le client ne sait pas le dire) */
export async function sitzungDa(auth) {
  if (!auth || typeof auth.getSession !== "function") return true;
  try { const r = await sitzungLesen(auth, 800); return !!(r && r.data && r.data.session); }   // 25.12 : une session enregistrée que le réseau n'a pas pu renouveler est là
  catch { return false; }
}
import { sitzungLesen } from "../lib/sitzungGeraet1225.js";
