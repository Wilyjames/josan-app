// ============================================================
//  K4 · Cockpit-Test Kapitel 25 — Offline-Nutzung und technische Grundlage.
//  Teil 3 : DIE GRENZEN (K25.16, K25.20, K25.21). Quelle : beschreibung.txt
//  Z. 1201–1205 und der Kasten „Keine pauschale Offline-Zusage“ (Z. 1220–1223).
//  `it.fails` = ROT auf Prod gefunden (Testzweig rot heißt „gefunden“).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const faux = vi.hoisted(() => ({ antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (nom) => { const a = faux.antworten[nom]; return a && a.__error ? { data: null, error: a.__error } : { data: a, error: null }; } },
  IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));

const KEIN_NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
const ls = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

describe("K25.16 · Schichtinformationen bleiben ohne Netz lesbar (Kaltstart, Plan in Tabellen)", () => {
  let store;
  beforeEach(() => { store = {}; });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules(); });

  // ROT auf Prod, Fix in fix/k1-offline-plan (Audit G35) : `readWeek` wirft bei
  // fehlendem Netz, obwohl die Woche auf dem Gerät liegt ; der Mitarbeiter sieht
  // seine Schicht nicht. Die Unterwegs-Mappe legt `schichten` zwar ab, kein
  // Schirm liest sie zurück (nur `dokumente`, unterwegs-mappe.js:280).
  it.fails("Gerätekopie der Woche da, kein Netz → die Woche wird angezeigt, nichts wirft", async () => {
    const P = await import("../../data/repositories/planung.js");
    const { packWeek, emptyBlock, weekEinsaetze } = await import("../../lib/woche.js");
    vi.stubGlobal("localStorage", { getItem: (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const TAG = "26.10-01.11.26";
    const b = emptyBlock();
    b.titles[0] = "Musterstrecke";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00" };
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: "Erfunden Eins", funktion: "SiPo" } : {})) }];
    store["plan:week:" + TAG] = JSON.stringify(packWeek({ tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] }));
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    const w = await P.planungRepository.readWeek(TAG, { basis: false });
    expect(weekEinsaetze(w).map((e) => e.name)).toContain("Erfunden Eins");
  });

  it("(Wache) die Mappe legt die Schicht ab — gelesen wird offline nur ihr Dokumententeil", () => {
    const src = readFileSync(new URL("../../lib/unterwegs-mappe.js", import.meta.url), "utf8");
    expect(src).toMatch(/if \(mappe\) return \{ quelle: "geraet", dokumente: mappe\.dokumente/);
  });
});

describe("K25.20 · Ein Lesefehler ist kein leerer Bestand", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  // ROT auf Prod, Fix in fix/luecken-fehlertexte (G6) : `sGet` wirft nie. Bei
  // 503/Funkloch ohne Spiegel kommt der Standardwert (`{}` → `[]`) zurück, die
  // Abfrage ist `isSuccess`, der Schirm sagt „keine Einträge“. Nur wer
  // `frischGelesen` fragt (Unterwegs-Mappe), merkt es.
  it.fails("503 beim Lesen: der Ausfall ist für den Schirm erkennbar (nicht nur ein leeres Objekt)", async () => {
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls());
    window.storage = { get: async () => { const e = new Error("Service Unavailable"); e.status = 503; throw e; }, set: async () => ({ version: 1 }), subscribe: () => () => {} };
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const KEY = "state:unterkuenfte";
    const wert = await S.sGet(KEY, {});
    expect(wert).toEqual({});                       // so sieht der Schirm „leer“
    expect(S.frischGelesen(KEY)).toBe(false);       // das Wissen ist im Speicher …
    const pfad = "../../lib/leseFehler.js";          // … aber ohne Meldeweg an die Schirme
    const signal = await import(/* @vite-ignore */ pfad).then((m) => m.leseFehlerFuer(KEY), () => null);
    expect(signal, "Lesefehler gemeldet").toBeTruthy();
  });

  it("(Wache) die Unterwegs-Mappe unterscheidet: Lesung tot → Gerätekopie oder „keine“, nie „keine Dokumente“", async () => {
    const M = await import("../../lib/unterwegs-mappe.js");
    vi.stubGlobal("localStorage", ls());
    expect(M.anzeigeDokumente({ live: [], frisch: false, konto: "k", jetzt: new Date("2026-10-06T06:00:00Z") }))
      .toMatchObject({ quelle: "keine", dokumente: null, grund: "keine" });
  });
});

describe("K25.21 · Keine pauschale Offline-Zusage: lokal gespeichert ≠ zentral übernommen", () => {
  it("eine wartende Eingabe wird sichtbar als wartend gezeigt, nicht als gespeichert", () => {
    const o = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(o).toMatch(/tt\("Änderung wartet"\)/);
    expect(o).toMatch(/tt\("Eingabe konnte nicht gesendet werden"\)/);
    expect(o).toMatch(/tt\("Du siehst zuletzt geladene Daten\."\)/);
  });
});
