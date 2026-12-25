// ZWILLING-SMART-2 (COORD, 25.12.2026, 17:01) · wessen Nachweis in der Schicht nicht gilt, macht der neuen Person Platz ; der Knopf sagt es vorher. Erfundene Welt.
import { afterAll, beforeAll, expect, it } from "vitest";
import { bloecke, KARTE, kasten, materialWerkzeuge, MI, MO, TAG, voll } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { _workerFabrik } from "../rechnen.js"; import { ersatzWege, SCHON } from "../ersatzLoesen.js";
let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); });
const JETZT = Date.parse("2026-12-20T08:00:00Z"), SATZ = "Person p5 ist dort nicht mehr eingeteilt: Nachweis gilt nicht", ID = "schicht:2026-12-21:3-0";
/** « Ost », Montag früh : p5 steht als SAKRA im Plan und ist dafür gesperrt ; frei ist p6. `mehr` : was sonst noch in « Ost » steht. */
const welt = (leute = [["SAKRA", "p5"]], soll = [{ funktion: "SAKRA", anzahl: 1 }]) => { const st = voll({ blocks: [...bloecke(), kasten("Ost", [[0, "06:00-14:00"]], leute, soll)] }); for (const p of Object.keys(st.verf)) if (!["p5", "p6"].includes(p)) st.verf[p] = { ...st.verf[p], [MO]: "nein" }; return st; };
const fragen = async (st, id = ID, name = "Ost") => (await ersatzWege([{ id, name, tag: MO }], { standVon: () => st, jetzt: JETZT, absagen: async () => ({}), mehrere: true })).je[id];
it("die neue Person nimmt seinen Platz : er steht unter « fällt aus », der Satz steht vor dem Druck da, und die Lösung wird nicht als « keine Zeile frei » versteckt", async () => {
  const x = await fragen(welt()); expect(x.wege.map((w) => w.namen)).toEqual([["Person p6"]]); const [w] = x.wege;
  expect(w.folgen[0]).toBe(SATZ); expect(w.g.faelltAus).toEqual([{ name: "Person p5", id: "p5", von: MO, bis: MO }]); expect(x.voll).toBe(false);
});
it("im Plan steht nur sein Name, ohne Nummer (so ist der echte Plan oft) : dasselbe", async () => {
  const st = welt(); for (const b of st.weeks[0].blocks) for (const p of b.pers) for (const c of p.perDay) delete c.maId; const x = await fragen(st);
  expect(x.wege[0].folgen[0]).toBe(SATZ); expect(x.wege[0].g.faelltAus).toEqual([{ name: "Person p5", id: "p5", von: MO, bis: MO }]);
});
it("auch von der Person her gefragt : dort fehlt sie, statt « Hier fehlt niemand mehr »", async () => {
  const x = await fragen(welt(), "mitarbeiter:p5", "Person p5"); expect(x.grund).not.toBe(SCHON); expect(x.wege[0].folgen).toContain(SATZ); expect(x.wege[0].schichten).toEqual([`${TAG}|3|0`]);
});
it("sein Nachweis gilt, nur eine Stelle ist leer : niemand macht Platz, kein Satz", async () => {
  const x = await fragen(welt([["SIPO", "p5"], ["SAKRA", null]], [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]));
  expect(x.wege[0].namen).toEqual(["Person p6"]); expect(x.wege[0].g.faelltAus).toEqual([]); expect(JSON.stringify(x.wege)).not.toContain("Nachweis gilt nicht"); expect(MI).toBe("2026-12-23");
});
it("der eine Satz vor dem Knopf sagt es mit, nichts muss dafür geöffnet werden", async () => {
  const U = await import("../../../lib/zwilling/loesen/u-ersatz.js"), x = await fragen(welt()), dinge = [{ id: ID, name: "Ost" }]; U.ersatzWissenSetzen("person", { [ID]: x });
  const L = U.LOESUNGEN.find((l) => l.id === "person-beste-loesung"); expect(L.wirkung(1, dinge)).toMatch(new RegExp(`^Person p6 kommt in den Wochenplan und bekommt den Plan, ${SATZ}\\.`)); expect(L.wirkung(1, dinge).split(SATZ)).toHaveLength(2); U.ersatzWissenSetzen("person", null);
});
