// S5 · 24.12.2026 — « Schreib allen … » : toute la maison, avec les noms avant le « Ja » ; et un montant dit sans « € ».
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { anHaus } from "../../lib/assistent/kolonneSatz1224.js"; import { gruppeAusSatz, GRUPPE } from "../../modules/assistent/handelnEmpfaenger.js"; import { pseudonymisieren, zuruecksetzen } from "../../lib/ki/pseudonym.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { _readFromFuerBank } from "../../data/backendFlag.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const K = { "josan:zwilling_eins_1223": "an", "josan:voll_handeln_1213": "an" };
describe("an alle", () => {
  beforeAll(() => { schalterLeserSetzen(() => K); _readFromFuerBank(K); }); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
  it.each([["Schreib allen: Frohe Weihnachten", "Frohe Weihnachten", false], ["Schick allen Mitarbeitern eine Nachricht: Morgen ist zu", "Morgen ist zu", true], ["Sag allen, dass das Büro morgen zu ist", "dass das Büro morgen zu ist", false], ["Schick allen eine Nachricht: Frohe Weihnachten.", "Frohe Weihnachten.", false]])("« %s »", (q, text, ganz) => { expect(anHaus(q)).toEqual({ text, ganz }); expect(gruppeAusSatz(q, {})).toBe(GRUPPE.ALLE); });
  it.each(["Schreib allen in Musterstadt: Treffpunkt ist Tor Nord", "Schreib allen im Haus Übungsblick, dass ab 22 Uhr Ruhe ist", "Schick allen ihre Lohnabrechnung", "Erinnere alle, die noch nicht bestätigt haben", "Schreib dem Team: Danke", "Schick Max eine Nachricht: Sag allen Bescheid"])("pas toute la maison : « %s »", (q) => expect(anHaus(q)).toBe(null));
  const w = { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] } } }, lies = (q, drole) => unterwegs(q, { welt: w, kontext: { drole, person: { name: "Beispiel Ben" } }, faden: [], ordre: () => false, kennt: () => false, jetzt: new Date("2026-12-24T12:00:00Z") });
  it("la Geschäftsführung écrit à tous ; chez qui mène une équipe, « allen » reste l'équipe", () => { expect(lies("Schreib allen, dass das Büro morgen zu ist", "chefin").satz).toMatch(/^Schick allen eine Nachricht: Das Büro ist morgen zu\.?$/u); expect((lies("Schreib allen, dass das Büro morgen zu ist", "teamleiter") || {}).satz).toBeUndefined(); });
});
describe("montant sans « € »", () => {
  it("« ab januar 19,50 » part en jeton et revient en euros ; heures et kilomètres restent", () => { const r = pseudonymisieren("cleo kriegt ab januar 19,50"); expect(r.text).toBe("cleo kriegt ab januar ⟦G1⟧"); expect(zuruecksetzen(r.text, r.karte)).toBe("cleo kriegt ab januar 19,50 €"); for (const s of ["7,25 Stunden", "12,50 km gefahren", "um 5,30 Uhr"]) expect(pseudonymisieren(s).text).toBe(s); });
});
