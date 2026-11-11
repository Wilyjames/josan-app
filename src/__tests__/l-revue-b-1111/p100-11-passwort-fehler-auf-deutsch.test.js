// l-revue-b (11.11.2026) : banc repris de a/parcours-100-1111 (P100-11, part lib) — verdi par passwortFehlerText dans src/lib/kontenFehler.js. L appelant App.jsx:3606 est a A.u-app2.
//
// PARCOURS 100 (11.11.2026, Administrator, Mein Konto › Passwort ändern).
// Lu au code : la garde locale (6 caractères, deux saisies égales) parle
// allemand — jouée à l'écran, juste ; mais toute erreur du serveur Auth
// passe par `setErr(error.message)` (App.jsx:3606) : même mot de passe
// qu'avant, mot de passe faible (règles du projet Auth), session tombée,
// réseau. Le banc n'a pas de moteur DOM pour monter PasswordModal (dans
// App.jsx) : il fixe la règle pure que l'écran appellera, `passwortFehlerText`
// dans lib/kontenFehler.js (même doctrine que `kontenFehlerText` : la phrase
// de la maison, jamais le mot brut du serveur), et App.jsx:3606 devient
// `if(error){setErr(passwortFehlerText(error));return;}` (une ligne pour une).
// Les phrases neuves entrent au dictionnaire des six langues.
import { describe, it, expect } from "vitest";
import * as kf from "../../lib/kontenFehler.js";

const fall = (code, message, status = 422) => ({ name: "AuthApiError", code, status, message });

describe("P100-11 · le refus du changement de mot de passe se dit en allemand", () => {
  it("la règle pure existe", () => { expect(typeof kf.passwortFehlerText, "src/lib/kontenFehler.js#passwortFehlerText").toBe("function"); });
  it("aucun message anglais d'Auth n'arrive à l'écran", () => {
    const f = typeof kf.passwortFehlerText === "function" ? kf.passwortFehlerText : (e) => e.message;
    for (const e of [
      fall("same_password", "New password should be different from the old password."),
      fall("weak_password", "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz"),
      fall("session_not_found", "Auth session missing!", 403),
      { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" },
    ]) {
      const t = String(f(e));
      expect(t, e.message).not.toMatch(/should|Password|session missing|Failed to fetch/);
      expect(t.trim().length, e.message).toBeGreaterThan(10);
    }
  });
});

describe("P100-11 · les phrases, mot pour mot", () => {
  it("par code, par statut, et la phrase générique", () => {
    expect(kf.passwortFehlerText(fall("same_password", "x"))).toBe("Das neue Passwort muss sich vom alten unterscheiden.");
    expect(kf.passwortFehlerText(fall("weak_password", "x"))).toBe("Das Passwort ist zu schwach.");
    expect(kf.passwortFehlerText(fall("session_not_found", "x", 403))).toBe("Sitzung abgelaufen — bitte neu anmelden.");
    expect(kf.passwortFehlerText({ status: 0, message: "Failed to fetch" })).toBe("Keine Verbindung — bitte später erneut versuchen.");
    expect(kf.passwortFehlerText(fall("etwas_neues", "Some english text"))).toBe("Das Passwort konnte nicht geändert werden — bitte erneut versuchen.");
    expect(kf.passwortFehlerText(null)).toBe("Das Passwort konnte nicht geändert werden — bitte erneut versuchen.");
    // sans code (anciennes versions d'Auth) : le message connu est reconnu, jamais montré
    expect(kf.passwortFehlerText({ status: 422, message: "New password should be different from the old password." })).toBe("Das neue Passwort muss sich vom alten unterscheiden.");
  });
});
