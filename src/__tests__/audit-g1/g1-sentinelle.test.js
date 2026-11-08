// ============================================================
//  AUDIT 04.11.2026 · lot g1 — AUD-D19-G1-004 : LA SENTINELLE.
//  Constaté sur staging : « Schreiben schon beim Laden (vor der ersten Geste)
//  · 158 » (state:lohnkosten, plan:praesenz:<Woche>, state:planungsfaelle,
//  state:conf2) et « Planungstür: niemand mehr planbar · 42 » (même clé
//  planungstuer|30.10, 42 fois).
//   ① `nachLadefenster()` : une écriture née du chargement attend le premier
//     geste ou la fin de la fenêtre ; sans fenêtre, tout de suite ;
//   ② les trois écrivains l'attendent AVANT d'écrire ;
//   ③ le même constat (art, clé, jour de Berlin) n'est écrit qu'une fois,
//     même d'une session à l'autre.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, sGet, sSet, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { bewaffneLadewache, nachLadefenster, meldePlanbarkeit, LADEFENSTER_MS } from "../../lib/sentinelle.js";

const warte = (ms = 20) => new Promise((r) => setTimeout(r, ms));
function fakeDokument() {
  const h = {};
  return { addEventListener: (t, f) => { h[t] = f; }, feuer: (t) => h[t] && h[t]() };
}
const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => { vi.useRealTimers(); bewaffneLadewache(null); });

describe("① nachLadefenster", () => {
  it("vor der ersten Geste wartet die Schreibung ; die Geste löst sie", async () => {
    const d = fakeDokument();
    bewaffneLadewache(d);
    let los = false;
    nachLadefenster().then(() => { los = true; });
    await warte();
    expect(los).toBe(false);
    d.feuer("pointerdown");
    await warte();
    expect(los).toBe(true);
  });
  it("ohne Geste : am Ende des Ladefensters", async () => {
    vi.useFakeTimers();
    bewaffneLadewache(fakeDokument());
    let los = false;
    nachLadefenster().then(() => { los = true; });
    await vi.advanceTimersByTimeAsync(LADEFENSTER_MS - 100);
    expect(los).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    expect(los).toBe(true);
  });
  it("ohne Fenster (Bänke, Server) : sofort", async () => {
    bewaffneLadewache(null);
    let los = false;
    nachLadefenster().then(() => { los = true; });
    await warte(0);
    expect(los).toBe(true);
  });
});

describe("② die drei Schreiber warten vor ihrer ersten Schreibung", () => {
  const vorErsterSchreibung = (src, kopf) => {
    const i = src.indexOf(kopf);
    expect(i, kopf).toBeGreaterThan(-1);
    const rumpf = src.slice(i, i + 8000);
    const w = rumpf.indexOf("await nachLadefenster();");
    const s = rumpf.search(/\bsSet\(|sSeriell\(/);
    expect(w, kopf + " wartet").toBeGreaterThan(-1);
    expect(w, kopf + " wartet VOR dem Schreiben").toBeLessThan(s);
  };
  it("state:lohnkosten", () => vorErsterSchreibung(lies("../../modules/statistik/lohnkosten.js"), "async hinterlegen(periodeKey, agregat) {"));
  it("plan:praesenz", () => vorErsterSchreibung(lies("../../data/repositories/planung.js"), "async praesenzSetzen(tag, kasten) {"));
  it("state:planungsfaelle / state:conf2", () => vorErsterSchreibung(lies("../../modules/bestaetigung/repository.js"), "async abwesenheitAbgleichen({"));
});

describe("③ ein Konstat je Art, Schlüssel und Tag", () => {
  it("eine neue Sitzung schreibt « Planungstür » nicht ein zweites Mal am selben Tag", async () => {
    bewaffneLadewache(null);
    const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
    await sSet("state:sentinelle", { konstate: [{ art: "alle_gesperrt", schluessel: `planungstuer|${heute}`,
      am: new Date().toISOString(), gesperrt: 125, gesamt: 125 }] });
    await meldePlanbarkeit({ gesperrt: 125, gesamt: 125, quelle: "kandidatenBefund" });
    await warte();
    const k = (await sGet("state:sentinelle", {})).konstate || [];
    expect(k.filter((x) => x.art === "alle_gesperrt")).toHaveLength(1);
  });
});
