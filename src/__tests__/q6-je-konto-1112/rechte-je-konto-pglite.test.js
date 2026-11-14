// ============================================================
//  M2 · 12.11.2026 — Q6 « die Leitung gibt die Baustellen-Adresse EINER
//  Kraftstoff-Person » : Migration 20261113432720, Schalter
//  read_from["rechte.je_konto"] (nur « ein » schaltet ein).
//
//  Welt : alle Migrationen, Seed, 15 Dispo-Konten (w4/_r32.js) + Anna
//  (mitarbeiter) = 16 Profile, Rechte der PRODUKTION
//  (supabase/baseline/rollenrechte-produktion.json), Matrix und Feldprojektion
//  scharf, stammdaten.adresse_nur_recht EIN (wie in Prod seit 428800).
//  Dazu ein zweites Kraftstoff-Konto (der Kollege) und ein drittes, deaktiviertes.
//  Geschrieben wird wie der Client (w4/_ma-schreiben.js aendern).
//
//  A1 AUS : authorize() und hat_recht_fuer() = Fassung der Produktion (wörtlich
//     aus 20261103120000 / 20261028030000, als *_alt) — 16 Profile × ganzer
//     Katalog, MIT einer Zeile für Kraftstoff ; Wert fehlt, « aus », « an ».
//  A2 AUS : Kraftstoff MIT Zeile schreibt die Adresse nicht.
//  E1 EIN : Kraftstoff mit Zeile schreibt die Adresse (PATCH 200).
//  E2 EIN : der Kollege (gleiches Profil, ohne Zeile) wird abgewiesen.
//  E3 EIN : nach beenden oder abgelaufenem bis wieder abgewiesen — die Zeile steht.
//  E4 EIN : ohne rechte.write weder geben noch beenden (42501) ; sich selbst nicht.
//  E5 EIN : Recht außerhalb der Liste → 22023.
//  E6 EIN : deaktiviertes Konto mit Zeile schreibt nicht.
//  E7 EIN : die Zeile reicht nie auf ein anderes Konto desselben Profils.
//  ⑧ anon → 42501 auf beiden RPC (und den anderen neuen Funktionen) ; kein
//     direktes Schreiben ; rejouable ; der GESCHRIEBENE Rollback stellt
//     md5(prosrc) von authorize und hat_recht_fuer exakt wieder her.
//  Rot ohne 420700 (M_ROT=1). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { setzen as setzenIn, lesen as lesenIn, aendern as aendernIn, U } from "../w4/_ma-schreiben.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const ROT = process.env.M_ROT === "1";
const MIG = "20261113432720_m2_rechte_je_konto.sql";
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const PERF_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261103120000_perf_rls_app_state.sql"), "utf8");
const W4_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261028030000_w4_rechte_einheit.sql"), "utf8");
const KEY = "app:stammdaten";
const SCHALTER = "rechte.je_konto";
const RECHT = "baustellen.adresse_bearbeiten";
const MD5_PROD = { authorize: "5a9fd7aa9400bff06463e25a6b610805", hat_recht_fuer: "cb12652b56e5ba20d423c79817ab0a90" };
const ALLE = [...PROFILE, "anna"];   // 15 Dispo-Profile + Mitarbeiter = 16

const SD = () => ({
  firma: "Musterbau", schreibrechte: {}, kunden: ["Kunde A"], chefTel: "49170000",
  mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "1" }], austritte: {},
  baustellenAdr: { "Hbf Musterstadt": "Bahnhofplatz 1, 11111 Musterstadt" },
  baustellenAdrFelder: { "Hbf Musterstadt": { strasse: "Bahnhofplatz 1", plz: "11111", ort: "Musterstadt", land: "Deutschland" } },
});
const nurAdresse = (s) => ({ ...s,
  baustellenAdr: { ...s.baustellenAdr, "Hbf Musterstadt": "Bahnhofplatz 1, 22222 Musterstadt" },
  baustellenAdrFelder: { ...s.baustellenAdrFelder, "Hbf Musterstadt": { ...s.baustellenAdrFelder["Hbf Musterstadt"], plz: "22222" } } });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (v) => setzenIn(db, KEY, v);
const lesen = () => lesenIn(db, KEY);
const aendern = (wer, fn) => aendernIn(db, wer, KEY, fn);
const als = async (wer, fn) => {
  if (wer === null) await db.exec("set role anon");
  else {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
    await db.exec("set role authenticated");
  }
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const code = (p) => p.then(() => "ok", (e) => e.code);
const schalter = async (key, wert) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [key]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [key, wert]);
};
const je = (w) => schalter(SCHALTER, w);
const geben = (wer, konto, recht = RECHT, bis = null, grund = "Test") =>
  als(wer, () => db.query("select public.rechte_je_konto_geben($1, $2, $3, $4) r", [U[konto], recht, bis, grund]));
