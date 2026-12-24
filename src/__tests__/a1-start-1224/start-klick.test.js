// A1 (24.12.2026) — sur la page de démarrage, le clic mène à la chose nommée : la bonne semaine, le bon Kasten, la bonne place. Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";
const karte = vi.hoisted(() => ({ m: {} }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => karte.m[k] === "an" }));
vi.mock("../../modules/planspielFassung/josan/schalter.js", async (o) => ({ ...(await o()), zwillingEinsAn: () => karte.m["josan:zwilling_eins_1223"] === "an" }));
import { dingVon, fallTuer, wocheVon, zieleOrt, kettenOeffner, sacheVon, ZIELE_STELLE } from "../../modules/smart/fallOeffnen1224.js";
import { kettenLage, KETTE_KOMPASS_DEFINITIONEN } from "../../lib/ketten/ketteKompass.js";
const HEUTE = "2026-12-24";
const FALL = { id: "schicht_offen:21.12-27.12.26_4_3_0", regel: "schicht_offen", sid: "21.12-27.12.26_4_3_0", tag: "2026-12-24", baustelle: "Beispielheim", person: null, text: "Schicht offen", aktion: { view: "plan" } };
beforeEach(() => { karte.m = { "josan:zwilling_eins_1223": "an" }; });
describe("le cas nommé", () => {
  it("une Schicht : sa semaine et son Kasten", () => {
    const d = dingVon(FALL, "chefin", HEUTE);
    expect(d.ziel.view).toBe("plan"); expect(d.ziel.pfad).toMatch(/^\/plan\/kw52-2026\/kasten-4$/); expect(d.wo).toBe("Beispielheim");
  });
  it("sans cas nommé, ou l'interrupteur éteint : la porte d'avant, sans le cas dedans", () => {
    const rufe = []; const tuer = fallTuer((z) => { rufe.push(z); return true; }, "chefin", HEUTE);
    tuer({ view: "ln", anker: null }); karte.m = {}; tuer({ view: "plan", anker: null, fall: FALL });
    expect(rufe).toEqual([{ view: "ln", anker: null }, { view: "plan", anker: null }]);
    expect(fallTuer(null, "chefin")).toBe(null);
  });
  it("la semaine s'écrit comme dans le plan, aussi au Nouvel An", () => {
    expect([wocheVon("2026-12-22"), wocheVon("2026-12-31"), wocheVon("2027-01-04"), wocheVon("")]).toEqual(["21.12-27.12.26", "28.12-03.01.27", "04.01-10.01.27", null]);
  });
});
describe("la ligne dit de quoi elle parle", () => {
  it("un véhicule, un matériel : son nom ; une Baustelle ou une personne : déjà dite ; dans la phrase : pas deux fois", () => {
    expect(sacheVon({ text: "TÜV eines Fahrzeugs ist abgelaufen", objekte: ["XX-UE 101"] })).toBe("XX-UE 101");
    expect(sacheVon({ text: "x", baustelle: "Beispielheim", objekte: ["Beispielheim"] })).toBe("");
    expect(sacheVon({ text: "Nachbestellen · Handlampe", objekte: ["Handlampe"] })).toBe("");
    karte.m = {}; expect(sacheVon({ text: "TÜV", objekte: ["XX-UE 101"] })).toBe("");
  });
});
describe("les deux boutons sans cas", () => {
  it("« Alle Ziele öffnen » : l'écran des Ziele, ou la place des Ziele dans « Meine Aufgaben »", () => {
    expect(zieleOrt("chefin")).toEqual({ view: "ziele", anker: null }); expect(zieleOrt("einsatzleiter")).toEqual({ view: "todos", anker: ZIELE_STELLE });
    karte.m = {}; expect(zieleOrt("chefin")).toEqual({ view: "todos", anker: null }); expect(kettenOeffner("chefin")).toBe(null);
  });
  it("« Ketten warten auf andere Profile » dit chez qui", () => {
    const k = [1, 2].map((i) => ({ id: `k${i}`, kette: Object.keys(KETTE_KOMPASS_DEFINITIONEN)[0], eroeffnetRolle: "einsatzleiter", eroeffnetAm: "2026-12-20T08:00:00Z", kontext: { baustelle: "Beispielheim" }, schritte: [], stand: "offen" }));
    const l = kettenLage("chefin", k);
    expect(l.wartetAufAndere).toBe(2); expect(l.andereWer).toEqual([{ profil: "einsatzleiter", zahl: 2 }]);
    karte.m = {}; expect("andereWer" in kettenLage("chefin", k)).toBe(false);
  });
});
