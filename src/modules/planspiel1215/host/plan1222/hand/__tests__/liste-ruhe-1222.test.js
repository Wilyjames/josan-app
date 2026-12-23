// AU-7.6 (C4, 22.12) : la liste « Wer arbeitet » dit les moins de 11 h de repos dès le choix, sans l'empêcher ; jamais « passt » à côté.
import { describe, it, expect } from "vitest";
import { handFuer } from "../gesten.js";
import { falscheWelt } from "./_falsch.js";
const zelle = { typ: "schicht", id: "s1", weekTag: "KW52", block: 0, tag: 1, pi: 0 };
async function liste(objekt, feldK, ruhe) {
  const x = falscheWelt(), alt = x.p.einplanen, ruf = []; x.p.einplanen = async () => ({ ...(await alt()), ruheAchtung: (o) => { ruf.push(o); return ruhe(o.name); } });
  const g = handFuer(objekt).find((y) => y.felder.some((f) => f.k === feldK)), f = g.felder.find((y) => y.k === feldK);
  return { l: await f.laden(x.p, g.werte), ruf };
}
describe("repos dans la liste", () => {
  it("moins de 11 h : écrit à la place de « passt », encore possible, après les personnes reposées", async () => {
    const { l, ruf } = await liste(zelle, "name", (n) => (n === "Anton Beispiel" ? "Achtung" : ""));
    expect(l.map((x) => [x.name, x.neben, x.zu])).toEqual([["Berta Muster", "passt", false], ["Anton Beispiel", "weniger als 11 Stunden Ruhe", false], ["Carl Probe", "darf hier nicht: Führerschein", true]]);
    expect(ruf[0]).toMatchObject({ block: 0, tag: 1, pi: 0, feld: "gemeldet" });
  });
  it("Ersatz : jugé sur la case de l'Ersatz ; le juge qui tombe n'efface pas la liste", async () => {
    const { l, ruf } = await liste({ ...zelle, person: "Anton Beispiel" }, "ersatz", () => { throw new Error("x"); });
    expect(ruf[0].feld).toBe("abgerechnet"); expect(l[0]).toMatchObject({ name: "Berta Muster", neben: "passt" });
  });
});
