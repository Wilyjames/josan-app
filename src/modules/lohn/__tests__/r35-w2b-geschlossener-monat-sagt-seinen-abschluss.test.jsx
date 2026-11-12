// ============================================================
//  R35 · W2′ (a) — Écran-Retest : octobre, clos (erzwungen, 08.10), le
//  Prüfassistent disait « nicht abschließbar (15) » et ne nommait pas la
//  clôture. RÈGLE : un mois clos (même erzwungen) dit « geschlossen am … von
//  … (erzwungen) » ; ses points ouverts restent une INFO, jamais un verrou.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beifahrerKopf, abschlussAngabe, pruefPunkte } from "../pruefassistent.js";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";

const RES = { rows: [{ name: "M", ohneSatz: 2 }], summe: { brutto: 0 } };
const ZU = { status: "geschlossen", erzwungen: true, geschlossenVon: "le propriétaire", geschlossenAm: "2026-10-08T09:15:00.000Z" };
const rendre = (props) => renderToStaticMarkup(createElement(PruefassistentPanel,
  { res: RES, monat: "2026-10", sd: { mitarbeiter: [] }, ...props }));

describe("R35 · W2′ — le mois clos dit sa clôture", () => {
  it("la tête : geschlossen am 08.10.2026 von le propriétaire (erzwungen), points en info", () => {
    expect(abschlussAngabe(ZU).satz).toBe("Monat geschlossen am 08.10.2026 von le propriétaire (erzwungen)");
    expect(abschlussAngabe({ status: "offen" })).toBe(null);
    const k = beifahrerKopf(pruefPunkte([], RES), ZU);
    expect(k.geschlossen).toMatchObject({ am: "08.10.2026", von: "le propriétaire", erzwungen: true });
    expect(k.punkte.length).toBeGreaterThan(0);
  });

  it("l'écran : plus de « nicht abschließbar » ni de « schwere Punkte offen » sur un mois clos", () => {
    const offen = rendre({});
    expect(offen).toContain("nicht abschließbar");
    const zu = rendre({ abschluss: ZU });
    expect(zu).toContain('data-anker="lohn-pruef-beifahrer-geschlossen"');
    expect(zu).toContain("Monat geschlossen am 08.10.2026 von le propriétaire (erzwungen)");
    expect(zu).toContain("nur zur Info");
    expect(zu).not.toContain("nicht abschließbar");
    expect(zu).not.toContain("schwere Punkte offen");
  });
});
