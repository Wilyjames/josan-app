// ============================================================
//  Z1-HF4 (13.12.2026) — audit A l. 210 : les Fristen réglées au PROJET et au PROFIL agissent. Clé NEUVE
//  zwilling:fristen_portee_1213 (AUS). Monde INVENTÉ.
//   ① AUS (fristen_wirken seul) : seule la portée firma joue — l'échéance d'une étape et le rang d'hier, à l'identique
//   ② AN : la Frist du profil qui porte l'étape gagne, puis celle du chantier, puis firma (Abläufe)
//   ③ AN : la fenêtre « abfahrt » réglée pour le chantier ou le profil propriétaire de la règle change le rang
//   ④ fristOrt : AUS → {} ; AN → textes nettoyés, vides omis
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { fristenSetzen, fristOrt, FRISTEN_PORTEE_SCHALTER } from "../leitstand/fristenWirken.js";
import { FRISTEN_SCHALTER } from "../leitstand/schalter.js";
import { folgeAufgabeEntwurf } from "../../tagesbericht/ablauf.js";
import { entscheidungRang } from "../../../lib/entscheidungen.js";

const F = (art, element, portee, portee_ref, wert, einheit) => ({ art, element, portee, portee_ref, wert, einheit, aktiv: true });
const KETTE = { id: "k1", kontext: { baustelle: "Baustelle Nord", folge: { modell: { id: "m1", name: "Modell" }, schritte: [{ nr: 1, titel: "S1", frist_werktage: 3, profil: "verwaltung" }] } } };
const deadline = () => folgeAufgabeEntwurf({ kette: KETTE, nr: 1, empfaengerId: "u1", heute: "2026-12-14" }).deadline;
const E = { baustelle: "Baustelle Nord", besitzer: "einsatzleiter", beginn: "2026-12-17T06:00:00Z" };
const JETZT = "2026-12-14T06:00:00Z";   // 72 h avant

beforeEach(() => { KARTE.an.clear(); fristenSetzen(null); });

describe("l. 210 · portées projet / profil (zwilling:fristen_portee_1213)", () => {
  it("① AUS : firma seule", () => {
    KARTE.an.add(FRISTEN_SCHALTER);
    const hier = deadline();
    fristenSetzen([F("schritt", "m1#1", "profil", "verwaltung", 1, "werktage"), F("schritt", "m1#1", "projekt", "Baustelle Nord", 2, "werktage")]);
    expect(deadline()).toBe(hier);
    const r0 = entscheidungRang(E, JETZT);
    fristenSetzen([F("vorwarnung", "abfahrt", "projekt", "Baustelle Nord", 24, "stunden")]);
    expect(entscheidungRang(E, JETZT)).toBe(r0);
  });
  it("② AN : profil > projekt > firma (Abläufe)", () => {
    KARTE.an.add(FRISTEN_SCHALTER);
    fristenSetzen([F("schritt", "m1#1", "firma", "", 5, "werktage")]);
    const firma = deadline();
    KARTE.an.add(FRISTEN_PORTEE_SCHALTER);
    expect(deadline()).toBe(firma);
    fristenSetzen([F("schritt", "m1#1", "firma", "", 5, "werktage"), F("schritt", "m1#1", "projekt", "Baustelle Nord", 2, "werktage")]);
    const projekt = deadline();
    expect(projekt).not.toBe(firma);
    fristenSetzen([F("schritt", "m1#1", "firma", "", 5, "werktage"), F("schritt", "m1#1", "projekt", "Baustelle Nord", 2, "werktage"), F("schritt", "m1#1", "profil", "verwaltung", 1, "werktage")]);
    expect(deadline()).not.toBe(projekt);
    expect(new Date(deadline()) < new Date(projekt)).toBe(true);
  });
  it("③ AN : fenêtre « abfahrt » du chantier / du profil propriétaire", () => {
    KARTE.an.add(FRISTEN_SCHALTER); KARTE.an.add(FRISTEN_PORTEE_SCHALTER);
    const r72 = entscheidungRang(E, JETZT);
    fristenSetzen([F("vorwarnung", "abfahrt", "projekt", "Baustelle Nord", 48, "stunden")]);
    expect(entscheidungRang(E, JETZT)).toBeLessThan(r72);
    fristenSetzen([F("vorwarnung", "abfahrt", "profil", "einsatzleiter", 48, "stunden")]);
    expect(entscheidungRang(E, JETZT)).toBeLessThan(r72);
    fristenSetzen([F("vorwarnung", "abfahrt", "projekt", "Baustelle Süd", 48, "stunden")]);
    expect(entscheidungRang(E, JETZT)).toBe(r72);
  });
  it("④ fristOrt", () => {
    expect(fristOrt({ projekt: "X", profil: "y" })).toEqual({});
    KARTE.an.add(FRISTEN_PORTEE_SCHALTER);
    expect(fristOrt({ projekt: "  Baustelle   Nord ", profil: "" })).toEqual({ projekt: "Baustelle Nord" });
    expect(fristOrt({ projekt: null, profil: "verwaltung" })).toEqual({ profil: "verwaltung" });
  });
});
