// l-revue-c 11.11 — preuve que l'interrupteur `lohn_revue_lib` à AUS (défaut) laisse la paie EXACTEMENT
// celle de la tête du train 30 (origin/coord/train-ecrans-5 @fddbebab1, avant G1/G5/G6).
// L'empreinte EMPREINTE_TRAIN a été calculée en jouant `messung` sur le lohn.js de cette tête
// (copie temporaire, hors dépôt) ; à AUS, le lohn.js de cette branche doit donner la même empreinte.
// 10 960 mesures (netMinutes, istTagVersatz, zuschlagZahlt, zuschlaegeFuer, kategorienLohn) ; écart train↔AUS : 0 ; train↔AN : 4 378.
// Personnes et taux : ceux du monde de démo et du banc (inventés).
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import * as L from "../../lib/lohn.js";
import { demoData } from "../../lib/demoData.js";

export function messung(lohn, sd) {
  const out = [];
  const hh = ["00", "05", "06", "07", "13", "20", "21", "22", "23", "24", "25"];
  const mm = ["00", "15", "30", "45", "59", "60", "61", "75", "99"];
  const zeiten = [];
  for (const h of hh) for (const m of mm) zeiten.push(`${h}:${m}`);
  zeiten.push("7.30", "15.00", "07.60", "", "x");
  for (const a of zeiten) for (const b of zeiten) out.push(lohn.netMinutes(a, b));
  for (const a of ["22:00", "23:30", "01:70"]) for (const b of ["06:00", "05:75"]) out.push(lohn.istTagVersatz(a, b, "01:70", "06:00"), lohn.istTagVersatz("22:00", "06:00", a, b));
  for (const proz of [-25, -10, -0.5, 0, 0.4, 10, 25, "-10", "x", null]) out.push(lohn.zuschlagZahlt({ proz }));
  out.push(lohn.zuschlagZahlt({ einheit: "eur", eurProStunde: "1,5" }), lohn.zuschlagZahlt({ einheit: "eur", eurProStunde: "-1" }));
  const tage = [new Date(2026, 10, 11), new Date(2026, 10, 15), new Date(2026, 11, 25), new Date(2026, 11, 31)];
  for (const [von, bis] of [["20:00", "05:45"], ["20:00", "05:75"], ["06:00", "14:30"], ["22:00", "06:00"], ["13:60", "22:00"]])
    for (const d of tage) out.push(lohn.zuschlaegeFuer(sd, { von, bis, net: lohn.netMinutes(von, bis) }, d, 20));
  const sdN = { ...sd, zuschlaege: [...(sd.zuschlaege || []), { id: "neg", name: "Abzug", typ: "nacht", proz: -10, von: "20:00", bis: "06:00" }] };
  for (const d of tage) out.push(lohn.zuschlaegeFuer(sdN, { von: "20:00", bis: "05:45", net: 540 }, d, 20));
  const MA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" };
  for (const std of [14.03, 13.5, 15.07, 12.41])
    for (const stunden of [0.5, 1.5, 5.5, 7.25, 8, 3.3])
      for (const kuerzel of ["UP", "K", "U", "FT"])
        out.push(lohn.kategorienLohn({ mitarbeiter: [MA], loehne: { m1: { std } } }, MA, [{ kuerzel, stunden, datum: "2026-11-05" }]));
  return out;
}
export const empreinte = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");

const EMPREINTE_TRAIN = "d88941ae19521ff1e8689c3b13642ba2b451e2c0d7e3dea7bfda054b874bd5fb";

afterEach(() => L.lohnRevueLibSetzen(false));

describe("lohn_revue_lib AUS = la paie de la tête du train", () => {
  it("AUS est le défaut", () => expect(L.lohnRevueLib()).toBe(false));
  it("AUS : même empreinte que le lohn.js du train 30", () => {
    expect(empreinte(messung(L, demoData().stammdaten))).toBe(EMPREINTE_TRAIN);
  });
  it("AN : l'empreinte change (les trois règles mordent)", () => {
    L.lohnRevueLibSetzen(true);
    expect(empreinte(messung(L, demoData().stammdaten))).not.toBe(EMPREINTE_TRAIN);
  });
});
