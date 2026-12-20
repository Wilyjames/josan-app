// ============================================================
//  M10 (04.12) — LOT G3, la clé CLIENT zwilling:gleichlauf_signal_weg_1204 (zwillingGleichlaufSignalWeg.js) et son seul point
//  d'entrée (steuerungRepository.verlauf, netzVorschlaege.js). Seul « an » allume ; AUS = la même promesse, le même objet qu'hier ;
//  AN = une COPIE marquée (le verlauf rendu par le serveur n'est pas touché) ; une erreur passe telle quelle. Aucun appel de plus.
//  Le comportement du jumeau sous la marque : zwilling-gleichlauf-signal-weg-1204-pglite (src/lib/zwilling/__tests__).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { GLEICHLAUF_SIGNAL_WEG_SCHALTER, gleichlaufSignalWegAn, mitGleichlaufSignalWeg } from "../zwillingGleichlaufSignalWeg.js";
import { steuerungRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { signalWegNachStart } from "../../../lib/zwilling/reglerSimulation.js";

const VERLAUF = Object.freeze({ von: "2026-11-02", stichtag: "2026-11-04", stand: "abc", vorschlaege: [], aktionen: [] });
afterEach(() => { schalterLeserSetzen(null); _bancNetzClientSetzen(null); });

describe("G3 · la clé client zwilling:gleichlauf_signal_weg_1204", () => {
  it("seul « an » allume ; absente, « aus », « AN », true, lecteur absent ou en erreur : AUS", () => {
    expect(GLEICHLAUF_SIGNAL_WEG_SCHALTER).toBe("zwilling:gleichlauf_signal_weg_1204");
    expect(gleichlaufSignalWegAn()).toBe(false);
    for (const [w, soll] of [[undefined, false], ["aus", false], ["AN", false], [true, false], ["an ", false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [GLEICHLAUF_SIGNAL_WEG_SCHALTER]: w }));
      expect(gleichlaufSignalWegAn(), String(w)).toBe(soll);
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(gleichlaufSignalWegAn()).toBe(false);
  });

  it("mitGleichlaufSignalWeg : une copie marquée ; l'original intact ; une erreur ou autre chose qu'un objet : telle quelle", () => {
    const m = mitGleichlaufSignalWeg(VERLAUF);
    expect(m).not.toBe(VERLAUF);
    expect(m).toEqual({ ...VERLAUF, gleichlauf_signal_weg: true });
    expect(VERLAUF.gleichlauf_signal_weg).toBeUndefined();
    expect(signalWegNachStart(m)).toBe(true);
    expect(signalWegNachStart(VERLAUF)).toBe(false);
    const f = { fehler: "Die Steuerung konnte nicht geladen werden.", code: "42501" };
    for (const x of [f, null, undefined, [], "x", 3]) expect(mitGleichlaufSignalWeg(x)).toBe(x);
    // la marque ne vaut que pour `true`
    for (const x of [1, "true", "an", {}]) expect(signalWegNachStart({ ...VERLAUF, gleichlauf_signal_weg: x })).toBe(false);
  });

  it("steuerungRepository.verlauf : AUS = le même objet qu'hier (un appel, mêmes arguments) ; AN = la copie marquée ; erreur telle quelle", async () => {
    const rpc = vi.fn(async () => ({ data: VERLAUF, error: null }));
    _bancNetzClientSetzen({ rpc });
    expect(await steuerungRepository.verlauf(28)).toBe(VERLAUF);   // clé absente
    schalterLeserSetzen(() => ({ [GLEICHLAUF_SIGNAL_WEG_SCHALTER]: "aus" }));
    expect(await steuerungRepository.verlauf(28)).toBe(VERLAUF);
    schalterLeserSetzen(() => ({ [GLEICHLAUF_SIGNAL_WEG_SCHALTER]: "an" }));
    const an = await steuerungRepository.verlauf(28);
    expect(an).toEqual({ ...VERLAUF, gleichlauf_signal_weg: true });
    expect(VERLAUF.gleichlauf_signal_weg).toBeUndefined();
    expect(rpc.mock.calls).toEqual([["netz_zwilling_verlauf", { p_tage: 28 }], ["netz_zwilling_verlauf", { p_tage: 28 }], ["netz_zwilling_verlauf", { p_tage: 28 }]]);
    rpc.mockImplementationOnce(async () => ({ data: null, error: { code: "42501", message: "nein" } }));
    const f = await steuerungRepository.verlauf(28);
    expect(f.fehler).toBeTruthy();
    expect(f.gleichlauf_signal_weg).toBeUndefined();
  });
});
