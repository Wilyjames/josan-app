// audit-1111 L20 : ce banc décrit l'état AUS de l'interrupteur `lohn:vertragwechsel_rueckwirkend` (écriture d'avant,
// contrat d'aujourd'hui dans le Verlauf). EIN : banc src/modules/lohn/__tests__/audit-1111/l20-vertragwechsel-rueckwirkend.rouge.test.js.
// 06.11.2026 · lot lohn-buero (L-B4 / L-M9) — la Vertragsart datée : lecteur `vertragAm`, écrivain `vertragWechsel`.
import { describe, it, expect } from "vitest";
import { vertragAm, maVertragAm, vertragWechsel, absenzBezahlt, zuschlagVertragGesperrt, vmaVertragErlaubt, zuschlaegeErlaubt } from "../vertrag.js";

const MA = { id: "x", name: "P-X", vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2026-10-31", vertrag: "werkstudent_80" }, { bis: "2026-06-30", vertrag: "teilzeit_80" }] };

describe("vertragAm : le contrat du jour", () => {
  it("chaque jour lit son contrat, bornes comprises", () => {
    expect(vertragAm(MA, "2026-06-30")).toBe("teilzeit_80");
    expect(vertragAm(MA, "2026-07-01")).toBe("werkstudent_80");
    expect(vertragAm(MA, "2026-10-31")).toBe("werkstudent_80");
    expect(vertragAm(MA, "2026-11-01")).toBe("vollzeit_168");
    expect(vertragAm(MA, new Date(2026, 9, 15))).toBe("werkstudent_80");
  });
  it("sans date, ou sans Verlauf : le contrat d'aujourd'hui, le même objet", () => {
    expect(vertragAm(MA, null)).toBe("vollzeit_168");
    const nu = { vertrag: "teilzeit_80" };
    expect(maVertragAm(nu, "2020-01-01")).toBe(nu);
  });
});

describe("vertragWechsel : l'écriture datée", () => {
  it("l'ancien contrat vaut jusqu'à la veille", () => {
    expect(vertragWechsel({ vertrag: "werkstudent_80" }, "vollzeit_168", "2026-11-01"))
      .toEqual({ vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2026-10-31", vertrag: "werkstudent_80" }] });
  });
  it("deux changements le même mois : le second coupe ce qui finissait après", () => {
    const a = { vertrag: "vollzeit_168", ...vertragWechsel({ vertrag: "werkstudent_80" }, "vollzeit_168", "2026-11-15") };
    expect(vertragWechsel(a, "teilzeit_80", "2026-11-10").vertragVerlauf).toEqual([{ bis: "2026-11-09", vertrag: "vollzeit_168" }]);
  });
  it("A.rel-paie (L-B4-W) : aller-retour le même jour → plus aucune trace, le Verlauf est vidé", () => {
    const ws = { vertrag: "werkstudent_80" };
    const a = { ...ws, ...vertragWechsel(ws, "vollzeit_168", "2026-11-15") };
    const b = { ...a, ...vertragWechsel(a, "werkstudent_80", "2026-11-15") };
    expect(b.vertrag).toBe("werkstudent_80");
    expect(b.vertragVerlauf).toBeUndefined();
  });
  it("rien ne change, ou date illisible : aucun Verlauf", () => {
    expect(vertragWechsel({ vertrag: "teilzeit_80" }, "teilzeit_80", "2026-11-01")).toEqual({ vertrag: "teilzeit_80" });
    expect(vertragWechsel({ vertrag: "teilzeit_80" }, "vollzeit_168", "")).toEqual({ vertrag: "vollzeit_168" });
    expect(vertragWechsel({}, "vollzeit_168", "2026-11-01")).toEqual({ vertrag: "vollzeit_168" });
  });
});

describe("les lecteurs du jour suivent le contrat du jour", () => {
  const SD = { lnAbgleich: {} };
  it("Krank : payé sous Vollzeit, pas sous Teilzeit (n°64), le jour décide", () => {
    const m = { vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2026-11-14", vertrag: "vollzeit_168" }] };
    expect(absenzBezahlt(SD, m, "krank", "2026-11-05")).toBe(true);
    expect(absenzBezahlt(SD, m, "krank", "2026-11-20")).toBe(false);
  });
  it("Zuschläge / VMA : un jour sous Vollzeit n'est pas gelé par la Teilzeit d'après", () => {
    const m = { vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2026-11-14", vertrag: "vollzeit_168" }] };
    expect(zuschlagVertragGesperrt(m, SD, "2026-11-05")).toBe(false);
    expect(zuschlagVertragGesperrt(m, SD, "2026-11-20")).toBe(zuschlagVertragGesperrt({ vertrag: "teilzeit_80" }, SD, "2026-11-20"));
    expect(vmaVertragErlaubt(m, SD, "2026-11-05")).toBe(true);
  });
  it("contrat « ohne Zuschläge » à partir du 15 : le 05 (Vollzeit) garde ses Zuschläge", () => {
    const m = { vertrag: "teilzeit_80_oz", vertragVerlauf: [{ bis: "2026-11-14", vertrag: "vollzeit_168" }] };
    expect(zuschlaegeErlaubt(m, SD, "2026-11-05")).toBe(true);
    expect(zuschlaegeErlaubt(m, SD, "2026-11-20")).toBe(false);
  });
});
