// S2, 25.12.2026 — ZWEI PERSONEN TAUSCHEN DAS AUTO, in einem Schreiben. Mit zwei bestätigten Autos und je einem Mitfahrer ging es vorher nicht : « Schon in einer bestätigten Fahrgemeinschaft ». Erfundene Namen.
import { it, expect } from "vitest"; import { fahrgemeinschaftenRepository as R, _fgGlockenRuhe, FAHRG_KEY } from "../repository.js"; import { sGet, sSet } from "../../../lib/storage.js"; import { a5eHausTueren } from "../../assistent/voll1224/haus-a5e.js"; import { A5_INNEN } from "../../assistent/voll1224/haus-a5.js";
const { bildFg } = A5_INNEN, P = (i, name) => ({ maId: `m${i}`, name }), FG = (id, ort, f, ...l) => ({ id, datum: "2026-12-30", baustelle: ort, status: "Bestätigt", abfahrtZeit: "06:00", treffpunkt: "Lager", fahrer: f, mitfahrer: l });
const A = FG("a", "Musterstadt Gbf", P(1, "Enno Sandmark"), P(2, "Bruno Probst-Probe")), B = FG("b", "Beispielhausen Bf", P(3, "Linus Tannreich"), P(4, "Dario Beispiel")), wer = async () => Object.fromEntries((await R.liste()).map((x) => [x.id, x.mitfahrer.map((m) => m.name).join("+")]));
const args = (a, b, ma, mb) => ({ autos: [[a, ma], [b, mb]].map(([x, m]) => ({ id: x.id, vorher: bildFg(x), mitfahrer: m, alt: x.mitfahrer, nachher: bildFg({ ...x, mitfahrer: m }) })), profil: "fahrgemeinschaft", schreibRechte: { fahrgemeinschaft: ["fahrgemeinschaft"] }, von: "Probe" });
it("beide Autos wechseln zusammen, und Rückgängig setzt beide zurück", async () => {
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [A, B] }); const T = a5eHausTueren(), x = args(A, B, [P(4, "Dario Beispiel")], [P(2, "Bruno Probst-Probe")]);
  await expect(R.aendern("a", { mitfahrer: x.autos[0].mitfahrer }, "Probe")).rejects.toThrow("erst dort austragen");   // einzeln geht es nicht
  expect((await T.autoTausch1225(x)).ok).toBe(true); expect(await wer()).toEqual({ a: "Dario Beispiel", b: "Bruno Probst-Probe" });
  expect((await T.autoTausch1225(x)).ok, "ein zweites Ja überschreibt nichts").toBe(false);
  expect((await T.autoTausch1225Zurueck(x)).ok).toBe(true); expect(await wer()).toEqual({ a: "Bruno Probst-Probe", b: "Dario Beispiel" }); await _fgGlockenRuhe();
});
it("steht dieselbe Fahrt auch im anderen Register, wechseln die zwei dort mit", async () => {
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [A, B] }); const F = (id, x) => ({ id, datum: x.datum, baustelle: x.baustelle, fahrerId: x.fahrer.maId, fahrerName: x.fahrer.name, mitfahrer: x.mitfahrer }); await sSet(FAHRG_KEY, { fahrten: [F("fa", A), F("fb", B)] });
  const T = a5eHausTueren(), x = args(A, B, [P(4, "Dario Beispiel")], [P(2, "Bruno Probst-Probe")]), dort = async () => (await sGet(FAHRG_KEY, {})).fahrten.map((f) => f.mitfahrer.map((m) => m.name).join("+"));
  expect(await T.autoTausch1225(x)).toMatchObject({ ok: true }); expect(await dort()).toEqual(["Dario Beispiel", "Bruno Probst-Probe"]); expect((await T.autoTausch1225Zurueck(x)).ok).toBe(true); expect(await dort()).toEqual(["Bruno Probst-Probe", "Dario Beispiel"]); await sSet(FAHRG_KEY, { fahrten: [] });
});
it("wer schon in einem dritten Auto sitzt, wird nicht doppelt gesetzt ; ohne Recht nichts", async () => {
  const C = FG("c", "Testdorf BÜ", P(5, "Arvid Brachfeld"), P(6, "Cleo Musterfeld")); await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [A, B, C] }); const T = a5eHausTueren(), x = args(A, B, [P(4, "Dario Beispiel")], [P(6, "Cleo Musterfeld")]);
  expect((await T.autoTausch1225(x)).ok).toBe(false); expect(await wer()).toEqual({ a: "Bruno Probst-Probe", b: "Dario Beispiel", c: "Cleo Musterfeld" });
  expect((await T.autoTausch1225({ ...x, profil: "qm" })).ok).toBe(false);
});
