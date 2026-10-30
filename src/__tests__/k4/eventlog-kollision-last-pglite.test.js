// ============================================================
//  K4-KOLL-EVENTLOG (30.10.2026, Koordinator #43 6521833843) — LASTTEST PGlite :
//  N GERÄTE SCHREIBEN GLEICHZEITIG DEN VERLAUF.
//
//  Der Server ist echt (PGlite mit ALLEN Migrationen : app_state mit Version,
//  die Wachen, trg_39 eventlog_stand, event_log + verlauf_anhaengen). Jedes
//  Gerät ist ein eigener Modulgraph (`vi.resetModules()`) mit EIGENEM
//  localStorage (AsyncLocalStorage : die Warteschlange, der Depot, der Spiegel
//  bleiben je Gerät), darüber `window.storage` mit der CAS-Mechanik von
//  supabase.js (UPDATE … WHERE version = erwartet ; 0 Zeilen = Kollision) und
//  einer künstlichen Laufzeit je Aufruf. 2 % der Aufrufe fallen wie ein
//  Funkloch aus (MA-Geräte auf der Baustelle) — das füllt die Warteschlange,
//  und deren Nachsenden erzeugt die `ausstand_automatisch_zusammengefuehrt`.
//
//  ① VORHER : read_from.verlauf = 'dual' (Prod heute) → Kollisionen auf der
//     Familie state:eventlog*, Zusammenführungen in der Warteschlange.
//  ② NACHHER : dazu read_from["verlauf:kv"] = 'aus' → 0 Schreibungen und
//     0 Kollisionen auf state:eventlog*, jede Zeile genau einmal in event_log.
//  Die Zahlen werden ausgegeben (Kollisionen je 1 000 Verlauf-Zeilen, auf die
//  Prod-Last hochgerechnet). Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000e1001";
const N = Number(process.env.K4_LAST_N || 8);          // Geräte
const M = Number(process.env.K4_LAST_M || 40);         // Verlauf-Zeilen je Gerät
const LATENZ = [3, 12];                                 // ms je Aufruf (Rundreise)
const DENKEN = 160;                                     // ms zwischen zwei Gesten (gleichverteilt 0..DENKEN)
const FUNKLOCH = 0.02;
let funklochAn = true;
const PROD_ZEILEN_JE_STUNDE = 17500;                    // Deploy 6521349954 : einsatzleiter 10 314 + mitarbeiter 7 160 in 09h

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = new AsyncLocalStorage();
const fallbackLs = new Map();
const lsMap = () => (als.getStore() && als.getStore().ls) || fallbackLs;
const lsProxy = {
  getItem: (k) => (lsMap().has(k) ? lsMap().get(k) : null),
  setItem: (k, v) => { lsMap().set(k, String(v)); },
  removeItem: (k) => { lsMap().delete(k); },
  key: (i) => [...lsMap().keys()][i] ?? null,
  get length() { return lsMap().size; },
  clear: () => lsMap().clear(),
};

// Zufall mit Saat : beide Läufe sehen dieselbe Folge.
let saat = 1;
const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const latenz = () => schlafen(LATENZ[0] + zufall() * (LATENZ[1] - LATENZ[0]));

const familie = (k) => {
  const s = String(k);
  if (!s.startsWith("state:eventlog")) return null;
  if (s === "state:eventlog") return "eventlog";
  if (s.startsWith("state:eventlog_archiv_tag_")) return "archiv_tag";
  if (s === "state:eventlog_archiv_stand") return "archiv_stand";
  if (s.startsWith("state:eventlog_tag_")) return "tag";
  return s.slice(6);
};
let mess;
const messNeu = () => ({ get: 0, set: 0, kollision: 0, rpc: 0, hoch: 0, runter: 0, funkloch: 0, jeFamilie: {} });
const fam = (k) => { const f = familie(k); if (!f) return null; return (mess.jeFamilie[f] ||= { set: 0, kollision: 0 }); };

