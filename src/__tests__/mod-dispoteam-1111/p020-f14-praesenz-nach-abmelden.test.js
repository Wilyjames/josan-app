// ============================================================
//  11.11.2026 · P020-F14 — Abmelden, im selben Tab wieder anmelden : die Präsenz lebt.
//
//  VORHER : beim Abbau wird der Kanal erst NACH `untrack()` entfernt (und `removeChannel` wartet
//  selbst auf das Abmelden beim Server). Meldet man sich sofort wieder an, gibt
//  `supabase.channel("dispo-praesenz")` den NOCH offenen Kanal zurück (realtime-js : ein Kanal je
//  Name) ; `.on("presence", …)` nach `subscribe()` wirft — « Präsenz-Kanal … after subscribe() » —
//  und die Präsenz des Dispo-Teams bleibt bis zum Neuladen tot.
//  JETZT : vor dem Öffnen wird jeder Kanal, der noch auf diesem Namen liegt, entfernt und abgewartet.
//  Das Double spielt realtime-js : ein Kanal je Name, removeChannel asynchron, on() nach subscribe() wirft.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const r = vi.hoisted(() => ({ effekte: [], aufraeumen: [] }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, useEffect: (f) => { r.effekte.push(f); }, useRef: (v) => ({ current: v }), useSyncExternalStore: (_s, get) => get(),
    useState: (v) => [typeof v === "function" ? v() : v, () => {}] };
});
const k = vi.hoisted(() => ({ offen: [], gebaut: [], entferntNach: 20 }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    getChannels() { return k.offen; },
    channel(name, opts) {
      const da = k.offen.find((c) => c.topic === "realtime:" + name);
      if (da) return da;
      const c = { topic: "realtime:" + name, opts, abonniert: false, getrackt: [], hoerer: {},
        on(art, { event }, f) { if (this.abonniert) throw new Error("cannot add `" + art + "` callbacks for " + this.topic + " after `subscribe()`."); this.hoerer[event] = f; return this; },
        subscribe(cb) { this.abonniert = true; this.cb = cb; return this; },
        track: async function (p) { c.getrackt.push(p); }, untrack: async () => {}, presenceState() { return {}; }, send: async () => {} };
      k.offen.push(c); k.gebaut.push(c);
      return c;
    },
    removeChannel(c) { return new Promise((f) => setTimeout(() => { k.offen = k.offen.filter((x) => x !== c); f("ok"); }, k.entferntNach)); },
  },
}));

import { setDemo } from "../../lib/storage.js";
import { useDispoPraesenzKanal } from "../../modules/dispoteam/hooks.js";
import { praesenzLeeren } from "../../modules/dispoteam/praesenzSpeicher.js";

const ich = { email: "ada@beispiel.test", name: "Ada Beispiel", kontoId: "k-ada" };
const warte = (ms = 0) => new Promise((f) => setTimeout(f, ms));
const spiele = () => { for (const f of r.effekte.splice(0)) { const a = f(); if (typeof a === "function") r.aufraeumen.push(a); } };
const abbauen = () => { for (const a of r.aufraeumen.splice(0)) a(); };

let altWindow, warn;
beforeEach(() => {
  r.effekte = []; r.aufraeumen = []; k.offen = []; k.gebaut = [];
  altWindow = globalThis.window; globalThis.window = { storage: {}, addEventListener() {}, removeEventListener() {} };
  setDemo(false); praesenzLeeren();
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { abbauen(); globalThis.window = altWindow; vi.restoreAllMocks(); });

describe("P020-F14 · Präsenz nach Abmelden und Wiederanmelden im selben Tab", () => {
  it("der zweite Aufbau bekommt einen NEUEN Kanal, tritt bei und meldet sich — keine Warnung « after subscribe() »", async () => {
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: {} });
    spiele(); await warte(5);
    expect(k.gebaut).toHaveLength(1);
    k.gebaut[0].cb("SUBSCRIBED"); await warte(5);
    expect(k.gebaut[0].getrackt).toHaveLength(1);

    abbauen();                                   // Abmelden : der alte Kanal ist noch NICHT entfernt
    expect(k.offen).toHaveLength(1);
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: {} });   // sofort wieder angemeldet
    spiele(); await warte(120);

    expect(warn.mock.calls.filter((c) => /Präsenz-Kanal/.test(String(c[0])))).toEqual([]);
    expect(k.gebaut).toHaveLength(2);
    expect(k.gebaut[1]).not.toBe(k.gebaut[0]);
    expect(k.offen).toEqual([k.gebaut[1]]);
    k.gebaut[1].cb("SUBSCRIBED"); await warte(5);
    expect(k.gebaut[1].getrackt).toHaveLength(1);
  });

  it("wird während des Wartens wieder abgebaut, entsteht kein Kanal mehr", async () => {
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: {} });
    spiele(); await warte(5);
    k.gebaut[0].cb("SUBSCRIBED"); await warte(5);
    abbauen();
    useDispoPraesenzKanal(ich, { ansicht: "plan", dispoProfiles: {} });
    spiele(); await warte(2);
    abbauen();                                   // gleich wieder weg
    await warte(120);
    expect(k.gebaut).toHaveLength(1);
    expect(k.offen).toEqual([]);
  });
});
