// 23.12.2026 · K11 — les appareils ne demandent plus tous à la même seconde (perf:geraete_versetzt_1223). DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { versetzer, versetztFetch, rufArt, START_MS, NETZ_MS, FENSTER_MS } from "../versetzt1223.js";
const B = "https://bank.test/rest/v1/", rpc = (n, b = {}) => [B + "rpc/" + n, { method: "POST", body: JSON.stringify(b) }];
const CHAT = rpc("chat_faden_bilanz"), PLAN = rpc("plan_wochen_lesen", { p_tags: ["x"] }), SCHREIB = rpc("plan_woche_schreiben"), PATCH = [B + "app_state?key=eq.a", { method: "PATCH", body: "{}" }];
const welt = (an = true, z = 0.5) => { const w = new EventTarget(), los = [], f = versetztFetch((u) => { los.push(String(u).replace(B, "").replace("rpc/", "")); return Promise.resolve("da"); }, versetzer({ an: () => an, fenster: w, zufall: () => z })); return { w, f, los, sag: (e) => w.dispatchEvent(new Event(e)) }; };
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());

describe("rufArt", () => {
  it("ce que Heute n'attend pas, les lectures, et tout le reste", () => {
    const foto = B + "app_state?select=key&key=" + encodeURIComponent("in.(foto:a)"), gemischt = B + "app_state?select=key&key=" + encodeURIComponent("in.(foto:a,plan:index)");
    expect([CHAT, rpc("team_buendel_lesen"), rpc("kv_tabellen_lesen", { p_keys: ["chat:konv:a", "chat:konv:b"] }), [foto]].map((x) => rufArt(...x))).toEqual(Array(4).fill("hintergrund"));
    expect([PLAN, rpc("kv_tabellen_lesen", { p_keys: ["chat:konv:a", "state:ln"] }), [gemischt], [B + "profiles?id=eq.1"]].map((x) => rufArt(...x))).toEqual(Array(4).fill("lesen"));
    expect([SCHREIB, PATCH, ["https://bank.test/auth/v1/token", { method: "POST" }], ["https://bank.test/storage/v1/object/x"], ["kein url"]].map((x) => rufArt(...x))).toEqual(Array(5).fill(null));
  });
});
describe("à l'ouverture", () => {
  it("AN : le plan part tout de suite, le chat après le tirage ; une seule attente par ouverture", async () => {
    const x = welt(); const p = x.f(...CHAT); x.f(...PLAN); x.f(...SCHREIB); expect(x.los).toEqual(["plan_wochen_lesen", "plan_woche_schreiben"]);
    await vi.advanceTimersByTimeAsync(START_MS / 2 + 1); expect(await p).toBe("da"); expect(x.los.at(-1)).toBe("chat_faden_bilanz"); x.f(...CHAT); expect(x.los.length).toBe(4);
  });
  it("un doigt : tout part sur-le-champ, et plus rien n'attend", async () => { const x = welt(); x.f(...CHAT); x.sag("pointerdown"); await vi.advanceTimersByTimeAsync(0); expect(x.los).toEqual(["chat_faden_bilanz"]); x.f(...CHAT); expect(x.los.length).toBe(2); });
  it("l'ouverture passée, plus d'attente", async () => { const x = welt(); await vi.advanceTimersByTimeAsync(FENSTER_MS + 1); x.f(...CHAT); expect(x.los.length).toBe(1); });
  it("AUS : même tour, même ordre, au retour aussi", () => { const x = welt(false); x.f(...CHAT); x.sag("online"); x.f(...PLAN); expect(x.los).toEqual(["chat_faden_bilanz", "plan_wochen_lesen"]); });
});
describe("au retour du réseau", () => {
  const bereit = async (z) => { const x = welt(true, z); await vi.advanceTimersByTimeAsync(FENSTER_MS + 1); x.f(...CHAT); x.los.length = 0; x.sag("online"); return x; };
  it("les lectures attendent, les écritures jamais", async () => { const x = await bereit(0.5); x.f(...PLAN); x.f(...PATCH); expect(x.los.length).toBe(1); await vi.advanceTimersByTimeAsync(NETZ_MS / 2 + 1); expect(x.los.at(-1)).toBe("plan_wochen_lesen"); x.f(...PLAN); expect(x.los.length).toBe(3); });
  it("un doigt, ou le réseau reperdu, libère", async () => { for (const e of ["keydown", "offline"]) { const x = await bereit(0.9); x.f(...PLAN); expect(x.los).toEqual([]); x.sag(e); await vi.advanceTimersByTimeAsync(0); expect(x.los).toEqual(["plan_wochen_lesen"]); } });
  it("une demande abandonnée repart aussitôt vers le fetch, qui la fait tomber", async () => { const x = await bereit(0.9), ab = new AbortController(); x.f(PLAN[0], { ...PLAN[1], signal: ab.signal }); ab.abort(); await vi.advanceTimersByTimeAsync(0); expect(x.los.length).toBe(1); });
  it("deux appareils tirent deux instants", async () => { const a = await bereit(0.1), b = await bereit(0.9); a.f(...PLAN); b.f(...PLAN); await vi.advanceTimersByTimeAsync(NETZ_MS / 2); expect([a.los.length, b.los.length]).toEqual([1, 0]); });
});
