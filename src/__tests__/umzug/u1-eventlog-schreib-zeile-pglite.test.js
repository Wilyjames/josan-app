// ============================================================
//  K1-UMZUG-U1 (31.10.2026, Koordinator #43 6541726201, KV-PLAN « Étape 6 ») —
//  DIE eventlog-FAMILIE SCHREIBT IHRE ZEILE, NICHT MEHR DEN BLOB.
//
//  Schalter `read_from["schreib_zeile.eventlog"] = "ein"` (Standard AUS), nur
//  zusammen mit `read_from.verlauf = "dual"` (Prod heute). Tür = rpc
//  `verlauf_anhaengen` → `event_log` (eine Zeile je Eintrag, idempotent über
//  die id). Die KV-Kopie (`state:eventlog`, Tagestranchen, `eventlog_stand`)
//  zieht der SERVER nach (Trigger `trg_u1_eventlog_kv_nachziehen`). Jede
//  KV-Schreibung der Familie, die der Client noch versucht (Kaskade, Backup,
//  Warteschlange), läuft bei EIN durch die Tür (`storage.js`, zeilenTuerSetzen — KERN).
//
//  Server echt (PGlite mit ALLEN Migrationen), zwei Geräte = zwei Modulgraphen
//  mit eigenem localStorage, `window.storage` mit der CAS-Mechanik von
//  supabase.js (UPDATE … WHERE version = erwartet ; 0 Zeilen = Kollision).
//   (a) zwei Geräte, verschiedene Einträge gleichzeitig : 0 Kollision, 0 Verlust
//   (b) zwei Geräte, DIESELBE id mit anderem Inhalt : Konflikt erkannt, beide Fassungen da
//   (c) zwei Domänen gleichzeitig (eventlog + state:hinweise) : keine Wechselwirkung
//   (d) Schalter AUS : alles wie heute (Client schreibt den KV, Server zieht nichts nach)
//   (e) Parität : Zeilen = KV-Kopie (auch über `eventlog_kv_paritaet`)
//   (f) Querschreiber bei EIN (Kaskade/Backup-Form, Zähler, Warteschlange) : 0 KV-Schreibung, alles in event_log
//   (g) grep : keine KV-Schreibung an `storage.js` vorbei ; die Tür steht vor jedem Schreibweg
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000e1a01";
const M = 15;                       // Einträge je Gerät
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
let saat = 7;
const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const latenz = () => schlafen(2 + zufall() * 8);
const familie = (k) => String(k) === "state:eventlog" || String(k).startsWith("state:eventlog_");

