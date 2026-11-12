// HOTFIX 11.11 (le propriétaire, capture 14:42) : Anfrage « angenommen », 85,00 € freigegeben et ausgezahlt, Schicht DEMAIN (Do 12.11) —
// la feuille Detail n'offrait plus « Beleg senden » : belegNochNichtFaellig rendait belegFehlt faux, donc belegModus null.
import { describe, it, expect, vi, afterEach } from "vitest";
import { belegModus } from "../../modules/maB3/tankBeleg.js";
import { belegEinreichbar, belegFehlt } from "../../modules/kraftstoff/logic.js";

const HEUTE = new Date("2026-11-11T13:42:00Z");   // Mi 11.11, 14:42 Berlin
const anfrage = (datum, extra = {}) => ({
  id: "a1", status: "angenommen", betragFreigegeben: 85,
  schichtInfo: { baustelle: "Schweinfurt Hbf", datum },
  transaktion: { id: "t1", betrag: 85, gesendetAm: "2026-11-11T10:00:00Z" },
  beleg: null, ...extra,
});
afterEach(() => vi.useRealTimers());

describe("HOTFIX 11.11 · le Tankbeleg s'envoie aussi AVANT la Schicht", () => {
  it("① Schicht demain, argent parti : « Beleg senden » est offert (einreichen)", () => {
    vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    const a = anfrage("2026-11-12");
    expect(belegFehlt(a, HEUTE)).toBe(false);            // pas encore EN RETARD : ni badge ni relance (inchangé)
    expect(belegEinreichbar(a, HEUTE)).toBe(true);
    expect(belegModus(a)).toBe("einreichen");
  });
  it("② forme « 12.11.26 » du jour de Schicht : même chose", () => {
    vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    expect(belegModus(anfrage("12.11.26"))).toBe("einreichen");
  });
  it("③ Schicht passée : einreichen comme avant", () => {
    vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    expect(belegModus(anfrage("2026-11-10"))).toBe("einreichen");
  });
  it("④ les autres règles tiennent avant la Schicht : sans argent, montant 0, Beleg déjà là, Belegverlust → rien à envoyer", () => {
    vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    expect(belegModus(anfrage("2026-11-12", { transaktion: null }))).toBe(null);
    expect(belegEinreichbar(anfrage("2026-11-12", { transaktion: { id: "t1", betrag: 0 } }), HEUTE)).toBe(false);
    expect(belegEinreichbar(anfrage("2026-11-12", { beleg: { status: "eingereicht" } }), HEUTE)).toBe(false);
    expect(belegModus(anfrage("2026-11-12", { beleg: { status: "eingereicht" } }))).toBe("nachreichen");
    expect(belegEinreichbar(anfrage("2026-11-12", { belegVerlust: true }), HEUTE)).toBe(false);
  });
});
