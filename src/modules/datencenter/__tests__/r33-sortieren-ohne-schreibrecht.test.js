// R3.3 · Datencenter — Sortieren und « Kategorien ordnen » schrieben nur über
// die Porte des Magasins (Wache « dateien ») : QM & Co. klickten, nichts
// geschah. Die Wahl wirkt jetzt in der Sitzung, gespeichert wird nur mit Recht.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { darfSchreiben } from "../../../lib/roles.js";

const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");

it("QM darf « dateien » nicht schreiben — die Wahl darf also nicht nur am Speichern hängen", () => {
  expect(darfSchreiben("dateien", "qm")).toBe(false);
});

it("die Wahl gilt zuerst lokal, das Speichern ist an das Recht gebunden und gefangen", () => {
  expect(src).toMatch(/sortSetzen: \(feld, richtung\) => anzeigeSetzen\(\{ sortFeld: feld, sortRichtung: richtung \}\)/);
  expect(src).toMatch(/kategorienSetzen: \(ids\) => anzeigeSetzen\(\{ kategorien: ids \}\)/);
  const f = src.slice(src.indexOf("const anzeigeSetzen"), src.indexOf("const anzeigeSetzen") + 400);
  expect(f).toMatch(/setAnzeigeLokal/);
  expect(f).toMatch(/if \(!darfSchreiben\("dateien", drole, schreibRechteAktuell\(\)\)\) return/);
  expect(f).toMatch(/\.catch\(/);
  expect(src).toMatch(/\.\.\.\(anzeigeLokal \|\| \{\}\)/);
});
