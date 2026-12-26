// « Wer ist da? » : auch wer den Plan selbst nachliest (Wilys Ersatz und Tausch ohne geöffneten Wochenplan, die Meldungen der Stadt), bekommt das Wort der Einsatzleitung.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const gesehen = vi.hoisted(() => ({ stand: null }));
vi.mock("../../planenSmart/planung/richter.js", () => ({ richterBauen: ({ stand }) => { gesehen.stand = stand; return {}; } }));
vi.mock("../../../lib/v2Zufuhr.js", () => ({ v2ZusatzLaden: async () => null }));
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _werDaLeeren, werDaSetzen } from "../../../lib/verfuegbarkeit/wirksam1226.js";
import { _appStandLeeren, appStandMelden } from "../../v2/anschluss/appStand.js";
import { richterHolen } from "../../planenSmart/planung/laden.js";
import { _lesenLeeren, frischLesen, standJetzt } from "../../planspiel1215/host/plan1222/ville-propagation/lesen.js";
const TAG = "2026-12-30", roh = () => ({ weeks: [{ tag: "w", monday: "2026-12-28T00:00:00.000Z", blocks: [] }], sd: { mitarbeiter: [{ id: "a", name: "Alba Probe" }] }, verf: { a: { [TAG]: "ja" } }, antraege: [], qualis: [] });
const nicht = () => werDaSetzen({ zeilen: [{ ma_id: "a", woche: "2026-12-28", stand: "nicht", tage: null }], geprueft: [] }), leer = () => { _werDaLeeren(); _appStandLeeren(); _lesenLeeren(); };
const an = (x) => schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", ...(x ? { "plan:verfuegbarkeit_woche_1226": "an" } : {}) }));
describe("selbst nachgelesen, und das Wort der Einsatzleitung gilt trotzdem", () => {
  beforeEach(leer); afterEach(() => { leer(); schalterLeserSetzen(null); });
  it("Wily, Ersatz und Tausch ohne geöffneten Wochenplan", async () => {
    an(true); await richterHolen({ ersatz: roh() }); expect(gesehen.stand.verf.a[TAG]).toBe("ja");
    nicht(); await richterHolen({ ersatz: roh() }); expect(gesehen.stand.verf.a[TAG]).toBe("nein");
    an(false); await richterHolen({ ersatz: roh() }); expect(gesehen.stand.verf.a[TAG]).toBe("ja");
  });
  it("die Meldungen der Stadt, nach einer frischen Lesung", async () => {
    an(true); appStandMelden(roh()); nicht(); expect(await frischLesen({ laden: async () => ({ v2WocheLaden: async () => roh() }) })).toBe(true);
    expect(standJetzt().verf.a[TAG]).toBe("nein"); expect(standJetzt()).toBe(standJetzt());
    werDaSetzen({ zeilen: [], geprueft: [] }); expect(standJetzt().verf.a[TAG]).toBe("ja");
  });
});