const speicher = {
  async get(key) {
    await latenz();
    const r = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
    if (familie(key)) { mess.get++; if (r && r.value) mess.runter += r.value.length; }
    return r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null;
  },
  async getPraefix(p) {
    await latenz();
    const zeilen = await q("select key, value, version from public.app_state where starts_with(key, $1) order by key", [p]);
    for (const z of zeilen) if (familie(z.key) && z.value) mess.runter += z.value.length;
    return { zeilen, abgeschnitten: false };
  },
  async set(key, value, erw) {
    await latenz();
    const f = fam(key);
    if (f) { mess.set++; f.set++; mess.hoch += value.length; }
    if (funklochAn && zufall() < FUNKLOCH) { mess.funkloch++; throw new TypeError("Failed to fetch"); }
    const kollision = async () => {
      if (f) { mess.kollision++; f.kollision++; }
      const z = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
      const k = new Error("Kollision: " + key); k.kollision = true;
      k.serverStand = z ? { value: z.value, version: z.version, updated_at: z.updated_at ? new Date(z.updated_at).toISOString() : null } : null;
      throw k;
    };
    if (erw && erw.da && erw.v != null) {
      const r = await q("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version", [key, value, erw.v]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    if (erw && erw.da === false) {
      const r = await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing returning version", [key, value]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    const r = await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now() returning version`, [key, value]);
    return { version: r[0].version };
  },
  subscribe() { return () => {}; },
};

const fakeSupabase = {
  async rpc(name, args) {
    await latenz();
    mess.rpc++;
    if (funklochAn && zufall() < FUNKLOCH) { mess.funkloch++; return { data: null, error: { message: "Failed to fetch", code: "" } }; }
    try {
      if (name === "verlauf_anhaengen") {
        mess.hoch += JSON.stringify(args.p_eintraege).length;
        const r = await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify(args.p_eintraege)]);
        return { data: r[0].r, error: null };
      }
      if (name === "verlauf_seite") {
        const r = await q("select * from public.verlauf_seite($1,$2,$3,$4,$5,$6,$7)",
          [args.p_domaene, args.p_von, args.p_bis, args.p_ref, args.p_vor_am, args.p_vor_id, args.p_limit]);
        return { data: r, error: null };
      }
      return { data: { ok: true }, error: null };
    } catch (e) { return { data: null, error: { message: String(e.message || e), code: e.code || "" } }; }
  },
};
vi.mock("../../supabase.js", () => ({ supabase: fakeSupabase, SUPABASE_SPEICHER: null }));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'last@k4.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'last@k4.test', 'dispo', 'einsatzleiter', 'Last Prüfer')", [UID]);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher });
});
afterAll(async () => { vi.unstubAllGlobals(); if (db) await db.close(); });

