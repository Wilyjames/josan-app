// ============================================================
//  K3-GPT-S03 · 30.10.2026 (Koordinator #20 6517875601, Punkt 2) — DIE
//  STAGING-PROZEDUR DER SCHREIB-QUITTUNG, AUF DER BANK GEFAHREN.
//  scripts/s03/schreib-quittung-staging.mjs läuft hier unverändert, sein
//  `fetch` spricht ein PostgREST im Kleinen über PGlite mit ALLEN Migrationen
//  (request.headers und request.jwt.claims wie PostgREST sie setzt).
//
//   ① Sperren vor jedem Netz : Prod-Ref → 2, fremde Ref → 2, Konten fehlen → 1 ;
//     --trocken nennt alle Stufen und alle 16 Rollen.
//   ② CORS-Urteil : Supabase-Art (Köpfe gespiegelt oder *) → grün ; die
//     Liste der Edge-Funktionen (ohne x-schreib-intent) → rot, Ausgang 3,
//     KEINE Schreibung danach.
//   ③ der ganze Lauf, 16 Rollen : Quittung je Schreibweg (v1, v2), CAS-Wache,
//     Rechte-Wache (INSERT auf den bestehenden Lohn-Schlüssel : 403 ohne
//     Recht, 409 mit Recht — nie geschrieben, keine Quittung ; keine Rolle
//     fest im Skript), Fremd-Wache, kaputter Kopf, anon, Rückweg ohne Kopf mit
//     Parität → Ausgang 0 ; fremde Schlüssel bleiben unberührt ; ohne den
//     Wache-Schlüssel wird W2 übersprungen, nichts angelegt.
//   ④ ohne Migration 20261030400100 : Vorbedingung rot, Ausgang 6.
//   ⑤ die Schreibung IN PART (Mitarbeiter, app_state_eigen_schreiben) legt
//     mit Kopf ihre Quittung, ohne Kopf keine — Gegenstück zum Client-Fix.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { lauf, plan, corsUrteil, refPruefen, kontenLesen, ROLLEN, STAGING, PRODUKTION, STAGING_APP, KOPF, PREFLIGHT_KOEPFE } from "../../../scripts/s03/schreib-quittung-staging.mjs";
import { baseAufbauen, setzen, eigenAendern, U as MA_U } from "../w4/_ma-schreiben.js";

const S03_MIGRATION = "20261030400100_ext33_s03_schreib_quittung.sql";
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000094${String(i + 1).padStart(5, "0")}`]));
const ENV = { S03_ZIEL_REF: STAGING, SUPABASE_ANON_KEY: "anon-bank",
  ...Object.fromEntries(ROLLEN.flatMap((r) => [[`S03_${r.toUpperCase()}_EMAIL`, `${r}@s03.test`], [`S03_${r.toUpperCase()}_PASSWORT`, "bank"]])) };

async function welt({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'e-s03')`);
  for (const r of ROLLEN) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@s03.test"]);
    if (r === "mitarbeiter") await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'e-s03', 'Rolle Probe')", [SUB[r], r + "@s03.test"]);
    else await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@s03.test", r]);
  }
  return db;
}

/** CORS wie die Supabase-API : die angefragten Köpfe zurück, Origin *. */
const CORS_SUPABASE = (req) => ({ "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
  "access-control-allow-headers": req.get("access-control-request-headers") || "" });
/** CORS wie die Edge-Funktionen des Repos : feste Liste, ohne x-schreib-intent. */
const CORS_EDGE = () => ({ "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type" });

