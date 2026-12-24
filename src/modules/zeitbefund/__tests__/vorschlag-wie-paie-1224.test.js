// Poste « ohne Pause » (06:00-18:00 P0) : la paie compte 720 min, l'écran proposait 660 et la file annonçait un écart de -60 min.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, kasten, woche, lohnMinuten, schirm, TAG, MO } from "./_welt1224.js";
import { sSet } from "../../../lib/storage.js";
import { doppelwert, istAbweichungFuerLohn, vorschlagVon } from "../abrechnung.js";

const ADA = { name: "Ada Erfunden", maId: "ma-ada" };
const zeile = async (uhr, ist = {}) => {
  const w = woche(kasten([ADA], uhr));
  await sSet("state:ist", { [TAG + "_0_0_0"]: { von: "06:00", bis: "18:00", st: "ok", maId: ADA.maId, ...ist } });
  return { zb: (await schirm(w))[0], paie: (await lohnMinuten(w))[0][2] };
};
const mitAbr = (zb, vorschlagMinuten) => doppelwert({ ...zb, tag: MO, abrechnung: undefined, korrekturen: [{ id: "a", art: "abrechnung", minuten: 700, vorschlagMinuten, ts: "2026-12-08T08:00:00Z" }] });
beforeEach(() => weltNeu({ "zeit:lohn_pause_deklariert_1122": "an" })); afterEach(weltZu);

describe("le Vorschlag de l'écran est ce que la paie compte", () => {
  it.each([["06:00-18:00 P0", {}, 720], ["06:00-18:00 ohne Pause", {}, 720], ["06:00-18:00", {}, 660], ["06:00-18:00", { pause: 90 }, 630]])("%s %o", async (uhr, ist, soll) => {
    const { zb, paie } = await zeile(uhr, ist);
    expect(paie).toBe(soll); expect(vorschlagVon(zb).minuten).toBe(soll);
    expect(istAbweichungFuerLohn([zb], { toleranz: 15 }).map((x) => x.minuten)).toEqual(ist.pause ? [-30] : []);
  });
  it("un décompte déjà enregistré avec l'ancien nombre ne devient pas « geändert »", async () => {
    const { zb } = await zeile("06:00-18:00 P0");
    expect(mitAbr(zb, 660)).toMatchObject({ vorschlagGeaendert: false, vorschlagSeitAbrechnung: 0, abweichung: { minuten: 40 }, massgeblich: { minuten: 700 } });
    expect(mitAbr(zb, 720).vorschlagGeaendert).toBe(false);
    expect(mitAbr(zb, 600)).toMatchObject({ vorschlagGeaendert: true, vorschlagSeitAbrechnung: 120 });
  });
});
