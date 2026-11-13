// M2.a2-durch (13.11) — FAUTE-A2-partiels-29 (mineure) : l'heure de la Frist n'était
// pas revue quand la date changeait (demain 12:00, puis aujourd'hui à 15:10 :
// 12:00 restait — une Frist passée, refusée ensuite par le serveur).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fristBeiDatumWechsel } from "../../modules/anforderungen/dispoAnsicht.js";

const um = (h, m) => new Date(2026, 10, 11, h, m);

describe("FAUTE-A2-partiels-29 · la Frist suit la date", () => {
  it("aujourd'hui 15:10, l'heure 12:00 gardée est passée : la prochaine heure de la liste", () => {
    expect(fristBeiDatumWechsel("2026-11-11", "12:00", um(15, 10))).toBe("15:30");
  });
  it("une heure encore à venir est gardée", () => {
    expect(fristBeiDatumWechsel("2026-11-11", "18:00", um(15, 10))).toBe("18:00");
    expect(fristBeiDatumWechsel("2026-11-12", "08:00", um(15, 10))).toBe("08:00");
  });
  it("sans heure : la règle de fristStandardZeit", () => {
    expect(fristBeiDatumWechsel("2026-11-12", "", um(15, 10))).toBe("12:00");
  });
  it("le formulaire passe par la règle à chaque changement de date", () => {
    const J = readFileSync(new URL("../../modules/anforderungen/components/DispoAnforderungen.jsx", import.meta.url), "utf8");
    expect(J).toContain('return neu.slice(0, 10) + "T" + fristBeiDatumWechsel(neu.slice(0, 10), neu.slice(11, 16));');
  });
});
