// ============================================================
//  M1.ba-08 · 11.11.2026 — AUDIT MÉTIER « CONNEXION » (Audit K4 31 #6 et #14,
//  jamais corrigés jusqu'ici).
//
//  #6 : l'écran « Neues Passwort » (invitation, réinitialisation) traduisait
//  l'erreur de `updateUser` par `anmeldeFehlerText` — un mot de passe trop
//  faible, identique à l'ancien, ou un lien expiré disait « E-Mail oder
//  Passwort falsch. » sur un écran SANS champ E-Mail.
//  #14 : un seul champ, sans répétition — une faute de frappe à l'invitation
//  menait tout droit à « Passwort vergessen ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { anmeldeFehlerText } from "../../../lib/sessionMeldungen.js";
import { neuesPasswortFehlerText, neuesPasswortPruefen } from "../neuesPasswort.js";

const gate = fs.readFileSync("src/AuthGate.jsx", "utf8");
const FALSCH = "E-Mail oder Passwort falsch.";

describe("ba-08 · Neues Passwort — le refus dit sa vraie cause", () => {
  it("le texte de connexion accuse l'E-Mail pour un mot de passe trop faible (le défaut constaté)", () => {
    expect(anmeldeFehlerText({ status: 422, code: "weak_password", message: "Password should be at least 12 characters." })).toBe(FALSCH);
  });
  it("trop faible, identique, lien expiré : chaque cause a sa phrase, aucune n'accuse l'E-Mail", () => {
    const schwach = neuesPasswortFehlerText({ status: 422, code: "weak_password", message: "Password should be at least 12 characters." });
    const gleich = neuesPasswortFehlerText({ status: 422, code: "same_password", message: "New password should be different from the old password." });
    const abgelaufen = neuesPasswortFehlerText({ status: 401, name: "AuthSessionMissingError", message: "Auth session missing!" });
    const sonst = neuesPasswortFehlerText({ status: 400, message: "Something odd" });
    for (const t of [schwach, gleich, abgelaufen, sonst]) { expect(t).not.toBe(FALSCH); expect(t).not.toMatch(/E-Mail oder Passwort/); expect(t).not.toMatch(/[A-Za-z]+ should|missing!/); }
    expect(schwach).toMatch(/zu schwach/);
    expect(gleich).toMatch(/dasselbe/);
    expect(abgelaufen).toMatch(/abgelaufen/);
    expect(new Set([schwach, gleich, abgelaufen, sonst]).size).toBe(4);
  });
  it("réseau, limite et panne gardent la phrase juste de la connexion", () => {
    expect(neuesPasswortFehlerText({ message: "Failed to fetch" })).toBe(anmeldeFehlerText({ message: "Failed to fetch" }));
    expect(neuesPasswortFehlerText({ status: 429, message: "rate limit" })).toBe(anmeldeFehlerText({ status: 429, message: "rate limit" }));
    expect(neuesPasswortFehlerText({ status: 503, message: "x" })).toBe(anmeldeFehlerText({ status: 503, message: "x" }));
  });
  it("AuthGate : updateUser passe par neuesPasswortFehlerText, plus par anmeldeFehlerText", () => {
    const setzen = gate.slice(gate.indexOf("const setNewPassword"), gate.indexOf("const setNewPassword") + 1500);
    expect(setzen).toMatch(/neuesPasswortFehlerText\(error\)/);
    expect(setzen).not.toMatch(/anmeldeFehlerText\(error\)/);
  });
});

describe("ba-08 · Neues Passwort — deux champs (31 #14)", () => {
  it("contrôle : 10 caractères, puis les deux saisies identiques", () => {
    expect(neuesPasswortPruefen("kurz", "kurz")).toMatch(/mindestens 10/);
    expect(neuesPasswortPruefen("langes-passwort-1", "langes-passwort-2")).toMatch(/stimmen nicht überein/);
    expect(neuesPasswortPruefen("langes-passwort-1", "langes-passwort-1")).toBe("");
  });
  it("le formulaire porte un second champ « Passwort wiederholen » et le contrôle commun", () => {
    const form = gate.slice(gate.indexOf("onSubmit={setNewPassword}"), gate.indexOf("onSubmit={setNewPassword}") + 3000);
    expect(form).toMatch(/aria-label=\{tt\("Passwort wiederholen"\)\}/);
    expect((form.match(/autoComplete="new-password"/g) || []).length).toBe(2);
    expect(gate).toMatch(/neuesPasswortPruefen\(np, np2\)/);
  });
  it("« Abbrechen » dit qu'il déconnecte sans mot de passe", () => {
    const form = gate.slice(gate.indexOf("onSubmit={setNewPassword}"), gate.indexOf("onSubmit={setNewPassword}") + 3000);
    expect(form).toMatch(/onClick=\{signOut\} title=\{tt\("Ohne neues Passwort abmelden/);
  });
});