/** PostgREST im Kleinen : nur was das Skript ruft. */
function postgrest(db, { cors = CORS_SUPABASE, log = [] } = {}) {
  const antwort = (status, body, h = {}) => new Response(body == null ? "" : JSON.stringify(body), { status, headers: { "content-type": "application/json", ...h } });
  const fehlerStatus = (e) => (e && e.code === "42501" ? 403 : e && e.code === "23505" ? 409 : 400);
  return async (url, opt = {}) => {
    const u = new URL(url), m = opt.method || "GET";
    const h = new Headers(opt.headers || {});
    log.push(`${m} ${u.pathname}`);
    if (m === "OPTIONS") return new Response(null, { status: 200, headers: cors(h) });
    if (u.pathname === "/auth/v1/token") {
      const { email } = JSON.parse(opt.body);
      const r = ROLLEN.find((x) => `${x}@s03.test` === email);
      return r ? antwort(200, { access_token: "tok:" + r }) : antwort(400, { error: "invalid_grant" });
    }
    const tok = (h.get("authorization") || "").replace(/^Bearer /, "");
    const rolle = tok.startsWith("tok:") ? tok.slice(4) : null;
    const kopf = {}; h.forEach((v, k) => { if (k !== "authorization" && k !== "apikey") kopf[k] = v; });
    const body = opt.body ? JSON.parse(opt.body) : null;
    try {
      await db.exec("begin");
      await db.query("select set_config('request.headers', $1, true)", [JSON.stringify(kopf)]);
      await db.query("select set_config('request.jwt.claims', $1, true)", [rolle ? JSON.stringify({ sub: SUB[rolle], role: "authenticated" }) : JSON.stringify({ role: "anon" })]);
      await db.exec(rolle ? "set local role authenticated" : "set local role anon");
      let r;
      const p = u.pathname, eq = (n) => { const v = u.searchParams.get(n); return v && v.startsWith("eq.") ? decodeURIComponent(v.slice(3)) : null; };
      if (p === "/rest/v1/app_state" && m === "GET") {
        r = antwort(200, (await db.query("select key from public.app_state where key = $1", [eq("key")])).rows);
      } else if (p === "/rest/v1/app_state" && m === "POST") {
        r = antwort(201, (await db.query("insert into public.app_state (key, value, version) values ($1, $2, $3) returning version", [body.key, JSON.stringify(body.value), body.version])).rows);
      } else if (p === "/rest/v1/app_state" && m === "PATCH") {
        r = antwort(200, (await db.query("update public.app_state set value = $1, version = $2 where key = $3 and version = $4 returning version",
          [JSON.stringify(body.value), body.version, eq("key"), Number(eq("version"))])).rows);
      } else if (p === "/rest/v1/rpc/schreib_quittung") {
        r = antwort(200, (await db.query("select public.schreib_quittung($1::uuid) r", [body.p_intent])).rows[0].r);
      } else if (p === "/rest/v1/schreib_quittungen") {
        r = antwort(200, (await db.query("select intent from public.schreib_quittungen")).rows);
      } else r = antwort(404, { message: "unbekannt " + p });
      await db.exec("commit");
      return r;
    } catch (e) {
      await db.exec("rollback");
      return antwort(fehlerStatus(e), { code: e.code, message: String(e.message) });
    }
  };
}

describe("K3-GPT-S03 · ① Sperren vor jedem Netz", () => {
  it("Prod-Ref und fremde Ref → 2, fehlende Konten → 1, ohne einen Aufruf", async () => {
    const log = [];
    const f = postgrest(null, { log });
    expect(refPruefen(PRODUKTION).exit).toBe(2);
    expect((await lauf({ env: { ...ENV, S03_ZIEL_REF: PRODUKTION }, fetch: f, schreiben: true })).exit).toBe(2);
    expect((await lauf({ env: { ...ENV, S03_ZIEL_REF: "abc" }, fetch: f, schreiben: true })).exit).toBe(2);
    const ohne = { ...ENV }; delete ohne.S03_QM_PASSWORT;
    expect(kontenLesen(ohne).fehlt).toEqual(["qm"]);
    expect((await lauf({ env: ohne, fetch: f, schreiben: true })).exit).toBe(1);
    expect(log, "kein Netz").toEqual([]);
  });
  it("ohne --schreiben (schreiben: false) : nur der Plan, kein einziger Aufruf — auch mit allen Angaben", async () => {
    const log = [], zeilen = [];
    const r = await lauf({ env: ENV, fetch: postgrest(null, { log }), log: (z) => zeilen.push(z) });
    expect(r.exit).toBe(0);
    expect(log, "kein fetch, also kein POST/PATCH").toEqual([]);
    expect(zeilen.join("\n")).toContain("nur mit --schreiben");
    expect((await lauf({ env: { ...ENV, S03_ZIEL_REF: PRODUKTION }, fetch: postgrest(null, { log }) })).exit, "Prod-Ref auch im Plan : 2").toBe(2);
    expect(log).toEqual([]);
  });
  it("Plan : alle Stufen, alle 16 Rollen", () => {
    const p = plan().join("\n");
    for (const s of ["V ", "C ", "W1", "W2", "W3", "W4", "A "]) expect(p).toContain(s);
    for (const r of ROLLEN) expect(p).toContain(` ${r} :`);
  });
});

