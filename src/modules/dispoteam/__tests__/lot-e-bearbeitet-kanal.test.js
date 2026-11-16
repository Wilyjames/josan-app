// ============================================================
//  11.11.2026 · LOT E — « bearbeitet gerade » DURCH DEN ECHTEN KANAL-HOOK
//  (useDispoPraesenzKanal), mit dem Kanal-Double von dispoteam-praesenz-kanal.
//   ① EIN Kanal, derselbe (`dispo-praesenz`) — kein zweiter für die Bearbeitung ;
//   ② ohne Bearbeitung bleibt die Nutzlast, wie sie war (name, ansicht, seit) ;
//   ③ ich bearbeite → track() trägt `b` (Fingerabdruck|Takt), nichts sonst ;
//   ④ eine Kollegin bearbeitet → der Speicher des Tabs nennt sie für DIESE Fiche ;
//   ⑤ abgewiesen (CHANNEL_ERROR — der Server lässt einen Mitarbeiter nicht hinein,
//      20261103140000) oder Abbau → nichts bleibt ;
//   ⑥ Demo / ohne Konto : kein Kanal.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const r = vi.hoisted(() => ({ effekte: [], aufraeumen: [] }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, useEffect: (f, d) => { const i = r.ei++, alt = r.deps[i]; r.deps[i] = d; if (!d || !alt || d.some((x, n) => !Object.is(x, alt[n]))) r.effekte.push(f); },   // wie React : nur bei geänderten Abhängigkeiten
    useRef: (v) => (r.refs[r.ri] || (r.refs[r.ri] = { current: v }), r.refs[r.ri++]),
    useSyncExternalStore: (_sub, get) => get(),
    useState: (v) => [typeof v === "function" ? v() : v, () => {}] };
});
const k = vi.hoisted(() => ({ kanaele: [], entfernt: [] }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    channel(name, opts) {
      const c = { name, opts, hoerer: {}, getrackt: [], untrack: vi.fn(async () => {}), state: {},
        on(art, { event }, f) { this.hoerer[event] = f; return this; },
        subscribe(cb) { this.cb = cb; return this; },
        track: vi.fn(async function (p) { c.getrackt.push(p); }),
        send: vi.fn(async () => {}),
        presenceState() { return this.state; } };
      k.kanaele.push(c);
      return c;
    },
    removeChannel(c) { k.entfernt.push(c); },
  },
}));

import { setDemo } from "../../../lib/storage.js";
import { useDispoPraesenzKanal } from "../hooks.js";
import { PRAESENZ_KANAL } from "../logic.js";
import { bearbeitungBeginnen, bearbeiterVon, ficheKennung, bearbeitungZuruecksetzenFuerBank } from "../bearbeitung.js";

const ich = { email: "ida@example.test", name: "Ida Ich", kontoId: "k-ida" };
const warte = () => new Promise((f) => setTimeout(f, 0));
const spiele = () => { for (const f of r.effekte.splice(0)) { const a = f(); if (typeof a === "function") r.aufraeumen.push(a); } };
/** Ein Rendern des Hooks (die Refs bleiben dieselben, wie bei React). */
const rendern = (wer = ich) => { r.ri = 0; r.ei = 0; useDispoPraesenzKanal(wer, { ansicht: "fuhrpark", dispoProfiles: {} }); };   // eslint-disable-line react-hooks/rules-of-hooks -- React ist hier ein Double

let altWindow;
beforeEach(() => {
  r.effekte = []; r.aufraeumen = []; r.refs = []; r.deps = []; r.ri = 0; r.ei = 0; k.kanaele = []; k.entfernt = [];
  altWindow = globalThis.window;
  globalThis.window = { storage: {}, addEventListener() {}, removeEventListener() {} };   // Team-Modus
  setDemo(false);
  bearbeitungZuruecksetzenFuerBank();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { for (const a of r.aufraeumen.splice(0)) a(); globalThis.window = altWindow; setDemo(false); vi.restoreAllMocks(); });

describe("Lot E · « bearbeitet gerade » im Kanal der Präsenz", () => {
  it("① ein Kanal ; ② Nutzlast unverändert ohne Bearbeitung ; ③ `b` nur solange ich bearbeite", async () => {
    rendern(); spiele(); await warte();
    expect(k.kanaele.map((c) => c.name)).toEqual([PRAESENZ_KANAL]);
    const c = k.kanaele[0];
    c.cb("SUBSCRIBED"); await warte();
    expect(Object.keys(c.getrackt[0]).sort()).toEqual(["ansicht", "name", "seit"]);

    const zurueck = bearbeitungBeginnen("fahrzeug", "fz-geheim-1");
    rendern(); spiele(); await warte();                                    // der Speicher weckt den Hook
    const letzte = c.getrackt.at(-1);
    expect(Object.keys(letzte).sort()).toEqual(["ansicht", "b", "name", "seit"]);
    expect(letzte.b).toBe(ficheKennung("fahrzeug", "fz-geheim-1") + "|0");
    expect(JSON.stringify(letzte)).not.toMatch(/geheim|fahrzeug|@/);

    zurueck();
    rendern(); spiele(); await warte();
    expect(Object.keys(c.getrackt.at(-1)).sort()).toEqual(["ansicht", "name", "seit"]);
    expect(k.kanaele).toHaveLength(1);                                     // nie ein zweiter Kanal
  });

  it("④ eine Kollegin bearbeitet → sichtbar auf DIESER Fiche ; mein eigener zweiter Tab zählt nicht", async () => {
    rendern(); spiele(); await warte();
    const c = k.kanaele[0];
    c.cb("SUBSCRIBED"); await warte();
    c.state = {
      "k-anna": [{ name: "Anna Adler", ansicht: "fuhrpark", seit: "2026-11-11T08:00:00.000Z", b: ficheKennung("fahrzeug", "fz-1") + "|4" }],
      "k-ida": [{ name: "Ida Ich", b: ficheKennung("fahrzeug", "fz-2") + "|1" }],
    };
    c.hoerer.sync();
    expect(bearbeiterVon("fahrzeug", "fz-1")).toEqual(["Anna Adler"]);
    expect(bearbeiterVon("fahrzeug", "fz-2")).toEqual([]);
    c.state = {};
    c.hoerer.leave();
    expect(bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
  });

  it("⑤ abgewiesen (kein Recht) → nichts bleibt ; Abbau → nichts bleibt", async () => {
    rendern(); spiele(); await warte();
    const c = k.kanaele[0];
    c.cb("SUBSCRIBED"); await warte();
    c.state = { "k-anna": [{ name: "Anna Adler", b: ficheKennung("kunde", "Gleisbau Nord") + "|1" }] };
    c.hoerer.sync();
    expect(bearbeiterVon("kunde", "Gleisbau Nord")).toEqual(["Anna Adler"]);
    vi.useFakeTimers();
    c.cb("CHANNEL_ERROR");
    expect(bearbeiterVon("kunde", "Gleisbau Nord")).toEqual([]);
    vi.useRealTimers();
  });

  it("⑥ Demo, oder ohne Konto : kein Kanal — und der Hinweis bleibt leer", async () => {
    setDemo(true);
    rendern(); spiele(); await warte();
    rendern({ email: "", name: "", kontoId: "" }); spiele(); await warte();
    expect(k.kanaele).toHaveLength(0);
    r.deps = [];
    bearbeitungBeginnen("fahrzeug", "fz-1");
    expect(bearbeiterVon("fahrzeug", "fz-1")).toEqual([]);
  });
});
