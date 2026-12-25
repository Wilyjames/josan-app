import { describe, it, expect, vi } from "vitest";
// MA-3 (25.12.2026) — Der Teamleiter spricht wie am Gleis. Namen erfunden.
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => ({ "josan:zwilling_eins_1223": "an" }), schalterAn: (k) => k === "josan:zwilling_eins_1223" }));
import { teamleiterSatz, krankSatz } from "../../modules/assistent/voll1224/teamleiter1225.js"; import { notfallJetzt } from "../../modules/assistent/unterwegsUnfall.js"; import { maTreu } from "../../modules/assistent/voll1224/maMundart1225.js";
describe("kurze Sätze des Teamleiters", () => {
  it.each([
    ["absperrung ist umgefallen", "Weise dem Qualitätsmanagement eine Aufgabe zu: Absperrung ist umgefallen"],
    ["absperrung fehlt an gleis 3", "Weise dem Qualitätsmanagement eine Aufgabe zu: Absperrung fehlt an gleis 3"], ["funkgerät kaputt", "Das Funkgerät ist kaputt"], ["lampe geht nicht", "Die Lampe ist kaputt"], ["reifen platt beim kombi 4", "Weise dem Fuhrpark eine Aufgabe zu: Reifen platt beim kombi 4"],
    ["Schreib der Einsatzleitung: Der Kunde will nicht unterschreiben", "Weise der Einsatzleitung eine Aufgabe zu: Der Kunde will nicht unterschreiben"], ["max kommt nicht, ersatz finden", "Wer kann für Max einspringen?"],
    ["arvid war gestern bis 18 uhr da", "Weise der Einsatzleitung eine Aufgabe zu: Arvid war gestern bis 18 uhr da, bitte die Stunden prüfen"],
  ])("%s", (a, b) => expect(teamleiterSatz(a, new Date("2026-12-25T09:00:00Z"))).toBe(b.startsWith("Weise ") ? `${b}, bis 25.12.2026` : b));
  it("Feierabend meldet jeder selbst", () => expect(teamleiterSatz("bin mit dem team fertig feierabend").kopf).toContain("jeder selbst"));
  it.each(["wer ist krank", "Max ist krank", "wer fehlt heute", "Schreib Max: Komm bitte früher", "Wie viele Leute sind krank?", "Absperrung bestellen", "kabel fehlt", "Kombi 4 ist repariert, Reifen neu", "Das Funkgerät ist kaputt", "zeig mir den plan"])("bleibt : %s", (q) => expect(teamleiterSatz(q)).toBe(null));
});
describe("ein Mensch oder ein Ding", () => {
  it.each(["max ist von der leiter gefallen", "Max ist gestürzt", "Eva Probe hat sich in die Hand geschnitten", "Arvid hat sich in die hand geschnitten", "kollege liegt unter der absperrung, umgefallen", "hab strom schlag gekriegt", "ich bin vom gerüst gefallen"])("112 : %s", (q) => expect(notfallJetzt(q)).toBe(true));
  it.each(["Melde eine Abweichung: Die Absperrung ist umgefallen", "die leiter ist umgefallen", "die app ist abgestürzt", "das handy ist ins gleis gefallen", "der preis ist gefallen", "die ruhezeit ist verletzt", "niemand ist verletzt", "max ist in den urlaub gefahren", "Max ist zu spät gekommen", "Mir gefallen die Pläne"])("kein Notfall : %s", (q) => expect(notfallJetzt(q)).toBe(false));
  it("eine App, die abstürzt, ist kein Unfall", () => { expect(maTreu("Es gab einen Unfall", "die app ist abgestürzt")).toBe("Schreib der Disposition: Die app ist abgestürzt"); expect(maTreu("Es gab einen Unfall", "wypadek")).toBe("Es gab einen Unfall"); });
});
describe("krank im Büro : die Verwaltung erfährt es wirklich", () => {
  it.each([["ich bin krank", "Ich bin krank"], ["bin ab morgen krank", "Ich bin ab morgen krank"], ["Ich melde mich krank bis Freitag", "Ich bin bis Freitag krank"], ["krank ab montag", "Ich bin ab montag krank"], ["Melde mich ab morgen krank", "Ich bin ab morgen krank"], ["ich bin vom 28.12. bis 30.12. krank", "Ich bin vom 28.12. bis 30.12. krank"]])("%s", (a, b) => {
    expect(krankSatz(a, "teamleiter")).toBe(`Frag die Verwaltung: ${b}. Könnt ihr es eintragen?`); expect(krankSatz(a, "verwaltung")).toBe(`Frag die Geschäftsführung: ${b}. Könnt ihr es eintragen?`); });
  it.each(["wer ist krank", "Max ist krank", "bin ich krank gemeldet?", "ich bin nicht mehr krank", "Trag Max krank ein", "Krankmeldungen", "ich bin wieder da"])("bleibt: %s", (q) => expect(krankSatz(q, "teamleiter")).toBeNull());
});
