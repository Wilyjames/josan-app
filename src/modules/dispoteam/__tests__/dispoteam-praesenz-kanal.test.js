// ============================================================
//  03.11.2026 · DISPO-TEAM — DER KANAL DER PRÄSENZ, GEMESSEN (Koordination :
//  « la présence ne doit pas être écrite en base »).
//
//  Der Haken wird mit einem auf seine Haken reduzierten React gespielt (wie
//  notifications/lot522) und einem Kanal-Double an Stelle von src/supabase.js :
//  Schlüssel = Konto, track() mit { name, ansicht, seit, kennung } nach
//  SUBSCRIBED, sync/join/leave speisen den Speicher des Tabs, untrack +
//  removeChannel beim Abbau. In der Demo : kein Kanal, kein Netz.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const r = vi.hoisted(() => ({ effekte: [], aufraeumen: [] }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, useEffect: (f) => { r.effekte.push(f); }, useRef: (v) => ({ current: v }),
    useSyncExternalStore: (_sub, get) => get() };
});
const k = vi.hoisted(() => ({ kanaele: [], entfernt: [] }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    channel(name, opts) {
      const c = { name, opts, hoerer: {}, getrackt: [], untrack: vi.fn(async () => {}), state: {},
        on(art, { event }, f) { this.hoerer[event] = f; return this; },
        subscribe(cb) { this.cb = cb; return this; },
        track: vi.fn(async function (p) { c.getrackt.push(p); }),
        presenceState() { return this.state; } };
      k.kanaele.push(c);
      return c;
    },
    removeChannel(c) { k.entfernt.push(c); },
  },
}));

import { setDemo, MEM } from "../../../lib/storage.js";
import { useDispoPraesenzKanal, useDispoPraesenz } from "../hooks.js";
import { praesenzLeeren, praesenzJetzt } from "../praesenzSpeicher.js";
import { praesenzNutzlast, PRAESENZ_KANAL } from "../logic.js";

const ich = { email: "master@josan.local", name: "Wilfrid", kontoId: "k-master" };
const profile = { "annie@josan.app": { email: "annie@josan.app", drole: "chefin", name: "Annie" } };
const warte = () => new Promise((f) => setTimeout(f, 0));
const spiele = () => { for (const f of r.effekte.splice(0)) { const a = f(); if (typeof a === "function") r.aufraeumen.push(a); } };

let altWindow;
beforeEach(() => {
  r.effekte = []; r.aufraeumen = []; k.kanaele = []; k.entfernt = [];
  altWindow = globalThis.window;
  globalThis.window = { storage: {} };   // Team-Modus
  setDemo(false);
  praesenzLeeren();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { globalThis.window = altWindow; setDemo(false); vi.restoreAllMocks(); });

describe("Dispo-Team · Präsenz über Realtime Presence", () => {
  it("Schlüssel = Konto, track nach SUBSCRIBED, sync speist die Liste, Abbau : untrack + removeChannel", async () => {
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: profile });
    spiele();
    await warte();
    expect(k.kanaele).toHaveLength(1);
    const c = k.kanaele[0];
    expect(c.name).toBe(PRAESENZ_KANAL);
    expect(c.opts).toEqual({ config: { presence: { key: "k-master" } } });
    expect(c.track).not.toHaveBeenCalled();             // erst nach dem Beitritt
    c.cb("SUBSCRIBED");
    await warte();
    expect(c.getrackt).toHaveLength(1);
    expect(Object.keys(c.getrackt[0]).sort()).toEqual(["ansicht", "kennung", "name", "seit"]);
    expect(c.getrackt[0]).toMatchObject({ name: "Wilfrid", ansicht: "plan" });
    expect(JSON.stringify(c.getrackt[0])).not.toContain("@");
    // eine Kollegin tritt bei
    c.state = { "k-annie": [praesenzNutzlast({ email: "annie@josan.app", name: "Annie" }, "lohn", "2026-11-03T08:00:00.000Z")] };
    c.hoerer.join();
    expect(useDispoPraesenz().personen).toEqual([expect.objectContaining({ email: "annie@josan.app", kontoId: "k-annie", ansicht: "lohn" })]);
    // sie geht : « zuletzt » bleibt im Tab
    c.state = {};
    c.hoerer.leave();
    expect(praesenzJetzt().personen).toEqual([]);
    expect(praesenzJetzt().zuletzt["annie@josan.app"]).toBeGreaterThan(0);
    // nichts davon ist ein Schlüssel
    expect(Object.keys(MEM).some((x) => x.includes("praesenz"))).toBe(false);
    for (const a of r.aufraeumen) a();
    await warte();
    expect(c.untrack).toHaveBeenCalledTimes(1);
    expect(k.entfernt).toEqual([c]);
  });

  it("Demo und lokaler Modus : kein Kanal, kein Netz", async () => {
    setDemo(true);
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: profile });
    spiele();
    await warte();
    setDemo(false);
    globalThis.window = {};   // lokal
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: profile });
    spiele();
    await warte();
    expect(k.kanaele).toHaveLength(0);
  });

  it("ohne Konto (keine Dispo-Sitzung) : kein Kanal", async () => {
    useDispoPraesenzKanal(null);
    spiele();
    await warte();
    expect(k.kanaele).toHaveLength(0);
  });
});
