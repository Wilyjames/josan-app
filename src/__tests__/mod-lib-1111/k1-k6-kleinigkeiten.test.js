// ============================================================
//  Audit 11.11.2026 (mod-lib) — six petites fautes d'utilitaires.
//   K1  initials : un émoji en tête de mot sortait en demi-paire (« � »).
//   K2  stunden / zahlAnzeige : « -0,0 h » et « -0 ».
//   K3  konsequenzen : « +1.5 h im Lohn » (point décimal dans un texte allemand).
//   K4  inBloecken(arr, 0) bouclait sans fin.
//   K5  lnTag : un instant ISO « 2026-08-31T22:00:00Z » (= 01.09. à Berlin)
//       était lu au jour UTC de son texte.
//   K6  buildICS sans `hinweise` levait une exception.
// ============================================================
import { describe, it, expect } from "vitest";
import { initials, stunden } from "../../lib/format.js";
import { zahlAnzeige } from "../../lib/zahlEingabe.js";
import { konsequenzen } from "../../lib/konsequenzen.js";
import { inBloecken } from "../../lib/ladeplan.js";
import { lnTag } from "../../lib/lnAbgleich.js";
import { buildICS, emptyBlock } from "../../lib/woche.js";

describe("K1 · initials", () => {
  it("un émoji reste entier", () => {
    expect(initials("😀 Müller")).toBe("😀M");
    expect(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(initials("😀 Müller"))).toBe(false);
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(initials("max muster")).toBe("MM");
    expect(initials("Anna Lena von Beispiel")).toBe("AL");
    expect(initials("  Eva ")).toBe("E");
    expect(initials("")).toBe("");
    expect(initials(null)).toBe("");
  });
});

describe("K2 · pas de zéro négatif à l'écran", () => {
  it("stunden", () => {
    expect(stunden(-0.04)).toBe("0,0 h");
    expect(stunden(-0.06)).toBe("-0,1 h");
    expect(stunden(7.5)).toBe("7,5 h");
    expect(stunden(null)).toBe("0,0 h");
  });
  it("zahlAnzeige", () => {
    expect(zahlAnzeige(-0.001)).toBe("0");
    expect(zahlAnzeige(-0.001, { geld: true })).toBe("0,00");
    expect(zahlAnzeige(-0.5)).toBe("-0,5");
    expect(zahlAnzeige(1234.5)).toBe("1.234,5");
  });
});

describe("K3 · konsequenzen écrit les heures à l'allemande", () => {
  const text = (lohnStunden) => JSON.stringify(konsequenzen({ lohnStunden }));
  it("« +1,5 h im Lohn »", () => {
    expect(text(1.5)).toContain("+1,5 h im Lohn");
    expect(text(-2.25)).toContain("-2,25 h im Lohn");
    expect(text(8)).toContain("+8 h im Lohn");
  });
});

describe("K4 · inBloecken ne boucle jamais sans fin", () => {
  it("taille 0, négative, illisible", () => {
    expect(inBloecken([1, 2, 3], 0).flat()).toEqual([1, 2, 3]);
    expect(inBloecken([1, 2, 3], -5).flat()).toEqual([1, 2, 3]);
    expect(inBloecken([1, 2, 3], "x").flat()).toEqual([1, 2, 3]);
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(inBloecken([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(inBloecken(null)).toEqual([]);
    expect(inBloecken(Array.from({ length: 45 }, (_, i) => i)).map((b) => b.length)).toEqual([20, 20, 5]);
  });
});

describe("K5 · lnTag lit un instant au jour de la maison", () => {
  it("« 2026-08-31T22:00:00.000Z » est le 1er septembre", () => {
    expect(lnTag("2026-08-31T22:00:00.000Z")).toBe("2026-09-01");
    expect(lnTag("2026-08-31T22:00:00.000Z")).toBe(lnTag(new Date("2026-08-31T22:00:00.000Z")));
  });
  it("un jour et un mois nus ne bougent pas", () => {
    expect(lnTag("2026-08-31")).toBe("2026-08-31");
    expect(lnTag("2026-09")).toBe("2026-09-01");
    expect(lnTag(" 2026-09-15")).toBe("2026-09-15");
    expect(lnTag("")).toBe("");
    expect(lnTag(null)).toBe("");
  });
});

describe("K6 · buildICS sans hinweise", () => {
  it("ne lève pas et rend le calendrier", () => {
    const b = emptyBlock(); b.titles[0] = "Köln Süd";
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:00", kunde: "DB Netz" };
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    const data = { weeks: [{ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] }] };
    expect(() => buildICS("Max Muster", data)).not.toThrow();
    expect(buildICS("Max Muster", data)).toContain("DTSTART:20261109T060000");
  });
});
