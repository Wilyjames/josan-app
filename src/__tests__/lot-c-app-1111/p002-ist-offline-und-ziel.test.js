// Parcours 002 (Mitarbeiter) — part App.jsx :
//  P002-7 : hors ligne, « Zeiten erfassen › speichern » restait ~10 s sans retour : la lecture de la clôture
//           du mois (7 s hors ligne) était attendue avant tout. Attendu : 800 ms au plus (« on ne refuse
//           jamais sur une ignorance » ; la garde serveur du mois clos reste derrière).
//  P002-9 : « Zeiten erfassen » depuis Stunden n'emportait pas la section visée → `abschnitt` transmis.
import { describe, it, expect, vi } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

describe("LOT C · P002-7 — la lecture de clôture n'arrête plus la saisie hors ligne", () => {
  const code = zeile("try{zu=!!(mon&&await ") + "\ncatch(err){zu='fehler';}\nreturn zu;";
  const lesen = (istGeschlossen) => ausfuehren(`return (async()=>{let zu=false;${code}})();`, { mon: "2026-11", abschlussRepository: { istGeschlossen } });
  it("une lecture qui dure 7 s : la réponse « pas clos » tombe à 800 ms", async () => {
    vi.useFakeTimers();
    let fertig = null;
    lesen(() => new Promise((r) => setTimeout(() => r(false), 7000))).then((v) => { fertig = v; });
    await vi.advanceTimersByTimeAsync(799); expect(fertig).toBe(null);
    await vi.advanceTimersByTimeAsync(2); expect(fertig).toBe(false);
    vi.useRealTimers();
  });
  it("en ligne : un mois clos est toujours reconnu, un mois ouvert aussi", async () => {
    expect(await lesen(async () => true)).toBe(true);
    expect(await lesen(async () => false)).toBe(false);
  });
});
describe("LOT C · P002-9 — la cible « Zeiten erfassen » porte sa section", () => {
  const z = zeile("const zuSchichtImPlan=(z)=>{");
  const code = z.slice(z.indexOf("const zuSchichtImPlan="), z.indexOf("};", z.indexOf("const zuSchichtImPlan=")) + 2);
  const ziel = (zz) => { const r = []; ausfuehren(`${code}\nzuSchichtImPlan(z0);`, { z0: zz, setTab: () => {}, data: { weeks: [{}] }, setWi: () => {}, setSchichtZiel: (x) => r.push(x) }); return r[0]; };
  it("abschnitt:\"ist\" arrive au Plan ; sans section : null (inchangé)", () => {
    expect(ziel({ wi: 0, block: 2, tag: 1, abschnitt: "ist" })).toMatchObject({ block: 2, tag: 1, abschnitt: "ist" });
    expect(ziel({ wi: 0, block: 2, tag: 1 })).toMatchObject({ block: 2, tag: 1, abschnitt: null });
  });
});
