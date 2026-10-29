// ============================================================
//  K4 · 29.10.2026 — K4-LESEN-DOKU « Lesen schreibt nie » (state:dokumente).
//  Befund Prod 3.5.5 : Tabs, die nur lesen dürfen, leiten beim Start Dokumente
//  ab (planFolger) und schreiben dabei `state:dokumente` — die Server-Wache
//  antwortet 403.
//  GEMESSENE URSACHE (Team-Modus, dieser Banc) : das STARTFENSTER, in dem
//  `role_permissions` noch nicht gelesen ist. App.jsx startet den planFolger,
//  sobald der Plan da ist, ohne Pause und ohne auf die Rechte zu warten ;
//  `darfPlanFolgen` (planFolger.js) lässt ohne Tabelle JEDES Profil durch
//  (« wie bisher »), `wache.still("nachfuehren")` (torwache.js → roles.js
//  `schreibRollen`) fällt auf den Code-Standard von « dateien » zurück. Ein
//  Profil, das laut Tabelle weder `plan.write` noch `schreiben.dateien` hat,
//  schreibt so die Geburt der Plan-Dokumente (dokument_setzen) — 403. EXT-25
//  (`ohneGeste`, storage.js) greift erst NACH dem Refus : kein Nachspielen,
//  aber der Versuch selbst und die vorsorgliche Warteschlangen-Ablage bleiben.
//  Fälle :
//   ① Leser (laut Tabelle ohne plan.write und ohne schreiben.dateien), Tabelle
//     beim Durchgang noch nicht gelesen : 0 Schreibungen beim Host, 0 Einträge
//     in der Warteschlange, 0 Verlauf-Zeilen — auch nachdem die Tabelle kommt
//     (ROT ohne Fix : dokument_setzen geht raus) ;
//   ② Schreiber (beide Rechte), Tabelle kommt erst nach dem Start : der
//     Durchgang wartet und leitet dann ab wie bisher (Geburten > 0) ;
//   ③ Tabelle gelesen, Leser : 0 Schreibungen (wie bisher, Regressionsschutz) ;
//   ④ Demo (keine Tabelle, nie) : unverändert, der Code-Standard urteilt.
//  Die Leser werden aus dem Rechtemodell abgeleitet (Code-Standard von
//  « dateien » ohne die unentziehbaren Profile), nicht aus Rollennamen.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202" }, status: 404 }) } }));

const VERWEIGERT = { code: "42501", message: "bank: Keine Berechtigung (erfunden)", status: 403 };
const LESE = new Set(["get", "getViele", "getPraefix", "getPraefixMit", "getBereich", "kopf", "teilVorlesen", "subscribe", "kontoId", "sitzungBeenden"]);

function hostWelt() {
  const lager = new Map(); const schreib = []; let erlaubt = false;
  const host = new Proxy({}, {
    get(_, name) {
      if (name === "then") return undefined;
      if (name === "get") return async (k) => (lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null);
      if (name === "subscribe") return () => () => {};
      if (name === "sitzungBeenden") return () => {};
      if (LESE.has(name)) return undefined;
      return async (k, v) => { schreib.push(`${String(name)}:${k}`); if (!erlaubt) throw { ...VERWEIGERT }; if (typeof v === "string") lager.set(k, v); return { version: 2 }; };
    },
  });
  return { host, schreib, erlauben: (j) => { erlaubt = j; } };
}

const kopf = () => ({ v: 1, am: "2026-10-29T08:00:00Z", da: true });
const lagerNeu = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

let welt, M, lsSchreib;
async function laden({ demo }) {
  welt = hostWelt(); lsSchreib = [];
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { lsSchreib.push(k); m.set(k, v); }, removeItem: (k) => { lsSchreib.push(k); m.delete(k); } });
  vi.resetModules();
  const S = await import("../lib/storage.js");
  S.setDemo(!!demo);
  if (!demo) window.storage = welt.host;
  M = {
    S,
    R: await import("../lib/rechteSpeicher.js"),
    roles: await import("../lib/roles.js"),
    V: await import("../lib/verlauf.js"),
    P: await import("../lib/dokument/planFolger.js"),
    A: await import("../lib/dokument/ablage.js"),
    data: (await import("../lib/demoData.js")).demoData(),
  };
  M.R.setRechteZeilen(null);
}

