// FZ-09 (T41, C6b) — sous AUS (Standard, aucun "an" dans read_from) le comportement est celui d'hier :
// ni cloche du Handweg « Fahrten », ni refus « plus de places que de sièges ». Les cas EIN sont dans
// k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js et k3-fg-ma-k14-9b-plaetze-deckel.test.js.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, FAHRG_KEY, FG_HANDFAHRTEN_MA_SCHALTER, FG_PLAETZE_DECKEL_SCHALTER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const TAG = "2026-11-20";
const FLOTTE = [{ id: "fz-1", kennzeichen: "M-MU 1", typ: "auto", sitze: 4 }];
const FAHRT = () => ({ id: "F-1", datum: TAG, baustelle: "Muster Süd", zielOrt: "Muster Süd", abfahrtOrt: "Hof Muster",
  abfahrtZeit: "05:30", fahrzeugId: "privat", fahrerId: "ma-f", fahrerName: "Fritz Muster", plaetze: 3,
  mitfahrer: [], ts: "2026-10-30T10:00:00Z" });
const DATEN = (x = {}) => ({ datum: TAG, baustelle: "Muster Nord", abfahrtZeit: "05:30", fahrerName: "Fritz Muster", fahrzeugId: "fz-1", fahrzeuge: FLOTTE, ...x });
const glocken = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.an === "ma:" + id);

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  _readFromFuerBank(null);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  await sSet(FAHRG_KEY, { fahrten: [FAHRT()] });
});

describe("FZ-09 · Schalter AUS = hier", () => {
  it("les clés", () => {
    expect(FG_HANDFAHRTEN_MA_SCHALTER).toBe("fahrgemeinschaft:handfahrten_ma");
    expect(FG_PLAETZE_DECKEL_SCHALTER).toBe("fahrgemeinschaft:plaetze_deckel");
  });
  it("AUS : monter puis descendre ne sonne chez personne", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Max Muster" }, "EL");
    await fahrgemeinschaftRepository.aussteigen("F-1", "ma-m", "EL");
    expect((await glocken("ma-m")).length).toBe(0);
    expect((await glocken("ma-f")).length).toBe(0);
  });
  it("AUS : 6 places dans une voiture de 4 sièges passent comme hier", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(DATEN({ plaetze: 6 }), "EL");
    expect(f.plaetze).toBe(6);
    expect(((await sGet(FAHRG_KEY, {})).fahrten || []).length).toBe(2);
  });
});
