// P061-2 / P091-4 / P031-F2 (part App.jsx) — le champ « Uhrzeit » du Kasten jugeait la FORME seule :
// « 25:99-15:00 », « 07:60-15:00 », « 07:00-31:00 », « 07:00-15:75 », « 07:00-07:00 » passaient sans
// avertissement (la paie les compte 0 h), et « 07:00–15:00 » (tiret long du téléphone) était
// averti à tort (la paie le compte). Attendu : le champ dit ce que la paie fait.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { netMinutes } from "../../lib/lohn.js";
import { splitUhrzeit } from "../../lib/format.js";

const kopf = zeile("const ok=!clean(D.uhrzeit)||");
const code = kopf.slice(kopf.indexOf("const ok="), kopf.indexOf(";", kopf.indexOf("const ok=")) + 1);
const ok = (uhrzeit) => ausfuehren(`${code} return ok;`, { D: { uhrzeit }, clean: (s) => String(s || "").trim() });

describe("LOT C · P061-2 / P091-4 / P031-F2 — le champ Uhrzeit refuse une heure impossible", () => {
  it("heures et minutes impossibles, durée nulle → avertissement", () => {
    for (const u of ["25:99-15:00", "07:60-15:00", "07:00-31:00", "07:00-15:75", "25:00-99:00", "07:00-07:00", "24:00-06:00", "07:00-24:30"]) expect(ok(u), u).toBe(false);
  });
  it("ce qui était refusé le reste", () => {
    for (const u of ["5,5", "abc", "07:00", "07:00-", "7-15"]) expect(ok(u), u).toBe(false);
  });
  it("les Uhrzeiten valables, 24:00 en fin, la nuit, le tiret long, le vide → pas d'avertissement", () => {
    for (const u of ["07:00-15:00", "7:00-15:30", "22:00-24:00", "20:00-04:30", "00:00-08:00", "07.00-15.00", " 07:00 - 15:00 ", "07:00–15:00", "", "   "]) expect(ok(u), JSON.stringify(u)).toBe(true);
  });
  it("le champ et la paie disent la même chose : averti ⇔ la paie ne compte aucune minute", () => {
    // (« 07:60 » : la paie le lit encore 08:00 — lib/lohn.js, part d'un autre propriétaire.)
    for (const u of ["07:00-15:00", "22:00-24:00", "20:00-04:30", "07:00–15:00", "25:99-15:00", "25:00-99:00", "07:00-31:00", "07:00-07:00"]) {
      const [von, bis] = splitUhrzeit(u);
      expect(ok(u), u).toBe(netMinutes(von, bis) > 0);
    }
  });
});
