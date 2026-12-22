// C2-PLAN-QUELLEN 1222 — R23 (fix:planspiel_quellen_alter_1222) : l'âge d'une source se voit. Données inventées.
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { quelleBewerten } from "../../../../../v2/zeit/zeitachse.js";
import { quellenAus } from "../../../../lesen/zeit1221.js";
import { lesungenAus } from "../../../zeitKonzept1221.js";
import { QUELLEN_ALTER_SCHALTER, alterTakt, lesungenMitAlter } from "../alter.js";

const ALT = "2026-11-01T08:00:00.000Z", q = { leitstand: { weeks: [] }, baustellenNamenAm: ALT };
const AN = { [QUELLEN_ALTER_SCHALTER]: "an", "concept:v2_maxalter_1219": "an" };
afterEach(() => schalterLeserSetzen(null));
const erste = () => quellenAus(lesungenAus(q, "2026-12-22"), { bewerten: quelleBewerten, gelesenAm: "01.11.2026" });

describe("R23", () => {
  it("AUS : la même liste, « gelesen » comme hier", () => {
    schalterLeserSetzen(() => ({}));
    const l = [{ name: "wochenplan", gelesen: true }]; expect(lesungenMitAlter(l, q)).toBe(l); expect(alterTakt()).toBe(0);
    expect(erste().eintraege[0]).toMatchObject({ zustand: "gelesen", stand: "01.11.2026" });
  });
  it("AN : six semaines → « veraltet », avec l'heure ; plus « alle aktuell »", () => {
    schalterLeserSetzen(() => AN);
    const r = erste(); expect(r.eintraege[0]).toMatchObject({ zustand: "veraltet", stand: "01.11.2026, 09:00 Uhr" });
    expect(r.gesamt).toMatchObject({ frisch: false }); expect(r.gesamt.text).toMatch(/Wochenplan/);
  });
  it("lu à l'instant → « gelesen » ; sans durée décidée : l'heure, jamais « veraltet »", () => {
    const jetzt = Date.parse("2026-12-22T10:00:00Z"), o = { an: () => true, jetzt, tabelle: { Wochenplan: 1440 }, stadt: [] };
    const z = (am, name = "wochenplan") => quellenAus(lesungenMitAlter([{ name, titel: "x", gelesen: true }], { baustellenNamenAm: am }, o), { bewerten: quelleBewerten }).eintraege[0];
    expect(z("2026-12-22T09:59:00Z").zustand).toBe("gelesen"); expect(z("2026-12-21T09:59:00Z").zustand).toBe("veraltet");
    expect(z(ALT, "ln")).toMatchObject({ zustand: "gelesen", stand: "01.11.2026, 09:00 Uhr" });
  });
  it("une partie gardée porte SON heure ; heure inconnue : « nicht gelesen », pas celle d'aujourd'hui", () => {
    const o = (am) => ({ an: () => true, jetzt: Date.parse("2026-12-22T10:00:00Z"), tabelle: { Wochenplan: 1440 }, stadt: [{ quelle: "leitstand", gelesenAm: "2026-12-22T09:59:00Z", teile: [{ teil: "weeks", gelesenAm: am }] }] });
    const z = (am) => quellenAus(lesungenMitAlter([{ name: "wochenplan", gelesen: true }], {}, o(am)), { bewerten: quelleBewerten }).eintraege[0];
    expect(z(ALT).zustand).toBe("veraltet"); expect(z(null).stand).toBe("nicht gelesen");
  });
});
