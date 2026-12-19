// C2-PATCHS-POSE-N (compte 2, I38, 19.12.2026) · défaut R2 de la recette pose n : « Nachweise 0 Std. » sans dénominateur
// dans l'en-tête de la Lage (LageKopfDetails.jsx:17 ← modell.js folgeText), alors que la Tafel dit « Nachweis im Zeitraum ·
// — (Quelle nicht gelesen) ». Règle : une valeur de Nachweise s'affiche avec son dénominateur (« von <Ausführung> ») ;
// Ausführung non mesurée → « Nachweise nicht gelesen ». Clé AUS → rien (inchangé). TZ : UTC et Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kette7 } from "../../lage/modell.js";
import { folgeText } from "../modell.js";
import { folgeDazu } from "../LageKopfDetails.jsx";

afterEach(() => schalterLeserSetzen(null));
const kette = (g4, g5) => ({ glieder: [{ nr: 1, gemessen: true, wirksam: 280 }, { nr: 2, gemessen: true, wirksam: 280 }, { nr: 3, gemessen: true, wirksam: 200 }, g4, g5,
  { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] });
// même test que le banc de recette (c2-recette-pose-n-1219, NULL_EINHEIT / NULL_MIT_BEZUG) : un 0 doit porter son dénominateur
const NULL_OHNE_NENNER = (t) => /(^|[^\d,.:\-])0(?:,0+)?\s?Std\./.test(t) && !/\bvon \d|\bvon nicht/.test(t);

describe("C2 R2 · en-tête de la Lage : Nachweise avec dénominateur, sinon « nicht gelesen »", () => {
  it("cas de la recette : Ausführung non mesurée, Nachweise mesurées à 0 → « Nachweise nicht gelesen », plus de 0 nu", () => {
    const t = folgeText(kette7(kette({ nr: 4, gemessen: false }, { nr: 5, gemessen: true, wirksam: 0 }), []));
    expect(t).toBe("Ausführung nicht gemessen · Nachweise nicht gelesen · Freigabe nicht gelesen");
    expect(NULL_OHNE_NENNER(t)).toBe(false);
  });
  it("Ausführung mesurée : « Nachweise 0 Std. von 96 Std. (geschätzt) » / « Nachweise 40 Std. von 96 Std. »", () => {
    expect(folgeText(kette7(kette({ nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: true, wirksam: 0 }), [])))
      .toBe("Ausführung geschätzt 96 Std. · Nachweise 0 Std. von 96 Std. (geschätzt) · Freigabe nicht gelesen");
    const t = folgeText(kette7(kette({ nr: 4, gemessen: true, wirksam: 96 }, { nr: 5, gemessen: true, wirksam: 40 }), []));
    expect(t).toBe("Ausführung 96 Std. · Nachweise 40 Std. von 96 Std. · Freigabe nicht gelesen");
    expect(NULL_OHNE_NENNER(t)).toBe(false);
  });
  it("Nachweise non mesurées : inchangé (« nicht gemessen »)", () => {
    expect(folgeText(kette7(kette({ nr: 4, gemessen: true, wirksam: 96 }, { nr: 5, gemessen: false }), [])))
      .toBe("Ausführung 96 Std. · Nachweise nicht gemessen · Freigabe nicht gelesen");
  });
  it("monté (clé AN) : le rendu ne contient plus « Nachweise 0 Std. » nu ; clé AUS : null", () => {
    const gl = kette7(kette({ nr: 4, gemessen: false }, { nr: 5, gemessen: true, wirksam: 0 }), []);
    const html = r(folgeDazu(gl, { an: () => true }));
    expect(html).toContain("Nachweise nicht gelesen");
    expect(html).not.toContain("Nachweise 0 Std.");
    expect(folgeDazu(gl, { an: () => false })).toBe(null);
  });
});
