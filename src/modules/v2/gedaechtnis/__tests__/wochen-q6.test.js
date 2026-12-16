// V2 · L6 · Q6 aligné — essai 5 (§3.3), §15.1 « Réparer l'alignement », recettes R46 et R47. Données fictives.
import { describe, it, expect } from "vitest";
import { korrelation, wirkungGemessen } from "../../../zwillingRegler/q6/wirkung.js";
import { anteileAusHistorie } from "../../../zwillingRegler/leitstand/kette.js";
import { wochenPaare as raWochenPaare } from "../../l0/regeln.js";
import { wochenPaare, zusammenhangAusgerichtet, reihenAusHistorie, wirkungAusgerichtet, wochenSchluessel, MIN_PAARE, SCHWELLE } from "../wochen.js";
import { MIN_WOCHEN, SCHWELLE as ALT_SCHWELLE } from "../../../zwillingRegler/q6/wirkung.js";

// Six semaines fictives (lundis ISO 2026, S1..S6), base 100 Std. (concept §15.1)
const MO = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
const BESTAETIGT = [75, 90, 75, 90, 75, null];      // S6 absente
const NACHGEWIESEN = [null, 35, 60, 35, 60, 35];    // S1 absente
const serie = (werte) => werte.map((wert, i) => ({ montag: MO[i], wert }));
const zeilen = () => MO.flatMap((montag, i) => [
  { montag, glied: 1, stunden: 100 },
  ...(BESTAETIGT[i] != null ? [{ montag, glied: 3, stunden: BESTAETIGT[i] }] : []),
  ...(NACHGEWIESEN[i] != null ? [{ montag, glied: 5, stunden: NACHGEWIESEN[i] }] : []),
]);

describe("Essai 5 · l'ancien calcul Q6 donne +1, le calcul aligné −1", () => {
  it("ancien : q6/wirkung.js (clé hotfix:wirkung_datum_1215 absente) annonce un lien positif +1 vers le maillon 5", () => {
    const alt = wirkungGemessen(anteileAusHistorie(zeilen()), 3);
    expect(alt.gemessen).toBe(true);
    expect(alt.wirkt).toContainEqual({ nr: 5, r: 1 });
    // les listes filtrées sans date, alignées par la fin
    expect(korrelation([75, 90, 75, 90, 75], [35, 60, 35, 60, 35])).toBeCloseTo(1, 10);
  });
  it("V2 : jointure par lundi ISO + année + périmètre → 4 paires S2–S5, r = −1, aucune suggestion positive", () => {
    const neu = wirkungAusgerichtet(reihenAusHistorie(zeilen()), 3);
    expect(neu.gemessen).toBe(true);
    expect(neu.wirkt).toEqual([{ nr: 3 }]);
    expect(neu.gegenlaeufig).toEqual([{ nr: 5, r: -1, n: 4 }]);
    const z = zusammenhangAusgerichtet(serie(BESTAETIGT), serie(NACHGEWIESEN));
    expect(z.messbar).toBe(true);
    expect(z.r).toBe(-1);
    expect(z.n).toBe(4);
    expect(z.paare.map((p) => [p.x, p.y])).toEqual([[90, 35], [75, 60], [90, 35], [75, 60]]);
    expect(z.paare.map((p) => p.montag)).toEqual(MO.slice(1, 5));
    expect(z.ausgeschlossen.map((x) => [x.montag, x.grund])).toEqual([[MO[0], "b_nicht_gemessen"], [MO[5], "a_nicht_gemessen"]]);
    expect(z.autonomErlaubt).toBe(false);
    expect(z.text).toMatch(/^4 gemeinsame Wochen von 6 · gegenläufig \(r = -1\) · kleine Stichprobe/);
  });
  it("mêmes constantes que q6/wirkung.js ; le r vient de R-A (l0/regeln.js), identique à l'ancien Pearson sur les paires alignées", () => {
    expect(MIN_PAARE).toBe(MIN_WOCHEN);
    expect(SCHWELLE).toBe(ALT_SCHWELLE);
    const z = zusammenhangAusgerichtet(serie(BESTAETIGT), serie(NACHGEWIESEN));
    const ra = raWochenPaare(serie(BESTAETIGT), serie(NACHGEWIESEN));
    expect(z.r).toBe(ra.r);
    expect(ra.r).toBeCloseTo(korrelation(z.paare.map((p) => p.x), z.paare.map((p) => p.y)), 10);
  });
});

