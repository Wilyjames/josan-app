import { describe, it, expect } from "vitest";
import { maIstHinweise, pausenStufen } from "../maIstHinweis.js";
import { pauseMinFor } from "../../../lib/lohn.js";

/** Relit la phrase comme le ferait le Mitarbeiter : la pause qu'elle annonce pour h heures brutes. */
function annonce(satz, h) {
  let p = 0;
  for (const m of satz.matchAll(/(ab|mehr als) ([\d,]+) Std\. → (\d+) Min\./g)) {
    const schwelle = Number(m[2].replace(",", "."));
    if (m[1] === "ab" ? h >= schwelle : h > schwelle) p = Number(m[3]);
  }
  return p;
}
const DAUER = [5, 5.5, 6, 6.5, 9, 9.5, 10];

describe("MA-App v19 · Hinweise unter « Zeiten erfassen »", () => {
  it("la tolérance : 15 par défaut, lue de stammdaten.istToleranz, 0 = tout écart se voit", () => {
    expect(maIstHinweise({})[0]).toBe("Mehr als 15 Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan.");
    expect(maIstHinweise({ istToleranz: 10 })[0]).toContain("Mehr als 10 Min.");
    expect(maIstHinweise({ istToleranz: 0 })[0]).toBe("Jede Abweichung vom Plan prüft die Einsatzleitung. Bis dahin zählt der Plan.");
  });
  it("le tableau de C.rel-k4 : la minute annoncée = pauseMinFor, Schicht du 20.11.2026 (0 / 0 / 0 / 30 / 30 / 45 / 60)", () => {
    const satz = maIstHinweise({}, "2026-11-20")[1];
    expect(DAUER.map((h) => annonce(satz, h))).toEqual([0, 0, 0, 30, 30, 45, 60]);
    for (const h of DAUER) expect(annonce(satz, h), `${h} h`).toBe(pauseMinFor(h * 60, "2026-11-20"));
  });
  it("une Schicht d'avant l'échéance (15.08.2026) suit la règle d'alors, pas celle de novembre", () => {
    const satz = maIstHinweise({}, "2026-08-15")[1];
    for (const h of DAUER) expect(annonce(satz, h), `${h} h`).toBe(pauseMinFor(h * 60, "2026-08-15"));
    expect(satz).toContain("ab 5 Std. → 30 Min.");
    expect(maIstHinweise({}, "2026-11-20")[1]).not.toContain("ab 5 Std.");
  });
  it("l'épingle du libellé (P104, ORDRES-LOT-16 l.194, preuves-k4 ma-v19-T3) : « mehr als 6 Std. → 30 Min. » pour une Schicht de novembre", () => {
    expect(maIstHinweise({}, "2026-11-20")[1]).toContain("mehr als 6 Std. → 30 Min.");
  });
  it("mutant « seuils bruts » : afficher PAUSENREGEL brut (ab 5/9/10) est attrapé", () => {
    const brut = "Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.";
    const faux = DAUER.map((h) => annonce(brut, h));
    const wahr = DAUER.map((h) => pauseMinFor(h * 60, "2026-11-20"));
    expect(faux).not.toEqual(wahr);
  });
  it("la sonde suit une autre règle (fonction de pause injectée), sans rien recopier", () => {
    const f = (m) => (m >= 4 * 60 ? 15 : 0);
    expect(pausenStufen(null, f)).toEqual([{ std: 4, strikt: false, min: 15 }]);
    expect(maIstHinweise({}, null, f)[1]).toContain("ab 4 Std. → 15 Min.");
    expect(maIstHinweise({}, null, () => 0)[1]).toContain("keine Pause.");
  });
});
