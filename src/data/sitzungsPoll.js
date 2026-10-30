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
//  Ohne Import : `auth` wird gereicht (dynamischer Import, n°98), der Takt
//  ebenso — ein Banc kann ihn mit Fake-Timern lesen.
// ============================================================

export const POLL_NEUSTART_EREIGNISSE = ["SIGNED_IN", "TOKEN_REFRESHED"];

/** @param lesen  async () => true, wenn die Sitzung tot ist (401) ; sonst egal
 *  @param ms     Takt in Millisekunden
 *  @param auth   async () => supabase.auth (getSession, onAuthStateChange) */
export function sitzungsPoll({ lesen, ms, auth, takt = (fn, t) => setInterval(fn, t), stopp = (id) => clearInterval(id) }) {
  let uhr = null; let startet = false; let nochmal = null; let tot = false; let abo = null;

  const hatSitzung = async () => {
    try { const a = await auth(); const { data } = await a.getSession(); return !!(data && data.session); }
    catch { return false; }
  };
  const halt = () => { if (uhr != null) { stopp(uhr); uhr = null; } };
  const lauf = async () => { let r = false; try { r = await lesen(); } catch { /* lesen fängt selbst */ } if (r === true) { tot = true; halt(); } };
  const schlag = async () => {
    if (!(await hatSitzung())) { halt(); return; }
    if (uhr == null) return;               // inzwischen gestoppt (401, SIGNED_OUT)
    await lauf();
  };

  /** @param sitzung  die Sitzung aus dem Ereignis, falls bekannt (spart getSession im Callback) */
  const starten = async (sitzung) => {
    if (uhr != null) return;
    if (startet) { nochmal = sitzung || nochmal || true; return; }
    startet = true;
    try {
      if (!sitzung && !(await hatSitzung())) return;
      tot = false;
      uhr = takt(schlag, ms);
      await lauf();
    } finally {
      startet = false;
      const n = nochmal; nochmal = null;
      if (n && uhr == null && !tot) starten(n === true ? undefined : n);
    }
  };

  const abonnieren = async () => {
    if (abo) return;
    try {
      const a = await auth();
      const r = a.onAuthStateChange((ereignis, s) => {
        if (ereignis === "SIGNED_OUT" || !s) { halt(); return; }
        if (POLL_NEUSTART_EREIGNISSE.includes(ereignis) || (ereignis === "INITIAL_SESSION" && !tot)) starten(s);
      });
      abo = (r && r.data && r.data.subscription) || true;
    } catch { /* ohne Ereignisse : der Takt hält trotzdem bei 401 und ohne Sitzung */ }
  };

  return { starten, halt, abonnieren, laeuft: () => uhr != null };
}
