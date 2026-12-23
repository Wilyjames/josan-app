// C2-EINSTELLEN G14 (23.12.2026) — un droit lu SANS profil est refusé à tous (lib/rechte.js : le profil global n'est posé par personne).
// Trois endroits le faisaient : « Entscheidung anlegen » et deux cloches du Fuhrpark, clés allumées, jamais visibles.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { hatRecht } from "../../lib/rechte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { meinRecht } from "../../modules/v2/anschluss/meinRecht1223.js";
import { ohneUebergabeSender } from "../../modules/fuhrpark/akteLot2.js";
import { bedarfGlockeSender, BEDARF_GLOCKE_NUR_VOLL_SCHALTER } from "../../modules/fuhrpark/planBedarf.js";

afterEach(() => { akteurLeserSetzen(null); _readFromFuerBank(null); });
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? dateien(path.join(d, e.name)) : /\.jsx?$/.test(e.name) && !/\.gen\./.test(e.name) ? [path.join(d, e.name)] : []));

describe("le droit et le profil ouvert", () => {
  it("meinRecht : celui de l'acteur ; Mitarbeiter et personne : refusé", () => {
    for (const [drole, soll] of [["chefin", true], ["master", true], ["mitarbeiter", false]]) { akteurLeserSetzen(() => ({ drole })); expect([drole, meinRecht("ansicht.entscheidungen")]).toEqual([drole, soll]); }
    akteurLeserSetzen(null); expect(meinRecht("ansicht.entscheidungen")).toBe(false);
  });
  it("les deux cloches du Fuhrpark : hier personne ne sonnait ; avec le profil, le Fuhrpark sonne, le Mitarbeiter non", () => {
    _readFromFuerBank({ [BEDARF_GLOCKE_NUR_VOLL_SCHALTER]: "an" });
    setRechteZeilen(["fuhrpark.select", "fuhrpark.write", "fuhrpark.voll_lesen"].map((permission) => ({ rolle: "fuhrpark", permission })));
    try { for (const sender of [ohneUebergabeSender, bedarfGlockeSender]) {
      expect(sender((r) => hatRecht(r))).toBe(false);
      expect(sender((r) => hatRecht(r, "fuhrpark"))).toBe(true); expect(sender((r) => hatRecht(r, "mitarbeiter"))).toBe(false); expect(sender((r) => hatRecht(r, ""))).toBe(false);
    } } finally { setRechteZeilen(null); }
  });
  it("garde : plus aucun appel à hatRecht sans profil dans l'app", () => {
    const funde = dateien("src").filter((f) => !f.endsWith("lib/rechte.js")).flatMap((f) => fs.readFileSync(f, "utf8").split("\n")
      .map((l) => l.replace(/\/\*.*?\*\//g, "").replace(/(^|\s)(\/\/|\*).*$/, "")).filter((l) => /\bhatRecht\(\s*("[^"]*"|[\w.]+)\s*\)/.test(l)).map((l) => `${f}: ${l.trim().slice(0, 120)}`));
    expect(funde).toEqual([]);
  });
});
