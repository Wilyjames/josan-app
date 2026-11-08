// LAUF 4 · L-M13..15 (banc de correction) : en vue SEMAINE, le seau Büro ne porte
// que les absences de ses jours — l'Urlaub de la semaine suivante n'y entre pas.
// Et le Büro-Personal ne passe plus par le seau « kategorien ». Données inventées.
import { describe, it, expect } from "vitest";
import { firmenSeaue } from "../firmenkosten.js";

const INA = { id: "i1", name: "P-Ina", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "teilzeit_80" };
const sd = { mitarbeiter: [INA], loehne: { i1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: { teilzeit_80: { urlaub: true, krank: false } } };
const buero = [["2026-10-05", 0], ["2026-10-06", 1]].map(([d, i]) => ({ id: "i1" + i, maId: "i1", datum: d, stunden: 4, von: "08:00", bis: "12:00", geprueft: true }));
const antraege = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "P-Ina", maId: "i1", von: "2026-10-12", bis: "2026-10-13" }];
const bueroKonfig = { i1: { modus: "stunden", stundenWoche: 20, ts: "2026-01-01T00:00:00Z" } };
const seau = (periode, anker) => firmenSeaue({ sd, antraege, buero, bueroKonfig, periode, anker });

describe("L-M13b — Büro, vue semaine", () => {
  it("semaine du 05.10 : 2 × 4 h × 20 € = 160 €, sans l'Urlaub du 12.10", () => {
    const s = seau("woche", "2026-10-06");
    expect(s.buero).toBe(160);
    expect(s.kategorien).toBe(0);
  });
  it("semaine du 12.10 : l'Urlaub au Soll/Tag (2 × 4 h × 20 € = 160 €), au seau Büro", () => {
    const s = seau("woche", "2026-10-13");
    expect(s.buero).toBe(160);
    expect(s.kategorien).toBe(0);
  });
});
