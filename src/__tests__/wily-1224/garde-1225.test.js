// S1 · 25.12.2026 : la garde « Diese Antwort sagt nichts zu … » se tait quand la réponse est bonne ou déjà honnête (145 avertissements lus un à un), et parle encore quand elle est à côté.
import { it, expect, vi } from "vitest"; vi.mock("../../supabase.js", () => ({ supabase: {} }));
const { antwortLuecke, antwortGewacht } = await import("../../modules/assistent/voll1224/antwortTraegt1225.js");
const { werteImSatz } = await import("../../modules/assistent/voll1224/werteImSatz1225.js");
const L = ["Enno Sandmark", "Kira Vorlage", "Cleo Musterfeld"].map((name, i) => ({ id: `m${i}`, name })), weeks = [{ monday: "2026-12-21", blocks: ["Musterstadt Gbf", "Modellingen Hbf"].map((t) => ({ titles: [t] })) }];
const o = { welt: { data: { stammdaten: { mitarbeiter: L }, weeks } }, jetzt: new Date("2026-12-25T10:00:00+01:00") };
it.each([
  ["Welche Adresse hat meine Baustelle?", "Heute ist deine Baustelle Musterstadt Gbf, Güterbahnhof Musterstadt."],
  ["Summe aller Stunden vom 01.11. bis 30.11.2026.", "01.11.2026 bis 30.11.2026: 1.897,5 Stunden in 253 Schichten."],
  ["Bus 5 ist fertig von Werkstatt?", "Den Stand der Firmenautos sehe ich hier nicht."],
])("bonne ou honnête, sans avertissement : %s", (q, a) => expect(antwortLuecke(q, a, o)).toBe(null));
it.each([
  ["Wie viel Umsatz hat Fwd dieses Jahr gebracht?", "Fwd, 2026: Es ist nichts eingetragen.", "Umsatz"],
  ["Um wie viel Uhr geht es in Modellingen los?", "Heute beginnt die Arbeit in Musterstadt Gbf um 07:00 Uhr.", "Modellingen Hbf"],
  ["Wer arbeitet am 28.12.2027?", "Am 28.12.2026 sind 11 Personen eingeplant.", "28.12."],
])("à côté, l'avertissement reste : %s", (q, a, was) => expect(antwortLuecke(q, a, o).was).toContain(was));
it("le propre nom de celui qui demande n'est pas un manque, celui d'un autre oui", () => {
  const f = () => ({ sprache: "de", saetze: [{ text: "Morgen hast du keine Schicht im Plan.", kopf: true }] }), k = { ...o, kontext: { person: { name: "Enno Sandmark" } } };
  const gut = f(); expect(antwortGewacht(gut, "Arbeite ich (Enno Sandmark) morgen?", k)).toBe(gut);
  expect(antwortGewacht(f(), "Arbeitet Kira Vorlage morgen?", k).saetze[0].text).toMatch(/„Kira“/u);
});
it("« 01.11. bis 30.11.2026 » : le début a l'année de la fin", () => {
  const t = (q) => werteImSatz(q, o).tageListe.map((x) => x.iso);
  expect(t("Stunden vom 01.11. bis 30.11.2026")).toEqual(["2026-11-01", "2026-11-30"]);
  expect(t("Urlaub vom 28.12. bis 03.01.2027")).toEqual(["2026-12-28", "2027-01-03"]);
});
it.each(["pause wird abgezogen auch wenn ich keine mache oder wie", "mein urlaub januar ist ja oder nein", "morgen ich arbeit oder frei"])("gefragt, keine Karte : %s", async (q) => {
  const { tafelSatz } = await import("../../modules/assistent/voll1224/auftragTafel1225.js"); expect(tafelSatz(q, { ...o, kontext: { drole: null, person: { name: "Enno Sandmark" } } })).toBeNull();
});