describe("K3-GPT-S03 · ② das CORS-Urteil", () => {
  it("Supabase-Art grün, Edge-Liste rot (der Kopf fehlt), * grün", () => {
    const req = new Headers({ "access-control-request-headers": PREFLIGHT_KOEPFE.join(",") });
    expect(corsUrteil(200, new Headers(CORS_SUPABASE(req)), STAGING_APP).ok).toBe(true);
    const edge = corsUrteil(200, new Headers(CORS_EDGE()), STAGING_APP);
    expect(edge.ok).toBe(false);
    expect(edge.gruende.join(" ")).toContain(KOPF);
    expect(corsUrteil(200, new Headers({ "access-control-allow-origin": STAGING_APP, "access-control-allow-headers": "*" }), STAGING_APP).ok).toBe(true);
    expect(corsUrteil(403, new Headers({ "access-control-allow-headers": "*", "access-control-allow-origin": "*" }), STAGING_APP).ok).toBe(false);
  });
});

describe("K3-GPT-S03 · ③④ der Lauf auf der Bank", () => {
  let db;
  const LOHN = { saetze: { probe: 1 } };
  beforeAll(async () => {
    db = await welt();
    await db.query("insert into public.app_state (key, value, version) values ('state:lohnsaetze', $1, 5)", [JSON.stringify(LOHN)]);
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("② CORS rot → Ausgang 3, keine Schreibung", async () => {
    const log = [];
    const r = await lauf({ env: ENV, fetch: postgrest(db, { cors: CORS_EDGE, log }), lauf: "cors", schreiben: true });
    expect(r.exit).toBe(3);
    expect(log.filter((z) => /^(POST|PATCH) \/rest\/v1\/app_state/.test(z)), "nichts geschrieben").toEqual([]);
  });

  it("③ 16 Rollen : Quittungen, Wachen, Rückweg → Ausgang 0", async () => {
    const r = await lauf({ env: ENV, fetch: postgrest(db), lauf: "bank", schreiben: true });
    const rot = r.bericht.filter((b) => !b.ok);
    expect(rot, JSON.stringify(rot.slice(0, 3))).toEqual([]);
    expect(r.exit).toBe(0);
    const stufe = (s) => r.bericht.filter((b) => b.stufe === s);
    expect(stufe("R")).toHaveLength(32);
    expect(stufe("W1")).toHaveLength(16);
    expect(stufe("W4")).toHaveLength(16);
    expect(stufe("A")).toHaveLength(16);
    expect(stufe("W3")).toHaveLength(16);   // 15 Fremd + anon
    const w2 = stufe("W2");
    expect(w2).toHaveLength(16);
    expect(w2.some((b) => b.text.includes("(Rechte-Wache)")), "mindestens eine Rolle ohne Recht : 403").toBe(true);
    expect(w2.some((b) => b.text.includes("(besteht)")), "mindestens eine Rolle mit Recht : 409").toBe(true);
    const lohn = (await db.query("select value, version from public.app_state where key = 'state:lohnsaetze'")).rows[0];
    expect([JSON.parse(lohn.value), Number(lohn.version)], "der Wache-Schlüssel ist unberührt").toEqual([LOHN, 5]);
    expect((await db.query("select count(*)::int n from public.app_state where key like 'file:s03probe-bank-%'")).rows[0].n, "16 Datei-Zeilen, eine je Rolle").toBe(16);
  }, 120000);

  it("③ Teilmenge ; fremde Schlüssel unberührt ; ohne Wache-Schlüssel wird W2 übersprungen", async () => {
    await db.query("insert into public.app_state (key, value, version) values ('state:tabs', '{\"x\":1}', 7) on conflict (key) do nothing");
    const vor = (await db.query("select value, version from public.app_state where key = 'state:tabs'")).rows[0];
    const r = await lauf({ env: { ...ENV, S03_ROLLEN: "master,mitarbeiter" }, fetch: postgrest(db), lauf: "zwei", schreiben: true });
    expect(r.exit).toBe(0);
    expect((await db.query("select count(*)::int n from public.app_state where key like 'file:s03probe-zwei-%'")).rows[0].n).toBe(2);
    expect((await db.query("select value, version from public.app_state where key = 'state:tabs'")).rows[0]).toEqual(vor);
    const ohne = await lauf({ env: { ...ENV, S03_ROLLEN: "master", S03_WACHE_KEY: "state:lohn_gibt_es_nicht" }, fetch: postgrest(db), lauf: "wache", schreiben: true });
    expect(ohne.exit).toBe(0);
    expect(ohne.bericht.filter((b) => b.stufe === "W2")).toEqual([]);
    expect((await db.query("select count(*)::int n from public.app_state where key = 'state:lohn_gibt_es_nicht'")).rows[0].n, "nichts angelegt").toBe(0);
  }, 60000);
});

describe("K3-GPT-S03 · ④ ohne die Migration", () => {
  it("Vorbedingung rot, Ausgang 6, nichts geschrieben", async () => {
    const db = await welt({ ohne: [S03_MIGRATION] });
    try {
      const log = [];
      const r = await lauf({ env: ENV, fetch: postgrest(db, { log }), lauf: "ohne", schreiben: true });
      expect(r.exit).toBe(6);
      expect(log.filter((z) => /^(POST|PATCH) \/rest\/v1\/app_state/.test(z))).toEqual([]);
    } finally { await db.close(); }
  }, 300000);
});

describe("K3-GPT-S03 · ⑤ die Schreibung in Part (Mitarbeiter)", () => {
  let db;
  beforeAll(async () => {
    db = await baseAufbauen();
    await setzen(db, "state:fuelreq", { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] });
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });
  const quittung = async (intent) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA_U.anna, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return (await db.query("select public.schreib_quittung($1::uuid) r", [intent])).rows[0].r; } finally {
      await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  it("mit Kopf : Quittung mit der neuen Version ; ohne Kopf : keine", async () => {
    const i1 = "7a1c2b9e-3a4d-4e5f-8a7b-0c1d2e3f4a61";
    await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ [KOPF]: i1 })]);
    const r1 = await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-s03", maId: "anna-a", status: "eingereicht" }] }));
    expect(r1, r1.message).toMatchObject({ ok: true });
    const q1 = await quittung(i1);
    expect(q1).toMatchObject({ angekommen: true, key: "state:fuelreq" });
    const v = (await db.query("select version from public.app_state where key = 'state:fuelreq'")).rows[0].version;
    expect(Number(q1.version)).toBe(Number(v));
    const i2 = "7a1c2b9e-3a4d-4e5f-8a7b-0c1d2e3f4a62";
    await db.query("select set_config('request.headers', '', false)");
    const r2 = await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-s03b", maId: "anna-a", status: "eingereicht" }] }));
    expect(r2, r2.message).toMatchObject({ ok: true });
    expect((await quittung(i2)).angekommen).toBe(false);
  });
});
