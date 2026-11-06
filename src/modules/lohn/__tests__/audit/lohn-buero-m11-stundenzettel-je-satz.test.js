// 06.11.2026 · lot lohn-buero (m11 / AS-4) — le Stundenzettel imprime le Grundlohn PAR TAUX quand le taux
// change dans le mois : chaque ligne se refait à la main (heures × taux), la somme est celle de la paie.
// Données inventées (« P-Satz »). Recette de l'auditeur : 20 € → 22 € au 15.10, 14.10 nuit 22–06 (7,5 h) + 15.10 8 h.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";
import { konditionenAnwenden } from "../../konditionen.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";

const MA = { id: "p-satz", name: "P-Satz", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } });
const montag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const ein = (tag, von, bis, i) => { const d = new Date(2026, 9, tag); return { id: "s" + i, name: MA.name, monday: montag(d), tag: (d.getDay() + 6) % 7, date: d, funktion: "100 SI", von, bis, uhrzeit: `${von}-${bis}`, net: netMinutes(von, bis, d), baustelle: "P", status: "", wirk: statusWirkung("") }; };
const E = [ein(14, "22:00", "06:00", 1), ein(15, "07:00", "15:30", 2)];
afterEach(() => { konditionenAnwenden(null); });

describe("m11 : Grundlohn changé le 15 — une ligne par taux", () => {
  it("deux lignes, chacune se refait à la main, Σ = la ligne de Lohnart", () => {
    konditionenAnwenden([{ id: "k1", mitarbeiterId: MA.id, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }]);
    const g = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E }).lohnkosten.grundlohn;
    expect(g.saetze, "un taux par ligne").toHaveLength(2);
    expect(g.saetze.map((x) => x.satz)).toEqual([20, 22]);
    for (const x of g.saetze) expect(x.summe, `${x.stunden} h × ${x.satz}`).toBe(Math.round(x.stunden * x.satz * 100) / 100);
    expect(Math.round(g.saetze.reduce((s, x) => s + x.summe, 0) * 100) / 100).toBe(g.summe);
    expect(g.saetze.reduce((s, x) => s + x.stunden, 0)).toBe(g.stunden);
  });
  it("le gabarit imprimé porte les deux lignes (Grundlohn, Grundlohn ab 15.10.)", () => {
    konditionenAnwenden([{ id: "k1", mitarbeiterId: MA.id, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }]);
    const lz = nachweisVorlageDaten(nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E })).lohnkosten.zeilen;
    const g = lz.filter((z) => String(z.label).startsWith("Grundlohn"));
    expect(g.map((z) => [z.label, z.menge])).toEqual([["Grundlohn", 20], ["Grundlohn ab 15.10.", 22]]);
  });
  it("témoin : un seul taux dans le mois → aucune ligne de plus", () => {
    konditionenAnwenden([]);
    expect(nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E }).lohnkosten.grundlohn.saetze).toBeUndefined();
  });
});
