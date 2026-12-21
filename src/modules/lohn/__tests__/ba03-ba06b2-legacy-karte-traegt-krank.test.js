// M1.ba-03b · BA06-B2 ① (rejeu ba-01, 12.11) — la Krank d'un MA SANS Vertrag n'apparaît pas dans le
// Lohn-Monat LEGACY (App.jsx LohnMonatView) ; le Lohn-Monat du module la montre (🤒 2 Krank ⚠ unbezahlt).
// Ce banc garde la part du module : la carte que la vue legacy lit (`lohnMonatKarte`) PORTE les jours
// Krank et leur `bezahlt:false`. L'affichage manquant est dans App.jsx (compte A, routé). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../logic.js";
import { lohnMonatKarte } from "../einheit.js";
import { kategorienJeMaBauer } from "../lohnMonatQuelle.js";
import { namensSchluessel } from "../../../lib/format.js";

const sd = { mitarbeiter: [{ id: "m1", name: "Ma Ohne Vertrag", einsatzbereich: "baustelle" }], loehne: { m1: { std: 20 } },
  funktionsZusaetze: {}, zuschlaege: { feiertage: [], regeln: [] } };
const antraege = [{ id: "k1", typ: "krank", name: "Ma Ohne Vertrag", status: "genehmigt", von: "2026-11-12", bis: "2026-11-13" }];

describe("BA06-B2 ① · la carte du Lohn-Monat legacy porte la Krank non payée", () => {
  it("katTage : 2 jours Krank ; katJe : bezahlt false, 0 €", () => {
    const kat = kategorienJeMaBauer({ antraege, verwaltung: null, sd, einsaetze: [] });
    const res = berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: "2026-11", kategorienJeMa: kat("2026-11") });
    const v = lohnMonatKarte(res)[namensSchluessel("Ma Ohne Vertrag")];
    expect(v).toBeTruthy();
    expect((v.katTage || []).filter((k) => k.kuerzel === "Krank").length).toBe(2);
    const unbezahlt = Object.values(v.katJe || {}).filter((k) => k && k.bezahlt === false && +k.stunden > 0);
    expect(unbezahlt.map((k) => k.kuerzel)).toEqual(["Krank"]);
    expect(v.katBetrag || 0).toBe(0);   // non payé reste non payé : la vue legacy n'affiche que katBetrag > 0
  });
});
