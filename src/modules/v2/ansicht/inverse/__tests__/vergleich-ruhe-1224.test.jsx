// JUMEAU-3 · 24.12 — « Ruhe » de l'onglet Vergleich (clé zwilling:ruhe_1224) : l'objectif, l'écart, le meilleur pas. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { dreiZeilen, vergleichRuhe, vergleichRuheAn, RUHE_SCHALTER } from "../VergleichRuhe1224.jsx";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";

afterEach(() => _readFromFuerBank({}));
const Z = (mehr = {}) => ({ gelesen: true, stand: { kaesten: 27, offen: 1, offenePosten: 2 }, satz: "26 Schichten voll besetzt. 1 Schicht mit offenen Posten: „Sparsam“, 576 Std. möglich.",
  varianten: [{ key: "referenz", titel: "Bestehende Zusagen halten", stunden: "552 Std.", zustand: "bereit" }, { key: "sparsam", titel: "Sparsam", stunden: "576 Std.", zustand: "zu_bestaetigen" }],
  nacht: { angespannt: { tag: "2026-12-28", engpass: "300" }, text: "Am engsten ist die Nacht vom 28.12.2026." }, ...mehr });
const S = (optionen) => ({ gelesen: true, funktion: "300", ergebnis: { horizontTage: 30, basisText: "1152 Std.", optionen } });

describe("les trois lignes", () => {
  it("rien de lu : null (pas de carte calme)", () => { expect(dreiZeilen(null)).toBeNull(); expect(dreiZeilen({ gelesen: false, grund: "nicht gelesen" })).toBeNull(); });
  it("l'objectif et l'écart viennent des comptes ; le meilleur pas est la variante que la phrase du moteur nomme", () => {
    const d = dreiZeilen(Z());
    expect(d.ziel).toBe("Jede Schicht der nächsten 7 Tage ist voll besetzt (27 Schichten).");
    expect(d.abstand).toBe("1 von 27 Schichten hat offene Posten (2 Posten).");
    expect(d.schritt).toBe("Sparsam: 576 Std. möglich, wenn bestätigt · zu bestätigen.");
    expect(d.nacht).toBe("Am engsten ist die Nacht vom 28.12.2026."); expect(d.strategie).toBeNull();
  });
  it("aucun poste ouvert : dit, et aucun pas inventé ; aucune Schicht : dit", () => {
    const d = dreiZeilen(Z({ stand: { kaesten: 27, offen: 0, offenePosten: 0 } }));
    expect(d.abstand).toBe("Kein offener Posten: 27 von 27 Schichten sind voll besetzt."); expect(d.schritt).toBe("Kein Schritt nötig.");
    const leer = dreiZeilen(Z({ stand: { kaesten: 0, offen: 0, offenePosten: 0 }, varianten: [] }));
    expect(leer.ziel).toBe("Keine Schicht in den nächsten 7 Tagen."); expect(leer.abstand).toBe("");
  });
  it("Strategie : la première option si elle gagne des heures ; sinon « keine Option », avec les heures sans option", () => {
    const o = { id: "S", label: "Schulung mehrerer Freiwilliger", verfuegbarAb: "2027-01-07", gewonnenMinuten: 960, text: "16 Std. mehr Dienst möglich ab 2027-01-07" };
    expect(dreiZeilen(Z(), S([o])).strategie).toEqual({ titel: "Strategie · 30 Tage · Funktion 300", text: "Schulung mehrerer Freiwilliger ab 07.01.2027: 16 Std. mehr Dienst." });
    expect(dreiZeilen(Z(), S([{ ...o, gewonnenMinuten: 0 }])).strategie.text).toBe("Keine der Optionen bringt in diesem Zeitraum mehr Dienst (ohne Option: 1152 Std.).");
  });
});

describe("le raccord", () => {
  const A = <p data-a="">eins</p>, B = <p data-b="">zwei</p>;
  it("clé éteinte : les éléments d'hier, tels quels, dans l'ordre", () => {
    expect(vergleichRuheAn()).toBe(false);
    expect(renderToStaticMarkup(vergleichRuhe(<>{A}{B}</>))).toBe('<p data-a="">eins</p><p data-b="">zwei</p>');
    expect(vergleichRuheAn(() => { throw new Error("kaputt"); })).toBe(false);
    const k = <>{A}{B}</>; expect(vergleichRuhe(k)).toBe(k); _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); expect(vergleichRuhe(k, false)).toBe(k);   // le même élément ; un autre onglet : rien
  });
  it("clé allumée, Zielsuche éteinte : toujours les éléments d'hier (on ne cache pas ce qu'on ne sait pas résumer)", () => {
    _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); expect(vergleichRuheAn()).toBe(true);
    expect(renderToStaticMarkup(vergleichRuhe(<>{A}{B}</>))).toBe('<p data-a="">eins</p><p data-b="">zwei</p>');
  });
});
