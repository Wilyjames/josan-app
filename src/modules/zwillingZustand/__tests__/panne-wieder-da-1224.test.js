// Z2 · 24.12.2026 — après une panne, la file commune du Zwilling se relit avec le reste, pas deux minutes plus tard. Monde inventé, aucun réseau.
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const KARTE = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import { leseBremse, leseBremseSchalterSetzen, leseBremseVergessen, _leseBremseGeste, LESE_BREMSE_SCHALTER } from "../../../data/leseBremse.js";
import { LESEN_MS, zustandNeuLesen, zustandWiederDa } from "../laden.js";
import { MELDEN_MS, SOFORT_ABSTAND_MS, meldungNachholen, zustandBeobachten, zustandSetzen, zustandTorSetzen, _zustandZuruecksetzen } from "../zustand.js";
import { ersteDateiFehlt, _ersteDateiZuruecksetzen } from "../ersteDatei1224.js";

const U = "https://bank.test/rest/v1/rpc/", ruhe = (ms) => vi.advanceTimersByTimeAsync(ms);
const FENSTER = new EventTarget(); vi.stubGlobal("window", FENSTER); afterAll(() => vi.unstubAllGlobals());
let tot, netz, f, bremse, ab, uhr;
const rpc = async (n) => { const r = await f(U + n, { method: "POST", body: "{}" }); if (r.status >= 400) throw Object.assign(new Error("x"), { code: "57014" }); return r.json(); };
const lies = () => zustandNeuLesen({ rpc, an: () => true });
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-24T06:00:00Z")); KARTE.an.clear(); _leseBremseGeste(0); leseBremseVergessen(); bremse = true;
  leseBremseSchalterSetzen((k) => bremse && k === LESE_BREMSE_SCHALTER); _zustandZuruecksetzen(); _ersteDateiZuruecksetzen(); tot = true;
  netz = vi.fn(async () => (tot ? new Response('{"code":"57014"}', { status: 500 }) : new Response('{"fakten":[],"ich":["chefin"]}', { status: 200 }))); f = leseBremse(netz);
  ab = zustandWiederDa(lies); uhr = setInterval(lies, LESEN_MS);
});
afterEach(() => { ab(); clearInterval(uhr); leseBremseVergessen(); leseBremseSchalterSetzen(null); _zustandZuruecksetzen(); vi.useRealTimers(); });

describe("la file du serveur", () => {
  it("la panne finit après 5 s : relue en moins de 11 s, une fois l'essai réussi, une seule lecture", async () => {
    await lies(); expect(ersteDateiFehlt()).toBe("fehler");
    await ruhe(5000); tot = false; const vor = netz.mock.calls.length; await ruhe(10500);
    expect(ersteDateiFehlt()).toBe(false); expect(netz.mock.calls.length - vor).toBe(2);   // l'essai du frein, puis la lecture
  });
  it("panne d'une minute : une demande à la fois, jamais plus d'une par 1,5 s ; puis plus rien avant le tour fixe", async () => {
    await lies(); const zeiten = []; let n = netz.mock.calls.length;
    for (let i = 0; i < 120; i++) { await ruhe(500); const m = netz.mock.calls.length; expect(m - n).toBeLessThanOrEqual(1); if (m > n) zeiten.push(i * 500); n = m; }
    for (let i = 1; i < zeiten.length; i++) expect(zeiten[i] - zeiten[i - 1]).toBeGreaterThanOrEqual(1500);
    tot = false; await ruhe(30500); expect(ersteDateiFehlt()).toBe(false); n = netz.mock.calls.length; await ruhe(20000); expect(netz.mock.calls.length).toBe(n);
  });
  it("frein éteint : comme hier, le tour fixe seul", async () => { bremse = false; await lies(); tot = false; await ruhe(LESEN_MS - 1000); expect(ersteDateiFehlt()).toBe("fehler"); await ruhe(2000); expect(ersteDateiFehlt()).toBe(false); });
  it("rien n'était tombé : le retour du réseau ne relit rien", async () => { tot = false; await lies(); const n = netz.mock.calls.length; FENSTER.dispatchEvent(new Event("online")); await ruhe(20000); expect(netz.mock.calls.length).toBe(n); });
  it("tombée sans réseau : relue dès le retour du réseau", async () => { await lies(); leseBremseVergessen(); tot = false; FENSTER.dispatchEvent(new Event("online")); await ruhe(3000); expect(ersteDateiFehlt()).toBe(false); });
  it("écran fermé : plus d'écoute", async () => { await lies(); ab(); clearInterval(uhr); tot = false; await ruhe(60000); expect(ersteDateiFehlt()).toBe("fehler"); });
});

describe("la mesure de ce navigateur", () => {
  const m = { gemessen: ["ln_fehlt"], fakten: [{ id: "ln_fehlt:a", herkunft: "ln_fehlt", regel: "ln_fehlt", titel: "T", frist: null, schwere: "info", inhaber: [], daten: {} }] };
  it("envoi tombé, le serveur revient : un seul envoi, au moins 5 s après le précédent, sans la minute", async () => {
    KARTE.an.add("fix:vorwarnung_eine_zeile_1223"); zustandSetzen({ fakten: [], ich: [] }); let ok = false; const tor = vi.fn(async () => { if (!ok) throw new Error("tot"); return 1; }); zustandTorSetzen(tor);
    zustandBeobachten(m, { jetzt: Date.now() + MELDEN_MS }); await ruhe(300); expect(tor).toHaveBeenCalledTimes(1);
    ok = true; expect(meldungNachholen()).toBe(true); for (let i = 0; i < 10; i++) expect(meldungNachholen()).toBe(false);
    await ruhe(SOFORT_ABSTAND_MS - 500); expect(tor).toHaveBeenCalledTimes(1); await ruhe(600); expect(tor).toHaveBeenCalledTimes(2);
    expect(meldungNachholen()).toBe(false); await ruhe(MELDEN_MS * 2); expect(tor).toHaveBeenCalledTimes(2);
  });
  it("rien de tombé : rien ne part", () => { expect(meldungNachholen()).toBe(false); });
});
