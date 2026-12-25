// Z0 · 25.12.2026 : l'examen de 573 phrases. « Im Plan ausführen » passe aussi par la garde ; « keinen Ersatz », « X statt Y », « Austritt », « letzte Woche » ; « mach nei » n'est pas une deuxième demande.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { kartenLuecke } = await import("../../modules/assistent/voll1224/kartenWache.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js");
const L = ["Cleo Musterfeld", "Linus Tannreich", "Kira Vorlage", "Oda Skizze", "Dario Beispiel", "Enno Sandmark"].map((name, i) => ({ id: `m${i}`, name })), welt = { data: { stammdaten: { mitarbeiter: L }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: ["Testdorf BÜ"] }] }] } }, jetzt = new Date("2026-12-24T22:30:00+01:00");
const plan = (satz, was) => ({ titel: "Im Plan ausführen", schirm: "plan", auftrag: { id: "oeffnen", titel: "Im Plan ausführen", schritte: [{ porte: "planSatz", args: { satz, ja: true }, text: "Im Plan ausführen" }] }, entwurf: { art: "plan-satz", zeilen: [["Was", was], ["Satz", satz]] }, pruefungen: [] });
const karte = (titel, zeilen) => ({ titel, auftrag: { id: "x", titel, schritte: [{ porte: "x", args: {}, text: titel }] }, entwurf: { art: "buero", zeilen }, pruefungen: [] });
const l = (s, b, drole = "einsatzleiter") => kartenLuecke([].concat(s), b, { welt, jetzt, kontext: { drole } });
it("die Karte täte das Gegenteil oder mehr", () => {
  expect(l(["Fülle die offenen Posten", "dem Linus sei Urlaub isch ok, mach nei"], plan("Fülle die offenen Posten", "Offene Posten füllen"), "chefin")).toBeTruthy();
  expect(l("cleo fällt am montag weg, brauchen keinen ersatz", plan("Such einen Ersatz für Cleo Musterfeld am 28.12.2026", "Ersatz suchen")).wege[0].frage).toBe("Nimm Cleo Musterfeld am 28.12.2026 aus dem Plan");
  expect(l("nimm lieber kira als oda am dienstag in testdorf", karte("Im Plan einplanen", [["Person", "Kira Vorlage und Oda Skizze"], ["Baustelle", "Testdorf BÜ"], ["Di 29.12.2026", "Kira Vorlage, 06:00-14:00"]])).wege[0].frage).toBe("Ersetze Oda Skizze am 29.12.2026 durch Kira Vorlage");
  expect(l("dario hört auf ende januar, mach austritt", karte("Person entfernen", [["Person", "Dario Beispiel"], ["Austritt", "31.01.2027"]]), "verwaltung").text).toMatch(/Austritt/u);
  expect(l("fordere die fehlenden stunden von letzter woche an", karte("Ist-Zeiten anfordern", [["Woche", "KW 51, KW 52"]]), "lohn").art).toBe("tag");
});
it("die richtige Karte bleibt", () => {
  expect(l("cleo kommt montag nicht, brauche ersatz", plan("Such einen Ersatz für Cleo Musterfeld am 28.12.2026", "Ersatz suchen"))).toBe(null);
  expect(l(["Kopiere die Woche auf die folgende", "die woche einfach nochmal so"], plan("Kopiere die Woche auf die folgende", "Woche kopieren"))).toBe(null);
  expect(l("Lösch Dario Beispiel", karte("Person entfernen", [["Person", "Dario Beispiel"]]), "verwaltung")).toBe(null);
  expect(l("plane kira und oda am dienstag in testdorf ein", karte("Im Plan einplanen", [["Person", "Kira Vorlage und Oda Skizze"], ["Baustelle", "Testdorf BÜ"], ["Di 29.12.2026", "06:00-14:00"]]))).toBe(null);
});
it("« mach nei » ist keine zweite Bitte", () => expect(zweiBitten("dem Linus sei Urlaub isch ok, mach nei", { welt, jetzt, kontext: { drole: "chefin" }, ordre: () => true, kennt: () => true })).toBe(null));
