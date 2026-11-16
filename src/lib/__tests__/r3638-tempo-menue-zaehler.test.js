// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — DER MENÜ-ZÄHLER BLÄTTERT DEN VERLAUF NICHT MEHR.
//
//  Befund (Prod-Messung Deploy 01.11. ~01:05Z) : beim Öffnen von Durchführung /
//  Kraftstoff / Lohn-Monat 6–8× rpc/verlauf_seite hintereinander. Aufrufer : der
//  Menü-Zähler (App.jsx, `verlaufFuerMenue`), der mit verlaufListe() die ganze
//  Fenster-Tabelle holt, nur um je Domäne zu zählen.
//   ① SPY AM AUFRUFER : die Funktion, die App.jsx im Menü-Effekt ruft, mit einer
//     vollen Fenster-Tabelle (3 500 Zeilen) : vorher 7–8 verlauf_seite, nachher ≤ 1
//     Aufruf (0 verlauf_seite + 1 verlauf_nutzung).
//   ② 'tables' : verlaufNutzungLesen(p) === nutzungJeAnsicht(verlaufListe(), p), je Profil.
//   ③ 'dual' + insert seul (Prod, verlauf:kv = aus) : KV ∪ Tabelle, entdoppelt über
//     die id — auch wenn KV und Tabelle dieselbe id mit anderer rolle tragen.
//   ④ die Tür fehlt (PGRST202) oder fällt (57014) : die volle Lesung, dasselbe Ergebnis.
//   ⑤ Schalter read_from.verlauf_nutzung = "aus" : die volle Lesung (heutiges Verhalten).
//   ⑥ 'kv' : kein RPC, wie bisher.
//   ⑦ Rechenzeit : 3 500 Zeilen, Zählung ≤ 1 Aufruf, unter 200 ms.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const z = vi.hoisted(() => ({ modus: "tables", einfuegen: false, zeilen: [], aufrufe: [], nutzungFehler: null, karte: {} }));

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, a) => {
      z.aufrufe.push(name);
      if (name === "verlauf_seite") {
        const lim = Math.min(Math.max(a.p_limit || 200, 1), 500);
        const l = z.zeilen
          .filter((r) => (!a.p_von || r.ts >= a.p_von) && (!a.p_bis || r.ts < a.p_bis)
            && (!a.p_vor_am || r.ts < a.p_vor_am || (r.ts === a.p_vor_am && r.server_id < a.p_vor_id)))
          .sort((x, y) => (y.ts.localeCompare(x.ts)) || (y.server_id - x.server_id))
          .slice(0, lim);
        return { data: l, error: null };
      }
      if (name === "verlauf_nutzung") {
        if (z.nutzungFehler) return { data: null, error: z.nutzungFehler };
        const ohne = new Set(a.p_ohne_ids || []);
        const aus = {};
        for (const r of z.zeilen) {
          if (String(r.rolle || "").trim() !== String(a.p_rolle).trim()) continue;
          if (a.p_von && r.ts < a.p_von) continue;
          if (ohne.has(r.id)) continue;
          aus[r.domaene || ""] = (aus[r.domaene || ""] || 0) + 1;
        }
        return { data: aus, error: null };
      }
      return { data: null, error: { code: "PGRST202", message: "unbekannt " + name } };
    },
  },
}));
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return { ...echt, verlaufModus: () => z.modus, verlaufNurEinfuegen: () => z.modus === "dual" && z.einfuegen };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, readFromKarte: () => ({ ...z.karte }) };
});

import { MEM, setDemo, sSet } from "../storage.js";
import * as verlauf from "../verlauf.js";
import { EVENTLOG_KEY } from "../verlauf.js";
import { nutzungJeAnsicht } from "../menue.js";

const neu = async () => { try { return await import("../verlaufNutzung.js"); } catch { return null; } };
const PROFILE = ["master", "lohn", "kraftstoff", "teamleiter", "einsatzleiter", "chefin"];
const DOM = ["plan", "durchfuehrung", "zeitbefund", "lohn", "kraftstoff", "notifications", "system", "material", "ln", "antraege", "unbekannt", " plan "];
const vorMin = (m) => new Date(Date.now() - m * 60000).toISOString();

