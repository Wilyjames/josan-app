// P052-4 — CORRECTION derrière l'interrupteur `lohn_nachweis_festsatz_zeile` (AUS ; fiche
// docs/schalter/lohn-nachweis-festsatz-zeile.md). Rejoue MOT POUR MOT les assertions de
// p052-4-nachweis-grundlohn-zeile.rouge.test.js (M2, m2/v11-1111 @7727ab93f3), interrupteur EIN, puis la
// position AUS (aucun champ neuf) et la ligne de la fonction (heures × SON taux = sa somme). Montants inventés.
// ROUGE VOULU : Lohn › Nachweis (Stundenzettel) — ligne « Grundlohn 7,5 h × 17,00 € = 150,00 € » (7,5 × 17 = 127,50) quand la fonction a un taux explicite — à verdir par la correction dans src/modules/lohn/nachweis.js (l.483-513) + NachweisTab.jsx l.418-425 + nachweisPdf.js
// ============================================================
//  PARCOURS 052, 11.11.2026 — mesuré au navigateur, profil Lohn,
//  Lohn › Nachweis, un Mitarbeiter au Stundenlohn 17,00 €/h avec un taux
//  explicite 20,00 €/h pour « 325 BÜP » (Lohn › Stundenlöhne), 7,5 h en 325 :
//
//     Grundlohn        7,5    17,00 €   150,00 €
//     325 – BÜP        7,5       —          —
//
//  Le total (150,00 €) est juste (= Lohn-Monat, = DATEV) ; mais la ligne
//  imprimée sur le document officiel remis au Mitarbeiter ne se recalcule pas :
//  7,5 × 17,00 = 127,50. La part au taux explicite est cachée dans la ligne
//  Grundlohn sous le taux de base. (LNS-002 a voulu, à raison, qu'aucun
//  Zusatz ne s'ajoute par-dessus un taux fixe : ce banc ne le remet pas en
//  cause — il demande que la ligne imprimée dise ses propres heures et son
//  propre taux.)
//  Monde inventé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => { const m = await orig(); return { ...m, schalterAn: (k) => (k === "lohn_nachweis_festsatz_zeile" ? schalter.an : m.schalterAn(k)) }; }); vi.mock("../../lib/schalterKarte.js", async (orig) => { const m = await orig(); return { ...m, schalterAn: (k) => (k === "lohn_nachweis_festsatz_zeile" ? schalter.an : m.schalterAn(k)) }; });   // T40 B : nachweisFestsatz lit le lecteur pur
import { normSd, statusWirkung, geldLinie } from "../../lib/lohn.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";

const NAME = "P052-FESTSATZ";
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 17, "325 BÜP": 20 } },
});
const schicht = (over = {}) => ({
  name: NAME, monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 3, funktion: "325 BÜP",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Musterstrecke",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", date: new Date("2026-11-05T00:00:00.000Z"), ...over,
});
const EINSAETZE = [schicht()];

describe("P052-4 · la ligne Grundlohn du Stundenzettel se recalcule", () => {
  const nw = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE });
  const row = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-11" }).rows[0];

  it("garde-fou : le total est celui de la paie (7,5 × 20,00 = 150,00 €)", () => {
    expect(row.brutto).toBe(150);
    expect(nw.lohnkosten.stdUndZulagen).toBe(150);
  });

  it("Grundlohn : heures × taux imprimés = somme imprimée", () => {
    const g = nw.lohnkosten.grundlohn;
    const stunden = g.stundenZumSatz != null ? g.stundenZumSatz : g.stunden;
    expect(geldLinie(stunden * g.satz), `${stunden} h × ${g.satz} € ≠ ${g.summe} €`).toBe(g.summe);
  });
});

describe("P052-4 · interrupteur lohn_nachweis_festsatz_zeile", () => {
  it("EIN : la ligne 325 dit 7,5 h × 20,00 € = 150,00 €, Grundlohn 0 h × 17,00 € = 0,00 €, total inchangé", () => {
    const nw = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE, festsatzZeile: true });
    const f = nw.lohnkosten.funktionen["325"];
    expect(f.fest).toEqual({ stunden: 7.5, satz: 20, summe: 150 });
    expect(f.summe).toBe(150);
    expect(nw.lohnkosten.grundlohn).toMatchObject({ stunden: 0, stundenZumSatz: 0, stundenGesamt: 7.5, satz: 17, summe: 0 });
    expect(nw.lohnkosten.stdUndZulagen).toBe(150);
  });
  it("AUS : le document d'avant, sans champ neuf", () => {
    const nw = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: EINSAETZE, festsatzZeile: false });
    expect(nw.lohnkosten.grundlohn).toEqual({ stunden: 7.5, satz: 17, summe: 150 });
    expect(nw.lohnkosten.funktionen["325"].fest).toBeUndefined();
    expect(nw.lohnkosten.stdUndZulagen).toBe(150);
  });
});
