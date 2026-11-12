// ============================================================
//  D1–D3 (revue de lib/dates.js, l-f19) — interrupteur `datum_streng`, AUS par défaut.
//  AUS : la lecture d'hier, au caractère près (fautes comprises, gardées ici
//  comme TÉMOINS). AN : D1 « JJ.MM.AAAA » se lit jour.mois ; D2 une date
//  impossible n'est pas une date ; D3 minuit de Berlin, sur tout appareil.
//  ROUGE avant : `datumStrengSetzen` n'existe pas (les cas AN tombent).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as D from "../../lib/dates.js";

const an = (v) => { expect(typeof D.datumStrengSetzen, "l'interrupteur existe").toBe("function"); D.datumStrengSetzen(v); };
afterEach(() => { if (typeof D.datumStrengSetzen === "function") D.datumStrengSetzen(false); });

describe("datum_streng · AUS = hier", () => {
  it("AUS par défaut", () => { expect(typeof D.datumStreng === "function" ? D.datumStreng() : false).toBe(false); });
  it("AUS : les témoins d'hier (D1 MM.JJ, D2 débordement)", () => {
    if (typeof D.datumStrengSetzen === "function") D.datumStrengSetzen(false);
    expect(D.monthKey("05.10.2026")).toBe("2026-05");
    expect(D.monthKey("2026-02-30")).toBe("2026-03");
    expect(D.monthKey("2026-10-05")).toBe("2026-10");
  });
});

describe("datum_streng · AN", () => {
  it("D1 : « 05.10.2026 » est le 5 octobre ; « 13.10.2026 » existe ; l'ISO ne bouge pas", () => {
    an(true);
    expect(D.monthKey("05.10.2026")).toBe("2026-10");
    expect(D.monthKey("13.10.2026")).toBe("2026-10");
    expect(D.berlinTag("05.10.2026")).toBe("2026-10-05");
    expect(D.isoWeek("05.10.2026")).toBe(41);
    expect(D.monthKey("2026-10-05")).toBe("2026-10");
    expect(D.revDate("2026-10-05T10:00:00Z").toISOString()).toBe("2026-10-05T10:00:00.000Z");
    expect(D.revDate("05.10.2026 08:30").toISOString()).toBe("2026-10-05T06:30:00.000Z");   // heure de Berlin (été)
  });
  it("D2 : une date impossible n'est pas une date", () => {
    an(true);
    expect(D.monthKey("2026-02-30")).toBeFalsy();
    expect(D.monthKey("2026-13-01")).toBeFalsy();
    expect(D.tagStart("2026-02-30")).toBeNull();
    expect(D.revDate("31.02.2026")).toBeNull();
  });
  it("D3 : la nuit de bascule compte 60 min de plus, à Berlin comme sur un appareil en UTC", () => {
    const tz = process.env.TZ;
    try {
      process.env.TZ = "UTC";
      expect(D.minutenSeitBasis("2026-10-19", 6, 180), "AUS en UTC : le témoin d'hier").toBe(8820);
      an(true);
      expect(D.minutenSeitBasis("2026-10-19", 6, 180)).toBe(8880);
      process.env.TZ = "Europe/Berlin";
      expect(D.minutenSeitBasis("2026-10-19", 6, 180)).toBe(8880);
      expect(D.minutenSeitBasis("2026-10-12", 6, 180), "semaine ordinaire").toBe(8820);
    } finally { process.env.TZ = tz; }
  });
});
