// A.l-p028 (11.11.2026) wagon 2 · R7 — « undefined », « null »,
// « [object Object] » seuls (un `toast(e.message)` sans message) et l'anglais
// technique qu'aucune règle ne nomme et que la liste de mots ne voyait pas.
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

const ALLG = "Die Aktion ist fehlgeschlagen — bitte erneut versuchen. Bleibt der Fehler, bitte den Admin informieren.";
describe("R7 · rien de nu", () => {
  for (const roh of ["undefined", "null", "[object Object]", "NaN", " undefined "])
    it(`« ${roh} » seul`, () => { expect(k(roh)).toBe(ALLG); });
  it("derrière un Kopf allemand", () => {
    expect(k("Speichern fehlgeschlagen: undefined")).toBe("Speichern fehlgeschlagen — " + ALLG);
    expect(k("Löschen fehlgeschlagen: [object Object]")).toBe("Löschen fehlgeschlagen — " + ALLG);
  });
  it("témoin : un OBJET sans message reste ce qu'il était (contrat de sendeFehlerText, module chat)", () => {
    expect(k({})).toBe("[object Object]");
    expect(k({ message: undefined, code: "X" })).toBe("[object Object]");
  });
  for (const roh of ["Database error saving new user", "Unexpected failure, please check server logs for more information", "An error occurred while processing this request",
    "Request has been terminated", "No rows returned for this request", "upstream connect error or disconnect/reset before headers"])
    it(`anglais technique « ${roh.slice(0, 40)} »`, () => {
      const t = k(roh);
      expect(t).not.toBe(roh);
      expect(t).toMatch(/[äöüß]|bitte/);
    });
  it("témoins : allemand, succès et mots isolés intacts", () => {
    for (const s of ["Gespeichert", "OK", "Upload OK", "Export: 3 of 5", "Push to Talk aktiv", "Null Stunden erfasst", "Login erfolgreich", "Team for you", "No-Show gemeldet",
      "Kein Eintrag", "E-Mail gesendet an office@example.org", "Request-ID 4711 kopiert", "New Work GmbH gespeichert", "undefinierter Zustand behoben", "Notiz an den Sakra (was genau korrigieren?)"]) expect(k(s)).toBe(s);
  });
});
