// ============================================================
//  30.10.2026 · K3-DIAG-BACKFILL (Koordinator #20 6516519512, Punkt 3 ;
//  PRÜFER-24 #43 6510523788 Hinweis 1 + 4, 6510629428) — DER DIAGNOSE-KNOPF
//  „Tables aus KV befüllen“ UNTER read_from.planung ≠ "kv".
//
//  Seit backfill v13 verweigert der Server Phase 1 unter `tables` (409) ; der
//  Knopf brach dort still bei Phase 1 ab, und die Anzeige setzte trotzdem ein
//  „✓“ vor die Zähler. Zwischen Migration 20261031099400 und v13 würde eine
//  noch laufende v12 Phase 1 unter `tables` sogar ausführen (Altformat per
//  REST löschen, Zuweisungen ersetzen). Diese Bank verlangt :
//  ① Phase 1 wird nur gesendet, wenn planung = "kv" GELESEN wurde ;
//  ② unter tables/dual/unlesbar : kein einziger Aufruf, Status „gesperrt“,
//    die Meldung nennt die Lesequelle — Phasen 2–6 nur hinter dem Schalter,
//    und dann „teilweise“, nie „fertig“ ;
//  ③ 409 heißt „verweigert“, eine Antwort mit Server-Version < 13 hält an ;
//  ④ der Schalter : Standard AUS, auf dem Staging-Host AN ;
//  ⑤ das Bildschirm-Stück : liest die Lesequelle, kein ✓ ohne Erfolg.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  backfillInPhasenGeschuetzt, diagBackfillTablesEntscheid, BACKFILL_MIN_VERSION,
} from "../modules/diagnose/backfill.js";
import { umgebungVonHost } from "../lib/umgebung.js";

const ok = (phase, version = 13) => ({ data: { ok: true, stats: { version, phase, [`p${phase}`]: 1 } }, error: null });
const spur = (antwort = ok) => {
  const appels = [];
  return { appels, rufen: async (phase) => { appels.push(phase); return antwort(phase); } };
};

describe("① Phase 1 nur unter gelesenem planung = kv", () => {
  it("kv : sechs Phasen, Status fertig", async () => {
    const s = spur();
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "kv" });
    expect(s.appels).toEqual([1, 2, 3, 4, 5, 6]);
    expect(r).toMatchObject({ ok: true, status: "fertig", planung: "kv", uebersprungen: [] });
  });
  it("ohne lesePlanung : nichts wird aufgerufen (kein Standard „kv“)", async () => {
    const s = spur();
    const r = await backfillInPhasenGeschuetzt(s.rufen, { tablesWeiter: true });
    expect(s.appels).toEqual([]);
    expect(r).toMatchObject({ ok: false, status: "gesperrt" });
  });
});

describe("② tables / dual / unlesbar : Phase 1 wird nie gesendet", () => {
  for (const planung of ["tables", "dual", undefined, "KV", { x: 1 }]) {
    it(`planung = ${JSON.stringify(planung)}, Schalter AUS : kein Aufruf, gesperrt`, async () => {
      const s = spur();
      const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => planung });
      expect(s.appels).toEqual([]);
      expect(r).toMatchObject({ ok: false, status: "gesperrt", phase: null, uebersprungen: [1, 2, 3, 4, 5, 6] });
      expect(r.meldung).toMatch(/Phase 1 gesperrt/);
      expect(r.meldung).toMatch(/Nichts wurde aufgerufen/);
    });
  }
  it("Lesefehler : kein Aufruf, gesperrt, der Grund steht in der Meldung", async () => {
    const s = spur();
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => { throw new Error("app_config: kaputt"); }, tablesWeiter: true });
    expect(s.appels).toEqual([]);
    expect(r.status).toBe("gesperrt");
    expect(r.meldung).toMatch(/nicht lesbar/);
    expect(r.meldung).toContain("app_config: kaputt");
  });
  it("tables, Schalter AN : Phasen 2–6, Phase 1 übersprungen, Status teilweise — nie fertig", async () => {
    const s = spur();
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "tables", tablesWeiter: true });
    expect(s.appels).toEqual([2, 3, 4, 5, 6]);
    expect(r).toMatchObject({ ok: false, status: "teilweise", uebersprungen: [1], planung: "tables" });
    expect(r.stats.p2).toBe(1);
    expect(r.meldung).toMatch(/Phase 1 übersprungen/);
  });
  it("unlesbar, Schalter AN : trotzdem kein Aufruf (der Schalter öffnet nur bei gelesenem Wert)", async () => {
    const s = spur();
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => undefined, tablesWeiter: true });
    expect(s.appels).toEqual([]);
    expect(r.status).toBe("gesperrt");
  });
});

