// ============================================================
//  HOTFIX BUREAU ① (Proprietaire 11.11 13:45Z) — « ANFRAGEN — FREIGABE » : les
//  cartes de deux jours différents étaient mêlées dans une grille sans
//  en-tête. Attendu : Tag / KW / Monat, en-têtes, compte par groupe, le jour
//  de la SCHICHT ; Vorschlag et Freigegeben inchangés. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { anfragenNachZeit } from "../zeitOrdnung.js";
import { leitstandSortiert, anfrageZeitpunkt } from "../logic.js";

const A = [
  // déposée le 10.11 pour la Schicht du jeudi 12.11
  { id: "o1", status: "eingereicht", createdAt: "2026-11-10T07:00:00Z", schichtInfo: { datum: "2026-11-12T00:00:00Z" } },
  { id: "o2", status: "eingereicht", createdAt: "2026-11-11T07:00:00Z", schichtInfo: { datum: "2026-11-11T00:00:00Z" } },
  { id: "o3", status: "eingereicht", createdAt: "2026-11-11T09:00:00Z", schichtInfo: { datum: "2026-11-11T00:00:00Z" } },
  { id: "d1", status: "angenommen", createdAt: "2026-11-02T07:00:00Z", schichtInfo: { datum: "2026-11-02T00:00:00Z" } },
  { id: "d2", status: "abgelehnt", createdAt: "2026-11-09T07:00:00Z", schichtInfo: { datum: "2026-11-09T00:00:00Z" } },
];

describe("① Anfragen — Freigabe, rangées par le jour de la Schicht", () => {
  it("Tag : offenes d'abord (Mi 11.11 puis Do 12.11), puis les décidées du plus récent au plus ancien", () => {
    const r = anfragenNachZeit(leitstandSortiert(A), "tag", anfrageZeitpunkt);
    expect(r.map((x) => x.abschnitt)).toEqual(["offen", "entschieden"]);
    expect(r[0].gruppen.map((g) => [g.label, g.anzahl])).toEqual([["Mi 11.11.2026", 2], ["Do 12.11.2026", 1]]);
    expect(r[0].gruppen[1].eintraege.map((a) => a.id)).toEqual(["o1"]);
    expect(r[1].gruppen.map((g) => g.label)).toEqual(["Mo 09.11.2026", "Mo 02.11.2026"]);
  });
  it("KW et Monat", () => {
    expect(anfragenNachZeit(leitstandSortiert(A), "kw", anfrageZeitpunkt)[1].gruppen.map((g) => [g.label, g.anzahl]))
      .toEqual([["KW 46 · 09.11.–15.11.2026", 1], ["KW 45 · 02.11.–08.11.2026", 1]]);
    expect(anfragenNachZeit(leitstandSortiert(A), "monat", anfrageZeitpunkt)[0].gruppen.map((g) => [g.label, g.anzahl]))
      .toEqual([["November 2026", 3]]);
  });
  it("l'écran range ses cartes par cette règle, avec le sélecteur", () => {
    const s = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/anfragenNachZeit\(gezeigt, ordnung, anfrageZeitpunkt, \{ heute: berlinHeute \|\| null \}\)/);   // acte de registre 17.11 (M6.DIAG, kraftstoff:chronologisch_heute_zuerst) : les MÊMES trois arguments, plus l'aujourd'hui de Berlin que la règle AN lit ; AUS l'ignore
    expect(s).toMatch(/<ZeitOrdnungWahl wert=\{ordnung\}/);
    expect(s).toContain("gezeigt = wochenFilter ? wochenFilter.nur(sortiert) : sortiert");   // 25.12 : la semaine du haut, sans filtre la liste entière
    expect(s).not.toMatch(/\{sortiert\.map\(\(a\) => \(\s*<AnfrageKarte/);
  });
});
