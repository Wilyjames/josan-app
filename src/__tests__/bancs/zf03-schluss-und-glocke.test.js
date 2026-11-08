// ZF-03 · clôture (B.zf01, 06.11.2026). Données inventées.
// Un décompte vu par les trois regards redevient à voir quand l'Ist a été corrigé APRÈS lui.
import { describe, it, expect } from "vitest";
import { ungeseheneAbrechnungen, doppelwert } from "../../modules/zeitbefund/abrechnung.js";

const gesehenVon = { chefin: { von: "GF", ts: "2026-11-04T10:00:00Z" }, teamleiter: { von: "TL", ts: "2026-11-04T10:00:00Z" }, master: { von: "Ad", ts: "2026-11-04T10:00:00Z" } };
const abr = { id: "k1", art: "abrechnung", feld: "abrechnung", kategorie: "sonstiges", text: "wie Ist",
  minuten: 450, vorschlagMinuten: 450, akteur: "Lohn", rolle: "lohn", ts: "2026-11-04T09:00:00Z", version: 1, gesehenVon };
const zb = (ist) => ({ id: "zb1", tag: "2026-11-03", person: { name: "Anna Muster" },
  plan: { von: "07:00", bis: "15:00", netto: 450 }, ist, korrekturen: [abr] });

describe("ZF-03 · clôture après correction de l'Ist", () => {
  it("vu par les trois, Ist inchangé : la clôture se tait", () => {
    expect(ungeseheneAbrechnungen([zb({ von: "07:00", bis: "15:00", abgleich: "ok", quelle: { wann: "2026-11-03T15:05:00Z" } })])).toEqual([]);
  });
  it("vu par les trois, Ist corrigé APRÈS le décompte : la clôture le relève", () => {
    const l = ungeseheneAbrechnungen([zb({ von: "07:00", bis: "19:00", abgleich: "ok", quelle: { wann: "2026-11-05T08:00:00Z" } })]);
    expect(l.length).toBe(1);
    expect(l[0].istNachAbrechnung).toBe(true);
    expect(l[0].vorschlagSeitAbrechnung).toBe(210);
  });
  it("Ist différent mais saisi AVANT le décompte : déjà vu, la clôture se tait", () => {
    expect(ungeseheneAbrechnungen([zb({ von: "07:00", bis: "19:00", abgleich: "ok", quelle: { wann: "2026-11-03T20:00:00Z" } })])).toEqual([]);
  });
  it("doppelwert : sans décompte, pas de drapeau", () => {
    const d = doppelwert({ tag: "2026-11-03", plan: { von: "07:00", bis: "15:00", netto: 450 }, ist: { von: "07:00", bis: "19:00", abgleich: "ok" }, korrekturen: [] });
    expect(d.vorschlagGeaendert).toBe(false);
    expect(d.vorschlagSeitAbrechnung).toBe(0);
  });
});
