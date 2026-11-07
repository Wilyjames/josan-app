// AUDIT C.aud-vorschl — bancs ROUGES (constats V1, V2). Données inventées.
import { describe, it, expect } from "vitest";
import { kandidatScore } from "../planungsAssistent.js";
import { kandidatErklaerung, erklaerungSumme } from "../planungsErklaerung.js";
import { assistentCtx } from "../assistent/assistCtx.js";
import { matrixSchreiben, MATRIX_ART, LAGE, zuverlaessigkeitsDimension } from "../../modules/einsatzsteuerung/logic.js";

const sd = {
  mitarbeiter: [
    { id: "m1", name: "Anton Test", start: "Hauptstr 1, 10115 Berlin" },
    { id: "m2", name: "Berta Test", start: "Hauptstr 2, 10115 Berlin" },
  ],
  noten: {},
};
const dd = new Date("2026-11-10T12:00:00");

describe("V1 — la Leistungsnote ne pèse JAMAIS dans le Vorschlag (Wortlaut 157)", () => {
  it("le contexte assemblé par assistentCtx (écran Wochenplan + Assistent) ne transporte aucune note événementielle", () => {
    const ctx = assistentCtx({ stammdaten: sd, noten: { m1: 5, m2: 0 }, monatsMinuten: {}, wochenMinuten: {},
      qualis: [], arbzg: {}, namen: sd.mitarbeiter.map((m) => m.name), abwesenheiten: {}, vorwoche: null,
      verfAmTag: () => "", schulungen: [], tuerKontext: null }, dd);
    // Rouge attendu : sans `zuverlaessigkeit`, kandidatScore met notenPunkte = 0 pour tous.
    expect(ctx.zuverlaessigkeit).toBeTruthy();
  });
  it("deux candidats identiques sauf la note : même score — la bonne note ne fait pas gagner", () => {
    // LOT vorschlag-note (07.11.2026) : la note du Wortlaut 157 est la Leistungsnote ÉVÉNEMENTIELLE
    // (notation.bewertungEreignisse) — l'étoile `noten` est sortie du score (D1/U2.4) et reste ignorée.
    // La fixture porte donc les événements ; les étoiles restent, inversées, pour prouver qu'elles ne pèsent pas.
    const ctx = assistentCtx({ stammdaten: sd, noten: { m1: 0, m2: 5 }, monatsMinuten: {}, wochenMinuten: {},
      qualis: [], arbzg: {}, namen: sd.mitarbeiter.map((m) => m.name), abwesenheiten: {}, vorwoche: null,
      verfAmTag: () => "", schulungen: [], tuerKontext: null,
      bewertungEreignisse: [{ id: "e1", mitarbeiterId: "m1", quelle: "manuell", delta: 0 },
        { id: "e2", mitarbeiterId: "m2", quelle: "stellungnahme", delta: -40 }] }, dd);
    const a = kandidatScore("Anton Test", ctx, { datum: dd, tag: 1 });
    const b = kandidatScore("Berta Test", ctx, { datum: dd, tag: 1 });
    expect(a).not.toBe(b);
  });
  it("contrôle : avec une dimension fiabilité fournie, la note pèse bien (le moteur sait le faire)", () => {
    const zuv = zuverlaessigkeitsDimension([
      { maId: "m1", ereignisse: [{ delta: 0 }] }, { maId: "m2", ereignisse: [{ delta: -40 }] }]);
    const ctx = { sd, zuverlaessigkeit: { ...zuv, werte: { m1: 100, m2: 40 }, aktiv: true, median: 70 } };
    expect(kandidatScore("Anton Test", ctx, { datum: dd, tag: 1 }))
      .toBeGreaterThan(kandidatScore("Berta Test", ctx, { datum: dd, tag: 1 }));
  });
});

describe("V2 — la Begründung (scoreBeitraege) ne lit pas la même proximité que le score (matrice)", () => {
  it("matrice mesurée 8 km mais PLZ différentes : erklaerungSumme ≠ kandidatScore", () => {
    const sd2 = { mitarbeiter: [{ id: "m1", name: "Anton Test", start: "Hauptstr 1, 10115 Berlin" }] };
    const baustelle = "Werkweg 3, 80331 München";
    const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: sd2.mitarbeiter[0].start, nach: baustelle },
      { km: 8, lage: LAGE.BERECHNET, quelle: "osrm", am: "2026-11-01" });
    const ctx = { sd: sd2, tuerKontext: { distanzMatrix: matrix } };
    const score = kandidatScore("Anton Test", ctx, { datum: dd, tag: 1, adresse: baustelle });
    const erkl = kandidatErklaerung({ name: "Anton Test", datum: dd, tag: 1, adresse: baustelle }, ctx);
    const naehe = erkl.find((g) => g.code === "naehe");
    expect(naehe.punkte).toBe(40);            // la matrice dit « nah » → +40 dans le score
    expect(erklaerungSumme(erkl)).toBeCloseTo(score, 6);
  });
});
