// M1.ba-08 · 11.11.2026 — geste terrain « Passwort vergessen? » : un refus ne dit jamais « E-Mail oder Passwort falsch. ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { anmeldeFehlerText } from "../../../lib/sessionMeldungen.js";
import { zuruecksetzenFehlerText, ZURUECKSETZEN_ALLGEMEIN } from "../zuruecksetzen.js";

const FALSCH = "E-Mail oder Passwort falsch.";
const gate = fs.readFileSync("src/AuthGate.jsx", "utf8");

describe("ba-08 · Passwort vergessen?", () => {
  it("le défaut : le texte de connexion répond « falsch » à un 4xx de la demande de lien", () => {
    expect(anmeldeFehlerText({ status: 404, message: "" })).toBe(FALSCH);
    expect(anmeldeFehlerText({ status: 422, code: "unexpected_failure", message: "Error sending recovery email" })).toBe(FALSCH);
  });
  it("le texte juste : quoi faire, et à qui demander", () => {
    for (const e of [{ status: 404, message: "" }, { status: 422, code: "unexpected_failure", message: "Error sending recovery email" }, { status: 400, message: "x" }]) {
      const t = zuruecksetzenFehlerText(e);
      expect(t).not.toBe(FALSCH); expect(t).not.toMatch(/Passwort falsch/); expect(t).toBe(ZURUECKSETZEN_ALLGEMEIN);
    }
    expect(ZURUECKSETZEN_ALLGEMEIN).toMatch(/erneut versuchen/); expect(ZURUECKSETZEN_ALLGEMEIN).toMatch(/Administrator oder die Geschäftsführung/);
    expect(zuruecksetzenFehlerText({ status: 400, code: "email_address_invalid", message: "Email address is invalid" })).toMatch(/ungültig/);
  });
  it("réseau, limite, panne : la phrase de la connexion (même conduite à tenir)", () => {
    for (const e of [{ message: "Failed to fetch" }, { status: 429, message: "rate limit" }, { status: 503, message: "x" }])
      expect(zuruecksetzenFehlerText(e)).toBe(anmeldeFehlerText(e));
  });
  it("AuthGate : l'erreur de resetPasswordForEmail passe par zuruecksetzenFehlerText", () => {
    const i = gate.indexOf("await supabase.auth.resetPasswordForEmail(");
    const zone = gate.slice(i, i + 400);
    expect(zone).toMatch(/if \(error\) setErr\(zuruecksetzenFehlerText\(error\)\);/);
    expect(zone).not.toMatch(/setErr\(anmeldeFehlerText\(error\)\)/);
  });
});
