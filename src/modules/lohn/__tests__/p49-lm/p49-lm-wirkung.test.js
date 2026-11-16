// P1 P49 (14.11.2026, train 42) — les Lohn-Einstellungen dans les lignes LM
// (lohn.js, lnAbgleich.js, logic.js, mindestGrund.js ; porteur M3.app37).
// AUS (défaut) : chaque lecture rend la constante du gel, même avec des versions posées.
// EIN : A5/A11 (lnAbgleichAb), A6 (Ausfall), A14 (plancher et Grund), A15 (LN-VMA).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lohnEinstellungenAnwenden } from "../../../../lib/lohnEinstellungenWirkung.js";
import { lnAbgleichAb } from "../../../../lib/lnAbgleich.js";
import { ausfallZuschlagAltRecht, vmaRegelAm, LN_VMA, MINDEST_TAG_MINUTEN } from "../../../../lib/lohn.js";
import { mindestGrundPflicht } from "../../mindestGrund.js";

const AN = () => schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein" }));
const AUS = () => schalterLeserSetzen(() => ({}));
const V = (schluessel, wert, gueltigAb = "2026-11") => ({ schluessel, wert, gueltigAb, ts: "2026-11-14T10:00:00Z" });
const ALLE = [V("stichtag.zuschlagBasisAb", "2027-02-01"), V("stichtag.pauseZuschlagAb", "2027-03-01"),
  V("stichtag.ausfallOhneZuschlaegeAb", "2026-12-01"), V("mindest.tagMinuten", 420, "2026-12"),
  V("vma.ln.satz", 7, "2026-12"), V("vma.ln.schwelle", 9, "2026-12")];
const lese = () => ({
  basis: lnAbgleichAb({}, "zuschlagBasisAb"), pause: lnAbgleichAb({}, "pauseZuschlagAb"),
  ausfall: ausfallZuschlagAltRecht(new Date(2026, 10, 5)),
  grund: mindestGrundPflicht({ tag: "2026-12-10", minuten: 450 }),
  vma: (({ satz, schwelle }) => ({ satz, schwelle }))(vmaRegelAm({}, new Date(2026, 11, 10))),
});

afterEach(() => { lohnEinstellungenAnwenden([]); schalterLeserSetzen(null); });

describe("P49 · lignes LM", () => {
  it("AUS : les valeurs du gel, versions posées ou non ; EIN sans version : idem", () => {
    AUS(); const gel = lese(); expect(gel.grund).toBe(true); expect(gel.ausfall).toBe(false);   // témoins : sans réglage, 450 min demandent un Grund ; 05.11 tombe sous la règle du 01.10
    lohnEinstellungenAnwenden(ALLE); expect(lese()).toEqual(gel);
    AN(); lohnEinstellungenAnwenden([]); expect(lese()).toEqual(gel);
  });
  it("EIN : Stichtage A5/A11 (dernière version, avant sd), A6", () => {
    AN(); lohnEinstellungenAnwenden(ALLE);
    expect(lnAbgleichAb({ zuschlagBasisAb: "2026-05-01" }, "zuschlagBasisAb")).toBe("2027-02-01");
    expect(lnAbgleichAb({}, "pauseZuschlagAb")).toBe("2027-03-01");
    expect(ausfallZuschlagAltRecht(new Date(2026, 10, 5))).toBe(true);    // 05.11 < 01.12 réglé
    expect(ausfallZuschlagAltRecht(new Date(2026, 11, 5))).toBe(false);
  });
  it("EIN : A14 le plancher du Grund suit le réglage du mois ; A15 LN-VMA au jour", () => {
    AN(); lohnEinstellungenAnwenden(ALLE);
    expect(mindestGrundPflicht({ tag: "2026-12-10", minuten: 450 })).toBe(false);   // 450 ≥ 420
    expect(MINDEST_TAG_MINUTEN).toBe(480);
    const r = vmaRegelAm({}, new Date(2026, 11, 10));
    expect(r.lnAbgleich).toBe(true); expect(r.satz).toBe(7); expect(r.schwelle).toBe(9);
    const nov = vmaRegelAm({}, new Date(2026, 10, 10));
    expect(nov.lnAbgleich).toBe(true); expect(nov.satz).toBe(LN_VMA.satz); expect(nov.schwelle).toBe(LN_VMA.schwelle);
  });
});
