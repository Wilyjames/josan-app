// Passage à blanc du gardien carburant : des nombres, rien d'écrit, clé service seulement.
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { waechterProbe, SCHALTER } from "../../../supabase/functions/ks-schaetz-waechter/kern.js";

const lot = [{ id: "ks-schaetzung:2026-W52:a", an: "dispo" }, { id: "ks-schaetzung:2026-W52:b", an: "dispo" }, { id: "ks-schaetzung:2026-W52:c", an: "ma:x" }];
const probe = (mehr = {}) => waechterProbe({
  karteLesen: async () => ({}),
  quellenBauen: () => ({}),
  lauf: async () => ({ bereit: true, lot, jeWoche: [{ praefix: "ks-schaetzung:2026-W52:" }], wochen: ["2026-W52"] }),
  empfaenger: async (an) => (an === "dispo" ? ["u1", "u2"] : []),
  bestand: async () => [
    { empfaenger_id: "u1", quelle_id: "ks-schaetzung:2026-W52:a", zurueckgezogen_am: null },
    { empfaenger_id: "u1", quelle_id: "ks-schaetzung:2026-W52:alt", zurueckgezogen_am: null },
    { empfaenger_id: "u2", quelle_id: "ks-schaetzung:2026-W52:a", zurueckgezogen_am: "2026-12-20" },
  ],
  ...mehr,
});

describe("passage à blanc", () => {
  it("compte, clé AUS comprise, et ne rend aucun identifiant", async () => {
    let karte = null;
    const r = await probe({ leserSetzen: (l) => { karte = l(); } });
    expect(karte[SCHALTER]).toBe("an");
    expect(r).toEqual({ trocken: true, bereit: true, wochen: 1, alarme: 3, alarme_ohne_empfaenger: 1, personen: 2, glocken_neu: 3, personen_neu: 2, glocken_schon_offen: 1, glocken_zurueckgezogen: 1 });
  });
  it("une source manque : pas de chiffres", async () => {
    expect(await probe({ lauf: async () => ({ bereit: false, fehlt: "plan" }) })).toEqual({ trocken: true, bereit: false, fehlt: "plan" });
  });
  it("index.ts : à blanc seulement avec la clé service", () => {
    const q = readFileSync("supabase/functions/ks-schaetz-waechter/index.ts", "utf8");
    expect(q).toContain("const trocken = dienst && ");
  });
});