describe("R46 · inverser l'ordre de réception", () => {
  it("−1 dans les deux ordres, aucun signal positif ni adaptation automatique", () => {
    const a = serie(BESTAETIGT), b = serie(NACHGEWIESEN);
    for (const [x, y] of [[a, b], [[...a].reverse(), [...b].reverse()], [[a[3], a[0], a[5], a[1], a[4], a[2]], [b[2], b[5], b[0], b[4], b[1], b[3]]]]) {
      const z = zusammenhangAusgerichtet(x, y);
      expect(z.r).toBe(-1);
      expect(z.n).toBe(4);
      expect(z.ueberSchwelle).toBe(false);
      expect(z.autonomErlaubt).toBe(false);
    }
    const rev = zeilen().reverse();
    expect(wirkungAusgerichtet(reihenAusHistorie(rev), 3).wirkt).toEqual([{ nr: 3 }]);
  });
});

describe("R47 · zéro mesuré, absence, trois paires, série constante, même n° de semaine sur deux années", () => {
  it("un zéro mesuré reste une paire ; une absence est écartée APRÈS la jointure", () => {
    const a = [{ montag: MO[0], wert: 0 }, { montag: MO[1], wert: 10 }, { montag: MO[2], wert: 20 }, { montag: MO[3], wert: 30 }, { montag: MO[4], wert: null }];
    const b = [{ montag: MO[0], wert: 5 }, { montag: MO[1], wert: 0 }, { montag: MO[2], wert: 15 }, { montag: MO[3], wert: 25 }, { montag: MO[4], wert: 40 }];
    const j = wochenPaare(a, b);
    expect(j.paare.map((p) => [p.x, p.y])).toEqual([[0, 5], [10, 0], [20, 15], [30, 25]]);
    expect(j.ausgeschlossen).toEqual([expect.objectContaining({ montag: MO[4], grund: "a_nicht_gemessen" })]);
  });
  it("trois paires seulement → « nicht messbar », aucun r", () => {
    const z = zusammenhangAusgerichtet(serie([1, 2, 3, null, null, null]), serie([3, 1, 2, 4, 5, 6]));
    expect(z.messbar).toBe(false);
    expect(z.grund).toBe("zu_wenig_paare");
    expect(z.r).toBeUndefined();
    expect(z.text).toBe("Zusammenhang nicht messbar · 3 gemeinsame Wochen von 6, mindestens 4 nötig");
  });
  it("série constante → « nicht messbar » (konstant)", () => {
    const z = zusammenhangAusgerichtet(serie([50, 50, 50, 50, 50, 50]), serie([1, 2, 3, 4, 5, 6]));
    expect(z.messbar).toBe(false);
    expect(z.grund).toBe("konstant");
  });
  it("la semaine 45 de 2025 ne se joint pas à la semaine 45 de 2026", () => {
    expect(wochenSchluessel("2025-11-03").schluessel).toBe("2025-W45|betrieb");
    expect(wochenSchluessel("2026-11-02").schluessel).toBe("2026-W45|betrieb");
    const a = [{ montag: "2025-11-03", wert: 1 }, { montag: "2025-11-10", wert: 2 }, { montag: "2025-11-17", wert: 3 }, { montag: "2025-11-24", wert: 4 }];
    const b = [{ montag: "2026-11-02", wert: 4 }, { montag: "2026-11-09", wert: 3 }, { montag: "2026-11-16", wert: 2 }, { montag: "2026-11-23", wert: 1 }];
    const z = zusammenhangAusgerichtet(a, b);
    expect(z.n).toBe(0);
    expect(z.messbar).toBe(false);
  });
  it("année ISO : le 2026-12-31 appartient à 2026-W53, le 2027-01-01 aussi (même lundi)", () => {
    expect(wochenSchluessel("2026-12-31").schluessel).toBe("2026-W53|betrieb");
    expect(wochenSchluessel("2027-01-01").montag).toBe("2026-12-28");
  });
  it("périmètre : deux sites ne se mélangent pas ; une révision d'une même semaine est rendue", () => {
    const a = MO.slice(0, 4).map((montag, i) => ({ montag, wert: i, umfang: "A" }));
    const b = MO.slice(0, 4).map((montag, i) => ({ montag, wert: i, umfang: "B" }));
    expect(wochenPaare(a, b).paare).toHaveLength(0);
    const rev = wochenPaare([{ montag: MO[0], wert: 1 }, { montag: MO[0], wert: 2, revision: 2 }], [{ montag: MO[0], wert: 9 }]);
    expect(rev.paare).toEqual([expect.objectContaining({ x: 2, y: 9 })]);
    expect(rev.revisionen).toEqual([{ schluessel: "2026-W45|betrieb", ersetzt: 1, durch: 2 }]);
  });
  it("reihenAusHistorie garde « nicht gemessen » (null) distinct d'un zéro", () => {
    const r = reihenAusHistorie([{ montag: MO[0], glied: 1, stunden: 100 }, { montag: MO[0], glied: 3, stunden: 0 }, { montag: MO[0], glied: 5, stunden: null }]);
    expect(r[3]).toEqual([{ montag: MO[0], wert: 0, umfang: "betrieb" }]);
    expect(r[5]).toEqual([{ montag: MO[0], wert: null, umfang: "betrieb" }]);
  });
});
