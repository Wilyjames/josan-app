// ============================================================
//  Dublette rbz4cl6 (décision du Inhaber, 27.10.2026) — le script
//  supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs,
//  joué sur PGlite avec la forme mesurée en Production (noms de banc) :
//   ① trockenlauf : cible trouvée par le nom, 3 clés KV, comptes des deux côtés ;
//   ② --erwartet faux → rien ; une autre table qui cite la Dublette → rien ;
//   ③ écriture : KV réécrit (plan, pièces, cloches, maFunktionen fusionnée),
//     historique intact, fonctions unies, cible active, Dublette inactive,
//     compte utilisé sur la cible, compte jamais utilisé détaché ; second
//     passage refusé ;
//   ④ retour : tout revient, sauf une clé réécrite depuis (nommée, laissée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as Z from "../../../supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const U = (n) => `00000000-0000-4000-8000-00000000d${String(n).padStart(3, "0")}`;
const ZIEL = "probe-ziel-slug";
const kvWert = async (k) => JSON.parse((await eins("select value from public.app_state where key = $1", [k])).value);
const setKv = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 7)
                           on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(v)]);
const lage = async () => (await eins(Z.trockenSql())).lage;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("alter table auth.users add column if not exists last_sign_in_at timestamptz");
  await q(`insert into public.mitarbeiter (name, source_key, aktiv, funktionen) values
           ('Probe Doppel', $1, false, '{"250 BAE"}'), ('Probe  doppel', 'rbz4cl6', true, '{"200 HELFER","250 BAE"}'),
           ('Probe Andere', 'probe-andere', true, '{}')`, [ZIEL]);
  await setKv("app:stammdaten", { mitarbeiter: [{ id: ZIEL, name: "Probe Doppel", funktionen: ["250 BAE"], tel: "1" },
    { id: "probe-andere", name: "Probe Andere" }], austritte: {} });
  await setKv("plan:week:19.10-25.10.26", { blocks: [{ pers: [["200 HELFER", "Probe Doppel", "rbz4cl6", "", "X", "rbz4cl6"]] }] });
  await setKv("state:verwaltung", { maFunktionen: { rbz4cl6: ["200 HELFER", "250 BAE"], [ZIEL]: ["250 BAE"] },
    maDokumente: [{ id: "d1", mitarbeiterId: "rbz4cl6" }, { id: "d2", mitarbeiterId: ZIEL }] });
  await setKv("state:notifv2", [{ id: "n1", an: "ma:rbz4cl6", titel: "t" }, { id: "n2", an: "ma:rbz4cl6x", titel: "u" }]);
  await setKv("state:eventlog_tag_2026-10-20", [{ ref: "rbz4cl6" }]);
  for (const [n, ref, login] of [[1, "rbz4cl6", true], [2, ZIEL, false]]) {
    await q("insert into auth.users (id, email, last_sign_in_at) values ($1, $2, $3)", [U(n), `dz${n}@test`, login ? new Date().toISOString() : null]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, 'mitarbeiter', 'mitarbeiter', $3)", [U(n), `dz${n}@test`, ref]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dublette rbz4cl6 · fusion", () => {
  it("① trockenlauf", async () => {
    const l = await lage();
    expect(l).toMatchObject({ dublette_da: 1, ziel_fichen: 1, ziel_zeilen: 1, ziel_id: ZIEL, kv_schluessel: 3,
      tief_verschachtelt: 0, konflikte: [], schon_gelaufen: false });
    expect(l.kv.map((k) => k.key)).toEqual(["plan:week:19.10-25.10.26", "state:notifv2", "state:verwaltung"]);
    expect(l.konten.map((k) => [k.seite, k.genutzt])).toEqual([["dublette", true], ["ziel", false]]);
    expect(await q(Z.fremdZaehlenSql(l.fremde_spalten))).toEqual([]);
  });

  it("② --erwartet faux, ou une citation dans une autre table : rien", async () => {
    expect(await fehler(db.exec(Z.anwendenSql({ erwartet: 2 })))).toMatch(/trockenlauf en comptait 2/);
    const ma = (await eins("select id from public.mitarbeiter where source_key = 'rbz4cl6'")).id;
    await db.exec("create table public.dz_probe (wer uuid references public.mitarbeiter (id))");
    await q("insert into public.dz_probe (wer) values ($1)", [ma]);
    expect(await fehler(db.exec(Z.anwendenSql({ erwartet: 3 })))).toMatch(/dz_probe\.wer cite encore/);
    await db.exec("drop table public.dz_probe");
    expect((await eins(`select to_regclass('${Z.SICHERUNG}') t`)).t).toBeNull();
  });

  it("③ écriture", async () => {
    await db.exec(Z.anwendenSql({ erwartet: 3 }));
    const plan = await kvWert("plan:week:19.10-25.10.26");
    expect(JSON.stringify(plan)).not.toContain("rbz4cl6");
    expect(plan.blocks[0].pers[0]).toEqual(["200 HELFER", "Probe Doppel", ZIEL, "", "X", ZIEL]);
    const vw = await kvWert("state:verwaltung");
    expect(vw.maFunktionen).toEqual({ [ZIEL]: ["250 BAE", "200 HELFER"] });
    expect(vw.maDokumente.map((d) => d.mitarbeiterId)).toEqual([ZIEL, ZIEL]);
    expect((await kvWert("state:notifv2")).map((n) => n.an)).toEqual([`ma:${ZIEL}`, "ma:rbz4cl6x"]);
    expect(await kvWert("state:eventlog_tag_2026-10-20")).toEqual([{ ref: "rbz4cl6" }]);
    const sd = await kvWert("app:stammdaten");
    expect(sd.mitarbeiter[0]).toMatchObject({ id: ZIEL, funktionen: ["250 BAE", "200 HELFER"], tel: "1" });
    const zm = await eins("select id, aktiv, funktionen from public.mitarbeiter where source_key = $1", [ZIEL]);
    expect(zm).toMatchObject({ aktiv: true, funktionen: ["250 BAE", "200 HELFER"] });
    expect((await eins("select aktiv, deleted_at from public.mitarbeiter where source_key = 'rbz4cl6'"))).toEqual({ aktiv: false, deleted_at: null });
    expect(await eins("select mitarbeiter_id, mitarbeiter_uuid from public.profiles where id = $1", [U(1)])).toEqual({ mitarbeiter_id: ZIEL, mitarbeiter_uuid: zm.id });
    expect((await eins("select mitarbeiter_uuid from public.profiles where id = $1", [U(2)])).mitarbeiter_uuid).toBeNull();
    expect((await eins("select count(*)::int n from public.event_log where quelle_key = $1", [Z.QUELLE_KEY])).n).toBe(1);
    expect(await fehler(db.exec(Z.anwendenSql({ erwartet: 0 })))).toMatch(/déjà passée/);
  });

  it("④ retour, une clé réécrite depuis est laissée", async () => {
    await q("update public.app_state set value = '[]', version = version + 1 where key = 'state:notifv2'");
    await db.exec(Z.ROLLBACK_SQL);
    expect(JSON.stringify(await kvWert("plan:week:19.10-25.10.26"))).toContain("rbz4cl6");
    expect((await kvWert("state:verwaltung")).maFunktionen.rbz4cl6).toEqual(["200 HELFER", "250 BAE"]);
    expect(await kvWert("state:notifv2")).toEqual([]);
    expect((await kvWert("app:stammdaten")).mitarbeiter[0].funktionen).toEqual(["250 BAE"]);
    expect((await eins("select aktiv from public.mitarbeiter where source_key = 'rbz4cl6'")).aktiv).toBe(true);
    expect((await eins("select aktiv from public.mitarbeiter where source_key = $1", [ZIEL])).aktiv).toBe(false);
    expect((await eins("select mitarbeiter_id from public.profiles where id = $1", [U(1)])).mitarbeiter_id).toBe("rbz4cl6");
    expect((await eins(`select to_regclass('${Z.SICHERUNG}') t`)).t).toBeNull();
  });
});
