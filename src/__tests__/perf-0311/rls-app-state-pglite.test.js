// ============================================================
//  PERF 03.11.2026 · DIE RLS VON public.app_state — 20261103120000.
//
//  Eine Basis : alle Migrationen OHNE 20261103120000 (« vorher »), die
//  Urteile werden gemessen ; dann wird 20261103120000 eingespielt
//  (« nachher », zweimal : rejouable) und alles noch einmal gemessen.
//   ① dieselben Urteile : Konten (master, dispo/einsatzleiter, QM,
//     Mitarbeiter, ohne Profil ×2, deaktiviert) × Schlüssel (state:conf2,
//     app:stammdaten, state:verwaltung, file:x, unbekannt, …) — lesbar,
//     schreibbar, die echte SELECT-Policy, aktuelle_rollen, authorize je
//     Katalog-Recht, app_state_ma_sitzung, app_state_matrix_urteil ;
//   ② der Rollen-Merker leckt nicht : zwei Nutzer nacheinander in DERSELBEN
//     Transaktion (request.jwt.claims gewechselt, lokal und Sitzung) und
//     außerhalb einer Transaktion ; derselbe sub mit anderem JWT ; eine
//     Profiländerung / ein Schalter in derselben Transaktion verwirft ihn ;
//   ③ einmal rechnen : rollen_von läuft je Transaktion (je Nutzer) einmal ;
//   ④ Messung vorher/nachher (EXPLAIN ANALYZE der Policy, Zeit je Aufruf).
//  PERF_BERICHT=<datei.json> schreibt die Zahlen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261103120000_perf_rls_app_state.sql";
const BERICHT = process.env.PERF_BERICHT || "";
const uid = (i) => `00000000-0000-4000-8000-0000031103${String(i).padStart(2, "0")}`;
const KONTEN = {
  master:   { sub: uid(1) },
  dispo_el: { sub: uid(2) },
  qm:       { sub: uid(3) },
  ma:       { sub: uid(4) },
  ohne_profil:       { sub: uid(5) },
  ohne_profil_jwtel: { sub: uid(6), user_role: "einsatzleiter" },
  deaktiviert:       { sub: uid(7) },
};
const SCHLUESSEL = ["state:conf2", "app:stammdaten", "state:verwaltung", "file:x", "zz:unbekannt",
  "app:ui", "state:lohnkosten", "state:lohnklaerung", "state:woerterbuch", "state:finanzen",
  "state:lohnsaetze", "state:material", "state:dokumente", "file:dokp-x", "plan:week:KW44",
  "demo:state:conf2", "state:fuelreq", "backup:vor_wiederherstellung:t:1"];
const WERTE = { "state:conf2": [], "app:stammdaten": { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] },
  "state:verwaltung": {}, "file:x": { name: "x.pdf" }, "zz:unbekannt": { a: 1 }, "state:woerterbuch": {} };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const claimsVon = (k) => JSON.stringify({ sub: k.sub, role: "authenticated", ...(k.user_role ? { user_role: k.user_role } : {}) });

/** Unter dem Konto, als authenticated (wie PostgREST). */
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claimsVon(k)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Nur die Claims (interne Funktionen sind den API-Rollen verschlossen). */
async function claims(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claimsVon(k)]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}

async function urteile() {
  const out = {};
  for (const [name, k] of Object.entries(KONTEN)) {
    const api = await als(k, async () => ({
      rollen: (await q("select public.aktuelle_rollen() r"))[0].r,
      lesbar: Object.fromEntries((await q("select k, public.app_state_lesbar(k) v from unnest($1::text[]) k", [SCHLUESSEL])).map((x) => [x.k, x.v])),
      schreibbar: Object.fromEntries((await q("select k, public.app_state_schreibbar(k) v from unnest($1::text[]) k", [SCHLUESSEL])).map((x) => [x.k, x.v])),
      sichtbar: (await q("select key from public.app_state where key = any($1) order by key", [SCHLUESSEL])).map((x) => x.key),
      rechte: (await q("select coalesce(array_agg(recht order by recht) filter (where public.authorize(recht)), '{}') r from public.rechte_katalog"))[0].r,
    }));
    const intern = await claims(k, async () => ({
      ma_sitzung: (await q("select public.app_state_ma_sitzung() v"))[0].v,
      matrix: Object.fromEntries((await q("select k, public.app_state_matrix_urteil(k) v from unnest($1::text[]) k", [SCHLUESSEL])).map((x) => [x.k, x.v])),
    }));
    out[name] = { ...api, ...intern };
  }
  return out;
}

