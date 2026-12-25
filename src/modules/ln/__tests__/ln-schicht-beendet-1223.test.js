// S5-LAGE · 23.12.2026 — « la Schicht est finie » : une seule réponse pour l'alarme de la coque, la demande au Sakra et la ville.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnGrund, lnSchichtBeendet } from "../logic.js";
import { schichtZeit } from "../../planspiel1215/lesen/innen/modell1222/schichtZeit1223.js";
const TAG = new Date(2026, 11, 22), zwei = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
const ZEITEN = ["07:00-15:30", "20:00-04:30", "00:00-08:00", ""];
const UHREN = [[21, 12, 0], [22, 0, 30], [22, 8, 0], [22, 15, 29], [22, 15, 30], [22, 23, 59], [23, 0, 0], [23, 4, 29], [23, 4, 30], [24, 9, 0]];
describe("lnSchichtBeendet", () => {
  it("jour, nuit, sans heure : la même réponse que la ville", () => {
    for (const uhrzeit of ZEITEN) for (const [d, h, m] of UHREN) {
      const jetzt = new Date(2026, 11, d, h, m), [von, bis] = uhrzeit ? uhrzeit.split("-") : [null, null];
      expect(lnSchichtBeendet({ uhrzeit }, TAG, jetzt), `${uhrzeit || "ohne Zeit"} am ${d}. um ${h}:${m}`).toBe(schichtZeit({ datum: iso(TAG), von, bis, heute: iso(jetzt), uhr: `${zwei(h)}:${zwei(m)}` }).vorbei);
    }
  });
  it("la même réponse que la demande au Sakra", () => {
    for (const uhrzeit of ZEITEN) for (const [d, h, m] of UHREN) {
      const jetzt = new Date(2026, 11, d, h, m);
      expect(lnSchichtBeendet({ uhrzeit }, TAG, jetzt)).toBe(!["zukunft", "vor_schichtende"].includes(lnGrund({ uhrzeit, wirk: { zaehlt: true } }, { datum: TAG, jetzt })));
    }
  });
  it("sans date : pas finie, donc pas manquante", () => { expect(lnSchichtBeendet({ uhrzeit: "07:00-15:30" }, null)).toBe(false); });
  it("la coque compte par elle, une fois", () => { expect(readFileSync("src/legacy/App.jsx", "utf8").split('lnManagementListe(week,props.lnState||{},lnSd,lnKoepfe).filter(e=>e.nachweisPflichtig&&e.lnStand==="fehlt")')).toHaveLength(2); });   // 24.12 : la liste du LN-Management décide, et elle suit lnSchichtBeendet (lnZahlen1223.js)
});
