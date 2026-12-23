// Z4 23.12 — kein « nichts zu tun », solange die eigene Messung noch nicht vom Server zurück ist.
import { describe, it, expect, beforeEach } from "vitest";
import { lageEhrlich } from "../lageEhrlich.js";
import { morgenAusKompass } from "../morgenAbend.js";
import { abendBericht } from "../../../lib/assistent/abend.js";
import { eigenesFehltNoch, zustandAbonnieren, zustandBeobachten, zustandJetztMelden, zustandSetzen, zustandTorSetzen, _zustandZuruecksetzen } from "../../zwillingZustand/zustand.js";

const lage = (aufgaben = []) => ({ gelesen: true, kompass: { gelesen: true, aufgaben, stumm: [], vertagt: [] } });
const fakt = { id: "beleg_fehlt:1", regel: "beleg_fehlt", titel: "Beleg fehlt", schwere: "rot", daten: {}, inhaber: "chefin" };
const messen = () => zustandBeobachten({ gemessen: ["beleg_fehlt"], fakten: [fakt] }, { planen: () => 0 });

describe("leer ist erst « nichts », wenn alles zurück ist", () => {
  beforeEach(() => { _zustandZuruecksetzen(); zustandSetzen({ ich: ["chefin"], fakten: [] }); });
  it("nichts gemessen → dieselbe Lage, unverändert", () => { const l = lage(); expect(lageEhrlich(l)).toBe(l); });
  it("gemessen, am Server unbekannt → lädt ; zurück vom Server → wie immer", async () => {
    zustandTorSetzen(async () => ({})); messen();
    const e = lageEhrlich(lage());
    expect(e.kompass).toMatchObject({ gelesen: false, laedt: true });
    expect(morgenAusKompass("chefin", e.kompass)).toMatchObject({ gelesen: false, laedt: true, zuerst: null });
    const voll = lage([{ id: "a" }]); expect(lageEhrlich(voll)).toBe(voll);
    await zustandJetztMelden(); zustandSetzen({ ich: ["chefin"], fakten: [{ ...fakt, id: "kompass:beleg_fehlt:1" }] });
    expect(eigenesFehltNoch()).toBe(false);
  });
  it("die Meldung scheitert → « nicht gelesen », und der Schirm erfährt es", async () => {
    let rufe = 0; const weg = zustandAbonnieren(() => { rufe += 1; });
    zustandTorSetzen(async () => { throw new Error("weg"); }); messen(); await zustandJetztMelden(); weg();
    expect(rufe).toBeGreaterThan(0);
    expect(lageEhrlich(lage()).kompass).toMatchObject({ gelesen: false, laedt: false });
  });
  it("abends : offene Aufgaben → nie « Heute ist nichts offen geblieben. »", () => {
    const tag = (offen) => ({ gemessen: true, geplant: [], offen });
    expect(abendBericht([], tag([])).nichts).toBe(true);
    expect(abendBericht([], tag([{ frist: null }])).nichts).toBe(false);
  });
});

describe("die Kette : Fälle nicht gelesen ≠ nichts blockiert", () => {
  it("faelle null → keine Zahl, « Fälle nicht gelesen » ; [] → wie bisher", async () => {
    const { leitstandRechnen } = await import("../../zwillingRegler/leitstandPremium/modell.js");
    const k = (f) => leitstandRechnen({ weeks: [] }, f, "2026-12-23").kacheln.filter((x) => ["bedingungen", "ausnahmen"].includes(x.key)).map((x) => x.wert);
    expect(k(null)).toEqual([null, null]);
    expect(k([])).toEqual([0, 0]);
  });
});
