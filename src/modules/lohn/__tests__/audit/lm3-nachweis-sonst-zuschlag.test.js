// AUDIT L-M3 — une règle de Zuschlag sans colonne du gabarit (Samstag, nom libre en plus du standard)
// s'imprime en ligne « SONST » et compte au total ; un mois sans elle garde ses quatre lignes.
// MONDE INVENTÉ (_audit-welt.js).
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { sdMit, schicht, NAME, ZUSCHLAG_DEF } from "./_audit-welt.js";

const MONAT = "2026-10";
describe("L-M3 · la ligne SONST du Nachweis", () => {
  it("Samstagszuschlag actif (20 %) : la paie le verse, le Nachweis l'imprime en SONST et le compte", () => {
    const regeln = ZUSCHLAG_DEF.regeln.map((r) => (r.id === "z-sa" ? { ...r, aktiv: true } : r));
    const sd = sdMit({ zuschlaege: { regeln, feiertage: ZUSCHLAG_DEF.feiertage } });
    const es = [schicht(new Date(2026, 9, 10), "08:00", "16:30")];   // Sa 10.10.2026, 8 h nettes
    const L = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: es });
    expect(N.lohnkosten.zuschlaege.sonst).toMatchObject({ stunden: 8, summe: 32 });   // 8 h × 20 € × 20 %
    expect(N.lohnkosten.zuschlaege.sz.stunden).toBe(0);
    expect(N.lohnkosten.gesamt).toBe(L.brutto + (L.vma || 0));
    const V = nachweisVorlageDaten(N);
    expect(V.lohnkosten.zeilen.some((z) => /^SONST - 20/.test(z.label) && z.summe === 32)).toBe(true);
  });
  it("règles standard seulement : aucune clé « sonst », quatre lignes de Zuschlag comme hier", () => {
    const sd = sdMit();
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: [schicht(new Date(2026, 9, 11), "08:00", "16:30")] });
    expect(Object.keys(N.lohnkosten.zuschlaege)).toEqual(["uez", "nz", "sz", "fz"]);
    expect(N.lohnkosten.zuschlaege.sz.stunden).toBe(8);
  });
});
