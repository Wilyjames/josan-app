// ============================================================
//  UMZUG D9 (31.10.2026) — plan:week:* : KEIN BLOB DER WOCHE MEHR ZWISCHEN
//  ZWEI PLANERN. Schalter read_from["schreib_zeile.plan_week"] = "ein"
//  (Standard AUS) ; Tür plan_woche_schreiben_zeile (20261031540300).
//  Harness wie k4/duplikat-zwei-geraete-pglite : zwei Geräte = zwei
//  Modulgraphen (echtes supabase.js, storage.js, planung.js), EINE PGlite mit
//  allen Migrationen, PostgREST-Nachbildung, read_from.planung = tables.
//   (a) EIN, zwei Planer an zwei Kästen derselben Woche → 0 Kollision,
//       0 Verlust, 0 Browser-Schreibung von plan:week, Kopie = Tabellen ;
//   (b) EIN, derselbe Kasten → genau eine benannte Kollision (kasten_geaendert) ;
//   (d) AUS → heute ; KASTEN-01 bleibt ; Tür fehlt → heute.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const GERAET_A = "00000000-0000-4000-8000-0000d9a00001";
const GERAET_B = "00000000-0000-4000-8000-0000d9a00002";
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const klon = (x) => JSON.parse(JSON.stringify(x));
const EIN = { planung: "tables", "schreib_zeile.plan_week": "ein" };
const AUS = { planung: "tables" };

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const P = await import("../../data/repositories/planung.js");
    const W = await import("../../lib/woche.js");
    const M = await import("../../lib/planMerge.js");
    const ST = await import("../../lib/planStand.js");
    return { name, S, BF, P, W, M, ST };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);
async function karte(k) {
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(k)]);
  for (const D of [A, B]) { D.BF._readFromFuerBank(k); D.P._d9PlanFuerBank(); }
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `planer-${n}@d9.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `planer-${n}@d9.test`]);
  }
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "B" ? GERAET_B : GERAET_A), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  A = await geraetLaden("A");
  B = await geraetLaden("B");
  G.latenz = 30;
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

const TITEL = ["Alpha", "Beta", "Gamma", "Delta"];
async function wocheAnlegen(tag, durchDenBildschirm = true) {
  // Absichtlich NICHT über leererTag : kunde/anr/… fehlen (wie eine Woche aus Import, Semis, altem Code)
  const blocks = TITEL.map((t, n) => ({ ...A.W.emptyBlock(), addr: "", rechnr: "", titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `d9-${tag}-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
    pers: [] }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday: tag + "T00:00:00.000Z", blocks }));
  // wie im Betrieb : die Woche ist einmal durch den Bildschirm gegangen (gelesen, normalisiert, geschrieben)
  if (durchDenBildschirm) await im(A, async () => { const w = await A.P.planungRepository.readWeek(tag); w.blocks[3].days[6].uhrzeit = "10:00 - 12:00"; await A.P.planungRepository.writeWeekZusammengefuehrt(tag, w); });
}
const kvSchreibungen = (tag) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && p.key === "plan:week:" + tag);
const kvWoche = async (tag) => { const r = (await G.db.query("select value, version from public.app_state where key = $1", ["plan:week:" + tag])).rows[0]; return r ? { w: A.W.unpackWeek(JSON.parse(r.value)), v: Number(r.version) } : null; };
const uhr = (w, bi) => w.blocks[bi].days[0].uhrzeit;
async function geste(D, tag, bi, wert) {
  return im(D, async () => {
    const w = klon(D.schirm);
    w.blocks[bi].days[0].uhrzeit = wert;
    // der Pfad des Bildschirms (App.jsx, schreibFile → writeWeekZusammengefuehrt)
    try {
      const r = await D.P.planungRepository.writeWeekZusammengefuehrt(tag, w);
      if (r && r.woche) D.schirm = r.woche;
      return r && r.konflikte && r.konflikte.length ? { konflikte: r.konflikte } : "ok";
    } catch (e) { return { code: e.code || e.message, kaesten: e.kaesten || null }; }
  });
}
async function beideOeffnen(tag) { for (const D of [A, B]) D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag)); }

