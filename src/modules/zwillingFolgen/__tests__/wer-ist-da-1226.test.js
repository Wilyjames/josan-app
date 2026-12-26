import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _werDaLeeren, werDaSetzen } from "../../../lib/verfuegbarkeit/wirksam1226.js";
import { frischVergessen, standHeute } from "../rechnen.js";
const mo = "2026-12-28", woche = { tag: "w", monday: `${mo}T00:00:00.000Z`, blocks: [] }, roh = { weeks: [woche], sd: { mitarbeiter: [{ id: "a", name: "Alba Probe" }] }, verf: { a: { "2026-12-30": "ja" } } };
const lesen = () => standHeute({ appStand: () => roh }, async () => ({ weeks: [woche], sd: roh.sd, verf: { ...roh.verf } }), { imPlan: () => false });
describe("Ersatzsuche außerhalb des Wochenplans : das Wort der Einsatzleitung gilt", () => {
  afterEach(() => { schalterLeserSetzen(null); _werDaLeeren(); frischVergessen(); });
  it("« Nicht verfügbar » steht auch über der frisch gelesenen Karte ; zurückgenommen : wie vorher", async () => {
    schalterLeserSetzen(() => ({ "plan:verfuegbarkeit_woche_1226": "an" })); werDaSetzen({ zeilen: [{ ma_id: "a", woche: mo, stand: "nicht", tage: null }], geprueft: [] });
    expect((await lesen()).verf.a["2026-12-30"]).toBe("nein"); werDaSetzen({ zeilen: [], geprueft: [] }); expect((await lesen()).verf.a["2026-12-30"]).toBe("ja");
  });
  it("Schlüssel aus : die gelesene Karte, unverändert", async () => { werDaSetzen({ zeilen: [{ ma_id: "a", woche: mo, stand: "nicht", tage: null }], geprueft: [] }); expect((await lesen()).verf).toEqual(roh.verf); });
});
