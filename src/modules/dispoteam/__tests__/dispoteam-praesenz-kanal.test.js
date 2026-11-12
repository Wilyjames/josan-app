// ============================================================
//  03.11.2026 · DISPO-TEAM — DER KANAL DER PRÄSENZ, GEMESSEN (Koordination :
//  « la présence ne doit pas être écrite en base »).
//
//  Der Haken wird mit einem auf seine Haken reduzierten React gespielt (wie
//  notifications/lot522) und einem Kanal-Double an Stelle von src/supabase.js :
//  PRIVATER Kanal, Schlüssel = Konto, track() mit { name, ansicht, seit } nach
//  SUBSCRIBED, sync/join/leave speisen den Speicher des Tabs, untrack +
//  removeChannel beim Abbau. Abgewiesen : leerer Stapel, Neuversuch nicht vor
//  20 s. In der Demo : kein Kanal, kein Netz.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const r = vi.hoisted(() => ({ effekte: [], aufraeumen: [], deps: [], zustand: null }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, useEffect: (f, d) => { r.effekte.push(f); r.deps.push({ f, d }); }, useRef: (v) => ({ current: v }),
    useSyncExternalStore: (_sub, get) => get(),
    // 06.11 · Teil 4.2 : der Kanal trägt jetzt den Zustand « aktiv / abwesend » (useAktivitaet).
    useState: (v) => { const w = typeof v === "function" ? v() : v; return [w && typeof w === "object" && "zustand" in w && r.zustand ? r.zustand : w, () => {}]; } };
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
import { useDispoPraesenzKanal, useDispoPraesenz, neuVersuchMs } from "../hooks.js";
import { praesenzLeeren, praesenzJetzt } from "../praesenzSpeicher.js";
import { praesenzNutzlast, PRAESENZ_KANAL } from "../logic.js";

const ich = { email: "master@josan.local", name: "le propriétaire", kontoId: "k-master" };
const profile = { "annie@josan.app": { email: "annie@josan.app", drole: "chefin", name: "Annie" } };   // Zuordnung über den Namen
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
    expect(c.opts).toEqual({ config: { private: true, presence: { key: "k-master" } } });
    expect(c.track).not.toHaveBeenCalled();             // erst nach dem Beitritt
    c.cb("SUBSCRIBED");
    await warte();
    expect(c.getrackt).toHaveLength(1);
    expect(Object.keys(c.getrackt[0]).sort()).toEqual(["ansicht", "name", "seit"]);
    expect(c.getrackt[0]).toMatchObject({ name: "le propriétaire", ansicht: "plan" });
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

  it("abgewiesen (Migration fehlt) : leerer Stapel, Kanal zu, Neuversuch erst nach 20 s, dann länger", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: profile });
      spiele();
      await vi.dynamicImportSettled?.();
      for (let i = 0; i < 5 && !k.kanaele.length; i++) await Promise.resolve();
      await vi.waitFor(() => expect(k.kanaele).toHaveLength(1));
      const c = k.kanaele[0];
      c.state = { "k-annie": [praesenzNutzlast({ name: "Annie" }, "lohn", "x")] };
      c.hoerer.sync();
      expect(praesenzJetzt().personen).toHaveLength(1);
      c.cb("CHANNEL_ERROR", new Error("Unauthorized"));
      expect(praesenzJetzt().personen).toEqual([]);                 // der Stapel ist leer, ohne Meldung
      await vi.waitFor(() => expect(k.entfernt).toEqual([c]));      // der Kanal ist zu (kein realtime-js-Neuversuch)
      expect(c.track).not.toHaveBeenCalled();
      vi.advanceTimersByTime(19999);
      await Promise.resolve();
      expect(k.kanaele).toHaveLength(1);                            // nicht vor 20 s
      vi.advanceTimersByTime(1);
      await vi.waitFor(() => expect(k.kanaele).toHaveLength(2));
      expect([0, 1, 2, 3, 9].map(neuVersuchMs)).toEqual([20000, 40000, 80000, 160000, 300000]);
      for (const a of r.aufraeumen) a();
    } finally { vi.useRealTimers(); }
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
  it("mutant M9 (relecture P4) : l'effet qui re-track suit `zustand` — aktiv → abwesend change ses dépendances", () => {
    const trackDeps = () => r.deps.filter((x) => String(x.f).includes("k.kanal.track(nutzlastRef")).map((x) => x.d);
    r.deps = []; r.zustand = null;
    useDispoPraesenzKanal(ich, { ansicht: "plan" });
    const vor = trackDeps();
    r.deps = []; r.zustand = { zustand: "abwesend", abwesendSeit: "2026-11-06T09:00:00.000Z" };
    useDispoPraesenzKanal(ich, { ansicht: "plan" });
    const nach = trackDeps();
    r.zustand = null; r.effekte = [];
    expect(vor).toHaveLength(1);
    expect(nach[0], "les dépendances changent : React rejoue le track").not.toEqual(vor[0]);
  });
});
