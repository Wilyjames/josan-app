// ============================================================
//  R3.4 · 28.10.2026 — Perf: das MA-Profil schrieb ~12 s nach dem Start
//  ohne Geste POST state:sentinelle. Der Zeuge einer Lade-Schreibung schrieb
//  seinen Befund SELBST beim Laden. Jetzt:
//   ① vor der ersten Geste: kein sSet(state:sentinelle), der Befund wartet ;
//   ② die erste Geste schreibt ihn (einmal je Schlüssel) ;
//   ③ ohne Dokument (Bänke) wie vorher sofort.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, sGet, setDemo, setGlobalDemo } from "../storage.js";
import { bewaffneLadewache, beobachteSchreiben } from "../sentinelle.js";

const warte = () => new Promise((r) => setTimeout(r, 20));
function fakeDokument() {
  const h = {};
  return { addEventListener: (t, f) => { h[t] = f; }, feuer: (t) => h[t] && h[t]() };
}
const konstate = async () => ((await sGet("state:sentinelle", {})).konstate || []);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("R3.4 · die Sentinelle schreibt nicht beim Laden", () => {
  it("① + ② Befund wartet auf die erste Geste", async () => {
    const d = fakeDokument();
    bewaffneLadewache(d);
    beobachteSchreiben("state:r34-a");
    beobachteSchreiben("state:r34-a");
    await warte();
    expect(await konstate()).toEqual([]);
    d.feuer("pointerdown");
    await warte();
    const k = await konstate();
    expect(k.map((x) => x.schluessel)).toEqual(["state:r34-a"]);
  });
  it("③ ohne Dokument: sofort, wie vorher", async () => {
    bewaffneLadewache(null);
    beobachteSchreiben("state:r34-b");
    await warte();
    expect((await konstate()).map((x) => x.schluessel)).toContain("state:r34-b");
  });
});
