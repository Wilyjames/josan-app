// 24.12.2026 · part P : « Was ist der beste Plan für diese Woche? » — Josan dit le même nombre et les mêmes lignes que la carte, et « Übernehmen » porte le message de la feuille.
import { describe, it, expect, afterEach } from "vitest";
import { besterPlanFrage, besterPlanAntwortAus, besterPlanAntwort, NUR_GERECHNET } from "../josan.js";
import { besterPlanSicht, namenAus, fahrzeugeAus } from "../sicht.js";
import { besterPlanVorSendenSetzen } from "../schalter.js";
import { wahlLesen } from "../../../planspielFassung/geste/vertrag.js";
import { zwillingFragt } from "../../../planspielFassung/josan/kopf.js";
import { BLOCK_TITEL } from "../../../../lib/assistent/lesart.js";

const WT = "21.12-27.12.26", S1 = `${WT}|1|4`, S2 = `${WT}|1|0`;
const stand = { weeks: [], sd: { mitarbeiter: [{ id: "m7", name: "Ida Beispiel" }, { id: "m9", name: "Linus Muster" }] }, fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101" }], zuordnungen: [] } };
const option = () => ({ id: "option-1", rang: 1, titel: "1 Person könnte einspringen, 1 Fahrzeug würde wechseln", minutenGerettet: 1350, minutenOffen: 0, stunden: { gerettet: "22,5 Std.", sicher: "0 Std.", offen: "0 Std." },
  woche: [{ schichtId: S1, baustelle: "Beispielhausen Bf", segment: { von: 1000, bis: 1480 } }],
  schritte: [{ schichtId: S1, personId: "m7", text: "200 HELFER auf „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: ["Verfügbarkeit nicht erklärt"] },
    { schichtId: S1, personId: "m7", text: "Bett suchen für „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: ["noch kein Bett gefunden"] },
    { schichtId: S2, fahrzeugId: "f1", personId: "m9", text: "Fahrzeug für „Beispielhausen Bf“, Mo 21.12.2026, 07:00–15:00 Uhr", zuBestaetigen: [] }],
  handarbeit: [] });
const V = (mehr = {}) => ({ gelesen: true, lage: { danach: { minutenOffen: 1350 } }, optionen: [option()], ...mehr });
afterEach(() => besterPlanVorSendenSetzen(false));

describe("bester Plan · die Frage an Josan", () => {
  it("① erkennt die Frage, und nur sie", () => {
    for (const t of ["Was ist der beste Plan für diese Woche?", "Gibt es einen besseren Plan?", "bester Wochenplan", "Zeig mir den besten Plan"]) expect(besterPlanFrage(t)).toBe(true);
    for (const t of ["Wer arbeitet morgen?", "Plan senden", "Was ist das Beste?"]) expect(besterPlanFrage(t)).toBe(false);
  });
  it("② dieselbe Zahl und dieselben Zeilen wie die Karte; « Übernehmen » trägt die Nachricht des Blatts", () => {
    const R = { V: V(), stand }, f = besterPlanAntwortAus(R, { ruf: "j1" }), s = besterPlanSicht(R.V, { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) });
    expect(f.art).toBe("antwort");
    expect(f.saetze[0]).toEqual({ text: "Vorschlag, ein besserer Plan für diese Woche: 22,5 Std. mehr möglich, 1 Person könnte einspringen, 1 Fahrzeug würde wechseln.", kopf: true }); expect(s.zahl).toBe("+22,5 Std.");
    expect(f.saetze.filter((x) => x.block === "schritte").map((x) => x.text)).toEqual([
      "Fr 25.12. · 07–15 Uhr · Beispielhausen Bf · Ida Beispiel könnte als Helfer einspringen · Bett suchen", "Mo 21.12. · 07–15 Uhr · Beispielhausen Bf · Linus Muster könnte XX-UE 101 fahren"]);
    expect(f.saetze.filter((x) => x.block === "bester_plan_klaeren").map((x) => x.text)).toEqual(s.klaeren.map((k) => k.text));
    expect(BLOCK_TITEL.bester_plan_klaeren).toBe("Noch zu klären");
    expect(f.saetze.some((x) => x.text === NUR_GERECHNET && x.grenze)).toBe(true);
    expect(f.gesten.map((g) => [g.art, g.text])).toEqual([["zwilling", "Übernehmen"], ["navigation", "Zum Wochenplan"]]);
    const r = wahlLesen(f.gesten[0].ziel.uebernehmen); expect(r.ok).toBe(true); expect(r.wahl.schichten).toHaveLength(2);
  });
  it("③ nichts Besseres, nichts gelesen, eine andere Woche: gesagt, nie eine falsche Zahl", async () => {
    expect(besterPlanAntwortAus({ V: V({ optionen: [] }), stand }).saetze[0].text).toBe("Der Plan dieser Woche ist schon der beste, den ich finde.");
    const leer = besterPlanAntwortAus(null); expect(leer.art).toBe("praezisierung"); expect(leer.vorschlaege[0].art).toBe("nochmal");
    expect(besterPlanAntwortAus({ V: V(), stand }, { text: "Was ist der beste Plan für nächste Woche?" }).saetze.some((x) => x.text === "Ich rechne den besten Plan nur für diese Woche.")).toBe(true);
    const kaputt = await besterPlanAntwort({ rechnen: async () => { throw new Error("x"); } }); expect(kaputt.art).toBe("praezisierung");
    expect((await besterPlanAntwort({ rechnen: async () => ({ V: V(), stand }) })).gesten[0].text).toBe("Übernehmen");
  });
  it("④ Schlüssel aus: die Tür des Zwillings kennt die Frage nicht", () => {
    const q = zwillingFragt("Was ist der beste Plan für diese Woche?", { drole: "einsatzleiter" });
    expect(q && q.q && q.q.art).not.toBe("besterPlan");
  });
});
