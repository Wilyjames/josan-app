// ============================================================
//  M10 (04.12) — LOT T1, la clé CLIENT zwilling:schritt_ende_1204 (zwillingSchrittEnde.js) : steuerungRepository.verlauf, la ligne
//  « Endbedingung » de la carte R, le geste « Erledigt ». Seul « an » (avec tagesbericht:netz) allume ; AUS = la même promesse,
//  aucun appel de plus, aucune ligne. Le jumeau sous la marque : zwilling-schritt-ende-1204-gleich-pglite (src/lib/zwilling/__tests__).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { SCHRITT_ENDE_SCHALTER, zwillingSchrittEndeAn, mitSchrittEnde, endbedingungZeile, schrittErledigt } from "../zwillingSchrittEnde.js";
import { steuerungRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { schrittEndeVon } from "../../../lib/zwilling/reglerSimulation.js";

const VERLAUF = Object.freeze({ von: "2026-11-02", stichtag: "2026-11-04", stand: "abc", vorschlaege: [], aktionen: [] });
const ENDE = Object.freeze({ schritt_ende: {
  "unterweisung_schulung#2": { quelle: "glocke:schulung_angekuendigt", wenn: "da", herkunft: "katalog", gilt_fuer: "motor", lesbar: "ja" },
  "neueinstellung#2": { quelle: "bedingung:aufnahme.stammdaten_angelegt", wenn: "da", kette: "aufnahme", schritt: "stammdaten_anlegen", herkunft: "katalog", gilt_fuer: "motor", lesbar: "kette" },
  "x#1": { quelle: "glocke:weg_typ", wenn: "weg", herkunft: "einstellung", gilt_fuer: "alle", lesbar: "ja" },
} });
const NETZ = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const AN = { ...NETZ, [SCHRITT_ENDE_SCHALTER]: "an" };
afterEach(() => { schalterLeserSetzen(null); _bancNetzClientSetzen(null); });

describe("T1 · la clé client zwilling:schritt_ende_1204", () => {
  it("seul « an » (avec tagesbericht:netz) allume ; toute autre valeur, lecteur en erreur : AUS", () => {
    expect(SCHRITT_ENDE_SCHALTER).toBe("zwilling:schritt_ende_1204");
    expect(zwillingSchrittEndeAn()).toBe(false);
    for (const [w, soll] of [[undefined, false], ["aus", false], ["AN", false], [true, false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? NETZ : { ...NETZ, [SCHRITT_ENDE_SCHALTER]: w }));
      expect(zwillingSchrittEndeAn(), String(w)).toBe(soll);
    }
    schalterLeserSetzen(() => ({ [SCHRITT_ENDE_SCHALTER]: "an" }));
    expect(zwillingSchrittEndeAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(zwillingSchrittEndeAn()).toBe(false);
  });

  it("steuerungRepository.verlauf : AUS = le même objet (un appel) ; AN = une copie avec schritt_ende_1204 (deux appels) ; lecture manquée : null", async () => {
    const rpc = vi.fn(async (name) => ({ data: name === "netz_zwilling_verlauf" ? VERLAUF : ENDE, error: null }));
    _bancNetzClientSetzen({ rpc });
    expect(await steuerungRepository.verlauf(28)).toBe(VERLAUF);
    expect(rpc).toHaveBeenCalledTimes(1);
    schalterLeserSetzen(() => AN);
    const v = await steuerungRepository.verlauf(28);
    expect(v).toEqual({ ...VERLAUF, schritt_ende_1204: ENDE });
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(["netz_zwilling_verlauf", "netz_zwilling_verlauf", "netz_schritt_ende_lesen"]);
    expect(schrittEndeVon(v)).toBe(ENDE);
    expect(schrittEndeVon(VERLAUF)).toBe(null);
    _bancNetzClientSetzen({ rpc: vi.fn(async (name) => (name === "netz_zwilling_verlauf" ? { data: VERLAUF, error: null } : { data: null, error: { code: "55000", message: "aus" } })) });
    expect(await steuerungRepository.verlauf(28)).toEqual({ ...VERLAUF, schritt_ende_1204: null });
    const f = { fehler: "x", code: "42501" };
    expect(await mitSchrittEnde(f, async () => ENDE)).toBe(f);
  });

  it("la ligne « Endbedingung » : Glocke, Kettenbedingung, eingestellt / weg, keine, nicht gelesen ; AUS : rien", () => {
    const v = { ...VERLAUF, schritt_ende_1204: ENDE };
    expect(endbedingungZeile(v, "unterweisung_schulung", 2, { an: false })).toBe(null);
    expect(endbedingungZeile(v, "unterweisung_schulung", 2, { an: true })).toEqual({ art: "glocke", text: "Endbedingung: Glocke „schulung_angekuendigt“ (aus dem Katalog, für vom Netz gestartete Abläufe)." });
    expect(endbedingungZeile(v, "neueinstellung", 2, { an: true }).text).toBe("Endbedingung: „stammdaten_angelegt“ in der Kette „aufnahme“ (aus dem Katalog, für vom Netz gestartete Abläufe) — nur lesbar, wenn die Kette über das Netz gestartet wurde.");
    expect(endbedingungZeile(v, "x", 1, { an: true }).text).toBe("Endbedingung: Glocke „weg_typ“ ist weg (eingestellt).");
    expect(endbedingungZeile(v, "y", 1, { an: true }).art).toBe("keine");
    expect(endbedingungZeile(VERLAUF, "y", 1, { an: true })).toEqual({ art: "nicht-gelesen", text: "Endbedingung: nicht gelesen." });
    expect(endbedingungZeile(v, "y", null, { an: true })).toBe(null);
    expect(endbedingungZeile(null, "y", 1, { an: true })).toBe(null);
  });

  it("« Erledigt » : AUS → aucun appel ; AN → netz_schritt_erledigt(p_vorgang) ; une erreur du serveur rendue { fehler, code }", async () => {
    const rpc = vi.fn(async () => ({ data: { stand: "geschlossen" }, error: null }));
    expect(await schrittErledigt("v1", { client: { rpc } })).toMatchObject({ code: "55000" });
    expect(rpc).not.toHaveBeenCalled();
    schalterLeserSetzen(() => AN);
    expect(await schrittErledigt("v1", { client: { rpc } })).toEqual({ stand: "geschlossen" });
    expect(rpc).toHaveBeenCalledWith("netz_schritt_erledigt", { p_vorgang: "v1" });
    expect(await schrittErledigt("v1", { client: { rpc: async () => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }) } }))
      .toEqual({ fehler: "Keine Berechtigung", code: "42501" });
  });
});
