// ============================================================
//  T44 · clé `lohn_nachweis_festsatz_zeile` (P052-4, fiche
//  docs/schalter/lohn-nachweis-festsatz-zeile.md) — LE BANC DE LA LIMITE
//  CONNUE : « deux taux, même fonction, même mois ».
//
//  Mitarbeiter 1, Grundlohn 17,00 €. Fonction « 325 BÜP » : jusqu'au 15.11 au
//  taux IMPLICITE (Grundlohn + Zusatz du code), à partir du 16.11 un taux
//  EXPLICITE 20,00 € (Kondition datée « fest »). 2 × 8 h de chaque côté, plus
//  1 × 8 h en « 100 SI ». Clé AN contre AUS (`festsatzZeile`, le paramètre
//  de nachweisMonat que la clé alimente).
//  Attendu : total identique au centime ; sous AN, SEULES les heures au taux
//  explicite passent sur la ligne de la fonction (heures ET somme) ; celles au
//  taux implicite restent dans Grundlohn ; somme des lignes = total ; aucune
//  heure perdue ni doublée. Deux variantes : Zusatz du code 0 € et 1 €.
//  Personne et taux inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { konditionenAnwenden } from "../konditionen.js";
import { nachweisMonat } from "../nachweis.js";

const MONAT = "2026-11";
const MA = { id: "m1", name: "Mitarbeiter 1", vertrag: "vollzeit_168" };
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd);
  const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (iso, funktion) => ({ id: "fs2-" + (++lauf), name: MA.name, funktion, ...lundi(iso), date: iso,
  von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-FIKTIV" });
const EINSAETZE = [
  schicht("2026-11-09", "325 BÜP"), schicht("2026-11-10", "325 BÜP"),   // taux IMPLICITE (avant le 16.11)
  schicht("2026-11-12", "100 SI"),
  schicht("2026-11-16", "325 BÜP"), schicht("2026-11-17", "325 BÜP"),   // taux EXPLICITE 20,00 €
];
const FEST = [{ id: "fs2-k", mitarbeiterId: MA.id, art: "fest", schluessel: "325 BÜP", wert: 20, gueltigAb: "2026-11-16" }];
const sdMit = (zusatz325) => normSd({ mitarbeiter: [{ ...MA }],
  loehne: { m1: { std: 17, zusaetze: { 325: zusatz325, 100: 0 } } }, funktionsZusaetze: {}, vertragStunden: {} });
const rechne = (sd, an) => nachweisMonat({ monat: MONAT, name: MA.name, sd, einsaetze: EINSAETZE, kategorien: [], ist: {}, festsatzZeile: an });
const linienSumme = (lk) => geldLinie(lk.grundlohn.summe + Object.values(lk.funktionen).reduce((s, f) => s + (f.summe || 0), 0)
  + Object.values(lk.zuschlaege || {}).reduce((s, z) => s + (z.summe || 0), 0));

afterEach(() => { konditionenAnwenden(null); });

for (const zusatz of [0, 1]) {
  describe(`festsatz · 325 au taux implicite (17,00 + ${zusatz},00) puis explicite 20,00 €, même mois`, () => {
    const paar = () => { konditionenAnwenden(FEST); const sd = sdMit(zusatz); return { aus: rechne(sd, false), an: rechne(sd, true) }; };

    it("garde-fou du monde : 40 h payées, 16 h au taux explicite, total = 16×20 + 16×(17+Zusatz) + 8×17", () => {
      const { aus } = paar();
      expect(aus.lohnkosten.grundlohn.stunden).toBe(40);
      expect(aus.lohnkosten.stdUndZulagen).toBe(geldLinie(16 * 20 + 16 * (17 + zusatz) + 8 * 17));
    });
    it("total identique AUS/AN au centime", () => {
      const { aus, an } = paar();
      expect(an.lohnkosten.stdUndZulagen).toBe(aus.lohnkosten.stdUndZulagen);
      expect(an.lohnkosten.gesamt).toBe(aus.lohnkosten.gesamt);
    });
    it("AN : la part explicite (16 h × 20,00 = 320,00 €) quitte Grundlohn ; les 24 h au taux de base y restent", () => {
      const { aus, an } = paar();
      expect(an.lohnkosten.funktionen["325"].fest).toEqual({ stunden: 16, satz: 20, summe: 320 });
      expect(an.lohnkosten.grundlohn).toMatchObject({ stunden: 24, stundenZumSatz: 24, stundenGesamt: 40, satz: 17 });
      expect(an.lohnkosten.grundlohn.summe).toBe(geldLinie(aus.lohnkosten.grundlohn.summe - 320));
      expect(an.lohnkosten.grundlohn.summe, "Grundlohn : 24 h × 17,00").toBe(geldLinie(24 * 17));
    });
    it("AN : la ligne de la fonction ne porte QUE les heures explicites — heures imprimées × taux imprimé = somme imprimée", () => {
      const { an } = paar();
      const f = an.lohnkosten.funktionen["325"];
      expect.soft(f.stunden, "heures imprimées sur la ligne 325").toBe(16);
      expect.soft(f.summe, "somme imprimée sur la ligne 325").toBe(320);
      expect.soft(geldLinie(f.stunden * f.fest.satz), "ligne 325 : heures × taux = somme").toBe(f.summe);
    });
    it("AN : somme des lignes = total ; aucune heure perdue ni doublée", () => {
      const { aus, an } = paar();
      expect(linienSumme(an.lohnkosten)).toBe(an.lohnkosten.stdUndZulagen);
      expect(linienSumme(aus.lohnkosten)).toBe(aus.lohnkosten.stdUndZulagen);
      const fest = Object.values(an.lohnkosten.funktionen).reduce((s, f) => s + (f.fest ? f.fest.stunden : 0), 0);
      expect(an.lohnkosten.grundlohn.stunden + fest).toBe(aus.lohnkosten.grundlohn.stunden);
    });
  });
}
