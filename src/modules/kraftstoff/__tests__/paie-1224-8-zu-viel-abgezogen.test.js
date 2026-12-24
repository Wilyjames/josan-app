// 24.12.2026 · Lohn-Lektüre, Fehler 8 : 100 € Vorschuss, Beleg falsch mit 8,41 € geprüft, 91,59 € vom Lohn abgezogen. Danach
// der Beleg richtig mit 84,10 € : 75,69 € stehen im Plus, und der Lohn erfuhr nichts.
import { describe, it, expect } from "vitest";
import { kraftstoffRepository as ks } from "../repository.js";
import { KF, S, glocke, lohnSumme, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

const ID = "ks-abzug-zu-viel:ma-x:7569";
async function bisZumAbzug(teile) {
  const { tx } = await vorschuss({ betrag: 100 });
  const b = (await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 84.1 })).beleg.id;
  const teil = teile ? (await S()).belege[0].teile[0].id : null;
  const pruefen = async (betragFinal) => (teile ? ks.belegTeilPruefen({ belegId: b, teilId: teil, betragFinal, ...KF }) : ks.belegPruefen({ belegId: b, betragFinal, ...KF }));
  await pruefen(8.41); if (teile) await ks.belegAbschliessen({ belegId: b, ...KF });
  const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
  await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" });
  await ks.pruefungWiederOeffnen({ belegId: b, grund: "84,10 statt 8,41", ...KF });
  return { tx, b, pruefen };
}

describe("Beleg nach dem Lohnabzug korrigiert : der Lohn bekommt eine Glocke", () => {
  for (const teile of [false, true]) {
    it(teile ? "Beleg mit Teilen" : "einfacher Beleg", async () => {
      weltNeu(teile ? { "kraftstoff:mehrere_belege_1201": "an" } : {});
      const { pruefen } = await bisZumAbzug(teile);
      expect(await glocke(ID)).toBe(null);
      await pruefen(84.1);
      expect(await saldo()).toBe(75.69);
      expect(await glocke(ID)).toMatchObject({ an: "dispo:lohn", prioritaet: "wichtig" });
      expect((await glocke(ID)).text).toMatch(/75,69 €.*91,59 €.*Von selbst passiert nichts/);
      expect(await lohnSumme(), "kein Geld bewegt").toBe(91.59);
    });
  }
  it("Beleg nachgereicht : dieselbe Glocke", async () => {
    weltNeu();
    const { tx } = await vorschuss({ betrag: 100 });
    await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 8.41 });
    const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
    await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" });
    await ks.belegErgaenzen({ transaktionId: tx, dateiId: "f2", belegBetrag: 75.69 }, "Test Person");
    expect(await glocke(ID)).not.toBe(null);
  });
  it("Konto nicht im Plus : keine Glocke", async () => {
    weltNeu();
    const { tx } = await vorschuss({ betrag: 100 });
    const b = (await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 })).beleg.id;
    await ks.belegPruefen({ belegId: b, betragFinal: 60, ...KF });
    expect(await saldo()).toBe(-40);
    expect(await glocke("ks-abzug-zu-viel:ma-x:2000")).toBe(null);
  });
});