describe("UMZUG D9 · plan:week:* — die Kopie der Woche zieht der Server nach (schreib_zeile.plan_week)", { timeout: 300000 }, () => {
  it("Empreinte : eine Woche aus dem Speicher (Felder fehlen → null im Paket) — gespeichert = gerendert = was der Planer für einen unberührten Kasten zurückschickt", async () => {
    await karte(AUS);
    const tag = "2026-12-07";
    await wocheAnlegen(tag, false);
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: GERAET_A, role: "authenticated" })]);
    const render = (await G.db.query("select public.plan_kasten_hash(b) h from jsonb_array_elements((select (public.plan_woche_lesen($1))->'woche'->'blocks')) b", [tag])).rows.map((r) => r.h);
    await G.db.query("select set_config('request.jwt.claims', '', false)");
    const st = (await G.db.query("select inhalt_hash from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by block_index", [tag])).rows.map((r) => r.inhalt_hash);
    const neu = A.W.packWeek(await im(A, () => A.P.planungRepository.readWeek(tag)));
    const zurueck = [];
    for (const b of neu.blocks) zurueck.push((await G.db.query("select public.plan_kasten_hash($1::jsonb) h", [JSON.stringify(b)])).rows[0].h);
    expect(render, "gerendert = gespeichert").toEqual(st);
    expect(zurueck, "zurückgeschickt (unberührt) = gespeichert").toEqual(st);
  });

  it("FRISCHE WOCHE (ohne Normalisierung vorher) : zwei Planer sofort an zwei Kästen → 0 kasten_geaendert ; derselbe Kasten → genau einer — AUS und EIN", async () => {
    for (const [k, tag, tag2] of [[AUS, "2026-12-14", "2026-12-21"], [EIN, "2026-12-28", "2027-01-04"]]) {
      await karte(k);
      await wocheAnlegen(tag, false);
      await beideOeffnen(tag);
      const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
      expect(erg, JSON.stringify(k)).toEqual(["ok", "ok"]);
      const w = await im(A, () => A.P.planungRepository.readWeek(tag));
      expect([uhr(w, 0), uhr(w, 1), uhr(w, 2)]).toEqual(["06:00 - 15:00", "08:00 - 17:00", "07:00 - 16:00"]);
      await wocheAnlegen(tag2, false);
      await beideOeffnen(tag2);
      const erg2 = await Promise.all([geste(A, tag2, 2, "06:00 - 15:00"), geste(B, tag2, 2, "10:00 - 19:00")]);
      expect(erg2.filter((x) => x === "ok").length, JSON.stringify(k)).toBe(1);
      expect(erg2.find((x) => x !== "ok"), JSON.stringify(k)).toEqual({ code: "kasten_geaendert", kaesten: [2] });
    }
  });

  it("(a0) Basis AUS, dasselbe Szenario (Messung)", async () => {
    await karte(AUS);
    const tag = "2026-10-26";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    process.stdout.write("\n[D9-PLAN] (a0) " + JSON.stringify({ erg, kv: kvSchreibungen(tag).map((p) => p.status), rpc: G.protokoll.filter((p) => p.rpc).map((p) => p.rpc + ":" + p.status) }));
  });

  it("(a) EIN : zwei Planer, zwei Kästen derselben Woche, gleichzeitig → 0 Kollision, 0 Verlust, KEIN Browser-Blob der Woche ; Kopie = Tabellen", async () => {
    await karte(EIN);
    const tag = "2026-11-02";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    process.stdout.write("\n[D9-PLAN] (a) " + JSON.stringify({ erg, rpc: G.protokoll.filter((p) => p.rpc).map((p) => p.rpc + ":" + p.status) }));
    expect(erg).toEqual(["ok", "ok"]);
    expect(kvSchreibungen(tag), "kein Browser schreibt die Woche").toEqual([]);
    expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben_zeile").map((p) => p.status)).toEqual([200, 200]);
    const kv = await kvWoche(tag);
    expect(uhr(kv.w, 0)).toBe("06:00 - 15:00");
    expect(uhr(kv.w, 1), "die Kopie trägt BEIDE Gesten (unter der Sperre der Woche)").toBe("08:00 - 17:00");
    // die Tabellen
    const tab = await im(A, () => A.P.planungRepository.readWeek(tag));
    expect(uhr(tab, 0)).toBe("06:00 - 15:00");
    expect(uhr(tab, 1)).toBe("08:00 - 17:00");
    expect(A.M.gleichwertig(A.ST.ohneStand(tab), A.ST.ohneStand(kv.w)), "Kopie = Tabellen (Parität 0)").toBe(true);
    // weiter arbeiten : die nächste Geste jedes Geräts geht durch, nichts zurückgeschrieben
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    expect(await Promise.all([geste(A, tag, 2, "05:00 - 14:00"), geste(B, tag, 3, "09:00 - 18:00")])).toEqual(["ok", "ok"]);
    const kv2 = await kvWoche(tag);
    expect([0, 1, 2, 3].map((bi) => uhr(kv2.w, bi))).toEqual(["06:00 - 15:00", "08:00 - 17:00", "05:00 - 14:00", "09:00 - 18:00"]);
    expect(kvSchreibungen(tag)).toEqual([]);
  });

  it("(b) EIN : derselbe Kasten → genau EINE benannte Kollision (kasten_geaendert, Kasten 0), der Sieger steht in Tabellen UND Kopie", async () => {
    await karte(EIN);
    const tag = "2026-11-09";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 0, "10:00 - 19:00")]);
    expect(erg.filter((x) => x === "ok").length).toBe(1);
    const v = erg.find((x) => x !== "ok");
    process.stdout.write("\n[D9-PLAN] (b) " + JSON.stringify(erg));
    expect(v.code === "kasten_geaendert" ? v.kaesten : v.konflikte.map((k) => k.bi ?? k.block ?? k.kasten)).toEqual([0]);
    const sieger = erg[0] === "ok" ? "06:00 - 15:00" : "10:00 - 19:00";
    expect(uhr((await kvWoche(tag)).w, 0)).toBe(sieger);
    expect(uhr(await im(A, () => A.P.planungRepository.readWeek(tag)), 0)).toBe(sieger);
  });

  it("(d) AUS (Standard) : wie heute — plan_woche_schreiben, danach die Kopie der Woche vom Browser", async () => {
    await karte(AUS);
    const tag = "2026-11-16";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    expect(await geste(A, tag, 0, "06:00 - 15:00")).toBe("ok");
    expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben_zeile")).toEqual([]);
    expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben").length).toBe(1);
    expect(kvSchreibungen(tag).length, "die Kopie schreibt der Browser").toBeGreaterThanOrEqual(1);
    // der Server, ohne Schalter : keine Kopie
    const r = (await G.db.query("select public.plan_woche_schreiben_zeile('2026-11-16', '{}'::jsonb, null) r").catch((e) => ({ rows: [{ r: { fehler: e.message } }] }))).rows[0].r;
    expect(r.kv === "client" || !!r.fehler).toBe(true);
  });

  it("KASTEN-01 : nach der Server-Kopie liest der Planer die Woche, ohne die Tabellen neu zu schreiben ; eine ÄRMERE Kopie schreibt nie zurück", async () => {
    await karte(EIN);
    const tag = "2026-11-23";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    expect(await geste(A, tag, 1, "07:30 - 16:30")).toBe("ok");
    G.protokoll.length = 0;
    await im(B, () => B.P.planungRepository.readWeek(tag));
    expect(G.protokoll.filter((p) => /plan_woche_schreiben/.test(p.rpc || "")), "Lesen schreibt nicht").toEqual([]);
    // eine ärmere Kopie (ein Kasten fehlt) : die Tabellen bleiben reicher
    const kv = JSON.parse((await G.db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    const arm = klon(kv); arm.blocks = (arm.blocks || []).slice(0, 2);
    await G.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, JSON.stringify(arm)]);
    G.protokoll.length = 0;
    const w = await im(B, () => B.P.planungRepository.readWeek(tag));
    expect(w.blocks.length, "die Tabellen gewinnen").toBe(4);
    expect(G.protokoll.filter((p) => /plan_woche_schreiben/.test(p.rpc || "")), "die ärmere Kopie geht nicht zurück in die Tabellen").toEqual([]);
  });

  it("Tür fehlt (PGRST202) : der heutige Weg, die Geste geht durch", async () => {
    await karte(EIN);
    const tag = "2026-11-30";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    await G.db.exec("alter function public.plan_woche_schreiben_zeile(text, jsonb, jsonb) rename to plan_woche_schreiben_zeile_weg");
    try {
      G.protokoll.length = 0;
      expect(await geste(A, tag, 0, "06:00 - 15:00")).toBe("ok");
      expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben").length).toBe(1);
      expect(kvSchreibungen(tag).length, "Kopie wie heute vom Browser").toBeGreaterThanOrEqual(1);
      expect(uhr((await kvWoche(tag)).w, 0)).toBe("06:00 - 15:00");
    } finally {
      await G.db.exec("alter function public.plan_woche_schreiben_zeile_weg(text, jsonb, jsonb) rename to plan_woche_schreiben_zeile");
    }
  });

  it("Quelltext : planung.js ruft die Kopie nur ohne Server-Kopie, die Zeilen oben bleiben an ihrer Nummer", () => {
    const src = fs.readFileSync("src/data/repositories/planung.js", "utf8").split("\n");
    expect(src[534]).toContain("_d9PlanRpc(supabase, {");
    expect(src[862]).toContain("if (!kvVomServerNehmen(tag)) await kvKopie(tag, gespeichert);");
  });
});
