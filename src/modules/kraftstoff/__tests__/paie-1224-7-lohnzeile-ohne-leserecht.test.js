// 24.12.2026 · Lohn-Lektüre, Fehler 7 : der Kraftstoff-Manager darf state:lohnfreigabe nicht lesen. « Mit Lohn aufgerechnet »
// buchte darum in den laufenden Monat, auch wenn der Lohn der Person schon freigegeben war.
import { describe, it, expect, beforeEach, vi } from "vitest";
let stand = "offen";
vi.mock("../lohnFreigabeStand1224.js", async (orig) => { const m = await orig();
  return { ...m, lohnzeileNeuSperre: async (...x) => (stand === "offen" ? null : m.lohnzeileNeuText(stand, x[2])) }; });
const { kraftstoffRepository: ks } = await import("../repository.js");
const { KF, MONAT, S, fordern, lohnFrei, lohnSumme, monatPlus, saldo, vorschuss, weltNeu } = await import("./paie-1224-helfer.js");

beforeEach(() => { weltNeu(); stand = "offen"; });
const rechnen = (id) => ks.rueckzahlungErledigen({ id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });

describe("neue Lohnzeile nur mit gelesener Freigabe", () => {
  it("kein Leserecht : Absage nennt das Lohnbüro, nichts geschrieben ; der genannte Weg endet beim Lohn", async () => {
    const { a, tx } = await vorschuss(); const rz = await fordern(a);
    stand = "verdeckt"; const vorher = JSON.stringify(await S());
    await expect(rechnen(rz.id)).rejects.toThrow(/fehlendes Geld.*Lohnbüro/);
    expect(JSON.stringify(await S())).toBe(vorher);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    await ks.rueckzahlungErledigen({ id: rz.id, art: "fehlendes Geld gebucht", ...KF });
    const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
    stand = "offen"; await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" });
    expect([await saldo(), await lohnSumme()]).toEqual([0, 50]);
  });
  it("Freigabe nicht gelesen : auch der Lohn bucht nicht ins Blaue", async () => {
    const { tx } = await vorschuss();
    await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 });
    const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
    stand = "ungelesen";
    await expect(ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" })).rejects.toThrow(/konnte nicht gelesen werden/);
    expect((await S()).lohnabzuege[0].status).toBe("vorgeschlagen");
  });
  it("gelesen und freigegeben : wie gestern der nächste Monat", async () => {
    const { a } = await vorschuss(); const rz = await fordern(a); await lohnFrei(MONAT);
    await rechnen(rz.id);
    expect((await S()).lohnabzuege[0].monat).toBe(monatPlus(MONAT, 1));
  });
});
