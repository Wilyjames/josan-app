// A.l-p028 (11.11.2026) wagon 2 · R6 — Supabase Auth : textes restés nus ou
// rendus par la phrase générale (lien expiré, attente de N secondes, compte
// bloqué, session inconnue du serveur).
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R6 · Anmeldung", () => {
  for (const roh of ["Email link is invalid or has expired", "Token has expired or is invalid", "otp_expired"])
    it(`« ${roh} » → Link abgelaufen`, () => { expect(k(roh)).toBe("Der Link ist abgelaufen oder ungültig — bitte einen neuen anfordern."); });
  it("attente imposée : le nombre de secondes est repris", () => {
    expect(k("For security purposes, you can only request this after 37 seconds.")).toBe("Bitte 37 Sekunden warten und dann erneut versuchen.");
  });
  it("compte bloqué", () => {
    expect(k("User is banned")).toMatch(/^Dieses Konto ist gesperrt/);
    expect(k("user_banned")).toMatch(/^Dieses Konto ist gesperrt/);
  });
  it("session inconnue du serveur → neu anmelden", () => {
    expect(k("Session from session_id claim in JWT does not exist")).toBe("Die Sitzung ist abgelaufen — bitte neu anmelden.");
    expect(k("session_not_found")).toBe("Die Sitzung ist abgelaufen — bitte neu anmelden.");
  });
  it("témoins : les règles d'avant tiennent", () => {
    expect(k("Invalid login credentials")).toBe("E-Mail oder Passwort falsch.");
    expect(k("JWT expired")).toBe("Die Sitzung ist abgelaufen — bitte neu anmelden.");
    expect(k("Email rate limit exceeded")).toMatch(/^Zu viele Versuche/);
  });
});