const BATCH = Array.from({ length: 10 }, () => SCHLUESSEL).flat();   // 180 Aufrufe in EINER Anweisung
/** Ein Messdurchgang auf der aktuellen Basis : ms je Aufruf (Anweisung / Anzahl). */
async function messDurchgang() {
  const zeit = async (k, sql, p, n) => als(k, async () => {
    const t0 = performance.now(); await q(sql, p); return (performance.now() - t0) / n;
  });
  const m = {};
  for (const r of ["master", "dispo_el", "qm", "ma"]) {
    m[`schreibbar je Aufruf / ${r}`] = await zeit(KONTEN[r], "select count(*) filter (where public.app_state_schreibbar(k)) from unnest($1::text[]) k", [BATCH], BATCH.length);
    m[`lesbar je Aufruf / ${r}`] = await zeit(KONTEN[r], "select count(*) filter (where public.app_state_lesbar(k)) from unnest($1::text[]) k", [BATCH], BATCH.length);
    m[`authorize je Aufruf / ${r}`] = await zeit(KONTEN[r], "select count(*) filter (where public.authorize(recht)) from public.rechte_katalog", [], KATALOG_N);
    // wie ein PATCH : USING + WITH CHECK in EINER Anweisung — Serverzeit (EXPLAIN ANALYZE, ohne den Weg durch PGlite)
    for (const key of ["state:conf2", "app:stammdaten"])
      m[`PATCH-Policy USING+CHECK ${key} (Serverzeit) / ${r}`] = await als(KONTEN[r], async () => {
        const plan = (await q(`explain (analyze, costs off) select public.app_state_schreibbar('${key}') and public.app_state_schreibbar('${key}')`)).map((x) => x["QUERY PLAN"]);
        return +plan.find((l) => /Execution Time/.test(l)).match(/([\d.]+) ms/)[1];
      });
  }
  const plan = await als(KONTEN.dispo_el, async () =>
    (await q("explain (analyze, costs off, timing on) select key from public.app_state")).map((x) => x["QUERY PLAN"]));
  m["Policy app_lesen (EXPLAIN ANALYZE, select key from app_state) / dispo_el"] = +plan.find((l) => /Execution Time/.test(l)).match(/([\d.]+) ms/)[1];
  return { m, plan };
}
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
/** Abwechselnd vorher/nachher (RUNDEN Paare, nach einem nicht gezählten Durchgang) : Mediane. */
async function messen(runden = 7) {
  const roh = { vorher: [], nachher: [] }, plaene = {};
  for (let i = 0; i <= runden; i++)
    for (const seite of ["vorher", "nachher"]) {
      db = DBS[seite];
      const d = await messDurchgang();
      if (i > 0) roh[seite].push(d.m); else plaene[seite] = d.plan;
    }
  const out = {};
  for (const seite of ["vorher", "nachher"])
    out[seite] = Object.fromEntries(Object.keys(roh[seite][0]).map((k) => [k, +median(roh[seite].map((x) => x[k])).toFixed(3)]));
  db = DBS.nachher;
  return { ...out, plaene };
}

/** Wie oft rollen_von in EINER Transaktion läuft (n Aufrufe von schreibbar). */
async function rollenVonAufrufe(k, n) {
  return claims(k, async () => {
    await db.exec("begin");
    try {
      await db.exec("set local track_functions = 'all'");
      const z = "select coalesce(pg_stat_get_xact_function_calls('public.rollen_von(uuid)'::regprocedure), 0)::int n";
      const a = (await q(z))[0].n;
      for (let i = 0; i < n; i++) await q("select public.app_state_schreibbar($1)", [SCHLUESSEL[i % SCHLUESSEL.length]]);
      return (await q(z))[0].n - a;
    } finally { await db.exec("rollback"); }
  });
}

