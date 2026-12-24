// V2 · L6 · Q6 aligné — essai 5 (§3.3), §15.1 « Réparer l'alignement », recettes R46 et R47. Données fictives.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { wochenPaare as raWochenPaare } from "../../l0/regeln.js";
import { reihenAusKetteWoche } from "../../zeit/lesen/ketteWoche.js";
import { wochenPaare, zusammenhangAusgerichtet, reihenAusHistorie, wirkungAusgerichtet, wirkungAlt, methodenVergleich, wochenSchluessel, MIN_PAARE, SCHWELLE } from "../wochen.js";

// Vague 2 : AUCUN import du code de l'app (q6/wirkung.js et leitstand/kette.js tirent la paie par chaîne transitive :
// backendFlag → … → woche.js). La concordance avec l'ancien calcul se vérifie sur le TEXTE source, lu sans l'exécuter.
const QUELLE = readFileSync(resolve(__dirname, "../../../zwillingRegler/q6/wirkung.js"), "utf8");
const korrelation = (a, b) => { // Pearson de référence pour les tests
  const n = a.length, mx = a.reduce((s, v) => s + v, 0) / n, my = b.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (a[i] - mx) * (b[i] - my); sxx += (a[i] - mx) ** 2; syy += (b[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
};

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
  it("ancien : la réplique versionnée de q6/wirkung.js (clé hotfix:wirkung_datum_1215 absente) annonce +1 vers le maillon 5", () => {
    const alt = wirkungAlt(reihenAusHistorie(zeilen()), 3);
    expect(alt.gemessen).toBe(true);
    expect(alt.wirkt).toContainEqual({ nr: 5, r: 1 });
    // les listes filtrées sans date, alignées par la fin
    expect(korrelation([75, 90, 75, 90, 75], [35, 60, 35, 60, 35])).toBeCloseTo(1, 10);
  });
  it("la réplique suit le texte source de q6/wirkung.js (lignes 9, 10, 18, 26, 36, 41–44)", () => {
    expect(QUELLE).toMatch(/export const MIN_WOCHEN = 2;/);   // 24.12.2026, ordre du Chef : plus de minimum de 4
    expect(QUELLE).toMatch(/export const SCHWELLE = 0\.5;/);
    expect(QUELLE).toContain("const x = a.slice(-n), y = b.slice(-n);");
    expect(QUELLE).toContain(".map(Number).filter(Number.isFinite).slice(-12)");
    expect(QUELLE).toContain("if (q.length < MIN_WOCHEN) return { gemessen: false, wirkt: geschrieben, grund: \"zu_wenig_verlauf\" };");
    expect(QUELLE).toContain("const r = korrelation(q.slice(-n), z.slice(-n));");
    expect(QUELLE).toContain("if (r != null && r >= SCHWELLE) aval.push({ nr: k, r: R2(r) });");
    expect(MIN_PAARE).toBe(2);
    expect(SCHWELLE).toBe(0.5);
  });
  it("§15.1 point 6 : comparaison des deux méthodes, le maillon 5 est listé « zu prüfen », rien n'est corrigé seul", () => {
    const v = methodenVergleich(reihenAusHistorie(zeilen()), 3);
    expect(v.alt.methode).not.toBe(v.neu.methode);
    expect(v.zuPruefen).toEqual([{ nr: 5, altR: 1, neuR: -1, grund: "gegenlaeufig", text: "Glied 5: alte Methode r = 1, ausgerichtet gegenläufig (r = -1, aus 4 Wochen) · Vorschlag prüfen" }]);
    expect(v.autonomErlaubt).toBe(false);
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
  it("le r vient de R-A (l0/regeln.js), identique au Pearson sur les paires alignées ; les séries viennent du lecteur R-A", () => {
    expect(Object.fromEntries(Object.entries(reihenAusHistorie(zeilen())).map(([k, v]) => [k, v.map(({ montag, wert }) => ({ montag, wert }))]))).toEqual(reihenAusKetteWoche(zeilen()));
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
  it("24.12. (ordre du Chef, plus de minimum de 4) : trois paires sont mesurées et dites avec leur nombre ; une seule → « nicht messbar », aucun r", () => {
    const z = zusammenhangAusgerichtet(serie([1, 2, 3, null, null, null]), serie([3, 1, 2, 4, 5, 6]));
    expect([z.messbar, z.n, z.r]).toEqual([true, 3, -0.5]);
    expect(z.text).toBe("3 gemeinsame Wochen von 6 · gegenläufig (r = -0,5) · kleine Stichprobe, kein Beleg für eine Wirkung");
    const zwei = zusammenhangAusgerichtet(serie([1, 2, null, null, null, null]), serie([3, 1, 2, 4, 5, 6]));
    expect([zwei.messbar, zwei.n, zwei.r]).toEqual([true, 2, -1]);
    const eins = zusammenhangAusgerichtet(serie([1, null, null, null, null, null]), serie([3, 1, 2, 4, 5, 6]));
    expect(eins.messbar).toBe(false);
    expect(eins.grund).toBe("zu_wenig_paare");
    expect(eins.r).toBeUndefined();
    expect(eins.text).toBe("Zusammenhang nicht messbar · 1 gemeinsame Woche von 6 · ein Zusammenhang zeigt sich erst ab der zweiten Woche");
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