describe("③ 409 = verweigert, Version < 13 hält an", () => {
  it("409 des Servers (planung zwischen Lesen und Aufruf umgestellt) : verweigert, nicht fehler", async () => {
    const s = spur((phase) => phase === 1
      ? { data: null, error: { message: "Edge Function returned a non-2xx status code", context: { status: 409 } } }
      : ok(phase));
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "kv", fehlerText: async () => "Phase 1 verweigert: read_from.planung = \"tables\"" });
    expect(s.appels).toEqual([1]);
    expect(r).toMatchObject({ ok: false, status: "verweigert", phase: 1 });
    expect(r.meldung).toMatch(/verweigert/);
  });
  it(`Server-Version unter ${BACKFILL_MIN_VERSION} : nach der ersten Antwort Schluss`, async () => {
    const s = spur((phase) => ok(phase, 12));
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "kv" });
    expect(s.appels).toEqual([1]);
    expect(r).toMatchObject({ ok: false, status: "fehler", phase: 1 });
    expect(r.meldung).toMatch(/Server-Version 12/);
  });
  it("Antwort ohne Version : ebenfalls Schluss (nicht als neu angenommen)", async () => {
    const s = spur(() => ({ data: { ok: true, stats: { p1: 1 } }, error: null }));
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "tables", tablesWeiter: true });
    expect(s.appels).toEqual([2]);
    expect(r.status).toBe("fehler");
  });
  it("anderer Fehler : Status fehler, die Phase ist genannt", async () => {
    const s = spur((phase) => phase === 3 ? { data: { error: "kaputt" }, error: null } : ok(phase));
    const r = await backfillInPhasenGeschuetzt(s.rufen, { lesePlanung: async () => "kv" });
    expect(s.appels).toEqual([1, 2, 3]);
    expect(r).toMatchObject({ ok: false, status: "fehler", phase: 3 });
    expect(r.meldung).toMatch(/Phase 3/);
  });
});

describe("④ der Schalter VITE_DIAG_BACKFILL_TABLES", () => {
  it("Standard AUS (Prod, lokal, Bank), AN genau auf Staging ; der Build-Wert hat Vorrang", () => {
    expect(diagBackfillTablesEntscheid({})).toBe(false);
    expect(diagBackfillTablesEntscheid({ umgebung: "produktion" })).toBe(false);
    expect(diagBackfillTablesEntscheid({ umgebung: "lokal" })).toBe(false);
    expect(diagBackfillTablesEntscheid({ umgebung: "staging" })).toBe(true);
    expect(diagBackfillTablesEntscheid({ env: "aus", umgebung: "staging" })).toBe(false);
    expect(diagBackfillTablesEntscheid({ env: "an", umgebung: "produktion" })).toBe(true);
  });
});

// Auflage 3 von K4-PRÜFER-Z (#43 6517112746) : die Weltwahl, Host für Host,
// so wie diagBackfillSchalter.js sie zusammensetzt (umgebungVonHost → Entscheid).
describe("④b der Schalter je Host (Auflage 3 K4-PRÜFER-Z)", () => {
  const an = (host, env) => diagBackfillTablesEntscheid({ env, umgebung: umgebungVonHost(host) });
  it("Prod-Hosts und unbekannte Hosts : AUS", () => {
    for (const h of ["josan-cockpit.de", "www.josan-cockpit.de", "localhost", "127.0.0.1", ""]) expect(an(h), h).toBe(false);
  });
  it("*.workers.dev und *staging* : AN ; der Build-Wert `aus` schließt auch dort", () => {
    for (const h of ["josan-app.wilyjames.workers.dev", "staging.josan-cockpit.de", "josan-staging.pages.dev"]) {
      expect(an(h), h).toBe(true);
      expect(an(h, "aus"), h).toBe(false);
    }
  });
  it("die Verdrahtung : Build-Wert VITE_DIAG_BACKFILL_TABLES und umgebungVonHost(location.hostname)", () => {
    const q = readFileSync(new URL("../lib/diagBackfillSchalter.js", import.meta.url), "utf8");
    expect(q).toMatch(/umgebungVonHost\(typeof location !== "undefined" \? location\.hostname : ""/);
    expect(q).toMatch(/diagBackfillTablesEntscheid\(\{ env: import\.meta\.env\.VITE_DIAG_BACKFILL_TABLES, umgebung: UMGEBUNG \}\)/);
  });
});

describe("⑤ das Bildschirm-Stück", () => {
  const quelle = readFileSync(new URL("../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
  const i = quelle.indexOf("const backfillStarten");
  const bloc = quelle.slice(i, quelle.indexOf("setBfBusy(false);", i));
  it("liest die Lesequelle und ruft die geschützte Fassung mit dem Schalter", () => {
    expect(bloc).toContain("backfillInPhasenGeschuetzt");
    expect(bloc).toMatch(/lesePlanung:/);
    expect(bloc).toContain("leseReadFrom");
    expect(bloc).toContain("DIAG_BACKFILL_TABLES_AN");
    expect(bloc).not.toMatch(/backfillInPhasen\(/);
  });
  it("kein „✓“ vor den Zählern ohne Status fertig", () => {
    const anzeige = quelle.slice(quelle.indexOf("{bfErgebnis &&"), quelle.indexOf("{bfErgebnis &&") + 600);
    expect(anzeige).not.toMatch(/^\{bfErgebnis && <div className="fns dg-mono">\s*✓/);
    expect(anzeige).toContain("bfErgebnis.status");
  });
});
