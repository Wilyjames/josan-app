// A3 (17.11.2026) · PROTECTION : une règle ÜZ posée comme Wochentag-Regel Mo–So (« falsch angelegt », zuschlagSaetze.js)
// ne devient pas la base de la version « Sonntag 50 % » et n'attire pas un second ÜZ. Clé lohn:ln_versionen_uez_schutz_1117 —
// AUS = l'injection d'avant. Le cas n'existe pas en production aujourd'hui. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF, LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER } from "../../lib/lohn.js";
import { uezAlsWochentag } from "../../modules/lohn/zuschlagSaetze.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const UEZ_TAG = { id: "z-ue", name: "Überstunden", proz: 25, typ: "tag", von: "", bis: "", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8104 };
const welt = (regeln) => normSd({ mitarbeiter: [{ id: "m1", name: "Probe Gamma", vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } },
  zuschlaege: { regeln, feiertage: [...ZUSCHLAG_DEF.feiertage] } });
const zu = (sd, tag, von, bis) => zuschlaegeFuer(sd, { von, bis, net: netMinutes(von, bis, tag) }, tag, 20);
const MI = "2026-11-11", SO = "2026-11-15";
const VORN = () => welt([UEZ_TAG, ...ZUSCHLAG_DEF.regeln]), HINTEN = () => welt([...ZUSCHLAG_DEF.regeln, UEZ_TAG]);
const bild = (sd) => JSON.stringify(sd.zuschlaege.regeln);

afterEach(() => lohnEntscheidSetzen(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER, null));

describe("A3 · versions LN-ABGLEICH × règle ÜZ-Wochentag Mo–So", () => {
  it("témoin : la maison nomme cette règle une règle ÜZ", () => { expect(uezAlsWochentag(UEZ_TAG)).toBe(true); });
  it("AN (a) : la règle ÜZ placée AVANT le Sonntagszuschlag n'est pas la base de la version Sonntag", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER, true);
    const lnSo = VORN().zuschlaege.regeln.find((r) => r.id === "ln-z-so");
    expect(lnSo ? lnSo.name : null).not.toBe("Überstunden");
    expect(zu(VORN(), MI, "06:00", "17:00").sum).toBeLessThanOrEqual(60);
  });
  it("AN (b) : la règle ÜZ placée APRÈS les règles standard n'attire pas un second ÜZ", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER, true);
    const sd = HINTEN();
    expect(sd.zuschlaege.regeln.some((r) => r.id === "ln-z-uez")).toBe(false);
    const z = zu(sd, MI, "06:00", "17:00");
    expect(z.list.map((x) => [x.name, x.h])).toEqual([["Überstunden", 10]]);
    expect(z.sum).toBeLessThanOrEqual(50);
  });
  it("AN : le dimanche garde son Sonntagszuschlag ; le monde standard (sans cette règle) ne bouge pas", () => {
    const standard = bild(welt([...ZUSCHLAG_DEF.regeln]));
    lohnEntscheidSetzen(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER, true);
    expect(bild(welt([...ZUSCHLAG_DEF.regeln]))).toBe(standard);
    expect(zu(VORN(), SO, "08:00", "16:00").list.some((x) => /Sonntag/.test(x.name))).toBe(true);
  });
  it("AN (motif précis, M5 18.11) : une règle « Übernachtungszuschlag » Tag Mo–So cochée reste PAYÉE et reste la base Sonntag, comme en AUS", () => {
    const UEB = { ...UEZ_TAG, id: "z-ueb", name: "Übernachtungszuschlag", proz: 10, lohnart: 8120 };
    const w = () => welt([UEB, ...ZUSCHLAG_DEF.regeln]);
    const aus = { bild: bild(w()), so: (w().zuschlaege.regeln.find((r) => r.id === "ln-z-so") || {}).name };
    expect(uezAlsWochentag(UEB)).toBe(false);
    lohnEntscheidSetzen(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER, true);
    expect(bild(w())).toBe(aus.bild);
    expect((w().zuschlaege.regeln.find((r) => r.id === "ln-z-so") || {}).name).toBe(aus.so);
    expect(aus.so).toBe("Übernachtungszuschlag");
    expect(zu(w(), MI, "08:00", "16:00").list.some((x) => x.name === "Übernachtungszuschlag")).toBe(true);
  });
  it("AUS (défaut) : comme avant — l'injection d'avant, à l'identique", () => {
    const vorn = VORN();
    expect((vorn.zuschlaege.regeln.find((r) => r.id === "ln-z-so") || {}).name).toBe("Überstunden");
    expect(HINTEN().zuschlaege.regeln.some((r) => r.id === "ln-z-uez")).toBe(true);
  });
});
