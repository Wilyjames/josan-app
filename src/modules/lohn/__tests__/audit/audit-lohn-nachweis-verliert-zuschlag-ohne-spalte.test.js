// AUDIT calcul · C1 (ROUGE tant que le défaut existe).
// Le Stundenzettel (nachweis.js#zuschlagStunden) range un Zuschlag dans une colonne PAR SON NOM
// (`ZUSCHLAG_SPALTE` = Nachtzuschlag/Sonntagszuschlag/Feiertagszuschlag) et JETTE toute autre règle —
// heures ET euros. La paie (berechneLohnMonat → DATEV) la verse. Une règle ajoutée par le Lohnmanager
// au réglet Zuschläge (« Neuer Zuschlag », nom libre, App.jsx#ZuschlagConfig) ou un Nachtzuschlag
// renommé paie donc au Steuerberater un montant que le document remis à l'homme ne porte pas.
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, datevZeilen } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { sdMit, schicht, NAME, ZUSCHLAG_DEF } from "./_audit-welt.js";

const MONAT = "2026-10";
const vergleich = (sd, es) => {
  const L = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];
  const N = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: es });
  return { L, N, datev: datevZeilen({ monat: MONAT, rows: [L], summe: {} }, sd) };
};

describe("C1 · une règle de Zuschlag hors des trois noms disparaît du Nachweis", () => {
  it("règle ajoutée « Nachtzuschlag 0–4 Uhr » 15 % : la paie la verse, le Nachweis non", () => {
    const regeln = [...ZUSCHLAG_DEF.regeln, { id: "z-audit", name: "Nachtzuschlag 0–4 Uhr", typ: "nacht", von: "00:00", bis: "04:00", proz: 15, tage: [], aktiv: true, lohnart: 8110 }];
    const sd = sdMit({ zuschlaege: { regeln, feiertage: ZUSCHLAG_DEF.feiertage } });
    // Mi 07.10.2026 22:00–06:00, 30 min Pause → 7,5 h × 20 € = 150 € ; NZ 23–06 6,5 h = 32,50 € ;
    // règle 0–4 : 4 h − 0,5 h Pause (nach Mitternacht) = 3,5 h × 20 € × 15 % = 10,50 €.
    const { L, N, datev } = vergleich(sd, [schicht(new Date(2026, 9, 7), "22:00", "06:00")]);
    expect(L.brutto, "Lohn-Monat (DATEV) : 150 + 32,50 + 10,50").toBe(193);
    expect(datev.some((z) => z.lohnart === 8110), "la ligne part au Steuerberater").toBe(true);
    expect(N.lohnkosten.gesamt, "le Stundenzettel doit dire le même Brutto que la paie").toBe(L.brutto);   // ROUGE : 182,5
  });

  it("Nachtzuschlag RENOMMÉ « Nachtarbeit » : 32,50 € versés, 0 au Nachweis", () => {
    const regeln = ZUSCHLAG_DEF.regeln.map((r) => (r.id === "z-nacht" ? { ...r, name: "Nachtarbeit" } : r));
    const sd = sdMit({ zuschlaege: { regeln, feiertage: ZUSCHLAG_DEF.feiertage } });
    const { L, N } = vergleich(sd, [schicht(new Date(2026, 9, 7), "22:00", "06:00")]);
    expect(L.brutto).toBe(182.5);
    expect(N.lohnkosten.zuschlaege.nz.stunden, "colonne NZ du gabarit").toBe(6.5);          // ROUGE : 0
    expect(N.lohnkosten.gesamt).toBe(L.brutto);                                             // ROUGE : 150
  });
});
