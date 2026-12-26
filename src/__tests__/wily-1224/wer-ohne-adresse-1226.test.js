// CSS-BUERO 26.12.2026 : « Seit 25.12.2026: 3 Änderungen von p-rolle-chefin@… » : Wily nennt den Menschen, nie die Adresse der Anmeldung. Erfundene Welt.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const L = [
  { ts: "2026-12-15T08:00:00Z", domaene: "plan", aktion: "schicht_geaendert", ref: "KW 51", akteur: "anna.beispiel@example.invalid" },
  { ts: "2026-12-15T09:00:00Z", domaene: "plan", aktion: "schicht_geaendert", ref: "KW 51", akteur: { email: "dispo@example.invalid" } },
  { ts: "2026-12-15T10:00:00Z", domaene: "plan", aktion: "schicht_geaendert", ref: "KW 51", akteur: "Anna Beispiel" },
];
const mit = () => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "verlauf" ? { wert: L, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
const frage = (t, drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster" } }, mit()).antwort;
describe("Wer hat geändert : ein Name, nie eine Adresse", () => {
  it("die Antwort und jede Zeile : keine Adresse ; Name und Adresse desselben Menschen zählen einmal", () => {
    const a = frage("⇢dok-f3 gestern"), t = JSON.stringify(a);
    expect(t).not.toContain("@"); expect(a.kopf).toMatch(/3 Änderungen von /); expect(a.kopf).toContain("Anna Beispiel"); expect(a.kopf.match(/Anna Beispiel/g)).toHaveLength(1); expect(a.kopf).toContain("Gemeinsames Konto");
  });
  it("der Zustand des Systems zählt Menschen, nicht Schreibweisen", () => {
    expect(frage("⇢sys-f2 gestern", "master").kopf).toMatch(/3 Änderungen von 2 Personen/);
  });
});
