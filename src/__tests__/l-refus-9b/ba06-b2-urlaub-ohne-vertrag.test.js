// ============================================================
//  L-REFUS-9b · BA06-B2 (12.11.2026 ; M1.ba-03b, 64ai) — PAIE.
//  src/lib/vertrag.js absenzBezahlt : un Urlaub était payé à un Mitarbeiter
//  SANS Vertragsart, alors que son Krank ne l'est pas (Wortlaut 153 : seul le
//  Vollzeit y a droit). Derrière l'interrupteur AUS `lohn:urlaub_ohne_vertrag_unbezahlt`.
//   U1  sans contrat : Urlaub payé en AUS (la paie d'aujourd'hui), pas en AN ;
//   U2  Vollzeit : Urlaub payé dans les deux positions ;
//   U3  contre-preuves : le Krank d'un MA sans contrat ne bouge pas ; une case
//       réglée dans sd.absenzRegeln garde le dernier mot ; AUS par défaut.
//   U4  (Q4, A 06:41Z) l'interrupteur est app_config read_from, lu à CHAQUE calcul :
//       "an" → pas payé ; absent / autre valeur / carte illisible → payé ; aucune
//       variable de build n'allume.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
const KARTE = vi.hoisted(() => ({ werte: {}, kaputt: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => { if (KARTE.kaputt) throw new Error("carte illisible"); return KARTE.werte[k] === "an"; } })); vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => { if (KARTE.kaputt) throw new Error("carte illisible"); return KARTE.werte[k] === "an"; } }));   // T40 B : les deux lecteurs (vertrag.js lit schalterKarte une fois son jeton posé)
import { absenzBezahlt, urlaubOhneVertragUnbezahlt, urlaubOhneVertragUnbezahltSetzen, URLAUB_OHNE_VERTRAG_SCHALTER } from "../../lib/vertrag.js";

const OHNE = { id: "m1", name: "Bank Ohne", vertrag: "" };
const VOLL = { id: "m2", name: "Bank Voll", vertrag: "vollzeit" };
const TAG = "2026-11-10";
afterEach(() => { urlaubOhneVertragUnbezahltSetzen(null); KARTE.werte = {}; KARTE.kaputt = false; vi.unstubAllEnvs(); });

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
    urlaubOhneVertragUnbezahltSetzen(null);   // rien de forcé, carte vide : la position posée au train 34
    expect(urlaubOhneVertragUnbezahlt()).toBe(false);
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(true);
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

describe("U4 · l'interrupteur vit dans app_config read_from, lu au moment du calcul", () => {
  it("le nom de l'interrupteur", () => {
    expect(URLAUB_OHNE_VERTRAG_SCHALTER).toBe("lohn:urlaub_ohne_vertrag_unbezahlt");
  });
  it("carte \"an\" → pas payé ; la carte change → le calcul suivant suit, sans recharger le module", () => {
    KARTE.werte = { [URLAUB_OHNE_VERTRAG_SCHALTER]: "an" };
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(false);
    KARTE.werte = {};
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(true);
    KARTE.werte = { [URLAUB_OHNE_VERTRAG_SCHALTER]: "an" };
    expect(absenzBezahlt({}, VOLL, "urlaub", TAG)).toBe(true);   // Vollzeit : payé, carte allumée
  });
  it("autre valeur (\"ein\", \"aus\") ou carte illisible : AUS", () => {
    for (const w of ["ein", "aus", "AN ", ""]) { KARTE.werte = { [URLAUB_OHNE_VERTRAG_SCHALTER]: w }; expect(absenzBezahlt({}, OHNE, "urlaub", TAG), w).toBe(true); }
    KARTE.kaputt = true;
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(true);
  });
  it("aucune variable de build n'allume (l'ancienne VITE_LOHN_URLAUB_OHNE_VERTRAG_UNBEZAHLT=an est sans effet)", () => {
    vi.stubEnv("VITE_LOHN_URLAUB_OHNE_VERTRAG_UNBEZAHLT", "an");
    expect(absenzBezahlt({}, OHNE, "urlaub", TAG)).toBe(true);
  });
});
