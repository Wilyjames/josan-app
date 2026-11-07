// lohn-ouverts (07.11.2026) · AUDIT L-m11 (volet azk-statuts AS-4) — Stundenzettel d'un mois où le Grundlohn change
// (Kondition 20 → 22 € au 15.10) : la paie est juste (326 €), mais le gabarit imprimait « Grundlohn 15,5 h · 22,00 € ·
// 326,00 € » (15,5 × 22 = 341). Choix : AUCUN taux unique quand le mois en porte plusieurs — la colonne « Menge » reste
// vide, le libellé nomme les taux du mois (« Grundlohn (20,00 € / 22,00 €) ») ; un Ø arrondi mentirait encore au centime.
// Le gabarit (une ligne Grundlohn, 72 cases) ne bouge pas. Banc : produit imprimé = montant imprimé. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { konditionenAnwenden } from "../../konditionen.js";
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { berechneLohnMonat } from "../../logic.js";

const MA = { id: "p-satz", name: "P-Satz", vertrag: "vollzeit_168", personalnr: "S-1" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } });
const montag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const schicht = (d, von, bis, i) => ({ id: "s" + i, name: MA.name, monday: montag(d), tag: (d.getDay() + 6) % 7, date: d, funktion: "100 SI", von, bis, uhrzeit: `${von}-${bis}`, net: netMinutes(von, bis, d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") });
const ES = [schicht(new Date(2026, 9, 14), "22:00", "06:00", 1), schicht(new Date(2026, 9, 15), "07:00", "15:30", 2)];
const zeile = (v) => v.lohnkosten.zeilen.find((l) => /^Grundlohn/.test(l.label));
const produktStimmt = (l) => l.menge == null || l.menge === "" || Math.abs(Math.round(+l.total * +l.menge * 100) / 100 - +l.summe) < 0.005;
afterEach(() => { konditionenAnwenden(null); });

describe("L-m11 · le Stundenzettel n'imprime pas un taux qui ne fait pas le montant", () => {
  it("taux changé le 15.10 : 15,5 h · 326,00 € — pas de « × 22 € » ; les deux taux nommés", () => {
    konditionenAnwenden([{ id: "k-m11", mitarbeiterId: MA.id, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }]);
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: ES });
    const lm = berechneLohnMonat({ einsaetze: ES, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    expect(n.lohnkosten.grundlohn.summe, "paie juste").toBe(lm.rows[0].grund);
    expect(n.lohnkosten.grundlohn.stunden).toBe(15.5);
    expect(n.lohnkosten.grundlohn.summe).toBe(326);
    expect(n.lohnkosten.grundlohn.saetze).toEqual([20, 22]);
    const l = zeile(nachweisVorlageDaten(n));
    expect(l.menge, "aucun taux unique imprimé").toBeNull();             // ROUGE avant : 22
    expect(l.label).toBe("Grundlohn (20,00 € / 22,00 €)");
    expect(l.summe).toBe(326);
    expect(produktStimmt(l)).toBe(true);
  });
  it("témoin : un seul taux dans le mois → la ligne garde son taux, et le produit tombe juste", () => {
    konditionenAnwenden([]);
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: ES });
    expect(n.lohnkosten.grundlohn.saetze).toBeUndefined();
    const l = zeile(nachweisVorlageDaten(n));
    expect([l.label, l.total, l.menge, l.summe]).toEqual(["Grundlohn", 15.5, 20, 310]);
    expect(produktStimmt(l)).toBe(true);
  });
});
