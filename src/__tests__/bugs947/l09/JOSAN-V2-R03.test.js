// ============================================================
//  BUGS-947 · L09 · JOSAN-V2-R03 — « TAGE ALT » NE COMPTAIT JAMAIS.
//
//  `lnPriorisieren` prend `heute = new Date()` par défaut et le passait à
//  `tag()`, qui est `String(d).slice(0,10)`. Pour une Date cela rend
//  « Thu Oct 15 » : `new Date("Thu Oct 15T12:00:00")` est Invalid, l'écart en
//  jours vaut NaN, et `NaN > 60` comme `NaN > 30` sont faux. Les points
//  d'ancienneté (+30 / +15) du §8.1 ne s'appliquaient donc JAMAIS en
//  production — un LN de six mois sortait au même rang qu'un LN de la veille.
//
//  Mesure : un LN clos il y a 90 jours, `heute` passé en OBJET Date (ce que
//  fait le défaut par défaut). Avant : 0 point, aucun motif « Tage alt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { lnPriorisieren } from "../../../modules/ln/pruefscore.js";

const HEUTE = new Date(2026, 9, 15, 10, 0, 0); // 15.10.2026, heure de Berlin

describe("R03 · l'ancienneté d'un LN compte, même avec une Date", () => {
  it("DÉFAUT · 90 jours : +30 points et le motif « Tage alt »", () => {
    const [f] = lnPriorisieren([{ lnId: "a", baustelle: "Kaiserslautern", zeitraumBis: "2026-07-17" }],
      { heute: HEUTE });
    expect(f.punkte).toBe(30);
    expect(f.gruende.join(" ")).toMatch(/Tage alt/);
  });

  it("DÉFAUT · 45 jours : +15 points", () => {
    const [f] = lnPriorisieren([{ lnId: "b", baustelle: "Mannheim", zeitraumBis: "2026-08-31" }],
      { heute: HEUTE });
    expect(f.punkte).toBe(15);
  });

  it("DÉFAUT · l'écart n'est jamais NaN", () => {
    const [f] = lnPriorisieren([{ lnId: "c", baustelle: "Hanau", zeitraumBis: "2026-07-17" }],
      { heute: HEUTE });
    expect(f.gruende.some((g) => /NaN/.test(g))).toBe(false);
  });

  it("SAIN · une chaîne « AAAA-MM-JJ » marche comme avant", () => {
    const [f] = lnPriorisieren([{ lnId: "d", baustelle: "Fulda", zeitraumBis: "2026-07-17" }],
      { heute: "2026-10-15" });
    expect(f.punkte).toBe(30);
  });

  it("SAIN · un LN récent ne gagne aucun point d'ancienneté", () => {
    const [f] = lnPriorisieren([{ lnId: "e", baustelle: "Worms", zeitraumBis: "2026-10-10" }],
      { heute: HEUTE });
    expect(f.punkte).toBe(0);
  });

  it("DÉFAUT · le tri remonte l'ancien devant le récent", () => {
    const l = lnPriorisieren([
      { lnId: "neu", baustelle: "Neu", zeitraumBis: "2026-10-14" },
      { lnId: "alt", baustelle: "Alt", zeitraumBis: "2026-05-01" },
    ], { heute: HEUTE });
    expect(l[0].lnId).toBe("alt");
  });
});
