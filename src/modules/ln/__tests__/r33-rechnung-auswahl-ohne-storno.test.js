// R3.3 · LN Rechnungen — « € Rechnung zuordnen … » einer Baustelle.
//  Die Kandidaten (`e.kandidaten`) tragen ALLE Registerzeilen dieser
//  Baustelle, Storno inbegriffen. Der Wähler bot sie an und wählte die erste
//  vor : war sie storniert, landete die Zuordnung sofort wieder in
//  « Zugeordnete Rechnung ist storniert — bitte ändern ». Der Zeitraum-Wähler
//  (`ausgangNummern`) schloss Storno schon immer aus.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rechnungAuswahl, ausgangNummern } from "../rechnung.js";

const storno = { nr: "R-100", status: "Storniert", eingNetto: 500, baustelle: "B-1" };
const gut = { nr: "R-101", status: "offen", eingNetto: 500, baustelle: "B-1" };
const fremd = { nr: "R-200", status: "bezahlt", eingNetto: 90, baustelle: "B-9" };
const fremdStorno = { nr: "R-201", status: "storno", eingNetto: 90, baustelle: "B-9" };
const rows = [storno, gut, fremd, fremdStorno];

it("Vorwahl und Liste ohne stornierte Rechnungen", () => {
  const e = { key: "k", kandidaten: [storno, gut] };
  const { kand, rest, vorwahl } = rechnungAuswahl(e, rows);
  expect(vorwahl).toBe("R-101");
  expect(kand.map((r) => r.nr)).toEqual(["R-101"]);
  expect(rest.map((r) => r.nr)).toEqual(["R-200"]);
  // dieselbe Regel wie der Zeitraum-Wähler
  expect(ausgangNummern({ rows }).map((r) => r.nr).sort()).toEqual(["R-101", "R-200"]);
});

it("nur stornierte Kandidaten : keine Vorwahl", () => {
  expect(rechnungAuswahl({ kandidaten: [storno] }, rows).vorwahl).toBe("");
});

it("der Schirm wählt über rechnungAuswahl vor und listet darüber", () => {
  const src = readFileSync(new URL("../components/RechnungAbgleich.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/setPickNr\(rechnungAuswahl\(e, alleRows\)\.vorwahl\)/);
  expect(src).toMatch(/const optionsFor = \(e\) => rechnungAuswahl\(e, alleRows\);/);
  expect(src).not.toMatch(/e\.kandidaten && e\.kandidaten\[0\]/);
});
