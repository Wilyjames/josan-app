// B4 (17.11.2026) · l'alerte « 7e semaine de maladie » : un férié collé au week-end ne coupe pas la chaîne.
// Clé lohn:krank_kette_feiertag_1117 — AUS = seul le week-end ne coupe pas. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { krankKetten, krankAbSiebterWoche, krankKetteFrei, mitKrankKetteSd, KRANK_KETTE_FEIERTAG_SCHALTER } from "../../modules/lohn/abwesenheitHinweise.js";
import { normSd } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const NAME = "Bank Kettler";
const sd = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit" }], loehne: { m1: { std: 20 } } });
const K = (id, von, bis) => ({ id, typ: "krank", status: "genehmigt", name: NAME, von, bis, fileId: "au-" + id });
const antraege = [K("k1", "2026-11-16", "2026-12-24"), K("k2", "2026-12-28", "2027-01-15")];
const alarm = (monat, heute) => krankAbSiebterWoche({ antraege, monat, heute, sd }).map((x) => x.siebteWocheAb);

afterEach(() => lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, null));

describe("B4 · chaîne de maladie par-dessus un férié", () => {
  it("témoin : un simple week-end ne coupe pas (clé allumée ou non)", () => {
    const zwei = [K("a", "2026-11-02", "2026-11-06"), K("b", "2026-11-09", "2026-11-13")];
    expect(krankKetten(zwei, NAME)).toEqual([{ von: "2026-11-02", bis: "2026-11-13", tage: 12 }]);
  });
  it("AN : jeu. 24.12 → lun. 28.12 (25.12 férié, 26./27. week-end) = UNE chaîne de 61 jours, et l'alerte sort", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    expect(krankKetten(antraege, NAME, krankKetteFrei(sd, 2026))).toEqual([{ von: "2026-11-16", bis: "2027-01-15", tage: 61 }]);
    expect(alarm("2026-12", "2026-12-31")).toEqual(["2026-12-28"]);
    expect(alarm("2027-01", "2027-01-31")).toHaveLength(1);
  });
  it("AN : un vrai jour ouvré de reprise coupe toujours la chaîne", () => {
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    const mitLuecke = [K("k1", "2026-11-16", "2026-12-22"), K("k2", "2026-12-28", "2027-01-15")];   // mer. 23. et jeu. 24.12 travaillés
    expect(krankKetten(mitLuecke, NAME, krankKetteFrei(sd, 2026))).toHaveLength(2);
  });
  it("AUS (défaut) : comme avant — deux chaînes, aucune alerte ; krankKetteFrei rend null", () => {
    expect(krankKetteFrei(sd, 2026)).toBe(null);
    expect(krankKetten(antraege, NAME)).toHaveLength(2);
    expect(alarm("2026-12", "2026-12-31")).toEqual([]);
    expect(alarm("2027-01", "2027-01-31")).toEqual([]);
  });
  it("l'écran passe les Stammdaten à l'alerte", () => {
    expect(readFileSync(new URL("../../modules/lohn/components/AbwesenheitHinweise.jsx", import.meta.url), "utf8")).toContain("mitKrankKetteSd(sd, () => krankAbSiebterWoche({ antraege: antraege || [], monat, heute: h }))");
    lohnEntscheidSetzen(KRANK_KETTE_FEIERTAG_SCHALTER, true);
    expect(mitKrankKetteSd(sd, () => krankAbSiebterWoche({ antraege, monat: "2026-12", heute: "2026-12-31" }))).toHaveLength(1);
    expect(krankAbSiebterWoche({ antraege, monat: "2026-12", heute: "2026-12-31" })).toEqual([]);   // hors de l'enveloppe : rien ne reste accroché
  });
});
