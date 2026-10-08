// ============================================================
//  WORTLAUT 473, LOT H2 (08.10.2026) — DEUX DÉFAUTS MESURÉS AU NAVIGATEUR PAR LA SEITENABDECKUNG.
//
//  ① kfv-r1 : quand aucun trajet de la semaine n'a de distance, la case « Schätzung » du Verbrauch
//     écrivait « 0,00 € · 0 km · 0 l ». Un inconnu ne s'écrit pas zéro : elle dit le manque.
//  ② kfa-r2 : à l'étape ① de la Kraftstoff-Anfrage, « Sonstiges » laissé vide disait la règle
//     générale (« Besonderheit: Grund ist Pflicht ») et jamais SA phrase de la liste fermée.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Schaetzung } from "../components/VerbrauchWoche.jsx";
import { stufeFehler } from "../components/KraftstoffAnfrage.jsx";

describe("① la Schätzung sans un seul trajet calculé", () => {
  it("dit « nicht berechnet », sans 0,00 €, sans 0 km", () => {
    const html = renderToStaticMarkup(createElement(Schaetzung, { s: { fahrten: 2, offen: 2, vollstaendig: false, eur: 0, km: 0, liter: 0, grund: "" } }));
    expect(html).toContain("nicht berechnet");
    expect(html).not.toMatch(/0,00/);
    expect(html).not.toMatch(/0 km/);
  });
  it("une semaine en partie calculée garde sa somme ET dit ce qui manque", () => {
    const html = renderToStaticMarkup(createElement(Schaetzung, { s: { fahrten: 3, offen: 1, vollstaendig: false, eur: 12.5, km: 40, liter: 3, grund: "" } }));
    expect(html).toMatch(/12,50/);
    expect(html).toContain("1 × nicht berechnet");
  });
  it("une semaine calculée n'a pas de mention de manque", () => {
    const html = renderToStaticMarkup(createElement(Schaetzung, { s: { fahrten: 2, offen: 0, vollstaendig: true, eur: 20, km: 80, liter: 6, grund: "" } }));
    expect(html).not.toContain("nicht berechnet");
  });
});

describe("② l'étape ① : le motif de la liste fermée parle d'abord", () => {
  it("« Sonstiges » vide dit sa phrase", () => {
    expect(stufeFehler(1, { besonderheit: true, motiv: "sonstiges", besonderheitGrund: "" })).toBe("Sonstiges: ein Wort zum Grund ist Pflicht");
  });
  it("« Werkstatt » passe (le motif porte son mot)", () => {
    expect(stufeFehler(1, { besonderheit: true, motiv: "werkstatt", besonderheitGrund: "Werkstatt" })).toBeNull();
  });
  it("une demande ancienne sans motif garde la règle générale", () => {
    expect(stufeFehler(1, { besonderheit: true, motiv: null, besonderheitGrund: "" })).toBe("Besonderheit: Grund ist Pflicht");
  });
  it("sans Besonderheit, la Schicht reste exigée", () => {
    expect(stufeFehler(1, { besonderheit: false, schichtId: null })).toBe("Bitte Schicht wählen.");
  });
});