async function lauf({ nurEinfuegen }) {
  saat = 4242;
  const tag = nurEinfuegen ? "n" : "v";   // die Spätläufer eines Laufs (Depot, Spur) zählen nie im anderen
  mess = messNeu();
  await q("delete from public.app_state where key like 'state:eventlog%'");
  await q("delete from public.event_log where quelle_key = 'verlauf'");
  // Die Fenster steht knapp unter der Grenze (500) : wie mitten am Tag.
  const heute = new Date().toISOString();
  const saatZeilen = Array.from({ length: 480 }, (_, i) => ({ id: "saat" + String(i).padStart(4, "0"), ts: heute,
    domaene: "plan", aktion: "saat", akteur: "Saat", rolle: null, ref: null, details: { n: i, text: "x".repeat(300) }, demo: false }));
  await q("insert into public.app_state (key, value, version) values ('state:eventlog', $1, 1)", [JSON.stringify(saatZeilen)]);
  mess = messNeu();

  const geraete = [];
  for (let d = 0; d < N; d++) {
    const ctx = { ls: new Map() };
    const g = await als.run(ctx, async () => {
      vi.resetModules();
      const B = await import("../../data/backendFlag.js");
      B._readFromFuerBank(nurEinfuegen ? { verlauf: "dual", "verlauf:kv": "aus" } : { verlauf: "dual" });
      const S = await import("../../lib/storage.js");
      S.setDemo(false);
      const V = await import("../../lib/verlauf.js");
      V.setVerlaufAkteur({ name: "Gerät " + d, rolle: "Einsatzleitung", drole: "einsatzleiter" });
      return { S, V, ctx, d, fehler: 0 };
    });
    geraete.push(g);
  }
  const t0 = Date.now();
  await Promise.all(geraete.map((g) => als.run(g.ctx, async () => {
    for (let i = 0; i < M; i++) {
      await schlafen(zufall() * DENKEN);
      try { await g.V.logEreignis({ domaene: "plan", aktion: "last_akt", ref: `${tag}g${g.d}-${i}`, details: { i } }); }
      catch { g.fehler++; }
      if (i % 5 === 4) { try { await g.S.ausstandSenden(); } catch { /* nächste Runde */ } }
    }
  })));
  const dauer = Date.now() - t0;
  const kollisionenLast = mess.kollision, setsLast = mess.set;
  // Ausklingen : jedes Gerät sendet nach, bis nichts mehr wartet (ohne Funkloch).
  funklochAn = false;
  for (let r = 0; r < 4; r++) {
    await Promise.all(geraete.map((g) => als.run(g.ctx, async () => {
      try { await g.S.ausstandSenden(); } catch { /* */ }
      try { await g.V.verlaufNachholen(); } catch { /* */ }
      try { await g.S.spurNachholen(); } catch { /* */ }
    })));
  }
  funklochAn = true;
  await schlafen(1500);   // Spätläufer der Nachhol-Runden
  const wartet = geraete.reduce((n, g) => n + als.run(g.ctx, () => g.S.ausstehendeSchreibungen().filter((k) => familie(k.key || k)).length), 0);

  const erwartet = new Set(geraete.flatMap((g) => Array.from({ length: M }, (_, i) => `${tag}g${g.d}-${i}`)));
  const inTabelle = new Map();
  for (const z of await q("select ref_text as ref from public.event_log where quelle_key = 'verlauf' and aktion = 'last_akt'")) if (String(z.ref).startsWith(tag)) inTabelle.set(z.ref, (inTabelle.get(z.ref) || 0) + 1);
  const inKv = new Map();
  for (const z of await q("select value from public.app_state where key like 'state:eventlog%' and key not like '%stand'")) {
    let a; try { a = JSON.parse(z.value); } catch { a = null; }
    if (Array.isArray(a)) for (const e of a) if (e && e.aktion === "last_akt" && String(e.ref).startsWith(tag)) inKv.set(e.ref, (inKv.get(e.ref) || 0) + 1);
  }
  const zusammengefuehrt = (await q("select count(*)::int n from public.event_log where aktion = 'ausstand_automatisch_zusammengefuehrt'"))[0].n;
  const fehltTabelle = [...erwartet].filter((r) => !inTabelle.has(r)).length;
  const doppeltTabelle = [...inTabelle.values()].filter((n) => n > 1).length;
  const doppeltDetail = doppeltTabelle ? await q("select ref_text, idempotenz_key, payload->>'i' i, akteur_name from public.event_log where quelle_key = 'verlauf' and aktion = 'last_akt' and ref_text like $1 and ref_text in (select ref_text from public.event_log where quelle_key = 'verlauf' and aktion = 'last_akt' group by 1 having count(*) > 1)", [tag + "%"]) : [];
  const fehltKv = [...erwartet].filter((r) => !inKv.has(r)).length;
  const zeilen = N * M;
  const je1000 = Math.round((kollisionenLast / zeilen) * 1000);
  return { nurEinfuegen, N, M, zeilen, dauerMs: dauer, zeilenJeSek: +(zeilen / (dauer / 1000)).toFixed(1),
    kvSchreibungen: setsLast, kvKollisionen: kollisionenLast, kollisionenJe1000: je1000,
    hochgerechnetJeStunde: Math.round((kollisionenLast / zeilen) * PROD_ZEILEN_JE_STUNDE),
    jeFamilie: mess.jeFamilie, zusammengefuehrt, funkloch: mess.funkloch, wartetNoch: wartet,
    fehltTabelle, doppeltTabelle, doppeltDetail, fehltKv, kbHoch: Math.round(mess.hoch / 1024), kbRunter: Math.round(mess.runter / 1024),
    geraeteFehler: geraete.reduce((n, g) => n + g.fehler, 0) };
}

const ergebnisse = {};
describe("K4-KOLL-EVENTLOG · Lasttest PGlite, N Geräte auf dem Verlauf", () => {
  it("① VORHER ('dual', heute in Prod) : Kollisionen und Zusammenführungen auf state:eventlog*", async () => {
    const r = await lauf({ nurEinfuegen: false });
    ergebnisse.vorher = r;
    console.log("[K4-LAST] VORHER " + JSON.stringify(r));
    if (process.env.K4_LAST_OUT) fs.writeFileSync(process.env.K4_LAST_OUT + ".vorher.json", JSON.stringify(r, null, 1));
    expect(r.kvSchreibungen, "jede Zeile schreibt den KV").toBeGreaterThanOrEqual(r.zeilen);
    expect(r.kvKollisionen, "das Rennen um die eine Liste").toBeGreaterThan(0);
  });

  it("② NACHHER ('dual' + verlauf:kv=aus) : 0 KV-Schreibung, 0 Kollision, jede Zeile genau einmal in event_log", async () => {
    const r = await lauf({ nurEinfuegen: true });
    ergebnisse.nachher = r;
    console.log("[K4-LAST] NACHHER " + JSON.stringify(r));
    if (process.env.K4_LAST_OUT) fs.writeFileSync(process.env.K4_LAST_OUT + ".nachher.json", JSON.stringify(r, null, 1));
    expect(r.kvSchreibungen, "state:eventlog* wird nicht mehr geschrieben").toBe(0);
    expect(r.kvKollisionen).toBe(0);
    expect(r.fehltTabelle, "keine Zeile verloren").toBe(0);
    expect(r.doppeltTabelle, "keine Zeile doppelt").toBe(0);
    expect(r.zusammengefuehrt, "keine Zusammenführung auf dem Verlauf mehr").toBe(0);
    expect(r.wartetNoch).toBe(0);
  });
});