let mess, netzAus = false;
const messNeu = () => ({ setFamilie: 0, kollisionFamilie: 0, setAndere: {}, kollisionAndere: 0 });
const speicher = {
  async get(key) {
    await latenz();
    const r = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
    return r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null;
  },
  async getPraefix(p) {
    await latenz();
    const zeilen = await q("select key, value, version from public.app_state where starts_with(key, $1) order by key", [p]);
    return { zeilen, abgeschnitten: false };
  },
  async set(key, value, erw) {
    await latenz();
    if (netzAus) throw new TypeError("Failed to fetch");
    if (familie(key)) mess.setFamilie++; else mess.setAndere[key] = (mess.setAndere[key] || 0) + 1;
    const kollision = async () => {
      if (familie(key)) mess.kollisionFamilie++; else mess.kollisionAndere++;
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
const antworten = [];
const fakeSupabase = {
  async rpc(name, args) {
    await latenz();
    if (netzAus) return { data: null, error: { message: "Failed to fetch", code: "" } };
    try {
      if (name === "verlauf_anhaengen") {
        const r = await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify(args.p_eintraege)]);
        antworten.push(r[0].r);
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

const KARTE_AUS = { verlauf: "dual" };
const KARTE_EIN = { verlauf: "dual", "schreib_zeile.eventlog": "ein" };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'u1@umzug.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'u1@umzug.test', 'dispo', 'einsatzleiter', 'Umzug Prüferin')", [UID]);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher });
});
afterAll(async () => { vi.unstubAllGlobals(); if (db) await db.close(); });

async function serverKarte(karte) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
}
async function frisch(karte) {
  mess = messNeu(); antworten.length = 0; netzAus = false;
  await q("delete from public.app_state where key like 'state:eventlog%' or key = 'state:hinweise'");
  await q("delete from public.event_log where quelle_key = 'verlauf'");
  await q("delete from public.event_idempotenz where idempotenz_key like 'verlauf:%'");
  await serverKarte(karte);
}
async function geraet(d, karte) {
  const ctx = { ls: new Map() };
  return als.run(ctx, async () => {
    vi.resetModules();
    const B = await import("../../data/backendFlag.js");
    B._readFromFuerBank(karte);
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    const V = await import("../../lib/verlauf.js");
    V.setVerlaufAkteur({ name: "Gerät " + d, rolle: "Einsatzleitung", drole: "einsatzleiter" });
    return { S, V, B, ctx, d, fehler: [] };
  });
}
const imGeraet = (g, fn) => als.run(g.ctx, fn);
async function zeilenJeRef(praefix) {
  const m = new Map();
  for (const z of await q("select ref_text as ref from public.event_log where quelle_key = 'verlauf' and ref_text like $1", [praefix + "%"])) m.set(z.ref, (m.get(z.ref) || 0) + 1);
  return m;
}
async function kvEintraege() {
  const out = [];
  for (const z of await q("select key, value from public.app_state where (key = 'state:eventlog' or key like 'state:eventlog\\_tag\\_%' or key like 'state:eventlog\\_archiv%') and key not like '%stand'")) {
    let a; try { a = JSON.parse(z.value); } catch { a = null; }
    if (Array.isArray(a)) for (const e of a) if (e) out.push({ ...e, _key: z.key });
  }
  return out;
}
async function nachklingen(geraete) {
  for (let r = 0; r < 3; r++) {
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      try { await g.S.ausstandSenden(); } catch { /* */ }
      try { await g.V.verlaufNachholen(); } catch { /* */ }
    })));
  }
  await schlafen(300);
}

