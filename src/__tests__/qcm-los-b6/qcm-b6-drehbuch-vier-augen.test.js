// ============================================================
//  QCM B6 (Inhaber-Entscheid, 30.10.2026) — « Principe des quatre yeux au
//  bureau : b) Quatre yeux obligatoires »
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, Zeile B6, auf
//  origin/docs/inhaber-entscheide). Wer eine Büro-Stunden-Zeile ERFASST hat,
//  validiert sie nicht selbst: die Validierung lässt die Stunden in die Lohn
//  zählen, sie verlangt eine ZWEITE Person.
//
//  Die App TRÄGT die Regel schon: src/modules/lohn/buero.js weist `pruefen`
//  ab (l.496, VIER_AUGEN_TEXT) und lässt `monatPruefen` die eigenen Zeilen
//  offen (l.535). Das echte Drehbuch und die FAKTEN liessen aber weiter die
//  Lohn validieren, was die Lohn selbst erfasst hatte — die Pforte gäbe
//  „refus“, wo beide „ok“ erwarten. Diese Bank hält die beiden Register an
//  der Regel der Pforte selbst fest, nicht an einer Kopie davon.
//
//  ROT AUF feat/qcm-los-b1-up @ 7170e0336 : die vier Gesten `buero-pruefen`
//  des 26.11 und die FAKTEN `pruefen` / `monatPruefen` standen bei der Lohn.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { vierAugenFehler, VIER_AUGEN_TEXT } from "../../modules/lohn/buero.js";
import { DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { FAKTEN, bereichVon, konto } from "../../../scripts/v10/lauf4/kontrollen.mjs";

const VALIDIERT = new Set(["bueroRepository.pruefen", "bueroRepository.monatPruefen"]);
const ERFASST = new Set(["bueroRepository.eintragen"]);
const person = (f) => f && f.eingabe && f.eingabe.akteur;

/** Jede Validierung einer Büro-Zeile, die auf ein Erfassen derselben Zeile folgt. */
function paare(datei) {
  const d = JSON.parse(readFileSync(join(DREHBUCH_DIR, datei), "utf8"));
  const gesten = d.gesten || [];
  const nachId = new Map(gesten.map((g) => [g.id, g]));
  const out = [];
  for (const v of gesten.filter((g) => VALIDIERT.has(g.tor))) {
    for (const id of v.nach || []) {
      const e = nachId.get(id);
      if (e && ERFASST.has(e.tor)) out.push({ v, e });
    }
  }
  return out;
}

const TAGE = readdirSync(DREHBUCH_DIR).filter((n) => n.endsWith(".v3.json")).sort();

//  Die B6-Schuld der ANDEREN Lose. Die Zahl ist ein Hauptbuch: zieht ein Lot seinen
//  Tag nach, FÄLLT diese Bank und verlangt, den Eintrag hier zu senken oder zu
//  streichen. So verjährt die Schuld nicht.
//  31.10.2026, K1E-11 / Bauliste B-03 (docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md
//  auf origin/docs/inhaber-entscheide): die fünf Tage 27.11 (11), 03.12 (12), 04.12,
//  07.12 und 08.12 (je 1) sind nachgezogen wie der 26.11 — die GF ist die zweite
//  Person. Das Hauptbuch steht auf 0; jeder neue Verstoss auf irgendeinem Tag färbt rot.
const OFFEN_ANDERE_LOSE = {};

//  Die nachgezogenen Tage, mit der Zahl ihrer Validierungen nach einem Erfassen.
//  Die Zahl hält fest, dass keine Validierung beim Nachziehen VERLOREN ging (eine
//  gestrichene Geste machte den Verstoss sonst unsichtbar statt behoben).
const NACHGEZOGEN = {
  "2026-11-26.v3.json": 4,
  "2026-11-27.v3.json": 11,
  "2026-12-03.v3.json": 12,
  "2026-12-04.v3.json": 1,
  "2026-12-07.v3.json": 1,
  "2026-12-08.v3.json": 1,
};

describe("QCM B6 · Erfasser ≠ Validierer — die FAKTEN", () => {
  const erf = FAKTEN["bueroRepository.eintragen"];

  it("die Regel der Pforte hat Zähne: derselbe Name wird abgewiesen", () => {
    expect(vierAugenFehler({ akteur: person(erf) }, person(erf))).toBe(VIER_AUGEN_TEXT);
  });

  for (const porte of ["bueroRepository.pruefen", "bueroRepository.monatPruefen"]) {
    it(`${porte} : die GF validiert als zweite Person`, () => {
      const f = FAKTEN[porte];
      expect(f.akteur).toBe("gf");
      expect(konto(f.akteur)).toBe("p-rolle-chefin");
      //  Die Hand, die validiert, ist nicht die Hand, die erfasst hat — gemessen an
      //  der Regel der Pforte selbst (buero.js), nicht an einem Namensvergleich hier.
      expect(person(f)).not.toBe(person(erf));
      expect(vierAugenFehler({ akteur: person(erf) }, person(f))).toBeNull();
    });

    it(`${porte} : kein Recht fest im Code — die Matrix trägt es als Standard`, () => {
      expect(FAKTEN[porte].recht).toEqual({ art: "matrix", bereich: "buero" });
      expect(bereichVon("buero").standard).toContain("gf");
    });
  }
});

describe("QCM B6 · Erfasser ≠ Validierer — das echte Drehbuch", () => {
  it("der 26.11 ist nachgezogen: die GF validiert, die Lohn hat erfasst", () => {
    const p = paare("2026-11-26.v3.json");
    expect(p).toHaveLength(4);
    for (const { v, e } of p) {
      expect(v.akteur.profil).toBe("gf");
      expect(v.akteur.konto).toBe("p-rolle-chefin");
      expect(e.akteur.profil).toBe("lohn");
      expect(v.akteur.konto).not.toBe(e.akteur.konto);
    }
  });

  for (const [datei, zahl] of Object.entries(NACHGEZOGEN)) {
    it(`${datei} ist nachgezogen (K1E-11) : ${zahl} Validierung(en) durch die GF, erfasst von der Lohn`, () => {
      const p = paare(datei);
      expect(p).toHaveLength(zahl);
      for (const { v, e } of p) {
        expect(v.akteur.profil, v.id).toBe("gf");
        expect(v.akteur.konto, v.id).toBe("p-rolle-chefin");
        expect(e.akteur.profil, e.id).toBe("lohn");
        expect(v.akteur.konto, v.id).not.toBe(e.akteur.konto);
        //  Die Kette zu zwei Personen bleibt sichtbar: die Validierung zeigt weiter
        //  auf das Erfassen der Lohn, und ihre Kennung nennt die Hand, die validiert.
        expect(v.id.split("|")[1], v.id).toBe("gf");
      }
    });
  }

  it("das Hauptbuch der anderen Lose steht auf 0 (K1E-11)", () => {
    expect(OFFEN_ANDERE_LOSE).toEqual({});
  });

  for (const datei of TAGE) {
    const schuld = OFFEN_ANDERE_LOSE[datei] || 0;
    it(`${datei} : ${schuld ? `${schuld} offene Verstösse (anderes Lot)` : "kein Verstoss"}`, () => {
      const verstoesse = paare(datei)
        .filter(({ v, e }) => v.akteur.konto === e.akteur.konto)
        .map(({ v }) => v.id);
      expect(verstoesse, verstoesse.length > schuld
        ? `NEUER B6-Verstoss in ${datei} : ${verstoesse.join(", ")}`
        : `${datei} ist nachgezogen — OFFEN_ANDERE_LOSE in dieser Bank senken oder streichen`,
      ).toHaveLength(schuld);
    });
  }
});
