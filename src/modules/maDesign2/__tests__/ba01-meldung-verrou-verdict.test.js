// ============================================================
//  11.11.2026 · M1.ba-01 (audit métier, application Mitarbeiter) — PR-ma-c-03 et PR-ma-c-04 (MAJEURS, M2.p-ma-c,
//  bus 20261111T091301Z / 20261111T091358Z, jamais traités) : le banc rejoue le GESTE, pas le texte du code.
//  PR-ma-c-03 : Plan › Notfall › « 📍 Meinen Standort senden » tapé 3 fois pendant la localisation → 3 messages
//    « 🚨 NOTFALL-STANDORT » et 3 × 3 cloches. Attendu : UN message, UNE cloche (un envoi à la fois).
//  PR-ma-c-04 : « Kann nicht » / Notfall-Standort quand l'écriture de state:msgs est refusée (setMsgs rend false,
//    App.jsx:1965) → la cloche partait vers un message qui n'existe pas. Attendu : pas de cloche, un avis d'échec,
//    et le texte de l'Absage reste proposé (la boîte se rouvre avec ce que la personne a tapé).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const frageMock = vi.fn();
const glocke = vi.fn();
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => frageMock(...a) }));
vi.mock("../../notifications/maMeldung.js", () => ({ maMeldungSenden: (...a) => glocke(...a) }));

const { kannNicht, standortSenden } = await import("../plan/planGesten.js");

const warte = () => new Promise((r) => setTimeout(r, 0));
let gpsRuecks = [];
beforeEach(() => {
  frageMock.mockReset(); glocke.mockReset(); glocke.mockResolvedValue(true); gpsRuecks = [];
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: (ok, nok) => gpsRuecks.push({ ok, nok }) } });
});
afterEach(() => { vi.unstubAllGlobals(); });

const pos = { coords: { latitude: 49.0, longitude: 8.4 } };
const e = { baustelle: "BS-021", tag: 1 };

describe("PR-ma-c-03 · un Notfall-Standort par geste", () => {
  it("3 taps pendant la localisation → une seule demande GPS, un message, une cloche", async () => {
    const setMsgs = vi.fn(async () => true); const toast = vi.fn();
    for (let i = 0; i < 3; i++) standortSenden({ name: "MA-13", me: { id: "m13" }, setMsgs, toast });
    expect(gpsRuecks).toHaveLength(1);
    await gpsRuecks[0].ok(pos); await warte();
    expect(setMsgs).toHaveBeenCalledTimes(1);
    expect(glocke).toHaveBeenCalledTimes(1);
  });
  it("le verrou se lève après l'envoi, et après un refus du GPS", async () => {
    const setMsgs = vi.fn(async () => true); const toast = vi.fn();
    standortSenden({ name: "MA-13", me: null, setMsgs, toast });
    await gpsRuecks[0].ok(pos); await warte();
    standortSenden({ name: "MA-13", me: null, setMsgs, toast });
    expect(gpsRuecks).toHaveLength(2);
    gpsRuecks[1].nok(); await warte();
    standortSenden({ name: "MA-13", me: null, setMsgs, toast });
    expect(gpsRuecks).toHaveLength(3);
    gpsRuecks[2].nok();
  });
  it("un GPS muet ne ferme pas le bouton pour toujours (filet STANDORT_SPERRE_MS = 60 s, valeur de la prod 33)", () => {
    vi.useFakeTimers();
    try {
      const setMsgs = vi.fn(async () => true); const toast = vi.fn();
      standortSenden({ name: "MA-13", me: null, setMsgs, toast });
      standortSenden({ name: "MA-13", me: null, setMsgs, toast });
      expect(gpsRuecks).toHaveLength(1);
      vi.advanceTimersByTime(60000);
      standortSenden({ name: "MA-13", me: null, setMsgs, toast });
      expect(gpsRuecks).toHaveLength(2);
      gpsRuecks[1].nok();
    } finally { vi.useRealTimers(); }
  });
});

describe("PR-ma-c-04 · pas de cloche pour un message refusé", () => {
  it("Notfall-Standort : setMsgs rend false → aucune cloche, avis d'erreur", async () => {
    const setMsgs = vi.fn(async () => false); const toast = vi.fn();
    standortSenden({ name: "MA-13", me: null, setMsgs, toast });
    await gpsRuecks[0].ok(pos); await warte();
    expect(glocke).not.toHaveBeenCalled();
    expect(toast.mock.calls.at(-1)[1]).toBe("err");
  });
  it("Kann nicht : setMsgs rend false → aucune cloche, la boîte se rouvre avec le texte tapé", async () => {
    frageMock.mockResolvedValueOnce({ ok: true, text: "Kind krank" }).mockResolvedValueOnce(null);
    const setMsgs = vi.fn(async () => false); const toast = vi.fn();
    await kannNicht({ e, dd: null, name: "MA-13", me: null, setMsgs, toast });
    expect(glocke).not.toHaveBeenCalled();
    expect(toast.mock.calls.some((c) => c[1] === "err")).toBe(true);
    expect(frageMock).toHaveBeenCalledTimes(2);
    expect(frageMock.mock.calls[1][0].eingabe.vorgabe).toBe("Kind krank");
  });
  it("Kann nicht : écriture acceptée → une cloche (le chemin normal ne change pas)", async () => {
    frageMock.mockResolvedValueOnce({ ok: true, text: "Kind krank" });
    const setMsgs = vi.fn(async () => true); const toast = vi.fn();
    await kannNicht({ e, dd: null, name: "MA-13", me: null, setMsgs, toast });
    expect(glocke).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith("Absage gemeldet — die Einsatzleitung plant um");
  });
  it("setMsgs sans verdict (undefined, ancien appelant) compte comme écrit", async () => {
    frageMock.mockResolvedValueOnce({ ok: true, text: "x" });
    const setMsgs = vi.fn(() => undefined); const toast = vi.fn();
    await kannNicht({ e, dd: null, name: "MA-13", me: null, setMsgs, toast });
    expect(glocke).toHaveBeenCalledTimes(1);
  });
});
