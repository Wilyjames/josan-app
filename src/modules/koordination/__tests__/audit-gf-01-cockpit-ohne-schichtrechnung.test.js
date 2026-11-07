// AUDIT-GFCOCKPIT GF-01 (ROUGE attendu sur la prod 9af5ce11f ET sur origin/k3/deploy-t24d)
// La Statistik (useFirmenErgebnisse / useRentabilitaet) passe la Nr. posée sur
// la SCHICHT (`state:erloeszuordnung`, schichtRechnungKarte) à buildGeld. Le
// GF-Cockpit appelle `firmenErgebnis` SANS `schichtRechnung` (GfCockpit.jsx:206).
// Scénario : le Statistiker zuordnet RE-7 (1000 € netto, 800 € encaissés,
// ni A-Nr. ni nom) à la Schicht Worms du lundi. Statistik « Jahr » : Erlös 800 €.
// GF-Cockpit : Erlös 0 € (RE-7 « nicht zugeordnet »), Gewinn trop bas de 800 €.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { firmenErgebnis } from "../../statistik/firmenkosten.js";

const TAG = "21.09-27.09.26";
function daten() {
  const kasten = (titel, anr, tage) => {
    const b = emptyBlock();
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    tage.forEach((d) => {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr };
      b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
    });
    return b;
  };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [kasten("Mannheim Hbf", "A-1", [0, 1]), kasten("Worms Bf", "A-2", [0])] }],
  };
}
const REG = { stand: "x", rows: [{ nr: "RE-7", anr: "", baustelle: "", netto: 1000, brutto: 1190, eingNetto: 800, offen: 200, status: "teilw." }] };
const ST = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), alleKosten: [] };
const Q = { antraege: [], schulungen: [], buero: [], bueroKonfig: {} };

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-07T10:00:00Z")); });
afterAll(() => vi.useRealTimers());

describe("GF-01 — le Cockpit lit-il l'Erlös zugeordnet à la Schicht ?", () => {
  it("Statistik « Jahr » (avec schichtRechnung) : Erlös 800 €", () => {
    const J = firmenErgebnis({ data: daten(), fin: null, rechnreg: REG, st: ST, quellen: Q, periode: "jahr", anker: new Date(), schichtRechnung: { [`${TAG}|1|0`]: "RE-7" } });
    expect(Math.round(J.res.summe.erloes)).toBe(800);
  });
  it("le GF-Cockpit passe la même carte à firmenErgebnis (sinon son Erlös vaut 0 €)", () => {
    const gf = readFileSync(fileURLToPath(new URL("../components/GfCockpit.jsx", import.meta.url)), "utf8");
    const appel = gf.match(/firmenErgebnis\(\{[^}]*\}/)[0];
    expect(appel).toMatch(/schichtRechnung/);
  });
  // B.kosten (07.11.2026) : ce cas appelait firmenErgebnis SANS la carte — rouge par construction,
  // quelle que soit la correction du Cockpit. Il prouve désormais l'appel CORRIGÉ : la carte que le
  // Cockpit construit (schichtRechnungKarte sur la liste d'erloesSchichtRepository) rend 800 €.
  it("preuve chiffrée : l'appel tel que le Cockpit le fait (carte de la Schicht comprise) rend 800 €", async () => {
    const { schichtRechnungKarte } = await import("../../ln/erloesSchicht.js");
    const karte = schichtRechnungKarte({ [`${TAG}|1|0`]: { nr: "RE-7" } });
    const J = firmenErgebnis({ data: daten(), fin: null, rechnreg: REG, st: ST, quellen: Q, periode: "jahr", anker: new Date(), schichtRechnung: karte });
    expect(karte).toEqual({ [`${TAG}|1|0`]: "RE-7" });
    expect(Math.round(J.res.summe.erloes)).toBe(800);
  });
});
