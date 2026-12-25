// Z0 · 25.12.2026 : l'examen de 573 phrases. « Im Plan ausführen » passe aussi par la garde ; « keinen Ersatz », « X statt Y », « Austritt », « letzte Woche » ; « mach nei » n'est pas une deuxième demande.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { _readFromFuerBank } = await import("../../data/backendFlag.js"); _readFromFuerBank({ "josan:zwilling_eins_1223": "an" });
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
it("S5 25.12 : der Plan bekommt den Satz selbst, und eine Karte mit einem Halt sagt schon, was fehlt", () => {
  const s = "Kopiere Testdorf BÜ Montag, den 28.12. auf Samstag, den 02.01."; expect(l(s, plan(s, "Tag kopieren"), "master")).toBe(null);
  for (const [q, k] of [[s, "Tag kopieren"], ["Plane Testdorf BÜ vom 28.12. bis 30.12. von 7 bis 15 Uhr mit einer SA und zwei SI", "Baustelle planen"]]) { const b = bueroBefehl(q, { welt, jetzt, kontext: { drole: "master" } }); expect(b && b.titel).toBe("Im Plan ausführen"); expect(l(q, b, "master"), k).toBe(null); }   // die echte Karte : sie schreibt den Tag für den Plan um
  expect(l("kopiere testdorf auf samstag", plan("Kopiere den Tag auf Samstag", "Tag kopieren"), "master").art).toBe("ort");
  const halt = { ...karte("Audit-Probe", []), buero: { id: "audit" }, pruefungen: [{ art: "halt", stand: "offen", text: "Die Akten sind nicht gelesen." }] }; expect(l("Starte die Audit-Probe für Testdorf BÜ", halt, "master")).toBe(null); expect(l("Starte die Audit-Probe für Testdorf BÜ", { ...halt, pruefungen: [] }, "master").art).toBe("ort");
});
it("die richtige Karte bleibt", () => {
  expect(l("cleo kommt montag nicht, brauche ersatz", plan("Such einen Ersatz für Cleo Musterfeld am 28.12.2026", "Ersatz suchen"))).toBe(null);
  expect(l(["Kopiere die Woche auf die folgende", "die woche einfach nochmal so"], plan("Kopiere die Woche auf die folgende", "Woche kopieren"))).toBe(null);
  expect(l("Lösch Dario Beispiel", karte("Person entfernen", [["Person", "Dario Beispiel"]]), "verwaltung")).toBe(null);
  expect(l("plane kira und oda am dienstag in testdorf ein", karte("Im Plan einplanen", [["Person", "Kira Vorlage und Oda Skizze"], ["Baustelle", "Testdorf BÜ"], ["Di 29.12.2026", "06:00-14:00"]]))).toBe(null);
});
it("« mach nei » ist keine zweite Bitte", () => expect(zweiBitten("dem Linus sei Urlaub isch ok, mach nei", { welt, jetzt, kontext: { drole: "chefin" }, ordre: () => true, kennt: () => true })).toBe(null));
