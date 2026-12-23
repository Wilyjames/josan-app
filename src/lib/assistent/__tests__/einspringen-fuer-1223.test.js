// S1-FRAGEN · « Wer kann morgen für Max einspringen? » : seine Schicht, nicht der ganze Tag. Schlüssel aus : wie gestern. Erfundene Namen.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { einspringenFuer } from "../einspringenFuer.js";
import { frageStellen, woerterDerWelt } from "../faktenraum.js";
import { schriftlich } from "../gesprochen.js";
import { welt } from "../wissen/fragen/__tests__/welt.js";

const W = welt(), opt = { weeks: W.data.weeks, personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"], jetzt: W.jetzt }, um = (t, o = opt) => einspringenFuer(t, o);
const EL = { drole: "einsatzleiter", person: { name: "Muster Einsatz" }, erlaubt: ["plan"] };
afterEach(() => schalterLeserSetzen(null));

describe("einspringen für eine Person", () => {
  it("ein Tag, eine Schicht : genau diese", () => {
    expect(um("Wer kann morgen für Ben einspringen?")).toBe("Wer kann am 17.12.2026 von 22:00 bis 06:00 Uhr die 100 SI in Gleis Beispiel übernehmen?");
    expect(um("wer springt morgen für ben ein")).toBe(um("Wer kann morgen für Ben einspringen?")); expect(um("Wer springt heute für Ben ein?")).toContain("16.12.2026");
  });
  it("kein Tag oder zwei Schichten : alle seine Schichten ; keine : das sagen", () => {
    expect(um("Wer kann für Ben einspringen?")).toBe("Was passiert, wenn Beispiel Ben ausfällt?");
    expect(um("Wer kann morgen für Max einspringen?")).toBe("Was passiert, wenn Max Muster ausfällt?");   // zwei Schichten am 17.12.
    expect(um("Wer kann morgen für Anna einspringen?")).toBe("Hat Anna Musterfrau am 17.12.2026 Schicht?");
  });
  it("« wenn Ben ausfällt » : mit ganzem Namen, damit immer dieselbe Rechnung antwortet", () => {
    expect(um("Was passiert, wenn ben ausfällt?")).toBe("Was passiert, wenn Beispiel Ben ausfällt?"); expect(um("Was passiert, wenn der Bus ausfällt?")).toBe("Was passiert, wenn der Bus ausfällt?");
  });
  it("ohne Person, ohne Plan, mit unklarem Namen : die Frage bleibt", () => {
    for (const t of ["Wer kann morgen einspringen?", "Wer kann für Bahnhof Muster einspringen?", "Haben wir ein Fahrzeug für morgen?", ""]) expect(um(t)).toBe(t);
    expect(um("Wer kann für Ben einspringen?", { ...opt, weeks: null })).toBe("Wer kann für Ben einspringen?");
    expect(um("Wer kann für Kim einspringen?", { ...opt, personen: ["Kim Eins", "Kim Zwei"] })).toBe("Wer kann für Kim einspringen?");
  });
  it("Josan : mit Schlüssel seine Schicht, ohne Schlüssel wie gestern ; wer den Plan nicht sieht, erfährt nichts daraus", () => {
    const t = "Wer kann morgen für Ben einspringen?", aus = frageStellen(t, EL, W); expect(aus.parameter.ort).toBe(null);
    schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
    expect(frageStellen(t, EL, W).parameter).toMatchObject({ datum: "2026-12-17", von: "22:00", bis: "06:00", ort: "Gleis Beispiel" });
    expect(JSON.stringify(frageStellen(t, { drole: "gast_ohne_plan", person: { name: "Muster Gast" } }, W))).not.toMatch(/Gleis Beispiel|22:00/);
  });
  it("« was mach ich wenn der max ausfällt » ist dieselbe Frage wie « Was passiert, wenn … »", () => {
    schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); const w = woerterDerWelt(W);
    expect(schriftlich("was mach ich wenn der max ausfällt", w)).toBe("Was passiert, wenn max ausfällt?");
    expect(frageStellen("was mach ich wenn der max muster ausfällt", EL, W)).toMatchObject({ erkannt: true, frage: "simulation" });
  });
});