describe("K1-UMZUG-U1 · eventlog schreibt die Zeile (Schalter schreib_zeile.eventlog)", () => {
  it("(a)+(e) EIN : zwei Geräte, verschiedene Einträge gleichzeitig → 0 Kollision, 0 Verlust, Zeilen = KV-Kopie", async () => {
    await frisch(KARTE_EIN);
    const geraete = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      for (let i = 0; i < M; i++) {
        await schlafen(zufall() * 20);
        try { await g.V.logEreignis({ domaene: "plan", aktion: "u1_akt", ref: `a-g${g.d}-${i}`, details: { i } }); }
        catch (e) { g.fehler.push(String(e && e.message || e)); }
      }
    })));
    await nachklingen(geraete);
    const erwartet = geraete.flatMap((g) => Array.from({ length: M }, (_, i) => `a-g${g.d}-${i}`));
    const tab = await zeilenJeRef("a-g");
    const kv = (await kvEintraege()).filter((e) => String(e.ref).startsWith("a-g"));
    const kvJeRef = new Map(); for (const e of kv) kvJeRef.set(e.ref, (kvJeRef.get(e.ref) || 0) + 1);
    const r = { kvSchreibungenClient: mess.setFamilie, kollisionen: mess.kollisionFamilie,
      fehltTabelle: erwartet.filter((x) => !tab.has(x)).length, doppeltTabelle: [...tab.values()].filter((n) => n > 1).length,
      fehltKv: erwartet.filter((x) => !kvJeRef.has(x)).length, doppeltKv: [...kvJeRef.values()].filter((n) => n > 1).length,
      fehler: geraete.flatMap((g) => g.fehler) };
    console.log("[U1] (a) " + JSON.stringify(r));
    expect(r.fehler).toEqual([]);
    expect(r.kvSchreibungenClient, "kein Gerät schreibt state:eventlog* selbst").toBe(0);
    expect(r.kollisionen, "0 Kollisionen").toBe(0);
    expect(r.fehltTabelle, "0 Verlust in event_log").toBe(0);
    expect(r.doppeltTabelle).toBe(0);
    // (e) Parität : die KV-Kopie zieht der Server nach, jede Zeile genau einmal.
    expect(r.fehltKv, "KV-Kopie vollständig").toBe(0);
    expect(r.doppeltKv, "KV-Kopie ohne Doppel").toBe(0);
    const p = (await q("select public.eventlog_kv_paritaet(now() - interval '1 hour') p"))[0].p;
    console.log("[U1] (e) " + JSON.stringify(p));
    expect(p.fehlen_im_kv).toBe(0);
    expect(p.zeilen).toBeGreaterThanOrEqual(2 * M);
    // Die KV-Kopie hat die Form, die die Leser kennen.
    const e0 = kv.find((e) => e.ref === "a-g0-0");
    expect(e0).toMatchObject({ domaene: "plan", aktion: "u1_akt", ref: "a-g0-0", details: { i: 0 }, demo: false });
    expect(typeof e0.id).toBe("string"); expect(typeof e0.ts).toBe("string");
    // Der Zähler der Fenster folgt (trg_39, vom Server).
    const stand = JSON.parse((await q("select value from public.app_state where key = 'state:eventlog_stand'"))[0].value);
    expect(stand.server).toBe(true);
    expect(stand.anzahl).toBe(kv.length);
  });

  it("(b) EIN : zwei Geräte schreiben DIESELBE id mit anderem Inhalt → Konflikt erkannt, kein stiller Verlust", async () => {
    await frisch(KARTE_EIN);
    const geraete = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const ID = "u1-gleich-0001";
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      try { await g.V.logEreignis({ id: ID, domaene: "plan", aktion: "u1_gleich", ref: "b-gleich", details: { von: "Gerät " + g.d } }); }
      catch (e) { g.fehler.push(String(e && e.message || e)); }
    })));
    await nachklingen(geraete);
    const zeilen = await q("select payload->>'id' id, payload->'details'->>'von' von, payload->>'konflikt_mit' km from public.event_log where quelle_key = 'verlauf' and ref_text = 'b-gleich' order by id");
    const konflikte = antworten.reduce((n, a) => n + (Number(a && a.konflikt) || 0), 0);
    console.log("[U1] (b) " + JSON.stringify({ zeilen, konflikte }));
    expect(konflikte, "der zweite Inhalt wird als Konflikt gemeldet").toBe(1);
    expect(zeilen.map((z) => z.von).sort(), "beide Fassungen sind da").toEqual(["Gerät 0", "Gerät 1"]);
    expect(zeilen.filter((z) => z.km === ID).length).toBe(1);
    // Ein echter Rejeu (gleicher Inhalt) bleibt idempotent : kein Konflikt, keine neue Zeile.
    antworten.length = 0;
    await imGeraet(geraete[0], () => geraete[0].V.logEreignis({ id: ID, domaene: "plan", aktion: "u1_gleich", ref: "b-gleich",
      details: { von: zeilen.find((z) => !z.km).von } }));
    expect(antworten.reduce((n, a) => n + (Number(a && a.konflikt) || 0), 0)).toBe(0);
    expect((await q("select count(*)::int n from public.event_log where quelle_key = 'verlauf' and ref_text = 'b-gleich'"))[0].n).toBe(2);
    // Beide Fassungen stehen auch in der KV-Kopie.
    expect((await kvEintraege()).filter((e) => e.ref === "b-gleich").length).toBe(2);
    expect(mess.kollisionFamilie).toBe(0);
  });

  it("(c) EIN : zwei Domänen gleichzeitig (eventlog + state:hinweise) → keine Wechselwirkung", async () => {
    await frisch(KARTE_EIN);
    const geraete = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const [A, B] = geraete;
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < M; i++) { await schlafen(zufall() * 10); await A.V.logEreignis({ domaene: "plan", aktion: "u1_c", ref: `c-${i}`, details: { i } }); } }),
      imGeraet(B, async () => { for (let i = 0; i < M; i++) { await schlafen(zufall() * 10); await B.S.sSet("state:hinweise", Array.from({ length: i + 1 }, (_, k) => ({ id: "h" + k, text: "Hinweis " + k }))); } }),
    ]);
    await nachklingen(geraete);
    const hinweise = JSON.parse((await q("select value from public.app_state where key = 'state:hinweise'"))[0].value);
    const tab = await zeilenJeRef("c-");
    console.log("[U1] (c) " + JSON.stringify({ hinweise: hinweise.length, setAndere: mess.setAndere, eventlog: tab.size, setFamilie: mess.setFamilie }));
    expect(hinweise.length, "die andere Domäne schreibt wie heute").toBe(M);
    expect(mess.setAndere["state:hinweise"], "ihr KV-Weg ist unberührt").toBeGreaterThanOrEqual(M);
    expect(mess.kollisionAndere).toBe(0);
    expect(tab.size).toBe(M);
    expect([...tab.values()].every((n) => n === 1)).toBe(true);
    expect(mess.setFamilie).toBe(0);
    expect((await kvEintraege()).some((e) => e.id && String(e.id).startsWith("h")), "keine hinweise in der eventlog-Kopie").toBe(false);
  });

  it("(d) AUS (Standard) : alles wie heute — der Client schreibt den KV, der Server zieht nichts nach", async () => {
    await frisch(KARTE_AUS);
    const A = await geraet(0, KARTE_AUS);
    await imGeraet(A, async () => {
      expect(A.B.schreibZeile ? A.B.schreibZeile("eventlog") : false).toBe(false);
      for (let i = 0; i < 5; i++) await A.V.logEreignis({ domaene: "plan", aktion: "u1_d", ref: `d-${i}`, details: { i } });
    });
    await nachklingen([A]);
    const z = (await q("select value, version from public.app_state where key = 'state:eventlog'"))[0];
    const log = JSON.parse(z.value);
    const kvEigene = mess.setFamilie;
    console.log("[U1] (d) " + JSON.stringify({ eintraege: log.length, version: z.version, kvSchreibungenClient: kvEigene }));
    expect(log.map((e) => e.ref)).toEqual(["d-0", "d-1", "d-2", "d-3", "d-4"]);
    expect(kvEigene, "der Client schreibt den KV wie heute").toBeGreaterThanOrEqual(5);
    // Kein Nachzug vom Server : die Version zählt nur die Schreibungen des Clients auf state:eventlog.
    expect(z.version).toBeLessThanOrEqual(5);
    expect((await zeilenJeRef("d-")).size, "die Tabellen-Kopie (dual) wie heute").toBe(5);
    // Die Antwort der Tür hat ihre heutige Form : { neu, bereits }, auch bei gleicher id mit anderem Inhalt.
    const r1 = (await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify([{ id: "u1-aus-0001", ts: new Date().toISOString(), domaene: "plan", aktion: "u1_d2", details: { x: 1 } }])]))[0].r;
    const r2 = (await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify([{ id: "u1-aus-0001", ts: new Date().toISOString(), domaene: "plan", aktion: "u1_d2", details: { x: 2 } }])]))[0].r;
    expect(r1).toEqual({ neu: 1, bereits: 0 });
    expect(r2).toEqual({ neu: 0, bereits: 1 });
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:eventlog'"))[0].value).length).toBe(5);
  });

  it("(f) EIN : Querschreiber (Kaskade/Backup-Form, Zähler, Tagestranche, Warteschlange) gehen durch die Tür", async () => {
    await frisch(KARTE_AUS);
    const A = await geraet(0, KARTE_AUS);
    // Warteschlange VOR dem Umschalten : der Eintrag hängt offline im Blob.
    netzAus = true;
    await imGeraet(A, async () => { try { await A.V.logEreignis({ domaene: "plan", aktion: "u1_f_wartet", ref: "f-wartet" }); } catch { /* offline */ } });
    netzAus = false;
    const wartetVorher = imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((k) => familie(k.key || k)).length);
    expect(wartetVorher, "der Blob wartet in der Schlange").toBeGreaterThan(0);
    // Umschalten (Server und Gerät).
    await serverKarte(KARTE_EIN);
    imGeraet(A, () => A.B._readFromFuerBank(KARTE_EIN));
    mess = messNeu();
    const ts = new Date().toISOString();
    await imGeraet(A, async () => {
      await A.S.sSet("state:eventlog", [{ id: "u1-quer-0001", ts, domaene: "planung", aktion: "u1_f_kaskade", ref: "f-kaskade", akteur: "System", rolle: null, details: null, demo: false }]);
      await A.S.sSet("state:eventlog_tag_2026-10-30", [{ id: "u1-quer-0002", ts: "2026-10-30T08:00:00.000Z", domaene: "app", aktion: "u1_f_tag", ref: "f-tag", akteur: "System", rolle: null, details: null, demo: false }]);
      await A.S.sSet("state:eventlog_stand", { anzahl: 0, stand: ts });
      await A.S.sSet("state:eventlog_archiv_stand", { anzahl: 0, stand: ts });
      await A.S.sSet("state:eventlog", []);   // Backup-Reset-Form : nichts wird gelöscht
      await A.S.ausstandSenden();
      await A.V.verlaufNachholen();
    });
    await schlafen(200);
    const tab = await zeilenJeRef("f-");
    const wartetNachher = imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((k) => familie(k.key || k)).length);
    console.log("[U1] (f) " + JSON.stringify({ setFamilie: mess.setFamilie, tab: [...tab.keys()], wartetNachher }));
    expect(mess.setFamilie, "0 KV-Schreibungen der Familie vom Client").toBe(0);
    expect(tab.get("f-kaskade")).toBe(1);
    expect(tab.get("f-tag")).toBe(1);
    expect(tab.get("f-wartet"), "der wartende Blob ist über die Tür angekommen").toBe(1);
    expect(wartetNachher, "die Schlange ist leer").toBe(0);
    const kv = await kvEintraege();
    expect(kv.filter((e) => e.ref === "f-kaskade").length, "die KV-Kopie kommt vom Server").toBe(1);
  });

  it("(g) grep : keine KV-Schreibung an storage.js vorbei, die Tür steht vor sSet und vor dem Nachsenden", () => {
    const wurzel = path.join(process.cwd(), "src");
    const dateien = [];
    const laufen = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__") laufen(p); }
      else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
    } };
    laufen(wurzel);
    const vorbei = [];
    for (const f of dateien) {
      const rel = path.relative(process.cwd(), f);
      if (rel === path.join("src", "lib", "storage.js") || rel === path.join("src", "supabase.js")) continue;
      const zeilen = fs.readFileSync(f, "utf8").split("\n");
      zeilen.forEach((z, i) => {
        const code = z.replace(/\/\/.*$/, "");
        if (/window\.storage\.(set|setTeil|setMitEntfernen|entfernen)\s*\(/.test(code) || /from\(\s*["']app_state["']\s*\)\s*\.\s*(upsert|update|insert|delete)/.test(code)) vorbei.push(`${rel}:${i + 1}`);
      });
    }
    expect(vorbei, "Schreibwege an storage.js vorbei").toEqual([]);
    const storage = fs.readFileSync(path.join(wurzel, "lib", "storage.js"), "utf8");
    const sSetKopf = storage.slice(storage.indexOf("export async function sSet("), storage.indexOf("export async function sSet(") + 1200);
    expect(sSetKopf, "die Tür steht am Anfang von sSet").toMatch(/zeilenTuerZu\(key\)/);
    const senden = storage.slice(storage.indexOf("async function ausstandSendenIntern("), storage.indexOf("async function ausstandSendenIntern(") + 8000);
    expect(senden, "die Tür steht im Nachsenden").toMatch(/zeilenTuerZu\(key\)/);
    const verlauf = fs.readFileSync(path.join(wurzel, "lib", "verlauf.js"), "utf8");
    expect(verlauf, "verlauf.js meldet die Tür an").toMatch(/zeilenTuerSetzen\(/);
  });
});
