// P038-5, part App.jsx (PATCHS-APPJSX/P038-5.md) — Monat › TOP BAUSTELLEN : « 1 Einsatz », pas « 1 Einsätze ».
import { describe, it, expect } from "vitest";
import { APP, zeileNr, klammerAb, jsxAusfuehren, elemente, texte } from "./_app.js";

const i = zeileNr('t="TOP BAUSTELLEN">{Object.entries(agg.perB)');
const text = APP.slice(i, i + 4).join("\n");
const stueck = klammerAb(text, text.indexOf("{Object.entries(agg.perB)")).slice(1, -1);
async function zeilen(perB) {
  const el = await jsxAusfuehren(stueck, { agg: { perB }, tt: (s) => s, fmtH: (m) => `${m}m` });
  // Depuis 9baefc13d63 (« chaque nombre ouvre ses parts »), chaque ligne est suivie de ses parts <ZahlTeile> : une par ligne, jamais une autre chose.
  const reihen = el.filter((z) => z?.props?.className === "drow");
  const teile = el.filter((z) => z?.props?.className !== "drow");
  expect(teile.map((z) => z.props.k)).toEqual(reihen.map((z) => "bst:" + elemente(z, (x) => x.props?.className === "grow b").map((x) => texte(x))[0]));
  return reihen.map((z) => texte(elemente(z, (x) => x.typ === "span" && x.props.className === "mono")[0]));
}
describe("A.u-prep1 · P038-5 — pluriel des Einsätze dans TOP BAUSTELLEN", () => {
  it("un seul Einsatz : singulier", async () => {
    expect(await zeilen({ "Karlsruhe Gbf": { count: 1, net: 450 } })).toEqual(["1 Einsatz"]);
  });
  it("témoins : 0, 2, 11 restent au pluriel ; tri par heures inchangé", async () => {
    expect(await zeilen({ A: { count: 2, net: 10 }, B: { count: 11, net: 900 }, C: { count: 0, net: 0 } })).toEqual(["11 Einsätze", "2 Einsätze", "0 Einsätze"]);
  });
});
