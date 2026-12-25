// JUMEAU-1 (25.12.2026) · Stadt und App nennen dieselbe Person : der Rechenkern der Stadt lässt wie die App niemanden einspringen, der weder die Funktion noch einen Titel hat. Zwanzig Fälle, erfundene Welt.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { IDS, KARTE, MI, TAG, materialWerkzeuge, voll } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { _workerFabrik, sucheFuer } from "../rechnen.js"; import { ersatzWege } from "../ersatzLoesen.js"; import { ohneFunktionLeser } from "../../../lib/zwilling/dossierMachbarkeit1225.js"; import { dokumenteVon } from "../nachweise1225.js"; import { funktionsCode } from "../../../lib/funktionen.js";

const JETZT = Date.parse("2026-12-21T08:00:00Z"), AN = { "zwilling:dossier_1225": "an" }; let z;
beforeAll(() => { v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); });
const FN = { SIPO: "100 SIPO", SAKRA: "150 SAKRA" };
/** Fall n : eine Stelle auf Süd (Mi) ist leer ; welche der freien Personen Titel oder Funktion haben, steht in den Bits von n. Ohne Sperre des Servers : genau dort nannte die Stadt bisher jeden. */
function fall(n) {
  const st = voll({ sperre: false }), wer = n % 2 ? "p4" : "p3", bit = (i) => (n >> i) & 1; for (const p of st.weeks[0].blocks[1].pers) for (const c of p.perDay) if (c && c.maId === wer) { c.gemeldet = ""; c.maId = ""; }
  const titel = new Set(IDS.filter((_, i) => bit(i % 5) === 0)); st.qualis = st.qualis.filter((q) => titel.has(q.maId));
  st.sd = { ...st.sd, mitarbeiter: st.sd.mitarbeiter.map((m, i) => ({ ...m, funktionen: bit((i + 2) % 5) ? ["375 Bahnerder"] : i % 2 ? [FN.SIPO] : [FN.SAKRA] })) };
  if (n % 3 === 0) st.maFunktionen = { p7: ["100", "150"], p5: ["375"] };   // die Zuordnung der Verwaltung geht vor der Karte
  return st;
}
const D = { id: "schicht:1-2", name: "Süd", tag: MI }, ids = [`${TAG}|1|2`];
const stadt = async (st) => (await sucheFuer({ ...st, material: null }, { ids, anzahl: 3 }, JETZT)).r;   // der Rechenkern der Stadt allein, ohne das Netz von ersatzLoesen.js

describe("Stadt und App · dieselbe Person", () => {
  it("zwanzig Fälle : niemand ohne Funktion und ohne Titel, und die erste Person ist dieselbe", async () => {
    let geprueft = 0, anders = 0;
    for (let n = 0; n < 20; n++) {
      _readFromFuerBank(AN); const st = fall(n), leser = ohneFunktionLeser(st.sd.mitarbeiter, dokumenteVon(st)), app = (await ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: async () => ({}), mehrere: true })).je[D.id].wege, kern = await stadt(st); expect(kern.gelesen).toBe(true);
      const leute = (o) => [...new Set((o ? o.schritte || [] : []).filter((s) => s.personId && ids.includes(s.schichtId)).map((s) => s.personId))], erste = leute(kern.optionen[0]);
      for (const o of kern.optionen) for (const s of o.schritte.filter((x) => x.personId)) { const f = n % 2 ? "150" : "100"; expect([n, s.personId, leser(f, MI)({ maId: s.personId })]).toEqual([n, s.personId, ""]); }
      expect([n, erste]).toEqual([n, app.length ? app[0].g.schichten[0].personen.map((p) => p.id) : []]); if (erste.length) geprueft++;
      _readFromFuerBank({}); const alt = leute((await stadt(st)).optionen[0]); if (String(alt) !== String(erste)) anders++;
    }
    expect(geprueft).toBeGreaterThan(8); expect(anders).toBeGreaterThan(3);   // ohne die Regel hätte die Stadt in mehreren Fällen jemand anderen genannt
  });
});
