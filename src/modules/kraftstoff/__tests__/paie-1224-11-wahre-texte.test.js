// 24.12.2026 · Lohn-Lektüre, Fehler 11 : drei Sätze sagten etwas Falsches. Nach einem Teilabzug standen noch 25 € Schuld am
// Konto, die Glocken sagten « wieder ausgeglichen » und « Konto auf 0 » ; und der Schirm sagte « im Lohn dieses Monats »,
// auch wenn die Lohnzeile im nächsten Monat steht.
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository as ks, FUELREQ_KEY } from "../repository.js";
import { KF, MONAT, S, fordern, glocke, lohnFrei, monatPlus, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

beforeEach(() => weltNeu());
const text = async (id) => ((await glocke(id)) || {}).text;
async function abzug({ spaeterMehrSchuld }) {
  const { tx } = await vorschuss();
  await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 });
  const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
  if (spaeterMehrSchuld) { const s = await sGet(FUELREQ_KEY, null); await sSet(FUELREQ_KEY, { ...s, bewegungen: [...s.bewegungen, { id: "bw-neu", maId: "ma-x", betrag: -25, grund: "korrektur", createdAt: new Date().toISOString() }] }); }
  await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" });
  return v.id;
}

describe("Texte sagen den wirklichen Stand", () => {
  it("Rest am Konto : beide Glocken nennen ihn", async () => {
    const id = await abzug({ spaeterMehrSchuld: true });
    expect(await saldo()).toBe(-25);
    const ma = await text("ks-lohnabzug-ma:" + id), kf = await text("ks-lohnabzug-kf:" + id);
    expect(ma).toMatch(/noch 25,00 € offen/); expect(ma).not.toMatch(/ausgeglichen/);
    expect(kf).toMatch(/noch 25,00 € offen/); expect(kf).not.toMatch(/auf 0/);
  });
  it("Konto leer : die Sätze von gestern", async () => {
    const id = await abzug({});
    expect(await text("ks-lohnabzug-ma:" + id)).toMatch(/Dein Kraftstoff-Konto ist wieder ausgeglichen\.$/);
    expect(await text("ks-lohnabzug-kf:" + id)).toMatch(/abgezogen — Konto auf 0\.$/);
  });
  it("die Quittung nennt den Monat der Lohnzeile, gespeichert wird er nicht", async () => {
    const { a } = await vorschuss(); const rz = await fordern(a); await lohnFrei(MONAT);
    const r = await ks.rueckzahlungErledigen({ id: rz.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    expect(r.lohnMonat).toBe(monatPlus(MONAT, 1));
    expect((await S()).rueckzahlungen[0]).not.toHaveProperty("lohnMonat");
    const schirm = fs.readFileSync("src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx", "utf8");
    expect(schirm).not.toMatch(/Im Lohn dieses Monats abgezogen/);
  });
});
