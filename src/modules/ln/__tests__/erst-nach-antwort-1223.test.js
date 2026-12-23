// A1 · 23.12.2026 — « gesendet » seulement après la réponse du serveur.
import { describe, it, expect } from "vitest";
import { erstNachAntwort } from "../erstNachAntwort.js";
const lauf = async (p, offen = []) => { const l = []; const r = await erstNachAntwort(p, (t, art) => l.push([t, art]), "3 Erinnerung(en) gesendet", () => offen); return { r, l }; };
describe("erstNachAntwort", () => {
  it("avant la réponse, rien ; après, la phrase", async () => {
    const l = []; let ja; const w = erstNachAntwort(new Promise((r) => { ja = r; }), (t) => l.push(t), "gesendet", () => []); await Promise.resolve(); expect(l).toEqual([]); ja(true); expect(await w).toBe(true); expect(l).toEqual(["gesendet"]);
  });
  it("refusé : l'écran l'a déjà dit, jamais « gesendet »", async () => { expect(await lauf(Promise.resolve(false))).toEqual({ r: false, l: [] }); });
  it("tombé : dit en clair", async () => { const x = await lauf(Promise.reject(new Error("x"))); expect(x.r).toBe(false); expect(x.l[0][0]).toMatch(/^Nicht gesendet/); });
  it("hors ligne : « noch nicht gesendet »", async () => { const x = await lauf(Promise.resolve(true), [{ key: "state:msgs" }]); expect(x.r).toBe(false); expect(x.l[0]).toEqual([expect.stringMatching(/^Noch nicht gesendet/), "warn"]); });
});
