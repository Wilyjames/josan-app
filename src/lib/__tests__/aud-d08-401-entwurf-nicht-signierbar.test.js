// ============================================================
//  04.11.2026 · AUD-D08-401 (Business-Audit) — un LNW « Entwurf », jamais
//  libéré ni envoyé, se signait. La garde `nicht_freigegeben` existe et se
//  mesure ici ; elle s'allume par `LNW_UNTERSCHRIFT_NUR_FREIGEGEBEN`
//  (VORSCHLAG : la décision du 02.10 et Wortlaut 516 la contredisent).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";
import { normKunde, LNW_INFRAGO } from "../kunden.js";
import { lnwEntwurf, lnwPerioden } from "../lnw.js";
import { neuesDokument, D_FREIGABE, DOKUMENT_REFUS } from "../dokument/objekt.js";
import { zonenVon, darfZoneUnterschreiben, LNW_UNTERSCHRIFT_NUR_FREIGEGEBEN } from "../dokument/unterschrift.js";

beforeEach(() => { setPausenregel(PAUSE_DEF()); });
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Cem Muster" })];
function lnw(extra = {}) {
  const r = lnwEntwurf({ kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }), periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstrecke", anr: "A-401" } });
  const dok = { ...neuesDokument({ id: "lnw-401", ...r.entwurf, jetzt: "2026-10-07T08:00:00.000Z" }), ...extra };
  return { dok, zone: zonenVon(r.gabarit).find((z) => z.id === "sakra") };
}
const AN = { nurFreigegeben: true };

describe("AUD-D08-401 · un Leistungsnachweis non libéré ne se signe pas (garde allumée)", () => {
  it("l'interrupteur est éteint par défaut (VORSCHLAG) : comportement d'avant inchangé", () => {
    expect(LNW_UNTERSCHRIFT_NUR_FREIGEGEBEN).toBe(false);
    const { dok, zone } = lnw();
    expect(darfZoneUnterschreiben(zone, BERTA, dok, EINS())).toBeNull();
  });
  it("Entwurf sans libération → refus nommé « nicht_freigegeben », phrase allemande", () => {
    const { dok, zone } = lnw();
    const r = darfZoneUnterschreiben(zone, BERTA, dok, EINS(), AN);
    expect(r && r.code).toBe("nicht_freigegeben");
    expect(DOKUMENT_REFUS.nicht_freigegeben).toBe("Diese Fassung ist noch nicht zur Unterschrift freigegeben.");
  });
  it("libérée (cette version) ou envoyée → la Sakra signe", () => {
    const frei = lnw();
    const d1 = { ...frei.dok, entscheidungen: [{ art: D_FREIGABE, version: frei.dok.version, am: "2026-10-07T09:00:00Z", von: "LN-Manager", grund: "ok" }] };
    expect(darfZoneUnterschreiben(frei.zone, BERTA, d1, EINS(), AN)).toBeNull();
    const ges = lnw({ zustand: "gesendet" });
    expect(darfZoneUnterschreiben(ges.zone, BERTA, ges.dok, EINS(), AN)).toBeNull();
  });
});