function welt(n = 3500) {
  const zeilen = [];
  for (let i = 0; i < n; i++) {
    zeilen.push({
      server_id: i + 1, id: "t-" + i, ts: vorMin(1 + Math.floor((i / n) * 13.5 * 1440)), domaene: DOM[i % DOM.length],
      aktion: "bank_" + (i % 7), akteur: "Bank Person " + (i % 30), rolle: i % 41 === 0 ? " " + PROFILE[i % 6] + " " : PROFILE[i % PROFILE.length],
      ref: "r-" + (i % 100), details: { text: "x".repeat(150) }, demo: false,
    });
  }
  // älter als das Fenster : zählt nie
  zeilen.push({ server_id: n + 1, id: "t-alt", ts: new Date(Date.now() - 20 * 86400000).toISOString(), domaene: "plan", aktion: "a", akteur: "B", rolle: "master", ref: null, details: null, demo: false });
  return zeilen;
}

/** Die Funktion, die App.jsx im Menü-Effekt ruft (`verlaufFuerMenue`), wie App sie ruft. */
function menueAufruferAusApp() {
  const src = fs.readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");
  const i = src.indexOf("const[verlaufFuerMenue,setVerlaufFuerMenue]=useState(null);");
  expect(i, "Menü-Zustand in App.jsx").toBeGreaterThan(0);
  const m = /useEffect\(\(\)=>\{let lebt=true;(?:const los=\(\)=>[^\n]*)?\s*([A-Za-z_$][\w$]*)\(([^)]*)\)/.exec(src.slice(i, i + 1000));
  expect(m, "Menü-Effekt in App.jsx").toBeTruthy();
  return { name: m[1], arg: m[2].trim() };
}

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  Object.assign(z, { modus: "tables", einfuegen: false, zeilen: welt(), aufrufe: [], nutzungFehler: null, karte: {} });
});

const seiten = () => z.aufrufe.filter((x) => x === "verlauf_seite").length;
const rpcs = () => z.aufrufe.filter((x) => x === "verlauf_seite" || x === "verlauf_nutzung").length;
const alt = async (p) => nutzungJeAnsicht(await verlauf.verlaufListe(), p);
const nurZahl = (n) => ({ gemessen: n.gemessen, jeAnsicht: n.jeAnsicht });

