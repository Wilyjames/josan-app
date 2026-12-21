// ST-14 (train 42) · moitié Statistik — `leerstand:eine_regel`.
// Sans Zuordnung ni Belegung : AUS = le regard historique (loyer entier sur le
// chantier de la fiche) ; EIN = Leerstand, comme l'Übersicht. L'id ne bouge pas.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kostenAusUnterkunft, LEERSTAND_EINE_REGEL_SCHALTER } from "../../modules/statistik/sammler.js";

const HAUS = { id: "u1", name: "WG Test", baustelle: "Baustelle A",
  kostenMonat: 1200, vertragsBeginn: "2026-06-01", belegungen: [], zahlungen: [] };
const lauf = () => kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-08" });

describe("ST-14 · Statistik · une seule règle pour la maison vide", () => {
  afterEach(() => _readFromFuerBank(null));

  it("la clé est celle de l'Übersicht", () => {
    expect(LEERSTAND_EINE_REGEL_SCHALTER).toBe("leerstand:eine_regel");
  });

  it("AUS : rien ne change (chantier de la fiche, écart nommé)", () => {
    _readFromFuerBank(null);
    const k = lauf();
    expect(k.map((x) => x.id)).toEqual(["unterkunft:u1:2026-06", "unterkunft:u1:2026-07", "unterkunft:u1:2026-08"]);
    expect(k[0].bezeichnung).toBe("Unterkunft WG Test · 2026-06");
    expect(k[0].betrag).toBe(1200);
    expect(k[0].baustelle).toBe("Baustelle A");
    expect(k[0].leerstandLautUebersicht).toBe(true);
    expect("leerstand" in k[0]).toBe(false);
    expect("heimatBaustelle" in k[0]).toBe(false);
  });

  it("EIN : Leerstand, aucun chantier, jamais réparti, id inchangée", () => {
    _readFromFuerBank({ [LEERSTAND_EINE_REGEL_SCHALTER]: "an" });
    const k = lauf();
    expect(k.map((x) => x.id)).toEqual(["unterkunft:u1:2026-06", "unterkunft:u1:2026-07", "unterkunft:u1:2026-08"]);
    expect(k[0].bezeichnung).toBe("Leerstand WG Test · 2026-06");
    expect(k[0].betrag).toBe(1200);
    expect(k[0].baustelle).toBe(null);
    expect(k[0].leerstand).toBe(true);
    expect(k[0].wirkung).toBe("nicht_umlegen");
    expect(k[0].heimatBaustelle).toBe("Baustelle A");
    expect("leerstandLautUebersicht" in k[0]).toBe(false);
  });

  it("EIN : une maison occupée ne change pas", () => {
    _readFromFuerBank({ [LEERSTAND_EINE_REGEL_SCHALTER]: "an" });
    const voll = { ...HAUS, belegungen: [{ id: "b1", maId: "m1", von: "2026-06-01", bis: "2026-06-30" }] };
    const ein = kostenAusUnterkunft({ unterkuenfte: [voll] }, { bisMonat: "2026-06" });
    _readFromFuerBank(null);
    const aus = kostenAusUnterkunft({ unterkuenfte: [voll] }, { bisMonat: "2026-06" });
    expect(ein).toEqual(aus);
  });
});
