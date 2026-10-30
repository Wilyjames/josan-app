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

  return { starten, halt, darf, laeuft: () => uhr != null };
}