describe("r3638 TEMPO · der Menü-Zähler", () => {
  it("① Spy am Aufrufer (App.jsx) : beim Öffnen ≤ 1 Aufruf statt 7–8 Seiten verlauf_seite", async () => {
    const { name, arg } = menueAufruferAusApp();
    const mod = { ...verlauf, ...((await neu()) || {}) };
    expect(typeof mod[name], "Aufrufer " + name).toBe("function");
    const t0 = performance.now();
    await mod[name](arg === "drole" ? "master" : undefined);
    const ms = Math.round(performance.now() - t0);
    console.log(`MESSUNG ① Aufrufer ${name}(${arg}) : verlauf_seite ${seiten()}, RPC gesamt ${rpcs()}, ${ms} ms`);
    expect(seiten(), "verlauf_seite beim Öffnen").toBe(0);
    expect(rpcs(), "Aufrufe beim Öffnen").toBeLessThanOrEqual(1);
  });

  it("② 'tables' : dasselbe Ergebnis wie nutzungJeAnsicht(verlaufListe()) für jedes Profil", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    for (const p of PROFILE) {
      const soll = await alt(p);
      z.aufrufe = [];
      const ist = await m.verlaufNutzungLesen(p);
      expect(nurZahl(ist), p).toEqual(soll);
      expect(ist.profil).toBe(p);
      expect(seiten(), p).toBe(0);
      expect(soll.gemessen, p + " hat Zeilen").toBe(true);
    }
  });

  it("③ 'dual' + insert seul : KV ∪ Tabelle über die id entdoppelt, auch bei anderer rolle", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    z.modus = "dual"; z.einfuegen = true;
    // KV (eingefroren) : 300 Kopien von Tabellenzeilen (die Hälfte mit ANDERER rolle), 120 nur im KV, 5 ohne id.
    const kv = [];
    for (let i = 0; i < 300; i++) { const t = z.zeilen[i * 7]; kv.push({ id: t.id, ts: t.ts, domaene: t.domaene, aktion: t.aktion, rolle: i % 2 ? "lohn" : t.rolle }); }
    for (let i = 0; i < 120; i++) kv.push({ id: "kv-" + i, ts: vorMin(5 + i), domaene: DOM[i % DOM.length], aktion: "kv", rolle: PROFILE[i % PROFILE.length] });
    for (let i = 0; i < 5; i++) kv.push({ ts: vorMin(3), domaene: "plan", aktion: "ohne-id", rolle: "master" });
    await sSet(EVENTLOG_KEY, kv.slice().reverse());
    for (const p of PROFILE) {
      const soll = await alt(p);
      z.aufrufe = [];
      const ist = await m.verlaufNutzungLesen(p);
      expect(nurZahl(ist), p).toEqual(soll);
      expect(seiten(), p).toBe(0);
      expect(z.aufrufe.filter((x) => x === "verlauf_nutzung").length, p).toBe(1);
    }
  });

  it("④ die Tür fehlt (PGRST202) oder fällt (57014) : volle Lesung, dasselbe Ergebnis", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    for (const fehler of [{ code: "PGRST202", message: "fehlt" }, { code: "57014", message: "timeout" }]) {
      z.nutzungFehler = fehler; z.aufrufe = [];
      const ist = await m.verlaufNutzungLesen("master");
      expect(seiten(), fehler.code + " : volle Lesung").toBeGreaterThan(1);
      z.nutzungFehler = null;
      expect(nurZahl(ist), fehler.code).toEqual(await alt("master"));
    }
  });

  it("⑤ Schalter read_from.verlauf_nutzung = 'aus' : volle Lesung wie heute", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    z.karte = { verlauf_nutzung: "aus" };
    const ist = await m.verlaufNutzungLesen("lohn");
    expect(z.aufrufe.includes("verlauf_nutzung")).toBe(false);
    expect(seiten()).toBeGreaterThan(1);
    expect(nurZahl(ist)).toEqual(await alt("lohn"));
  });

  it("⑥ 'kv' : kein RPC, dasselbe Ergebnis", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    z.modus = "kv";
    await sSet(EVENTLOG_KEY, [{ id: "k1", ts: vorMin(1), domaene: "plan", aktion: "a", rolle: "master" }, { id: "k2", ts: vorMin(2), domaene: "lohn", aktion: "a", rolle: "master" }]);
    const ist = await m.verlaufNutzungLesen("master");
    expect(z.aufrufe).toEqual([]);
    expect(nurZahl(ist)).toEqual(await alt("master"));
    expect(ist.jeAnsicht).toEqual({ plan: 1, lohnauto: 1 });
  });

  it("⑦ Rechenzeit : 3 500 Zeilen, vorher volle Lesung + Zählung, nachher ein Aufruf", async () => {
    const m = await neu(); expect(m, "verlaufNutzung.js").toBeTruthy();
    z.aufrufe = []; const t0 = performance.now(); await alt("master"); const vorher = performance.now() - t0; const sv = seiten();
    z.aufrufe = []; const t1 = performance.now(); await m.verlaufNutzungLesen("master"); const nachher = performance.now() - t1;
    console.log(`MESSUNG ⑦ vorher ${sv} Seiten / ${vorher.toFixed(1)} ms · nachher ${rpcs()} Aufruf / ${nachher.toFixed(1)} ms`);
    expect(rpcs()).toBe(1);
    expect(nachher).toBeLessThan(200);
  });
});