const beenden = (wer, konto, recht = RECHT) =>
  als(wer, () => db.query("select public.rechte_je_konto_beenden($1, $2) r", [U[konto], recht]));
/** eine Zeile von Hand (Dienst), ohne Wache — für AUS und die Grenzfälle */
const zeileSetzen = (konto, bis = null) => q(`insert into public.rechte_je_konto (konto, recht, gegeben_von, bis, grund) values ($1, $2, $3, $4, 'Bank')
  on conflict (konto, recht) do update set bis = excluded.bis`, [U[konto], RECHT, U.master, bis]);
const zeilen = (konto) => q("select recht, bis from public.rechte_je_konto where konto = $1", [U[konto]]);
const authorize = (wer, recht, fn = "authorize") => als(wer, async () => (await q(`select public.${fn}($1) r`, [recht]))[0].r);
const prosrcMd5 = async (sig) => (await q("select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)", [sig]))[0].m;
/** die Fassung eines Körpers wörtlich aus ihrer Datei, als *_alt */
const altAusDatei = (sql, kopf, ende, name) => {
  const a = sql.indexOf(kopf);
  const e = sql.indexOf(ende, a) + ende.length;
  expect(a, `${name} : Kopf in der Datei`).toBeGreaterThan(0);
  return sql.slice(a, e).replace(`public.${name}(`, `public.${name}_alt(`);
};

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await r32Base({ ohne: ROT ? [MIG] : [] });
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  await schalter("stammdaten.adresse_nur_recht", "ein");   // wie in Prod
  // der Kollege (Kraftstoff, ohne Zeile) und ein deaktiviertes Kraftstoff-Konto
  U.kollege = "00000000-0000-4000-8000-0000000c4c90";
  U.weg = "00000000-0000-4000-8000-0000000c4c91";
  for (const [n, id, aktiv] of [["kollege", U.kollege, true], ["weg", U.weg, false]]) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${n}@q6`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', 'kraftstoff', $3)", [id, `${n}@q6`, aktiv]);
  }
  // die Fassungen der Produktion, wörtlich aus ihren Dateien, als *_alt
  const perfA = PERF_SQL.indexOf("create or replace function public.authorize(p_permission text)");
  const perfE = PERF_SQL.indexOf("$$\n$fn$;", perfA) + 2;
  expect(perfA).toBeGreaterThan(0);
  await db.exec(PERF_SQL.slice(perfA, perfE).replace("public.authorize(", "public.authorize_alt(") + ";");
  await db.exec(altAusDatei(W4_SQL, "create or replace function public.hat_recht_fuer(p_uid uuid, p_recht text)", "$$;", "hat_recht_fuer"));
  await db.exec("grant execute on function public.authorize_alt(text) to authenticated, anon");
  // die *_alt sind die Produktion : gleicher Körper
  for (const [f, s] of [["authorize", "public.authorize_alt(text)"], ["hat_recht_fuer", "public.hat_recht_fuer_alt(uuid, text)"]]) {
    expect(await prosrcMd5(s), `${f}_alt = Prod`).toBe(MD5_PROD[f]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Q6 · rechte.je_konto (20261113432720)", () => {
  it("⓪ Ausgang : Kraftstoff trägt das Recht nicht ; die Gruppe öffnet nur durch das Recht ; je ein Pfropfen", async () => {
    const z = (await q("select rolle::text as r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
    expect(z).not.toContain("kraftstoff");
    expect(await authorize("kraftstoff", RECHT)).toBe(false);
    for (const s of ["public.authorize(text)", "public.hat_recht_fuer(uuid, text)"]) {
      const [r] = await q("select pg_get_functiondef(to_regprocedure($1)) d", [s]);
      expect(r.d.split("/* 420700 je_konto */").length - 1, s).toBe(1);
    }
  });

  it("A1 AUS : authorize und hat_recht_fuer = Produktion, 16 Profile × ganzer Katalog (mit einer Zeile für Kraftstoff)", async () => {
    await zeileSetzen("kraftstoff");
    const katalog = (await q(`select recht r from public.rechte_katalog union select permission from public.role_permissions
                              union select unnest(array['baustellen.adresse_bearbeiten','gibt.es.nicht']) order by 1`)).map((x) => x.r);
    expect(katalog.length).toBeGreaterThan(100);
    for (const w of [null, "aus", "an", "EIN", ""]) {
      await je(w);
      const aus = [];
      for (const d of ALLE) {
        const [neu, alt] = await als(d, async () => [
          (await q("select array_agg(r order by r) a from unnest($1::text[]) r where public.authorize(r)", [katalog]))[0].a || [],
          (await q("select array_agg(r order by r) a from unnest($1::text[]) r where public.authorize_alt(r)", [katalog]))[0].a || []]);
        if (JSON.stringify(neu) !== JSON.stringify(alt)) aus.push(`authorize ${d}`);
        const [fn, fa] = [
          (await q("select array_agg(r order by r) a from unnest($2::text[]) r where public.hat_recht_fuer($1, r)", [U[d], katalog]))[0].a || [],
          (await q("select array_agg(r order by r) a from unnest($2::text[]) r where public.hat_recht_fuer_alt($1, r)", [U[d], katalog]))[0].a || []];
        if (JSON.stringify(fn) !== JSON.stringify(fa)) aus.push(`hat_recht_fuer ${d}`);
      }
      expect(aus, `Wert ${JSON.stringify(w)}`).toEqual([]);
    }
    await je(null);
  }, 300000);

  it("A2 AUS : Kraftstoff MIT Zeile schreibt die Adresse nicht", async () => {
    await je(null);
    await zeileSetzen("kraftstoff");
    await setzen(SD());
    const r = await aendern("kraftstoff", nurAdresse);
    expect(r.ok, r.message).toBe(false);
    expect((await lesen()).value).toEqual(SD());
  });

  it("E1 EIN : Kraftstoff mit Zeile (von rechte.write gegeben) schreibt die Adresse", async () => {
    await je("ein");
    await q("delete from public.rechte_je_konto");   // Bank-Welt : frisch
    const g = await geben("master", "kraftstoff", RECHT, null, "Baustellen-Adressen pflegen");
    expect(g.rows[0].r).toMatchObject({ an: true, recht: RECHT });
    expect(await authorize("kraftstoff", RECHT)).toBe(true);
    expect(await authorize("kraftstoff", RECHT, "hat_recht")).toBe(true);
    expect((await q("select public.hat_recht_fuer($1, $2) r", [U.kraftstoff, RECHT]))[0].r).toBe(true);
    await setzen(SD());
    const r = await aendern("kraftstoff", nurAdresse);
    expect(r, r.message).toMatchObject({ ok: true });
    expect((await lesen()).value).toEqual(nurAdresse(SD()));
    // Journal
    const [ev] = await q("select payload from public.event_log where action = 'rechte.geaendert' and entity = 'rechte_je_konto' order by id desc limit 1").catch(() => [null]);
    if (ev) expect(ev.payload).toMatchObject({ recht: RECHT, an: true });
  });

  it("E2 EIN : der Kollege (Kraftstoff, ohne Zeile) wird abgewiesen", async () => {
    await je("ein");
    await geben("master", "kraftstoff");
    await setzen(SD());
    expect(await authorize("kollege", RECHT)).toBe(false);
    const r = await aendern("kollege", nurAdresse);
    expect(r.ok, r.message).toBe(false);
    expect((await lesen()).value).toEqual(SD());
  });

  it("E3 EIN : nach beenden oder abgelaufenem bis wieder abgewiesen — die Zeile steht", async () => {
    await je("ein");
    await geben("master", "kraftstoff");
    const b = await beenden("master", "kraftstoff");
    expect(b.rows[0].r).toMatchObject({ an: false, beendet: 1 });
    expect(await authorize("kraftstoff", RECHT)).toBe(false);
    await setzen(SD());
    expect((await aendern("kraftstoff", nurAdresse)).ok).toBe(false);
    expect((await lesen()).value).toEqual(SD());
    let z = await zeilen("kraftstoff");
    expect(z).toHaveLength(1);
    expect(z[0].bis).not.toBeNull();
    // bis in der Zukunft : gilt ; bis vorbei : gilt nicht, Zeile bleibt
    await geben("master", "kraftstoff", RECHT, new Date(Date.now() + 3600e3).toISOString());
    expect(await authorize("kraftstoff", RECHT)).toBe(true);
    await zeileSetzen("kraftstoff", new Date(Date.now() - 1000).toISOString());
    expect(await authorize("kraftstoff", RECHT)).toBe(false);
    expect((await aendern("kraftstoff", nurAdresse)).ok).toBe(false);
    z = await zeilen("kraftstoff");
    expect(z).toHaveLength(1);
    // kein DELETE-Weg : keine Schreib-Policy (und in Prod kein Grant) — 42501 oder 0 Zeilen, die Zeile steht
    expect(["42501", "ok"]).toContain(await code(als("master", () => db.query("delete from public.rechte_je_konto"))));
    expect(await zeilen("kraftstoff")).toHaveLength(1);
  });

  it("E4 EIN : ohne rechte.write weder geben noch beenden (42501) ; sich selbst geben geht nicht", async () => {
    await je("ein");
    for (const wer of ALLE.filter((d) => d !== "master")) {
      expect(await code(geben(wer, "kollege")), `${wer} gibt`).toBe("42501");
      expect(await code(beenden(wer, "kraftstoff")), `${wer} beendet`).toBe("42501");
    }
    expect(await code(geben("kraftstoff", "kraftstoff")), "Kraftstoff sich selbst").toBe("42501");
    expect(await code(geben("master", "master")), "Administrator sich selbst").toBe("42501");
    expect(await authorize("kollege", RECHT)).toBe(false);
    // auch nicht direkt in die Tabelle
    for (const wer of ["kraftstoff", "master"]) {
      expect(await code(als(wer, () => db.query("insert into public.rechte_je_konto (konto, recht) values ($1, $2)", [U[wer], RECHT])))).toBe("42501");
      // update : keine Policy → 42501 (ohne Grant, Prod) oder 0 Zeilen (Grant der Bank-Welt) — nichts ändert sich
      const vor = JSON.stringify(await q("select * from public.rechte_je_konto order by konto"));
      expect(["42501", "ok"]).toContain(await code(als(wer, () => db.query("update public.rechte_je_konto set bis = null, grund = 'x'"))));
      expect(JSON.stringify(await q("select * from public.rechte_je_konto order by konto"))).toBe(vor);
    }
    // in Prod : kein Schreib-Grant für authenticated (die Bank-Welt gibt allen Tabellen alles, supabaseTischrechte)
    expect(MIG_SQL).toMatch(/revoke all on public\.rechte_je_konto from public, anon, authenticated;\s*grant select on public\.rechte_je_konto to authenticated;/);
    expect((await q("select count(*)::int n from pg_policies where tablename = 'rechte_je_konto' and cmd <> 'SELECT'"))[0].n).toBe(0);
    // die Geschäftsführung gibt nicht (Entscheid M2 : nur rechte.write)
    expect(await code(geben("chefin", "kraftstoff"))).toBe("42501");
  });

  it("E5 EIN : ein Recht außerhalb der geschlossenen Liste → 22023 (geben und beenden)", async () => {
    await je("ein");
    for (const r of ["rechte.write", "config.write", "schreiben.kraftstoff", "gibt.es.nicht"]) {
      expect(await code(geben("master", "kraftstoff", r)), r).toBe("22023");
      expect(await code(beenden("master", "kraftstoff", r)), r).toBe("22023");
    }
    expect(await code(q("insert into public.rechte_je_konto (konto, recht) values ($1, 'rechte.write')", [U.kollege]))).toBe("23514");
    expect((await q("select public.rechte_je_konto_gebbar() g"))[0].g).toEqual([RECHT]);
  });

  it("E6 EIN : ein deaktiviertes Konto mit Zeile schreibt nicht", async () => {
    await je("ein");
    await geben("master", "weg");
    expect(await zeilen("weg")).toHaveLength(1);
    expect(await authorize("weg", RECHT)).toBe(false);
    expect((await q("select public.hat_recht_fuer($1, $2) r", [U.weg, RECHT]))[0].r).toBe(false);
    await setzen(SD());
    expect((await aendern("weg", nurAdresse)).ok).toBe(false);
    expect((await lesen()).value).toEqual(SD());
  });

  it("E7 EIN : die Zeile eines Kontos reicht nie auf ein anderes Konto desselben Profils", async () => {
    await je("ein");
    await geben("master", "kraftstoff");
    for (const d of ALLE.filter((x) => x !== "kraftstoff").concat(["kollege"])) {
      const [neu, alt] = [await authorize(d, RECHT), await authorize(d, RECHT, "authorize_alt")];
      expect(neu, d).toBe(alt);
    }
    // lesen : das Konto sieht nur seine Zeile, der Kollege nichts, rechte.write alles
    const sieht = async (wer) => (await als(wer, () => q("select konto from public.rechte_je_konto"))).map((x) => x.konto).sort();
    expect(await sieht("kraftstoff")).toEqual([U.kraftstoff]);
    expect(await sieht("kollege")).toEqual([]);
    expect((await sieht("master")).length).toBeGreaterThanOrEqual(2);
    await je(null);
  });

  it("⑧ anon → 42501 auf den beiden RPC und den neuen Funktionen ; anon liest die Tabelle nicht", async () => {
    await je("ein");
    for (const [sql, p] of [
      ["select public.rechte_je_konto_geben($1, $2)", [U.kollege, RECHT]],
      ["select public.rechte_je_konto_beenden($1, $2)", [U.kraftstoff, RECHT]],
      ["select public.rechte_je_konto_an()", []],
      ["select public.rechte_je_konto_gebbar()", []],
      ["select public.rechte_je_konto_gilt_fuer($1, $2)", [U.kraftstoff, RECHT]],
      ["select count(*) from public.rechte_je_konto", []]]) {
      expect(await code(als(null, () => db.query(sql, p))), sql).toBe("42501");
    }
    // gilt_fuer : auch authenticated nicht direkt (nur über authorize)
    expect(await code(als("master", () => db.query("select public.rechte_je_konto_gilt_fuer($1, $2)", [U.kraftstoff, RECHT])))).toBe("42501");
    expect(MIG_SQL).not.toMatch(/grant[^;]*\banon\b/i);
    expect(MIG_SQL).not.toMatch(/create\s+(or\s+replace\s+)?trigger/i);
    expect(MIG_SQL.replace(/^--.*$/gm, "")).not.toMatch(/\bdrop\s+(table|function)\b|\bdelete\s+from\b/i);
    await je(null);
  });

  it("⑩ coût : la liste fermée est une CONSTANTE dans le greffon, testée AVANT l'appel — les autres droits ne paient qu'une comparaison", async () => {
    for (const [s, p] of [["public.authorize(text)", "p_permission"], ["public.hat_recht_fuer(uuid, text)", "p_recht"]]) {
      const [r] = await q("select prosrc from pg_proc where oid = to_regprocedure($1)", [s]);
      const g = r.prosrc.slice(r.prosrc.indexOf("/* 420700 je_konto */"));
      expect(g, s).toMatch(new RegExp(`^/\\* 420700 je_konto \\*/ \\(${p} = 'baustellen\\.adresse_bearbeiten' and public\\.rechte_je_konto_gilt_fuer\\(`));
    }
    // la constante du greffon = la liste du serveur = le check de la table
    expect((await q("select public.rechte_je_konto_gebbar() g"))[0].g).toEqual([RECHT]);
    expect(MIG_SQL).toMatch(/check \(recht in \('baustellen\.adresse_bearbeiten'\)\)/);
  });

  it("⑨ rejouable : ein zweiter Lauf pfropft nicht doppelt ; der GESCHRIEBENE Rollback gibt md5(prosrc) der Produktion zurück", async () => {
    await db.exec(MIG_SQL);
    for (const s of ["public.authorize(text)", "public.hat_recht_fuer(uuid, text)"]) {
      const [r] = await q("select pg_get_functiondef(to_regprocedure($1)) d", [s]);
      expect(r.d.split("/* 420700 je_konto */").length - 1, s).toBe(1);
    }
    const a = MIG_SQL.indexOf("-- ROLLBACK-ANFANG\n"), e = MIG_SQL.indexOf("-- ROLLBACK-ENDE");
    expect(a).toBeGreaterThan(0);
    expect(MIG_SQL.indexOf("-- ROLLBACK-ANFANG"), "der Rollback steht oben").toBeLessThan(MIG_SQL.indexOf("create table"));
    const zurueck = MIG_SQL.slice(a + "-- ROLLBACK-ANFANG\n".length, e).split("\n").map((l) => l.replace(/^-- ?/, "")).join("\n");
    await db.exec(zurueck);
    expect(await prosrcMd5("public.authorize(text)")).toBe(MD5_PROD.authorize);
    expect(await prosrcMd5("public.hat_recht_fuer(uuid, text)")).toBe(MD5_PROD.hat_recht_fuer);
    // Grants unverändert
    const [g] = await q(`select has_function_privilege('authenticated', 'public.authorize(text)', 'execute') a,
                                has_function_privilege('authenticated', 'public.hat_recht_fuer(uuid, text)', 'execute') h`);
    expect(g).toEqual({ a: true, h: false });
    // ohne Pfropfen wirkt die Zeile nicht, auch unter EIN
    await je("ein"); await geben("master", "kraftstoff");
    expect(await authorize("kraftstoff", RECHT)).toBe(false);
    // und wieder hin : derselbe Pfropfen
    await db.exec(MIG_SQL);
    expect(await authorize("kraftstoff", RECHT)).toBe(true);
    await je(null);
    expect(await authorize("kraftstoff", RECHT)).toBe(false);
  });
});
