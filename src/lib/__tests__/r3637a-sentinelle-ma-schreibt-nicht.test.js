// ============================================================
//  R3637A · 31.10.2026 — DIE SENTINELLE SCHREIBT IN EINER MA-SITZUNG NICHT.
//
//  MESSUNG (Prod-Wache 31.10. 12:41Z) : 1× `ausstand_automatisch_beiseitegelegt`
//  auf `state:sentinelle`, Grund « verweigert », MA-Konto. `konstatiere()`
//  schrieb aus JEDEM Client ; für eine MA-Sitzung verweigert der Server
//  (app_state_ma_sitzung, trg_15) die Schreibung, die Ausstand-Schlange legt
//  sie beiseite.
//  REGEL : MA-Sitzung → kein sGet/sSet auf state:sentinelle ; Büro und
//  „noch kein Profil" → wie heute. Die MA-Sitzung erkennt der vorhandene
//  Merker `josan:letzteRolle` (lib/letzteRolle.js, von AuthGate nach JEDEM
//  geladenen Profil gesetzt) — Rolle des Kontos « mitarbeiter ».
//  URTEIL R36 (#43 6544560882) : ⑦ die Marke wird im Schreibweg freigegeben,
//  ⑧ geurteilt wird schon beim Anstoß, ⑨ die Sentinelle lädt unter nacktem
//  node (kontrollen.mjs → … → planungsAssistent.js → sentinelle.js stürzte
//  über maSchlank.js / import.meta.env.DEV).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";
import process from "node:process";

vi.mock("../storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sSet: vi.fn(m.sSet), sGet: vi.fn(m.sGet) };
});

const speicher = new Map();
const vorher = globalThis.localStorage;
globalThis.localStorage = {
  getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
  setItem: (k, v) => { speicher.set(k, String(v)); },
  removeItem: (k) => { speicher.delete(k); },
};
afterAll(() => { globalThis.localStorage = vorher; });

const { sSet, sGet, setDemo, MEM } = await import("../storage.js");
const { konstatiere, bewaffneLadewache, beobachteSchreiben, SENTINELLE_KEY } = await import("../sentinelle.js");
const { letzteRolleMerken, LETZTE_ROLLE_KEY } = await import("../letzteRolle.js");

const warte = () => new Promise((r) => setTimeout(r, 20));
const sentinelleSchreibungen = () => sSet.mock.calls.filter((c) => c[0] === SENTINELLE_KEY);
const sentinelleLesungen = () => sGet.mock.calls.filter((c) => c[0] === SENTINELLE_KEY);
let n = 0;
const fall = () => `r3637a-${++n}`;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).filter((k) => k.includes("sentinelle")).forEach((k) => delete MEM[k]);
  speicher.clear();
  sSet.mockClear(); sGet.mockClear();
});

describe("R3637A · MA-Sitzung → die Sentinelle schreibt nicht", () => {
  it("① MA-Konto : kein sSet (und kein sGet) auf state:sentinelle, Ergebnis null", async () => {
    letzteRolleMerken("mitarbeiter");
    const e = await konstatiere("banc_ma", fall(), { was: "ma" });
    expect(e).toBeNull();
    expect(sentinelleSchreibungen()).toHaveLength(0);
    expect(sentinelleLesungen()).toHaveLength(0);
  });

  it("② Büro-Konto : sSet wie heute, ein Eintrag", async () => {
    letzteRolleMerken("disposition");
    const k = fall();
    const e = await konstatiere("banc_buero", k, { was: "buero" });
    expect(e).toMatchObject({ art: "banc_buero", schluessel: k });
    expect(sentinelleSchreibungen()).toHaveLength(1);
    expect(sentinelleSchreibungen()[0][1].konstate.some((x) => x.schluessel === k)).toBe(true);
  });

  it("③ noch kein Profil gemerkt (Bänke, erster Start) : wie heute", async () => {
    expect(speicher.has(LETZTE_ROLLE_KEY)).toBe(false);
    const e = await konstatiere("banc_ohne", fall());
    expect(e).toBeTruthy();
    expect(sentinelleSchreibungen()).toHaveLength(1);
  });

  it("④ die Rolle zählt beim SCHREIBEN : angestoßen als Büro, geschrieben als MA → kein sSet", async () => {
    letzteRolleMerken("disposition");
    const p = konstatiere("banc_wechsel", fall());
    letzteRolleMerken("mitarbeiter");
    expect(await p).toBeNull();
    expect(sentinelleSchreibungen()).toHaveLength(0);
  });

  it("⑤ ausgelassen ist nicht verbraucht : derselbe Befund schreibt später als Büro", async () => {
    const k = fall();
    letzteRolleMerken("mitarbeiter");
    expect(await konstatiere("banc_spaeter", k)).toBeNull();
    letzteRolleMerken("disposition");
    expect(await konstatiere("banc_spaeter", k)).toBeTruthy();
    expect(sentinelleSchreibungen()).toHaveLength(1);
  });

  it("⑥ S1-Kette (Ladewache, erste Geste) als MA : kein sSet auf state:sentinelle", async () => {
    letzteRolleMerken("mitarbeiter");
    const h = {};
    bewaffneLadewache({ addEventListener: (t, f) => { h[t] = f; } });
    beobachteSchreiben("state:" + fall());
    h.pointerdown();
    await warte();
    expect(sentinelleSchreibungen()).toHaveLength(0);
  });

  it("⑦ im Schreibweg ausgelassen gibt die Marke frei : derselbe Befund schreibt danach als Büro", async () => {
    const k = fall();
    letzteRolleMerken("disposition");
    const p = konstatiere("banc_frei", k);
    letzteRolleMerken("mitarbeiter");
    expect(await p).toBeNull();
    letzteRolleMerken("disposition");
    expect(await konstatiere("banc_frei", k)).toBeTruthy();
    expect(sentinelleSchreibungen()).toHaveLength(1);
  });

  it("⑧ geurteilt schon beim Anstoß : angestoßen als MA, beim Schreiben Büro → kein sSet", async () => {
    letzteRolleMerken("mitarbeiter");
    const p = konstatiere("banc_anstoss", fall());
    letzteRolleMerken("disposition");
    expect(await p).toBeNull();
    expect(sentinelleSchreibungen()).toHaveLength(0);
  });
});

describe("R3637A · ⑨ die Sentinelle lädt unter nacktem node (Skripte, kontrollen.mjs)", () => {
  it("node importiert sentinelle.js und planungsAssistent.js ohne Absturz", () => {
    const url = (f) => pathToFileURL(path.join(process.cwd(), "src", "lib", f)).href;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e",
      `await import(${JSON.stringify(url("sentinelle.js"))}); await import(${JSON.stringify(url("planungsAssistent.js"))}); console.log("GELADEN");`],
    { encoding: "utf8", timeout: 60_000 });
    expect(r.status, String(r.stderr).split("\n").slice(0, 6).join("\n")).toBe(0);
    expect(r.stdout).toContain("GELADEN");
  }, 70_000);
});
