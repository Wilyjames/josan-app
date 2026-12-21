// ============================================================
//  T44 · 42 ST-16 — « le fixe court depuis l'entrée sans regarder les mois
//  payés à l'heure » (firmenkosten.js:105-113).
//
//  CE QUE CE BANC PROUVE, et rien d'autre : le seau « buero » de la
//  Statistik. AUCUNE donnée de paie n'entre ici — les mois sont fabriqués,
//  la fiche porte un identifiant, pas un nom de personne, et le montant est
//  un nombre rond inventé. La PAIE n'est pas touchée : le cas ⑤ le mesure.
//
//  ROUGE ATTENDU sur la base 8b2c35a640 (avec le seul module d'interrupteur
//  greffé) : ②, ③ et l'assertion AN de ④ — la clé AN ne changeait rien,
//  le seau rendait 9000 € au lieu de 6000 €.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { firmenSeaue } from "../../modules/statistik/firmenkosten.js";
import { bueroLohnMonat } from "../../modules/lohn/buero.js";
import { fixAbMonat, fixNurBezahlteMonateSetzen, FIX_NUR_BEZAHLTE_MONATE } from "../../modules/statistik/fixAbMonat.js";

// Une fiche Büro entrée en 2025 ; la condition de salaire FIXE ne prend effet
// qu'en août 2026 (`abMonat`, posé par L04). Juillet 2026 était payé À L'HEURE.
const sd = { mitarbeiter: [{ id: "MA-B", name: "Buero MA-B", eintritt: "2025-01-01" }] };
const konfigDatiert = { "MA-B": { modus: "fix", fixgehalt: 3000, stundenTag: 8, abMonat: "2026-08", ts: "2026-11-03T09:00:00.000Z" } };
const konfigNurTs = { "MA-B": { modus: "fix", fixgehalt: 3000, stundenTag: 8, ts: "2026-08-04T09:00:00.000Z" } };

// Q3 2026 : juillet, août, septembre — trois mois entiers, tous passés.
const q3 = (bueroKonfig) => firmenSeaue({ geld: null, sd, einsaetze: [], buero: [], bueroKonfig, periode: "quartal", anker: "2026-08-15" }).buero;

afterEach(() => fixNurBezahlteMonateSetzen(null));

describe("42 ST-16 — le fixe ne court pas avant d'exister", () => {
  it("① AUS : rien ne bouge — le fixe court depuis l'entrée, 3 mois comptés", () => {
    fixNurBezahlteMonateSetzen(false);
    expect(q3(konfigDatiert)).toBe(9000);
  });

  it("② AN : juillet était payé à l'heure — il n'ajoute rien au fixe", () => {
    fixNurBezahlteMonateSetzen(true);
    expect(q3(konfigDatiert)).toBe(6000);   // août + septembre seulement
  });

  it("③ condition sans date d'effet : AN se rabat sur `ts`, AUS ne bouge pas", () => {
    fixNurBezahlteMonateSetzen(false);
    expect(q3(konfigNurTs)).toBe(9000);
    fixNurBezahlteMonateSetzen(true);
    expect(q3(konfigNurTs)).toBe(6000);
  });

  it("④ la borne : AUS = l'entrée ; AN = le plus tard des deux ; sans date, la borne Büro survit", () => {
    const k = konfigDatiert["MA-B"];
    fixNurBezahlteMonateSetzen(false);
    expect(fixAbMonat(k, "2025-01", "2026-03")).toBe("2025-01");
    fixNurBezahlteMonateSetzen(true);
    expect(fixAbMonat(k, "2025-01", "2026-03")).toBe("2026-08");
    expect(fixAbMonat(k, "2026-10", "2026-03")).toBe("2026-10");   // entrée après : c'est elle
    expect(fixAbMonat({ modus: "fix", fixgehalt: 3000 }, "", "2026-03")).toBe("2026-03");
    expect(fixAbMonat({ modus: "fix", fixgehalt: 3000 }, "", "")).toBe("");
  });

  it("⑤ la PAIE ne bouge pas d'un centime, clé AN ou AUS", () => {
    const paie = () => (bueroLohnMonat([], sd, "2026-07", konfigDatiert)["MA-B"] || {}).betrag;
    fixNurBezahlteMonateSetzen(false);
    const aus = paie();
    fixNurBezahlteMonateSetzen(true);
    expect(paie()).toBe(aus);
    expect(aus).toBe(3000);   // la porte de la paie ignore cette clé, comme attendu
  });

  it("⑥ carte absente ou illisible : AUS, et la clé porte son nom", () => {
    fixNurBezahlteMonateSetzen(null);
    expect(FIX_NUR_BEZAHLTE_MONATE).toBe("statistik:fix_nur_bezahlte_monate");
    expect(q3(konfigDatiert)).toBe(9000);
  });
});
