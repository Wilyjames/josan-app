// MA-TELEFON 23.12.2026 — après une coupure, l'écran relit ce qui a changé (clé netz:wieder_lesen_1223, AUS).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { netzWiederLesen, geraeteKopienNachlesen } from "../netzWiederLesen.js";

const fenster = () => { const h = new Set(); return { addEventListener: (n, f) => n === "online" && h.add(f), removeEventListener: (n, f) => h.delete(f), online: () => [...h].forEach((f) => f()), n: () => h.size }; };
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
const auf = (o = {}) => { const f = fenster(), tick = vi.fn(async () => ({})); let z = { status: "SUBSCRIBED", seit: "t1" }; const ab = netzWiederLesen(tick, { fenster: f, an: () => true, zufall: () => 1, kanal: () => z, ...o }); return { f, tick, ab, kanal: (n) => { z = n; } }; };

describe("Retour du réseau", () => {
  it("① clé AUS : aucune lecture de plus", async () => { const s = auf({ an: () => false }); s.f.online(); s.kanal({ status: "SUBSCRIBED", seit: "t2" }); await vi.advanceTimersByTimeAsync(60000); expect(s.tick).not.toHaveBeenCalled(); s.ab(); });
  it("② `online` : un seul tour en moins de 3,1 s, même si l'événement vient trois fois", async () => { const s = auf(); s.f.online(); s.f.online(); s.f.online(); await vi.advanceTimersByTimeAsync(3100); expect(s.tick).toHaveBeenCalledTimes(1); expect(s.tick).toHaveBeenCalledWith({ sichtbar: true }); await vi.advanceTimersByTimeAsync(60000); expect(s.tick).toHaveBeenCalledTimes(1); s.ab(); });
  it("③ le canal revenu d'un trou relit ; le premier abonnement et un canal resté mort, non", async () => {
    const s = auf(); await vi.advanceTimersByTimeAsync(20000); expect(s.tick).not.toHaveBeenCalled();
    s.kanal({ status: "CHANNEL_ERROR", seit: "t2" }); await vi.advanceTimersByTimeAsync(20000); expect(s.tick).not.toHaveBeenCalled();
    s.kanal({ status: "SUBSCRIBED", seit: "t3" }); await vi.advanceTimersByTimeAsync(9000); expect(s.tick).toHaveBeenCalledTimes(1); s.ab();
  });
  it("④ débranché : plus rien ; un tour qui tombe ne casse rien", async () => { const s = auf(); s.f.online(); s.ab(); await vi.advanceTimersByTimeAsync(60000); expect(s.tick).not.toHaveBeenCalled(); expect(s.f.n()).toBe(0);
    const f = fenster(), ab = netzWiederLesen(async () => { throw new Error("weg"); }, { fenster: f, an: () => true, kanal: () => null }); f.online(); await vi.advanceTimersByTimeAsync(4000); ab(); });
  it("⑦ « en ligne » mais rien ne passe encore : rien n'est relu, puis un seul tour dès que ça passe ; une demande muette ne bloque pas", async () => {
    let da = false; const probe = vi.fn(async () => { if (!da) throw new TypeError("Failed to fetch"); }); const s = auf({ probe }); s.f.online(); await vi.advanceTimersByTimeAsync(12000); expect(probe.mock.calls.length).toBeGreaterThan(2); expect(probe.mock.calls.length).toBeLessThan(6); expect(s.tick).not.toHaveBeenCalled();
    da = true; await vi.advanceTimersByTimeAsync(9000); expect(s.tick).toHaveBeenCalledTimes(1); s.ab();
    let stumm = true; const t = auf({ probe: () => (stumm ? new Promise(() => {}) : Promise.resolve()) }); t.f.online(); await vi.advanceTimersByTimeAsync(10000); expect(t.tick).not.toHaveBeenCalled(); stumm = false; await vi.advanceTimersByTimeAsync(9000); expect(t.tick).toHaveBeenCalledTimes(1); t.ab();
  });
  it("⑤ App.jsx le branche sur le tour des versions et le débranche", () => { const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8"); expect(app).toContain("const abNetz=netzWiederLesen(toutTick),abGeraet=geraeteKopienNachlesen(planifie),"); expect(app).toContain("abNetz();abGeraet();"); });
});

describe("Semaines montrées depuis l'appareil", () => {
  it("⑥ relues au retour, puis toutes les 20 s tant qu'une manque ; jamais hors ligne, plus rien quand tout est là", async () => {
    const f = fenster(); f.navigator = { onLine: false }; let tags = ["a", "b"]; const relesen = vi.fn(); const ab = geraeteKopienNachlesen(relesen, { fenster: f, geraet: () => tags });
    await vi.advanceTimersByTimeAsync(15000); expect(relesen).not.toHaveBeenCalled();
    f.navigator.onLine = true; f.online(); await vi.advanceTimersByTimeAsync(1600); expect(relesen.mock.calls.map((c) => c[0].key)).toEqual(["plan:week:a", "plan:week:b"]);
    tags = ["b"]; await vi.advanceTimersByTimeAsync(20000); expect(relesen).toHaveBeenCalledTimes(3); tags = []; await vi.advanceTimersByTimeAsync(60000); expect(relesen).toHaveBeenCalledTimes(3);
    ab(); tags = ["c"]; f.online(); await vi.advanceTimersByTimeAsync(60000); expect(relesen).toHaveBeenCalledTimes(3);
  });
});
