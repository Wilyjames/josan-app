// MA-3 · 24.12.2026 — la source du plan répond de nouveau : l'accueil du bureau relit sa copie tout de suite (avant : jusqu'à 5 minutes « nicht gelesen »).
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStand, appStandMelden, _appStandLeeren } from "../appStand.js";
import { wocheSelbstAnstossen, wocheSelbstNachholen, wocheNachziehen, _wocheSelbstLeeren, V2_WOCHE_SELBST } from "../wocheSelbst1221.js";
import { leseBremse, leseBremseSchalterSetzen, leseBremseVergessen } from "../../../../data/leseBremse.js";
import { leseWiederDaAnbinden } from "../../../../lib/leseWiederDa.js";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _wocheSelbstLeeren(); _appTorLeeren(); rechteLeeren(); });
const PLAN = new Set(["plan"]);
const welt = (lesen) => { schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", [V2_WOCHE_SELBST]: "an" })); alsProfil("einsatzleiter"); appTorSetzen({ v2Zufuhr: async () => ({ v2WocheLaden: lesen }) }); };

describe("la copie du plan de l'accueil", () => {
  it("tombée, puis la source revient : relue tout de suite, une fois", async () => {
    let tot = true; const lesen = vi.fn(async () => (tot ? null : { weeks: [] })); welt(lesen);
    expect(await wocheSelbstAnstossen({ abstand: 60000 })).toBe(false); expect(appStand()).toBe(null);
    expect(wocheSelbstAnstossen({ abstand: 60000 })).toBe(false);   // le défaut : rien avant la minute, puis au minuteur seulement
    tot = false; await wocheSelbstNachholen(PLAN); expect(appStand().weeks).toEqual([]); expect(lesen).toHaveBeenCalledTimes(2);
    await wocheSelbstNachholen(PLAN); expect(lesen).toHaveBeenCalledTimes(2);   // déjà là : rien
  });
  it("branché : ouvert avant que les droits soient lus, la source tombe puis répond → la copie arrive seule", async () => {
    vi.useFakeTimers(); const lesen = vi.fn(async () => ({ weeks: [] })); welt(lesen); rechteLeeren(); leseBremseSchalterSetzen(() => true);
    expect(wocheSelbstAnstossen({ abstand: 60000 })).toBe(false); alsProfil("einsatzleiter");
    const ab = leseWiederDaAnbinden({ invalidateQueries: async () => {} }, { lader: async () => [{ leseFehlerListe: () => [], leseFehlerFuer: () => null, leseFehlerErneut: async () => {} }, { wochenUngelesen: () => [], planGanzUngelesen: () => false, planNeuLesen: async () => {} }] });
    let tot = true; const f = leseBremse(async () => new Response("[]", { status: tot ? 503 : 200 })), u = (n) => `https://x.invalid/rest/v1/app_state?select=value&key=eq.plan%3AW${n}`;
    try { await Promise.all([f(u(1), {}), f(u(2), {})]); tot = false; await vi.advanceTimersByTimeAsync(4000); expect(lesen).toHaveBeenCalledTimes(1); expect(appStand().weeks).toEqual([]); }
    finally { ab(); leseBremseVergessen(); leseBremseSchalterSetzen(null); vi.useRealTimers(); }
  });
  it("une lecture encore en route finit d'abord ; une autre famille ne relit rien", async () => {
    let los; const lesen = vi.fn().mockImplementationOnce(() => new Promise((r) => { los = () => r(null); })).mockImplementation(async () => ({ weeks: [] })); welt(lesen);
    wocheSelbstAnstossen({ abstand: 60000 }); await vi.waitFor(() => expect(lesen).toHaveBeenCalledTimes(1));
    expect(await wocheSelbstNachholen(new Set(["chat"]))).toBe(false); const p = wocheSelbstNachholen(PLAN); expect(lesen).toHaveBeenCalledTimes(1); los(); await p;
    expect(lesen).toHaveBeenCalledTimes(2); expect(appStand().weeks).toEqual([]);
  });
});

describe("le dépôt commun suit le plan de la coque (Smart recalculait sur une semaine passée)", () => {
  it("un autre a changé le plan : relu, même si le dépôt venait d'un Wochenplan refermé ; le même plan : rien n'est relu", async () => {
    const neu = [{ tag: "neu" }], lesen = vi.fn(async () => ({ weeks: neu, antraege: ["krank"] })); welt(lesen);
    const offen = [{ tag: "alt" }]; appStandMelden({ weeks: offen });
    expect(await wocheNachziehen(offen)).toBe(true); expect(lesen).not.toHaveBeenCalled();
    expect(await wocheNachziehen([{ tag: "coque" }])).toBe(true); expect(appStand()).toMatchObject({ weeks: neu, antraege: ["krank"] });
  });
  it("la relecture tombe : false, l'ancien dépôt reste (l'appelant garde le plan de la coque)", async () => {
    welt(vi.fn(async () => null)); const alt = [{ tag: "alt" }]; appStandMelden({ weeks: alt });
    expect(await wocheNachziehen([{ tag: "coque" }])).toBe(false); expect(appStand().weeks).toBe(alt);
  });
  it("une lecture partie avant le changement ne compte pas", async () => {
    let los; const lesen = vi.fn().mockImplementationOnce(() => new Promise((r) => { los = () => r({ weeks: ["vorher"] }); })).mockImplementation(async () => ({ weeks: ["nachher"] })); welt(lesen);
    wocheSelbstAnstossen({ sofort: true }); await vi.waitFor(() => expect(lesen).toHaveBeenCalledTimes(1)); const p = wocheNachziehen(["coque"]); los();
    expect(await p).toBe(true); expect(appStand().weeks).toEqual(["nachher"]);
  });
});
