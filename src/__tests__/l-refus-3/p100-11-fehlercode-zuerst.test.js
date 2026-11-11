// ============================================================
//  L-REFUS-3 · P100-11 (11.11.2026) — fehlerKlartext lit error.code AVANT le texte.
//  Le weak_password « de composition » de Supabase Auth sortait en anglais :
//  aucune règle de texte ne le reconnaissait, et le code n'était jamais lu.
//  ROUGE AVANT : ①②③④ (texte anglais rendu tel quel, ou code ignoré).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const ZUSAMMEN = "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz, ABCDEFGHIJKLMNOPQRSTUVWXYZ, 0123456789, !@#$%^&*()_+-=[]{};':\"|<>?,./`~";
const authFehler = (message, code, extra = {}) => Object.assign(new Error(message), { name: "AuthApiError", code, status: 422, __isAuthError: true }, extra);
const englisch = (t) => /\b(should|contain|least|character|each|password|email|rate|limit|exceeded)\b/i.test(t);

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); });

describe("P100-11 · le code d'abord, le texte ensuite", () => {
  it("① weak_password de composition (objet) : une phrase allemande qui nomme les quatre sortes", () => {
    const t = fehlerKlartext(authFehler(ZUSAMMEN, "weak_password", { name: "AuthWeakPasswordError", reasons: ["characters"] }));
    expect(englisch(t), t).toBe(false);
    expect(t).toBe("Das Passwort muss Kleinbuchstaben, Großbuchstaben, Ziffern und Sonderzeichen enthalten.");
  });
  it("② le même texte passé seul (appelant qui ne donne que error.message) : allemand aussi", () => {
    const t = fehlerKlartext(ZUSAMMEN);
    expect(englisch(t), t).toBe(false);
    expect(t).toMatch(/^Das Passwort muss .*Ziffern.* enthalten\.$/);
  });
  it("③ over_email_send_rate_limit : lu au code, même si le texte anglais change", () => {
    const t = fehlerKlartext(authFehler("Email rate limit exceeded", "over_email_send_rate_limit", { status: 429 }));
    expect(t).toBe("Zu viele Versuche — bitte einen Moment warten und erneut versuchen.");
    const u = fehlerKlartext(authFehler("Something new from the server", "over_email_send_rate_limit"));
    expect(englisch(u) || /Something/.test(u), u).toBe(false);
  });
  it("④ weak_password au code, texte inconnu : jamais l'anglais", () => {
    const t = fehlerKlartext(authFehler("Your password does not meet the policy", "weak_password", { reasons: ["pwned"] }));
    expect(t).toBe("Dieses Passwort ist zu leicht zu erraten — bitte ein anderes wählen.");
  });
  it("⑤ SQLSTATE au code (PostgrestError) : même règle que dans le texte", () => {
    const t = fehlerKlartext({ message: "new row for relation \"x\" violates something unknown", code: "23505", details: null });
    expect(t).toBe("Diesen Eintrag gibt es schon — bitte die vorhandenen Daten prüfen.");
  });
  it("⑥ contre-preuve : un code inconnu ne change rien ; un texte allemand reste", () => {
    expect(fehlerKlartext(Object.assign(new Error("Gespeichert, aber ohne Foto."), { code: "egal_unbekannt" }))).toBe("Gespeichert, aber ohne Foto.");
    expect(fehlerKlartext("Password should be at least 8 characters.")).toBe("Das Passwort ist zu kurz — mindestens 8 Zeichen.");
  });
});
