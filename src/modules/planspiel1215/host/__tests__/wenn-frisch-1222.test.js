// PLANSPIEL · WENN-EINS P9 (clé planspiel:plan_konzept_1222) — la simulation part du plan de MAINTENANT : la semaine relue remplace l'ancienne dans
// l'état partagé ; rien de neuf → mêmes références ; un échec ne change rien. Aucune base : lectures factices.
import { describe, it, expect, beforeEach } from "vitest";
import { appStand, appStandMelden, appStandVersion } from "../../../v2/anschluss/appStand.js";
import { wocheFrisch, _wocheSelbstLeeren } from "../../../v2/anschluss/wocheSelbst1221.js";
import { wocheAnders, frischHolen, _frischLeeren } from "../plan1222/wenn/frisch.js";

const w = (tag, wer) => ({ tag, monday: `2026-12-${tag}`, blocks: [{ wer }] }), ja = { an: () => true, darf: () => true };
const alt = () => ({ weeks: [w("14", "a"), w("21", "a")], sd: { x: 1 }, verf: null, antraege: [], qualis: null, week: null });
const leser = (p) => async () => ({ v2WocheLaden: async () => p });
beforeEach(() => { _wocheSelbstLeeren(); _frischLeeren(); appStandMelden(alt(), { an: () => true }); });

describe("wocheFrisch", () => {
  it("remplace la semaine changée, garde les autres et ce qui n'a pas été relu", async () => {
    const vor = appStand(); expect(await wocheFrisch({ ...ja, laden: leser({ weeks: [w("21", "b"), w("28", "c")], sd: { x: 1 }, qualis: [1] }) })).toBe(true);
    const n = appStand(); expect(n.weeks.map((x) => [x.tag, x.blocks[0].wer])).toEqual([["14", "a"], ["21", "b"], ["28", "c"]]);
    expect(n.weeks[0]).toBe(vor.weeks[0]); expect(n.sd).toBe(vor.sd); expect(n.antraege).toBe(vor.antraege); expect(n.qualis).toEqual([1]);
  });
  it("rien de neuf : mêmes références, personne n'est réveillé", async () => {
    const vor = appStand(), v = appStandVersion(); expect(await wocheFrisch({ ...ja, laden: leser({ weeks: [w("21", "a")], sd: { x: 1 } }) })).toBe(false); expect(appStand()).toBe(vor); expect(appStandVersion()).toBe(v);
  });
  it("échec, droit absent ou porte vide : l'état reste", async () => {
    const vor = appStand(); for (const o of [{ ...ja, laden: leser(null) }, { ...ja, laden: async () => { throw new Error("weg"); } }, { ...ja, laden: null }, { an: () => true, darf: () => false, laden: leser({ weeks: [w("21", "b")] }) }]) expect(await wocheFrisch(o)).toBe(false);
    expect(appStand()).toBe(vor);
  });
  it("un appel pendant une lecture en demande une de plus : le changement tardif n'est pas perdu", async () => {
    let n = 0; const laden = async () => ({ v2WocheLaden: async () => { n += 1; return { weeks: [w("21", n === 1 ? "a" : "b")] }; } }), a = wocheFrisch({ ...ja, laden }); wocheFrisch({ ...ja, laden });
    expect(await a).toBe(true); expect(n).toBe(2); expect(appStand().weeks[1].blocks[0].wer).toBe("b");
  });
});
describe("quand relire", () => {
  it("la ville a lu une autre semaine", () => { expect(wocheAnders([w("21", "b")], alt())).toBe(true); expect(wocheAnders([w("21", "a")], alt())).toBe(false); expect(wocheAnders([w("99", "a")], alt())).toBe(null); expect(wocheAnders(null, alt())).toBe(null); });
  it("à l'ouverture une fois par minute, après un geste toujours", async () => {
    let n = 0; const o = { plan: async () => { n += 1; return true; }, rest: () => null }; await frischHolen({ ...o, jetzt: 1e6 }); await frischHolen({ ...o, jetzt: 1e6 + 5000 }); expect(n).toBe(1); await frischHolen({ ...o, jetzt: 1e6 + 6000, sofort: true }); expect(n).toBe(2);
  });
});
