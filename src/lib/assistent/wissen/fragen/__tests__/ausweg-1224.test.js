import { describe, expect, it } from "vitest";
import { ausweg } from "../ausweg1224.js"; import { darfFrage, ALLE_FRAGEN } from "../index.js"; import { LESER } from "../leser/index.js"; import { zweiZeiten } from "../leser/abfrage1224.js"; import { themaZiel } from "../../../themaWahl1224.js";
const darf = (p) => (id) => darfFrage(id, { drole: p });
describe("Vor dem Nein ein erlaubtes Thema (S1, 24.12.)", () => {
  it("dieselbe Frage, ein erlaubtes Thema ; nie eine Person, nie « ohne », nie der Lohn", () => {
    expect(ausweg({ id: "unt-f10" }, "was geben wir fur unterkunfte aus im monat", darf("statistiker"))).toBe("wi-f12");
    expect(ausweg({ id: "koo-f4" }, "was kann ich freigeben", darf("lohn"))).toBe("sm-f5");
    expect(ausweg({ id: "pro-f5", baustelle: "Probeheim Strecke" }, "wie lange lauft probeheim noch", darf("einsatzleiter"))).toBe("plan-f47");
    expect(ausweg({ id: "fuel-f4", person: "Max Muster" }, "was hat max muster gekostet", darf("statistiker"))).toBe(null);
    expect(ausweg({ id: "fuel-f4" }, "kosten fuhrpark ohne tanken", darf("statistiker"))).toBe(null);
    expect(ausweg({ id: "lohn-f30", baustelle: "Probeheim Strecke" }, "wie viel lohn kostet uns probeheim", darf("statistiker"))).toBe(null);
  });
  it("Verspätungen : dasselbe Recht wie « Vor Ort »", () => { for (const p of ["lohn", "statistiker", "material", "qm", "einsatzleiter", "chefin"]) expect(darfFrage("plan-f46", { drole: p }), p).toBe(darfFrage("plan-f22", { drole: p })); });
  it("keine Nummer steht zweimal im Katalog, sonst löscht ein Lot das andere (wi-f34 am 24.12.)", () => { const ids = ALLE_FRAGEN.map((e) => e.id); expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]); expect(LESER["wi-f34"].titel).toBe("Kosten und Gewinn im Zeitraum"); expect(LESER["wi-f21"].titel).toBe("Rentabilität"); });
  it("zwei Zeiten nebeneinander, die laufende bis gestern", () => {
    const x = (roh, monate = []) => ({ heute: "2026-12-24", f: { roh, zeit: { monate } } });
    expect(zweiZeiten(x("Vergleich die Stunden von Oktober und November", ["2026-10", "2026-11"])).map((z) => z.wort)).toEqual(["Oktober 2026", "November 2026"]);
    expect(zweiZeiten(x("Wie viele Stunden mehr als letzten Monat?")).map((z) => [z.von, z.bis])).toEqual([["2026-11-01", "2026-11-30"], ["2026-12-01", "2026-12-23"]]);
    expect(zweiZeiten(x("mehr als letzte Woche?")).map((z) => [z.von, z.bis])).toEqual([["2026-12-14", "2026-12-20"], ["2026-12-21", "2026-12-23"]]);
    expect(zweiZeiten(x("Wer hat mehr als 40 Stunden?"))).toBe(null);
  });
  it("neue Sätze treffen ihr Thema", () => {
    const S = [["statistiker", "Wie viel Geld steht noch aus?", "wi-f30"], ["lnb", "Welche Rechnungen sind über 30 Tage offen?", "wi-f30"], ["lnb", "Kann ich Probeheim abrechnen?", "ln-f12"], ["lohn", "Hat Max ihr Geld bekommen?", "lohn-f16"], ["fuhrpark", "Ist Kombi 4 gerade vergeben?", "fz-f20"], ["kraftstoff", "Wie viel hat Kombi 4 im Dezember verbraucht?", "fuel-f20"], ["einsatzleiter", "Wo brauchen wir im Januar noch Leute?", "plan-f6"], ["fuhrpark", "Wo ist der Verbandkasten abgelaufen?", "koo-f7"], ["chefin", "Was hat KW 50 gekostet?", null]];
    for (const [p, t, id] of S) { const z = themaZiel(t, { drole: p, woerter: { personen: ["Max Muster"], baustellen: ["Probeheim Strecke"], kunden: [] } }); if (id) expect((z || "").split(" ")[0], t).toBe(`⇢${id}`); else expect((z || ""), t).not.toMatch(/^⇢fz-/); }
  });
});
