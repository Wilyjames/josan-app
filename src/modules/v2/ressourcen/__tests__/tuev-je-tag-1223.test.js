// Le TÜV jugé jour par jour (clé fix:v2_tuev_je_tag_1223, livrée AUS). Données inventées, vraie règle de l'app.
import { describe, it, expect, afterEach } from "vitest";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { fahrzeugAus } from "../../../planspiel1215/host/plan1222/simkern/lage.js";
import { TUEV_JE_TAG_SCHALTER } from "../tuevJeTag1223.js";
import { berlinMinuten, plusTage } from "../../kern/zeit.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const AN = { [TUEV_JE_TAG_SCHALTER]: "an" }, karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const wagen = (id, tuevBis) => ({ id, kennzeichen: `XX-${id}`, status: "verfuegbar", sitze: 5, tuevBis });
const welt = (fahrzeuge, von = "2026-12-21", bis = "2026-12-27") => anschlussLesen({ weeks: [], fuhrpark: { fahrzeuge, zuordnungen: [] } },
  { von, bis, werkzeuge: { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze } }).welt.fahrzeug;
const seg = (tag, v = "06:00", b = "14:00") => ({ von: berlinMinuten(tag, v), bis: berlinMinuten(b < v ? plusTage(tag, 1) : tag, b) });
const urteil = (F, s) => fahrzeugePruefen({ bedarfe: [{ engagementId: "E", baustelle: "A", segment: s, personen: 1, fahrer: [{ personId: "p", fuehrerschein: "gueltig" }], personIds: ["p"], geschuetzt: false }], fahrzeuge: F.fahrzeuge }).verdikte[0];
const frei = (F, s) => { const v = urteil(F, s), a = fahrzeugAus(F, F.fahrzeuge[0].id, s); expect(a).toBe(v.zustand === "nicht_moeglich"); return !a; };

describe("TÜV jour par jour", () => {
  it("éteinte, absente ou illisible : gesperrt toute la semaine, sortie identique", () => {
    const aus = [{}, { [TUEV_JE_TAG_SCHALTER]: "aus" }, { [TUEV_JE_TAG_SCHALTER]: "ein" }, null].map((k) => { karte(k); return welt([wagen("107", "2026-12-25")]); });
    for (const F of aus) { expect(F).toEqual(aus[0]); expect(F.fahrzeuge[0].eigenschaften.sperre).toMatch(/TÜV/); expect(F.fahrzeuge[0].eigenschaften).not.toHaveProperty("sperreAb"); expect(frei(F, seg("2026-12-24"))).toBe(false); }
  });
  it("allumée : TÜV bis 25.12. → le véhicule sert le 24 et le 25, plus le 26 ; le motif reste le TÜV", () => {
    karte(AN); const F = welt([wagen("107", "2026-12-25")]);
    expect(["2026-12-21", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"].map((t) => frei(F, seg(t)))).toEqual([true, true, true, false, false]);
    expect(JSON.stringify(urteil(F, seg("2026-12-26")).gruende)).toMatch(/TÜV abgelaufen/);
  });
  it("allumée : la nuit qui dépasse le dernier jour est refusée, celle qui finit à minuit passe", () => {
    karte(AN); const F = welt([wagen("107", "2026-12-25")]);
    expect(frei(F, seg("2026-12-25", "22:00", "06:00"))).toBe(false); expect(frei(F, seg("2026-12-24", "22:00", "06:00"))).toBe(true);
    expect(frei(F, { von: berlinMinuten("2026-12-25", "16:00"), bis: berlinMinuten("2026-12-26", "00:00") })).toBe(true);
  });
  it("allumée : dernier jour de l'horizon encore utilisable ; déjà passé au premier jour = gesperrt ; valable après, ou sans date = inchangé", () => {
    const l = [wagen("a", "2026-12-27"), wagen("b", "2026-12-20"), wagen("c", "2027-05-01"), wagen("d", null)];
    karte({}); const vorher = welt(l); karte(AN); const F = welt(l);
    expect(frei({ ...F, fahrzeuge: [F.fahrzeuge[0]] }, seg("2026-12-27"))).toBe(true); expect(frei({ ...vorher, fahrzeuge: [vorher.fahrzeuge[0]] }, seg("2026-12-27"))).toBe(false);
    expect(F.fahrzeuge.slice(1)).toEqual(vorher.fahrzeuge.slice(1));
  });
  it("allumée : le changement d'heure ne décale pas le jour", () => {
    karte(AN); const F = welt([wagen("x", "2027-03-28")], "2027-03-26", "2027-04-01");
    expect(["2027-03-27", "2027-03-28", "2027-03-29"].map((t) => frei(F, seg(t)))).toEqual([true, true, false]);
  });
});
