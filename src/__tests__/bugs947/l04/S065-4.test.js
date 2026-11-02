// ============================================================
//  BUGS-947 · L04 · S065-4 (MEDIUM) — fmtH(-30) RENDAIT « -1:-30 ».
//
//  `fmtH` (src/lib/format.js) ecrivait
//      `${Math.floor(min/60)}:${String(min%60).padStart(2,"0")}`
//  `Math.floor` DESCEND sur un negatif (-0,5 -> -1) et `%` garde le signe du
//  dividende (-30 % 60 = -30). Une demi-heure en moins s'affichait donc
//  « -1:-30 » : ni une heure, ni une duree, un texte que personne ne relit.
//
//  C'est la meme faute que le n°302 avait reparee dans `fmtCountdown` le
//  02.09 (« le signe se lit AVANT le calcul ») ; `fmtH` etait restee nue.
//  `fmtH` affiche des Abweichungen de Soll/Ist, qui sont signees par nature.
// ============================================================
import { describe, it, expect } from "vitest";
import { fmtH } from "../../../lib/format.js";

describe("S065-4 · une duree negative s'ecrit avec UN signe, devant", () => {
  it("① -30 min se lit « -0:30 », pas « -1:-30 »", () => {
    expect(fmtH(-30)).toBe("-0:30");
    expect(fmtH(-30)).not.toContain(":-");
  });

  it("② et les autres durees negatives suivent la meme regle", () => {
    expect(fmtH(-60)).toBe("-1:00");
    expect(fmtH(-90)).toBe("-1:30");
    expect(fmtH(-450)).toBe("-7:30");
    expect(fmtH(-1)).toBe("-0:01");
  });

  it("③ le texte est le miroir exact du positif, au signe pres", () => {
    for (const m of [1, 30, 59, 60, 90, 450, 1439, 1441]) {
      expect(fmtH(-m), `${m} min`).toBe("-" + fmtH(m));
    }
  });

  it("④ aucune sortie ne porte deux signes ni un signe au mauvais endroit", () => {
    for (const m of [-1, -30, -59, -60, -61, -600, -1440]) {
      expect(fmtH(m)).toMatch(/^-\d+:[0-5]\d$/);
    }
  });

  it("⑤ CE QUI NE CHANGE PAS : le positif, le zero et le vide", () => {
    expect(fmtH(450)).toBe("7:30");
    expect(fmtH(0)).toBe("0:00");
    expect(fmtH(null)).toBe("0:00");
    expect(fmtH(undefined)).toBe("0:00");
    expect(fmtH(60)).toBe("1:00");
    expect(fmtH(59)).toBe("0:59");
    expect(fmtH(1440)).toBe("24:00");
  });
});
