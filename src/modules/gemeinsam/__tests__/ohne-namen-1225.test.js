// Z3 · 25.12.2026 — une fiche sans nom (trouvé par scripts/vor-der-pose --tief) : l'écran le dit, il n'écrit jamais « undefined ».
import fs from "node:fs"; import { describe, expect, it } from "vitest";
import { fahrerOptionLabel } from "../../fuhrpark/logic.js"; import { meinMaterial } from "../../material/logic.js"; import { ukName } from "../../unterkunft/logic.js";
describe("ohne Namen", () => {
  it("Fahrer ohne Namen in der Auswahl", () => { expect(fahrerOptionLabel(undefined, null)).toBe("Person ohne Namen"); expect(fahrerOptionLabel("Ada", null)).toBe("Ada"); expect(fahrerOptionLabel(undefined, { status: "fehlt" })).not.toMatch(/undefined/); });
  it("Unterkunft ohne Namen", () => { expect(ukName({})).toBe("Unterkunft ohne Namen"); expect(ukName({ name: "Haus Übung" })).toBe("Haus Übung"); for (const f of ["logic", "repository", "aufenthaltEntfernen"]) expect(fs.readFileSync(`src/modules/unterkunft/${f}.js`, "utf8")).not.toContain("${u.name}"); });
  it("Mein Material: eine Bewegung ohne Artikel", () => { const l = meinMaterial([], [{ id: "b", typ: "ausgabe", empfaenger: "Ada", baustelle: "Bau", menge: 2, ts: 1 }], "Ada"); expect(l.map((x) => x.name)).toEqual(["Artikel ohne Namen"]); });
  it("Tagesübersicht und Finanzen", () => { const t = fs.readFileSync("src/legacy/App.jsx", "utf8"); for (const x of ["hat ${m.name} Geburtstag", "Pauschale „${z.kat}$"]) expect(t).not.toContain(x); expect(t).toContain('name:tt("ohne Bezeichnung")'); });
});