let VORHER, NACHHER, M, RV_VORHER, RV_NACHHER, KATALOG_N, RP_PLAN;
const DBS = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // 20261223659100 (Leitwerk, alles lesen) greffe sur le corps de 20261223621000, qui n'existe pas dans ce monde (NEU absente) : elle refuse, à raison. Hors du monde ; son propre banc la juge
  for (const f of migrationsListe()) if (f !== NEU && f !== "20261223659100_planspiel_alles_lesen_schluessel_1223.sql") await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [name, k] of Object.entries(KONTEN))
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@perf.test`]);
  const prof = (k, role, drole, extra = "") => q(
    `insert into public.profiles (id, email, role, drole${extra ? ", " + extra : ""}) values ($1, $2, $3, $4${extra ? ", $5, $6" : ""})`,
    [k.sub, `${k.sub}@perf.test`, role, drole, ...(extra ? ["m-1", "Anna Muster"] : [])]);
  await prof(KONTEN.master, "disposition", "master");
  await prof(KONTEN.dispo_el, "disposition", "einsatzleiter");
  await prof(KONTEN.qm, "disposition", "qm");
  await prof(KONTEN.ma, "mitarbeiter", null, "mitarbeiter_id, name");
  await prof(KONTEN.deaktiviert, "disposition", "master");
  await q("update public.profiles set aktiv = false where id = $1", [KONTEN.deaktiviert.sub]);
  for (const [key, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  KATALOG_N = Number((await q("select count(*) n from public.rechte_katalog"))[0].n);
  // dieselbe Basis zweimal : « vorher » bleibt, « nachher » bekommt die Migration (zweimal : rejouable)
  const abbild = await db.dumpDataDir("none");
  DBS.vorher = db;
  DBS.nachher = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild });
  await DBS.nachher.waitReady;
  db = DBS.nachher;
  await spielen(db, NEU);
  await spielen(db, NEU);
  db = DBS.vorher;
  VORHER = await urteile();
  RV_VORHER = await rollenVonAufrufe(KONTEN.dispo_el, 10);
  db = DBS.nachher;
  NACHHER = await urteile();
  RV_NACHHER = await rollenVonAufrufe(KONTEN.dispo_el, 10);
  RP_PLAN = (await q("explain (costs off) select 1 from public.role_permissions rp where rp.permission = 'x' and rp.rolle = any (array['lohn']::public.rolle[])")).map((x) => x["QUERY PLAN"]).join(" | ");
  M = await messen();
  const bericht = { ms_median: { vorher: M.vorher, nachher: M.nachher }, plaene: M.plaene,
    rollen_von_je_10_schreibbar_in_einer_transaktion: { vorher: RV_VORHER, nachher: RV_NACHHER }, role_permissions_plan: RP_PLAN };
  console.log(JSON.stringify(bericht, null, 1));
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(bericht, null, 1));
}, 900000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

describe("PERF 03.11 · ① dieselben Urteile vorher/nachher", () => {
  it("die Welt ist nicht leer (jede Rolle urteilt verschieden)", () => {
    expect(VORHER.master.rollen).toEqual(["administrator"]);
    expect(VORHER.dispo_el.rollen).toEqual(["einsatzleiter"]);
    expect(VORHER.qm.rollen).toEqual(["qualitaetsmanagement"]);
    expect(VORHER.ma.rollen).toEqual(["mitarbeiter"]);
    expect(VORHER.ohne_profil.rollen).toEqual([]);
    expect(VORHER.ohne_profil_jwtel.rollen).toEqual(["einsatzleiter"]);
    expect(VORHER.deaktiviert.rollen).toEqual([]);
    expect(VORHER.master.schreibbar["state:verwaltung"]).toBe(true);
    expect(VORHER.deaktiviert.schreibbar["state:verwaltung"]).toBe(false);
    expect(VORHER.ma.ma_sitzung).toBe(true);
    expect(VORHER.master.ma_sitzung).toBe(false);
    const verschieden = new Set(Object.values(VORHER).map((u) => JSON.stringify(u.schreibbar)));
    expect(verschieden.size).toBeGreaterThan(3);
    expect(VORHER.master.rechte.length).toBeGreaterThan(200);
  });
  for (const konto of Object.keys(KONTEN))
    it(`${konto} : lesbar, schreibbar, Policy, Rollen, authorize, ma_sitzung, matrix — gleich`, () => {
      expect(NACHHER[konto]).toEqual(VORHER[konto]);
    });
});

describe("PERF 03.11 · ② der Rollen-Merker leckt nicht", () => {
  const rollen = async () => (await q("select public.aktuelle_rollen() r"))[0].r;
  const schreibt = async (k) => (await q("select public.app_state_schreibbar($1) v", [k]))[0].v;

  it("zwei Nutzer in DERSELBEN Transaktion (claims lokal gewechselt), hin und zurück", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      const reihe = ["master", "ma", "master", "ohne_profil", "dispo_el", "deaktiviert", "master", "ohne_profil_jwtel"];
      for (const r of reihe) {
        await q("select set_config('request.jwt.claims', $1, true)", [claimsVon(KONTEN[r])]);
        expect(await rollen(), r).toEqual(VORHER[r].rollen);
        expect(await schreibt("state:verwaltung"), r).toBe(VORHER[r].schreibbar["state:verwaltung"]);
        expect(await schreibt("state:conf2"), r).toBe(VORHER[r].schreibbar["state:conf2"]);
      }
      // der Merker gehört dem zuletzt gerechneten Nutzer — und nur ihm
      expect((await q("select current_setting('josan.rollen', true) m"))[0].m).toMatch(/\|\{einsatzleiter\}$/);
    } finally { await db.exec("rollback"); }
  });

  it("zwei Nutzer in derselben Transaktion (claims als Sitzungswert gewechselt)", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      for (const r of ["master", "deaktiviert", "qm", "master"]) {
        await q("select set_config('request.jwt.claims', $1, false)", [claimsVon(KONTEN[r])]);
        expect(await rollen(), r).toEqual(VORHER[r].rollen);
        expect(await schreibt("app:stammdaten"), r).toBe(VORHER[r].schreibbar["app:stammdaten"]);
      }
    } finally { await db.exec("rollback"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  });

  it("außerhalb einer Transaktion : jede Anweisung rechnet für ihren Nutzer, der Merker stirbt mit der Anweisung", async () => {
    await db.exec("set role authenticated");
    try {
      for (const r of ["master", "ma", "master", "ohne_profil", "master"]) {
        await q("select set_config('request.jwt.claims', $1, false)", [claimsVon(KONTEN[r])]);
        expect(await rollen(), r).toEqual(VORHER[r].rollen);
        expect(await schreibt("state:verwaltung"), r).toBe(VORHER[r].schreibbar["state:verwaltung"]);
        expect((await q("select coalesce(current_setting('josan.rollen', true), '') m"))[0].m).toBe("");
      }
    } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  });

  it("derselbe sub, anderer JWT (user_role) : neu gerechnet", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      const sub = KONTEN.ohne_profil.sub;
      for (const [ur, soll] of [[null, []], ["einsatzleiter", ["einsatzleiter"]], ["lohn", ["lohn"]], [null, []]]) {
        await q("select set_config('request.jwt.claims', $1, true)",
          [JSON.stringify({ sub, role: "authenticated", ...(ur ? { user_role: ur } : {}) })]);
        expect(await rollen(), String(ur)).toEqual(soll);
      }
    } finally { await db.exec("rollback"); }
  });

  it("Profil oder Schalter geändert IN derselben Transaktion : der Merker fällt", async () => {
    const ich = (k) => q("select set_config('request.jwt.claims', $1, true)", [claimsVon(k)]);
    const admin = (sql, p) => q("select set_config('request.jwt.claims', '', true)").then(() => q(sql, p));
    const M = KONTEN.master;
    await db.exec("begin");
    try {
      await ich(M);
      expect(await rollen()).toEqual(["administrator"]);
      expect(await schreibt("state:verwaltung")).toBe(true);
      await admin("update public.profiles set aktiv = false where id = $1", [M.sub]);
      await ich(M);
      expect(await rollen()).toEqual([]);
      expect(await schreibt("state:verwaltung")).toBe(false);
      await admin("update public.profiles set aktiv = true, drole = 'einsatzleiter' where id = $1", [M.sub]);
      await ich(M);
      expect(await rollen()).toEqual(["einsatzleiter"]);
      // C14 : der Schalter (app_config) — mit zwei Profilen wirkt er
      await admin("update public.profiles set droles = array['lohn'] where id = $1", [M.sub]);
      await ich(M);
      expect(await rollen()).toEqual(["einsatzleiter", "lohn"]);
      await admin("insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', 'true'::jsonb) on conflict (key) do update set value = excluded.value");
      await ich(M);
      expect(await rollen()).toEqual(["einsatzleiter"]);
      await admin("update public.app_config set value = 'false'::jsonb where key = 'rechte_nur_aktives_profil'");
      await ich(M);
      expect(await rollen()).toEqual(["einsatzleiter", "lohn"]);
      // ein Savepoint, zurückgerollt : Profil UND Merker zurück
      await db.exec("savepoint s");
      await admin("update public.profiles set aktiv = false where id = $1", [M.sub]);
      await ich(M);
      expect(await rollen()).toEqual([]);
      await db.exec("rollback to savepoint s");
      expect(await rollen()).toEqual(["einsatzleiter", "lohn"]);
      await admin("update public.profiles set droles = '{}' where id = $1", [M.sub]);
      await ich(M);
      expect(await rollen()).toEqual(["einsatzleiter"]);
    } finally { await db.exec("rollback"); }
    await claims(M, async () => expect(await rollen()).toEqual(["administrator"]));
  });
});

describe("PERF 03.11 · ③ ④ einmal rechnen, schneller", () => {
  it("rollen_von : je Transaktion einmal (vorher einmal je authorize)", () => {
    expect(RV_VORHER).toBeGreaterThan(10);
    expect(RV_NACHHER).toBe(1);
  });
  it("in der Prod-Welt sind alle fünf Körper ersetzt (kein Notice-Zweig)", async () => {
    const src = async (f) => (await q("select prosrc from pg_proc where oid = to_regprocedure($1)", [f]))[0].prosrc;
    expect(await src("public.aktuelle_rollen()")).toMatch(/'josan\.rollen'/);
    expect(await src("public.authorize(text)")).toMatch(/aktuelle_rollen_enum\(\)/);
    expect(await src("public.app_state_ma_sitzung()")).toMatch(/aktuelle_rollen_enum\(\)/);
    expect(await src("public.app_state_schreibbar(text)")).toMatch(/v_u := public\.app_state_matrix_urteil/);
    expect(await src("public.app_state_lesbar(text)")).toMatch(/else coalesce\(public\.app_state_ma_lese_urteil\(p_key\),\s+public\.app_state_lese_urteil\(p_key\), true\) end/);
  });
  it("role_permissions über den Index (permission, rolle), ohne Cast", () => {
    expect(RP_PLAN).toMatch(/role_permissions_permission_rolle_idx/);
  });
  it("schreibbar, lesbar, authorize : schneller (Median abwechselnder Paare, dieselbe Basis)", () => {
    for (const r of ["master", "dispo_el", "qm"])
      for (const f of ["schreibbar", "lesbar", "authorize"])
        expect(M.nachher[`${f} je Aufruf / ${r}`], `${f} / ${r}`).toBeLessThan(M.vorher[`${f} je Aufruf / ${r}`]);
  });
});
