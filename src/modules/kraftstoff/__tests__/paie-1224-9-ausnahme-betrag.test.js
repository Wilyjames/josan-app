// 24.12.2026 · Lohn-Lektüre, Fehler 9 : 50 € freigegeben, Beleg 40 €, 10 € schon als Schuld am Konto. Die Ausnahme schrieb
// 50 € ; nach « Ausnahme zurücknehmen » waren 50 + 10 = 60 € offen.
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffAusnahme, kraftstoffRepository as ks } from "../repository.js";
import { KF, S, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

beforeEach(() => weltNeu({ "kraftstoff:rueckzahlung_ausnahme": "ein" }));

describe("Ausnahme : nur der Rest, der nicht schon am Konto steht", () => {
  it("40 statt 50, auch nach dem Zurücknehmen", async () => {
    const { a, tx } = await vorschuss();
    await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 });
    expect(await saldo()).toBe(-10);
    const aus = await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: "war dort", ...KF });
    expect(aus.betrag).toBe(40);
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ id: aus.id, grund: "Irrtum", ...KF });
    expect((await S()).rueckzahlungen[0]).toMatchObject({ status: "offen", betrag: 40 });
  });
  it("alles steht schon am Konto : Absage mit Grund", async () => {
    const { a, tx } = await vorschuss();
    await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 0 });
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: "war dort", ...KF })).rejects.toThrow(/schon ganz auf dem Kraftstoff-Konto/);
  });
  it("ohne Beleg wie gestern", async () => {
    const { a } = await vorschuss();
    expect((await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: "war dort", ...KF })).betrag).toBe(50);
  });
});
