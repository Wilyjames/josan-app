// S2 26.12.2026 (COORD : die Wahrheit der Zahlen) — jede Zahl, die Wily sagt, ist die seines Schirms, im laufenden und im letzten Monat. Gemessen in der App mit scripts/josan-handeln-1223/geld-schirm.mjs --alle-zahlen ; hier steht, was dabei falsch war.
import { beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, fragenFirmaSetzen, KARTE } from "../wily-1224/_lies1225.js"; import { zieleFein } from "../../lib/assistent/wissen/fragen/zielFein1226.js"; import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { lohnMonatWunsch, lohnMonatWuenschen, wilyMonat } from "../../modules/lohn/monatWunsch1223.js"; import { zielWuenschen } from "../../lib/navigation/zielWunsch1226.js"; import { alltagWeg } from "../../lib/assistent/alltagWeg1226.js";
beforeAll(async () => { const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); });
const NOV = { zeit: { genannt: "monat", monat: "2026-11", monate: ["2026-11"], heute: "2026-12-16" } };
describe("die Wahrheit der Zahlen", () => {
  it("die Frage geht zu der Zahl, nach der gefragt ist", () => {
    for (const [d, q, id] of [["chefin", "Wie viele Urlaubstage hatte Arvid Brachfeld im November?", "pers-f34"], ["chefin", "Wie viel Vorschuss wurde im November ausgezahlt?", "lohn-f26"], ["lohn", "was wurde im Dezember an Vorschuss ausgezahlt", "lohn-f26"], ["kraftstoff", "Wie viele Tankbelege sind im Dezember eingegangen?", "fuel-f10"], ["chefin", "Wie viel Umsatz hat Kunde Eins im Dezember gebracht?", "wi-f35"], ["statistiker", "Was hat Musterstadt Gbf im November gekostet?", "wi-f35"], ["chefin", "Wie viele Projekte laufen gerade?", "pro-f11"]]) expect(lies(q, d).ziel, `${d}: ${q}`).toBe(id);
    expect(lies("wie viel vorschuss ist noch offen", "chefin").ziel).toBe("lohn-f15"); expect(lies("wie viele urlaubstage hat arvid noch", "chefin").ziel).toBe("pers-f5");
    expect(alltagWeg("Wie viele Unfälle gab es im Dezember?", { drole: "chefin", orte: [], personen: [] })).toBe("⇢wi-f36 Wie viele Unfälle gab es im dezember?"); expect(lies("wie viele arbeitsunfälle gab es im dezember", "chefin").ziel).toBe("qm-f10");
  });
  it("Kunde mit Monat : die Zahl des Kunden, nie die der ganzen Firma", () => { const r = lies("Wie viel Umsatz hat Kunde Eins im Dezember gebracht?", "chefin"); expect(r.text).toContain("Kunde Eins, Dezember 2026: 12.000,00 €"); });
  it("die Kunden kommen auch aus der Kundenkartei und aus dem Plan", () => { expect(woerterDerWelt({ data: { stammdaten: { kundenStammdaten: [{ name: "Kunde Vier" }, { name: "Kunde" }] }, weeks: [{ blocks: [{ titles: ["Testdorf"], days: [{ kunde: "Kunde Fünf" }, null] }] }] } }).kunden).toEqual(["Kunde Vier", "Kunde Fünf"]); });
  it("Stunden eines laufenden Monats : bis heute, und daneben die Zahl von « Monat & Statistik »", () => { const r = lies("Wie viele Stunden wurden im Dezember gearbeitet?", "chefin"); expect(r.voll).toMatch(/bis heute.*Unter „Monat & Statistik“ zählt der ganze Monat: [\d.,]+ Stunden in \d+ Schichten/su); });
  it("« Zur Quelle » öffnet den Monat der Antwort", () => {
    expect(zieleFein("lohn-f30", { kopf: "November 2026: 1 €", ziel: { view: "lohnmonat" } }, NOV, []).ziel).toEqual({ view: "lohnmonat", zeit: { periode: "monat", anker: "2026-11-15" } });
    expect(zieleFein("pers-f32", { kopf: "x", ziel: { view: "abwesenheiten" } }, { ...NOV, person: "Alba Testmann" }, []).ziel).toEqual({ view: "abwesenheiten", monat: "2026-11", name: "Alba Testmann" });
    lohnMonatWuenschen(null); zielWuenschen({ view: "lohnmonat", zeit: { periode: "monat", anker: "2026-11-15" } }); expect(lohnMonatWunsch()).toBe("2026-11"); expect(wilyMonat("monat")).toBeNull(); zielWuenschen(null); expect(lohnMonatWunsch()).toBeNull();
  });
});
