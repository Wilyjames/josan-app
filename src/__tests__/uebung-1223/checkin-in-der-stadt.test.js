// C2-UEBUNG 23.12.2026 (audit 11.6), 08:05 : deux personnes « vor Ort » au téléphone, la ville disait « Einsatz : kommt noch ».
import { afterEach, describe, expect, it, vi } from "vitest";
import { vorOrtSicht } from "../../modules/planspielFassung/direkt/form/vorOrt.js";
import { teil } from "../../modules/planspielFassung/direkt/teile/checkin.js";
import { kontextNeu } from "../../modules/planspielFassung/direkt/kontext.js";
import * as SG from "../../lib/storage.js";

const HEUTE = "2027-01-12", W = "11.01-17.01.27";
const schicht = (o = {}) => ({ id: "schicht:2027-01-11:6-1", art: "schicht", zustand: "ok", name: "Übungsheim", unter: "12.01.2027, 08:00–16:00", links: ["baustelle:x", "mitarbeiter:p1", "mitarbeiter:p2"], weg: [{ name: "Bestätigung", text: "erledigt", zustand: "ja" }, { name: "Einsatz", text: "kommt noch", zustand: "offen" }], ...o });
const text = (o, da, uhr) => vorOrtSicht(da, { heute: HEUTE, uhr }).liste([o])[0].weg.at(-1);
const beide = [`${W}:6:1:p1`, `${W}:6:1:p2`];
afterEach(() => vi.restoreAllMocks());

describe("Check-in in der Stadt", () => {
  it("vor Beginn, während der Schicht, ohne Meldung, nicht gelesen", () => {
    expect(text(schicht(), beide, "07:56")).toEqual({ name: "Einsatz", text: "vor Ort gemeldet: 2 von 2", zustand: "offen" });
    expect(text(schicht(), [beide[0]], "08:05").text).toBe("läuft, vor Ort gemeldet: 1 von 2"); expect(text(schicht(), [], "08:05").text).toBe("läuft, vor Ort gemeldet: 0 von 2");
    expect(text(schicht(), null, "08:05").text).toBe("läuft"); expect(text(schicht(), [], "07:00").text).toBe("kommt noch");
    expect(text(schicht({ id: "schicht:6-1", unter: "Dienstag, 12.01.2027", fuenf: { geplant: "08:00–16:00 Uhr" }, weg: [{ name: "Durchgeführt", text: "heute" }] }), beide, "12:00").text).toBe("läuft, vor Ort gemeldet: 2 von 2");
  });
  it("anderer Tag, andere Schicht, andere Woche, schon festgestellt: unverändert", () => {
    for (const o of [schicht({ id: "schicht:6-2", unter: "13.01.2027, 08:00–16:00" }), schicht({ weg: [{ name: "Einsatz", text: "erledigt", zustand: "ja" }] })]) expect(vorOrtSicht(beide, { heute: HEUTE, uhr: "08:05" }).liste([o])[0]).toBe(o);
    expect(text(schicht(), ["04.01-10.01.27:6:1:p1", `${W}:5:1:p1`], "07:56").text).toBe("kommt noch");
    const h = { objekte: [schicht()] }; expect(vorOrtSicht(null, { heute: HEUTE, uhr: "05:00" }).haus(h)).toBe(h);
  });
  it("liest nur die Kennungen, mit dem Recht beider Ansichten; gefallen ist nicht leer", async () => {
    const lies = vi.spyOn(SG, "sGetStand"), lauf = async (profil) => (await teil.rechne(kontextNeu({ sb: {}, jetzt: Date.parse("2027-01-12T07:00:00Z"), profil }))).CHECKIN;
    const welt = (o) => lies.mockImplementation(async (k) => ({ wert: null, gefallen: null, ...(o[k] || {}) })), A = "state:sonstige_antraege", N = "state:anwesen", S = { "app:stammdaten": { wert: { mitarbeiter: [{ id: "p1", name: "Kira Vorlage" }, { id: "p2", name: "Mila Modellmann" }, { id: "x1", name: "Dora Doppelt" }, { id: "x2", name: "Dora Doppelt" }] } } };
    welt({ ...S, [A]: { wert: { checkins: [{ zuweisungRef: beide[1], am: "x", minuten: 12, stufe: "spaet" }] } } }); expect(await lauf("einsatzleiter")).toEqual({ da: [beide[1]], grund: null });
    welt(S); expect(await lauf("einsatzleiter")).toEqual({ da: [], grund: null });
    // « Vor Ort » du Plan (state:anwesen) compte autant ; « unterwegs », « abwesend » et un nom double ne comptent pas ; deux gestes de la même personne = une fois
    welt({ ...S, [A]: { wert: { checkins: [{ zuweisungRef: beide[1] }] } }, [N]: { wert: { [`${W}_6_1_0`]: { st: "vorort", name: "Kira Vorlage" }, [`${W}_6_1_1`]: { st: "feierabend", name: "Mila Modellmann" }, [`${W}_6_2_0`]: { st: "unterwegs", name: "Kira Vorlage" }, [`${W}_6_2_1`]: { st: "abwesend", name: "Mila Modellmann" }, [`${W}_6_3_0`]: { st: "vorort", name: "Dora Doppelt" } } } });
    expect(await lauf("einsatzleiter")).toEqual({ da: beide, grund: null });
    for (const k of [A, N]) { welt({ ...S, [k]: { wert: null, gefallen: "netz" } }); expect(await lauf("einsatzleiter")).toEqual({ da: null, grund: "nicht gelesen" }); }
    lies.mockClear(); for (const p of ["gibtesnicht", "verwaltung"]) expect((await lauf(p)).da).toBe(null); expect(lies).not.toHaveBeenCalled();
  });
});
