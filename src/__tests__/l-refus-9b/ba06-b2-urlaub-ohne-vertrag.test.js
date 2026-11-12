// ============================================================
//  L-REFUS-9b · BA06-B2 (12.11.2026 ; M1.ba-03b, 64ai) — PAIE.
//  src/lib/vertrag.js absenzBezahlt : un Urlaub était payé à un Mitarbeiter
//  SANS Vertragsart, alors que son Krank ne l'est pas (Wortlaut 153 : seul le
//  Vollzeit y a droit). Derrière l'interrupteur AUS `lohn:urlaub_ohne_vertrag_unbezahlt`.
//   U1  sans contrat : Urlaub payé en AUS (la paie d'aujourd'hui), pas en AN ;
//   U2  Vollzeit : Urlaub payé dans les deux positions ;
//   U3  contre-preuves : le Krank d'un MA sans contrat ne bouge pas ; une case
//       réglée dans sd.absenzRegeln garde le dernier mot ; AUS par défaut.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { absenzBezahlt, urlaubOhneVertragUnbezahlt, urlaubOhneVertragUnbezahltSetzen } from "../../lib/vertrag.js";

const OHNE = { id: "m1", name: "Bank Ohne", vertrag: "" };
const VOLL = { id: "m2", name: "Bank Voll", vertrag: "vollzeit" };
const TAG = "2026-11-10";
afterEach(() => urlaubOhneVertragUnbezahltSetzen(false));

describe("U1 · sans contrat", () => {
  it("AUS : Urlaub payé (aujourd'hui)", () => {
    urlaubOhneVertragUnbezahltSetzen(false);
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(true);
  });
  it("AN : Urlaub pas payé", () => {
    urlaubOhneVertragUnbezahltSetzen(true);
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(false);
    expect(absenzBezahlt({}, { ...OHNE, vertrag: "   " }, "urlaub", TAG)).toBe(false);
  });
});

describe("U2 · Vollzeit", () => {
  it("payé AUS et AN", () => {
    urlaubOhneVertragUnbezahltSetzen(false);
    expect(absenzBezahlt({}, VOLL, "urlaub", TAG)).toBe(true);
    urlaubOhneVertragUnbezahltSetzen(true);
    expect(absenzBezahlt({}, VOLL, "urlaub", TAG)).toBe(true);
  });
});

describe("U3 · contre-preuves", () => {
  it("AUS par défaut", () => {
    urlaubOhneVertragUnbezahltSetzen(false);
    expect(urlaubOhneVertragUnbezahlt()).toBe(false);
  });
  it("le Krank sans contrat ne bouge pas (AUS = AN)", () => {
    urlaubOhneVertragUnbezahltSetzen(false); const a = absenzBezahlt({}, OHNE, "krank", TAG);
    urlaubOhneVertragUnbezahltSetzen(true); const b = absenzBezahlt({}, OHNE, "krank", TAG);
    expect(b).toBe(a);
  });
  it("une case réglée pour « sans contrat » garde le dernier mot", () => {
    urlaubOhneVertragUnbezahltSetzen(true);
    expect(absenzBezahlt({ absenzRegeln: { "": { urlaub: true } } }, OHNE, "urlaub", TAG)).toBe(true);
  });
});
