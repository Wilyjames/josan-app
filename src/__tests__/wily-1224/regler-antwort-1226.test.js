// SMART-1, 26.12.2026 : « Welche Fristen gelten? » zeigte einen leeren Knopf (Vorschlag als Text statt { text, frage }). Die Antwort wird hier wirklich gebaut, auf erfundenen Daten.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { probeQuellen, RECHTE_ALLE } from "../../modules/planspiel1215/host/plan1222/regler/_probe.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { QUER_SCHALTER } from "../../modules/planspiel1215/host/plan1222/regler/quer1226.js";
const seite = (spaet) => ({ anzahl: 20, spaet, stunden: spaet * 5, ohne_stunden: 0, geschaetzt: 0 });
vi.mock("../../modules/planspiel1215/host/plan1222/regler/index.js", async (echt) => { const R = await echt(); return { ...R, reglerLesen: async () => probeQuellen(), reglerKatalog: (o) => R.reglerKatalog({ ...o, rechte: RECHTE_ALLE }), reglerWirkung: (r, w, o) => R.reglerWirkung(r, w, { ...o, porten: { fristWirkung: async () => ({ heute: seite(7), simuliert: seite(9) }) } }) }; });
import { REGLER1225_GESTEN } from "../../modules/assistent/voll1224/regler1225.js";
const frag = async (satz) => (await REGLER1225_GESTEN.find((g) => g.id === "regler_frage").lesen({ satz, kontext: { drole: "chefin" }, jetzt: new Date("2026-12-26T10:00:00Z"), welt: { data: {} } })).antwort;
beforeAll(async () => { await import("../../modules/planspiel1215/host/plan1222/regler/index.js"); }, 120000);   // das Laden allein dauert unter Last bis 20 s
afterEach(() => schalterLeserSetzen(null));

describe("Wily antwortet zu den Einstellungen", () => {
  it.each(["Welche Fristen gelten?", "Was ist gerade eingestellt?"])("jeder Vorschlag hat ein Wort und eine Frage : %s", async (satz) => { const a = await frag(satz); expect(a.vorschlaege.length).toBeGreaterThan(0); for (const v of a.vorschlaege) { expect(v.text).toBeTruthy(); expect(v.frage).toBeTruthy(); } });
  it("« N Fristen gelten gerade » : genau N Zeilen", async () => { const a = await frag("Welche Fristen gelten?"); expect(a.saetze[0].text).toBe(`${a.saetze.length - 1} Fristen gelten gerade.`); expect(a.saetze.length).toBeGreaterThan(12); });
  it("ein Name mit Doppelpunkt wird nicht als Name und Wert zerschnitten", async () => { for (const s of (await frag("Welche Fristen gelten?")).saetze.slice(1)) expect(s.text.split(": ").length).toBeLessThanOrEqual(2); });
  it("« Was passiert, wenn … » nennt mit dem Schlüssel die Stunden an den nächsten Bahnhöfen", async () => {
    const satz = "Was passiert, wenn ich die Frist für Leistungsnachweise auf 3 Tage stelle?", text = async () => (await frag(satz)).saetze.map((x) => x.text).join(" ");
    schalterLeserSetzen(() => ({})); expect(await text()).not.toContain("kamen bisher");
    schalterLeserSetzen(() => ({ [QUER_SCHALTER]: "an" })); expect(await text()).toMatch(/Von diesen 10 Std\. kamen bisher so viele weiter: Freigegeben nicht berechenbar.*; Bilanz 9,1 Std\./u);
  });
});