/** Die Server-Tabelle (erfunden) : jede Rolle mit plan.write und schreiben.dateien, außer `ohne`. */
function tabelle(ohne) {
  const zeilen = [];
  for (const [rolle, d] of Object.entries(M.R.ROLLE_ZU_DROLE)) {
    if (d === "mitarbeiter" || d === ohne) continue;
    zeilen.push({ rolle, permission: "plan.write" }, { rolle, permission: "schreiben.dateien" });
  }
  zeilen.push({ rolle: M.R.DROLE_ZU_ROLLE[ohne] || "qualitaetsmanagement", permission: "ansicht.plan" });
  return zeilen;
}
/** Leser-Kandidaten aus dem Modell : der Code-Standard öffnet « dateien », die Tabelle nimmt es weg. */
const leserKandidaten = () => M.roles.SCHREIB_BEREICHE.dateien.standard.filter((p) => !M.roles.unentziehbar("dateien").includes(p));
const durchgang = (drole) => M.P.planFolgenAufGeraet(M.data, { ablage: M.A.dokumentAblage, von: "Bank", wer: `${drole}|${drole}@bank.invalid`, kopf, lager: lagerNeu() });
const ruhe = () => new Promise((r) => setTimeout(r, 30));
const warteschlange = () => lsSchreib.filter((k) => /ausstand/i.test(k));

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K4-LESEN-DOKU · ein lesender Tab schreibt state:dokumente nie", () => {
  it("① Leser, Tabelle beim Start noch nicht gelesen : keine Schreibung, keine Warteschlange, kein Verlauf", async () => {
    await laden({ demo: false });
    const kandidaten = leserKandidaten();
    expect(kandidaten.length).toBeGreaterThan(0);
    for (const leser of kandidaten) {
      await laden({ demo: false });
      M.V.setVerlaufAkteur({ name: "Bank " + leser, drole: leser });
      const lauf = durchgang(leser);
      await ruhe();
      M.R.setRechteZeilen(tabelle(leser));   // die Tabelle kommt nach dem Start
      const b = await lauf;
      await ruhe();
      expect(welt.schreib, `${leser} : Schreibungen beim Host`).toEqual([]);
      expect(warteschlange(), `${leser} : Warteschlange`).toEqual([]);
      expect(M.S.ausstehendeSchreibungen(), `${leser} : ausstehend`).toHaveLength(0);
      expect(b.ln.angelegt.length + b.checkliste.angelegt.length, `${leser} : Geburten`).toBe(0);
    }
  });

  it("② Schreiber, Tabelle kommt nach dem Start : der Durchgang wartet und leitet dann ab", async () => {
    await laden({ demo: false });
    welt.erlauben(true);
    M.V.setVerlaufAkteur({ name: "Bank master", drole: "master" });
    let fertig = false;
    const lauf = durchgang("master").then((b) => { fertig = true; return b; });
    await ruhe();
    expect(welt.schreib, "vor der Tabelle : nichts").toEqual([]);
    M.R.setRechteZeilen(tabelle("__keiner__"));
    const b = await lauf;
    expect(fertig).toBe(true);
    expect(b.ohneRecht).toBeFalsy();
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
    expect(welt.schreib.some((s) => s.endsWith(":state:dokumente"))).toBe(true);
  });

  it("③ Tabelle gelesen, Leser : 0 Schreibungen", async () => {
    await laden({ demo: false });
    const leser = leserKandidaten()[0];
    M.R.setRechteZeilen(tabelle(leser));
    M.V.setVerlaufAkteur({ name: "Bank " + leser, drole: leser });
    const b = await durchgang(leser);
    expect(b.ohneRecht).toBe(true);
    expect(welt.schreib).toEqual([]);
    expect(warteschlange()).toEqual([]);
  });

  it("④ Demo ohne Tabelle : unverändert, der Code-Standard urteilt", async () => {
    await laden({ demo: true });
    M.V.setVerlaufAkteur({ name: "Bank master", drole: "master" });
    const b = await durchgang("master");
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
    expect(M.R.rechteGeladen()).toBe(false);
  });
});
