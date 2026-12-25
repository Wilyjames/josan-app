// ZWILLING-SMART-2 (25.12.2026, Fund von Z4) · versprochen 4, gesetzt 3 : wer an dem Tag schon im Plan steht oder fehlt, wird nicht vorgeschlagen ; fällt nur das Fahrzeug aus, fehlt niemand. Erfundene Welt.
import { afterAll, beforeAll, expect, it } from "vitest";
import { bloecke, kasten, KARTE, materialWerkzeuge, MI, MO, TAG, voll } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { _workerFabrik, sucheFuer } from "../rechnen.js"; import { ersatzWege, NUR_MITTEL } from "../ersatzLoesen.js";
let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); });
const JETZT = Date.parse("2026-12-20T08:00:00Z"), OST = `${TAG}|3|0`, wer = (r) => JSON.stringify(r.optionen.map((o) => o.personen || o));
/** Montag früh fehlt in « Ost » eine Person für `fkt` ; frei sind an dem Tag nur die genannten. */
const welt = (fkt, frei, nacht = "p1") => { const b = bloecke(); b[0] = kasten("Nord", [[0, "22:00-06:00"]], [["SIPO", nacht], ["SAKRA", "p2"]]); const st = voll({ blocks: [...b, kasten("Ost", [[0, "06:00-14:00"]], [[fkt, null]], [{ funktion: fkt, anzahl: 1 }])] }); for (const p of Object.keys(st.verf)) if (!frei.includes(p)) st.verf[p] = { ...st.verf[p], [MO]: "nein" }; return st; };
it("wer an dem Tag fehlt und dort nachts eingeteilt ist, ist auch für den Morgen davor nicht frei", async () => {
  const st = welt("SIPO", ["p1"]), { r } = await sucheFuer(st, { ids: [OST], ereignisse: [{ art: "ausfall", personId: "p1", von: MO, bis: MO }], bis: MI }, JETZT);
  expect(r.gelesen).toBe(true); expect(wer(r)).not.toMatch(/"p1"/);
});
it("sein Nachweis gilt in der Nachtschicht nicht, im Plan steht er trotzdem : vorgeschlagen wird jemand, der an dem Tag frei ist, sonst niemand", async () => {
  for (const frei of [["p6", "p7"], ["p7"]]) { const st = welt("SAKRA", frei, "p7"); st.sd.mitarbeiter = st.sd.mitarbeiter.map((m) => (m.id === "p7" ? { ...m, gesperrteFunktionen: ["100"] } : m));
  for (const mehrere of [true, false]) { const x = (await ersatzWege([{ id: "schicht:2026-12-21:3-0", name: "Ost", tag: MO }], { standVon: () => st, jetzt: JETZT, absagen: async () => ({}), mehrere })).je["schicht:2026-12-21:3-0"]; expect([...new Set(x.wege.flatMap((w) => w.namen))]).toEqual(frei.includes("p6") ? ["Person p6"] : []); } }
});
it("alle sind da, nur das Fahrzeug des Teams fällt aus : hier fehlt niemand, und das Fahrzeug bleibt zu klären", async () => {
  const F = voll().fuhrpark, st = voll({ fuhrpark: { ...F, fahrzeuge: F.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, status: "werkstatt" } : f)) } });
  expect((await ersatzWege([{ id: "schicht:2026-12-21:1-2", name: "Süd", tag: MI }], { standVon: () => st, jetzt: JETZT, absagen: async () => ({}) })).je["schicht:2026-12-21:1-2"]).toMatchObject({ wege: [], grund: NUR_MITTEL });
});
