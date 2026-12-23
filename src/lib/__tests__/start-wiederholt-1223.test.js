// 23.12.2026 · K11 — l'écran « Keine Verbindung zum Server » de l'ouverture redemande seul (start_wiederholt_1223).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { pauseVor, wasWiederholen, wiederholen } from "../startWiederholt.js";
import { sitzungsLeser } from "../sitzung-erstlesung.js";
import { GEMERKTE_SCHALTER } from "../../data/backendFlag.js";

const ziel = () => { const h = {}; return { h, addEventListener: (t, f) => { (h[t] ||= new Set()).add(f); }, removeEventListener: (t, f) => { h[t]?.delete(f); }, ruf: (t) => { for (const f of [...(h[t] || [])]) f(); } }; };
let fenster, dok, n;
const los = () => wiederholen({ versuchen: () => { n += 1; }, fenster, dok, jetzt: () => Date.now(), zufall: () => 0 });
beforeEach(() => { vi.useFakeTimers(); n = 0; fenster = Object.assign(ziel(), { navigator: { onLine: true } }); dok = Object.assign(ziel(), { hidden: false }); });
afterEach(() => vi.useRealTimers());

describe("start_wiederholt_1223", () => {
  it("15 s la première minute, 30 s pendant deux minutes, puis chaque minute", async () => {
    const halt = los(); await vi.advanceTimersByTimeAsync(60_000); expect(n).toBe(4); await vi.advanceTimersByTimeAsync(120_000); expect(n).toBe(8); await vi.advanceTimersByTimeAsync(120_000); expect(n).toBe(10);
    halt(); await vi.advanceTimersByTimeAsync(600_000); expect(n).toBe(10); expect([0, 3, 4, 7, 8, 50].map(pauseVor)).toEqual([15e3, 15e3, 30e3, 30e3, 60e3, 60e3]);
  });
  it("le réseau revient : tout de suite, mais jamais deux demandes en moins de 10 s", async () => {
    const halt = los(); await vi.advanceTimersByTimeAsync(12_000); fenster.ruf("online"); fenster.ruf("online"); await vi.advanceTimersByTimeAsync(1); expect(n).toBe(1);
    fenster.ruf("online"); await vi.advanceTimersByTimeAsync(9_900); expect(n).toBe(1); await vi.advanceTimersByTimeAsync(200); expect(n).toBe(2); halt();
  });
  it("page cachée ou hors ligne : rien ; la page revient : une demande", async () => {
    const halt = los(); dok.hidden = true; await vi.advanceTimersByTimeAsync(300_000); expect(n).toBe(0); dok.hidden = false; dok.ruf("visibilitychange"); await vi.advanceTimersByTimeAsync(1); expect(n).toBe(1);
    fenster.navigator.onLine = false; await vi.advanceTimersByTimeAsync(300_000); expect(n).toBe(1); fenster.navigator.onLine = true; fenster.ruf("online"); await vi.advanceTimersByTimeAsync(1); expect(n).toBe(2);
    halt(); expect(fenster.h.online.size + dok.h.visibilitychange.size).toBe(0);
  });
  it("cent appareils ensemble : étalés, à la première demande comme au retour du réseau ; un réseau qui clignote ne fait pas de boucle", async () => {
    let s = 7; const zufall = () => (s = (s * 16807) % 2147483647) / 2147483647, zeiten = [], halte = []; const spitze = () => { const j = {}; for (const [t] of zeiten) j[Math.floor(t / 1000)] = (j[Math.floor(t / 1000)] || 0) + 1; return Math.max(...Object.values(j)); };
    for (let i = 0; i < 100; i++) halte.push(wiederholen({ versuchen: () => zeiten.push([Date.now(), i]), fenster, dok, zufall }));
    await vi.advanceTimersByTimeAsync(20_001); expect(zeiten.length).toBe(100); expect(spitze()).toBeLessThan(35);
    fenster.navigator.onLine = false; await vi.advanceTimersByTimeAsync(120_000); zeiten.length = 0; fenster.navigator.onLine = true; fenster.ruf("online"); await vi.advanceTimersByTimeAsync(5001); expect(zeiten.length).toBe(100); expect(spitze()).toBeLessThan(35);
    zeiten.length = 0; for (let k = 0; k < 60; k++) { await vi.advanceTimersByTimeAsync(1000); fenster.ruf("online"); }
    const eins = zeiten.filter(([, i]) => i === 0).map(([t]) => t); expect(eins.length).toBeGreaterThan(3); expect(eins.length).toBeLessThan(8); eins.slice(1).forEach((t, k) => expect(t - eins[k]).toBeGreaterThanOrEqual(10_000)); halte.forEach((f) => f());
  });
  it("une demande qui lève n'arrête pas les suivantes", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {}); const halt = wiederholen({ versuchen: () => { n += 1; throw new Error("x"); }, fenster, dok, zufall: () => 0 }); await vi.advanceTimersByTimeAsync(30_000); expect(n).toBe(2); halt();
  });
  it("seulement les deux écrans de panne ; une réponse du serveur n'est jamais redemandée", () => {
    const s = { user: { id: "a" } };
    expect(wasWiederholen({ session: undefined, sitzungStill: true })).toBe("sitzung"); expect(wasWiederholen({ session: undefined })).toBe(null);
    expect(wasWiederholen({ session: s, zustand: "fehler", grund: "server" })).toBe("profil"); expect(wasWiederholen({ session: s, zustand: "fehler" })).toBe("profil");
    for (const grund of ["sitzung", "berechtigung", "ratenlimit"]) expect(wasWiederholen({ session: s, zustand: "fehler", grund })).toBe(null);
    for (const zustand of ["ok", "laedt", "kein_profil"]) expect(wasWiederholen({ session: s, zustand })).toBe(null); expect(wasWiederholen({ session: null, zustand: "fehler" })).toBe(null);
  });
  it("session muette : la demande silencieuse laisse l'écran, la réponse le ferme ; le bouton fait comme hier", async () => {
    const still = []; let antwort = false; const l = sitzungsLeser({ lesen: () => (antwort ? Promise.resolve() : new Promise(() => {})), still: (x) => still.push(x), frist: () => 8000 });
    l.lauf(); await vi.advanceTimersByTimeAsync(8000); expect(still).toEqual([false, true]); l.lauf(true); expect(still).toEqual([false, true]); await vi.advanceTimersByTimeAsync(8000); expect(still.at(-1)).toBe(true);
    antwort = true; l.lauf(true); await vi.advanceTimersByTimeAsync(1); expect(still.at(-1)).toBe(false); l.ende();
  });
  it("la valeur reste sur l'appareil ; AuthGate passe la demande du bouton, sans toucher l'écran", () => {
    expect(GEMERKTE_SCHALTER).toContain("start_wiederholt_1223"); const q = fs.readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    expect(q).toContain("profil: () => setVersuch((n) => n + 1)"); expect(q).toContain("sitzungNeu.current(true)");
  });
});
