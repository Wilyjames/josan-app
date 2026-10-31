// ============================================================
//  DER MERKER `josan:letzteRolle` — die Rolle des zuletzt geladenen Profils
//  (AuthGate setzt ihn nach JEDEM erfolgreich geladenen Profil).
//  R3637A · 31.10.2026 (Urteil R36, #43 6544560882) : aus lib/maSchlank.js
//  herausgelöst, OHNE Import und OHNE Seiteneffekt beim Laden. maSchlank.js
//  liest beim Laden `import.meta.env.DEV`, das es unter nacktem node nicht
//  gibt ; die Sentinelle (main.jsx, planungsAssistent.js, Skripte wie
//  scripts/v10/lauf4/kontrollen.mjs) liest den Merker darum von HIER.
//  maSchlank.js reicht dieselben Namen weiter : eine einzige Quelle.
//  Bank : src/lib/__tests__/r3637a-sentinelle-ma-schreibt-nicht.test.js
// ============================================================
export const LETZTE_ROLLE_KEY = "josan:letzteRolle";

export function letzteRolleMerken(role) {
  try { if (role) localStorage.setItem(LETZTE_ROLLE_KEY, String(role)); } catch { /* Speicher gesperrt : nichts gemerkt */ }
}
export function letzteRolleLesen() {
  try { return localStorage.getItem(LETZTE_ROLLE_KEY) || null; } catch { return null; }
}
