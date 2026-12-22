// C2-KONZEPT-RESTE P6c (concept 5.4) — une copie de Kasten ou de semaine garde l'origine. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { blockMitNeuenSids, wocheMitNeuenSids, KOPIE_URSPRUNG_SCHALTER } from "../schichtId.js";
import { markenNormalisieren } from "../tagMarken.js";
import { packWeek, unpackWeek } from "../woche.js";

const an = (v) => schalterLeserSetzen(() => ({ [KOPIE_URSPRUNG_SCHALTER]: v }));
afterEach(() => schalterLeserSetzen(null));
const block = () => ({ titles: ["Nord"], days: [{ sid: "s1-abc-1-xy", uhrzeit: "07:00-15:00", kunde: "K" }, { sid: "s1-leer-2-xy" }, { sid: "s0-deadbeef", anr: "A-1", marken: { ohneMaterial: true } }, null] });

describe("fix:plan_kopie_ursprung_1222", () => {
  it("AUS (absente, autre valeur) : mêmes champs qu'hier, aucune marque", () => {
    for (const v of [undefined, "aus", "pilot"]) { an(v); const k = blockMitNeuenSids(block());
      expect(k.days.map((d) => d && { ...d, sid: 0 })).toEqual(block().days.map((d) => d && { ...d, sid: 0 })); }
  });
  it("AN : sid neuf et origine sur les jours planifiés ; jour vide sans marque ; l'original n'est pas touché", () => {
    an("an"); const o = block(), k = wocheMitNeuenSids({ tag: "T", blocks: [o, null] }).blocks[0];
    expect(k.days[0].sid).not.toBe("s1-abc-1-xy");
    expect(k.days[0].marken).toEqual({ ursprungSid: "s1-abc-1-xy" });
    expect(k.days[1].marken).toBeUndefined();
    expect(k.days[2].marken).toEqual({ ohneMaterial: true, ursprungSid: "s0-deadbeef" });
    expect(o).toEqual(block());
    const kk = blockMitNeuenSids(k); expect(kk.days[0].marken.ursprungSid).toBe(k.days[0].sid);   // copie d'une copie : l'origine directe
  });
  it("une valeur qui n'est pas un sid ne passe pas", () => {
    for (const x of ["", "abc", "s1-<b>", 7, null]) expect(markenNormalisieren({ ursprungSid: x })).toBe(null);
  });
  it("aller-retour du magasin : l'origine survit", () => {
    an("an"); const k = blockMitNeuenSids(block());
    const w = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ ...k, days: Array.from({ length: 7 }, (_, d) => k.days[d] || {}), titles: ["Nord", "", "", "", "", "", ""], pers: [] }] };
    const zurueck = unpackWeek(JSON.parse(JSON.stringify(packWeek(w))));
    expect(zurueck.blocks[0].days[0].marken).toEqual({ ursprungSid: "s1-abc-1-xy" });
  });
});
