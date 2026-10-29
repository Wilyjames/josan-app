// ============================================================
//  29.10.2026 · K4-SCHALTER-VERLAUF — scripts/schalter/verlauf-pruefen.mjs
//  auf PGlite (alle Migrationen), NUR LESEND. Das Skript selbst wird nicht
//  gegen ein Projekt gestartet ; gespielt werden seine reinen Teile.
//   ① Zugang : Exit 2 bei fremder Ref und bei Prod ohne --nur-lesen-prod,
//     Exit 1 ohne Jeton — VOR jedem Netzaufruf (Kindprozess ohne Netz) ;
//   ② Parität in `begin transaction read only` : gleich → GLEICH/0,
//     eine Zeile fehlt → LUECKE/4, eine Zeile doppelt → DOPPELT/4 ;
//   ③ die Messung schreibt nichts (Abdruck app_state/event_log gleich),
//     die Wache weist Schreibungen ab ;
//   ④ Lese-Pfad ohne EXECUTE (wie supabase_read_only_user, #43 6499422185) : die Messung ruft
//     keine Funktion aus public, läuft also ohne 42501.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { PARITAET, pruefen, zugangPruefen, nurLesend, STAGING, PRODUKTION } from "../../../scripts/schalter/verlauf-pruefen.mjs";

let db;
const q = async (sql) => (await db.query(sql)).rows;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const abdruck = async () => q(`select (select coalesce(sum(version), 0)::bigint from public.app_state) v,
  (select count(*)::int from public.app_state) n, (select count(*)::int from public.event_log) e`);
const eintrag = (i) => ({ id: `sv-${i}`, ts: `2026-10-2${i % 9}T08:00:00Z`, domaene: "einsatz", aktion: "test", akteur: "X" });
const kv = (key, liste) => q(`insert into public.app_state (key, value, version) values ('${key}', '${JSON.stringify(liste)}', 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("delete from public.app_state where key like 'state:eventlog%'");
  await kv("state:eventlog", [1, 2, 3].map(eintrag));
  await kv("state:eventlog_archiv", [4, 5].map(eintrag));
  await kv("state:eventlog_tag_2026-10-20", [6].map(eintrag));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-SCHALTER-VERLAUF · verlauf-pruefen (nur lesend)", () => {
  it("① Zugang : Exit 2 / 2 (Prod ohne --nur-lesen-prod) / 1 — vor jedem Netzaufruf", () => {
    expect(zugangPruefen([], {}).exit).toBe(2);
    expect(zugangPruefen(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], {}).exit).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION, "--nur-lesen-prod"], {}).exit).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION, "--nur-lesen-prod"], { SUPABASE_ACCESS_TOKEN: "x" }).ref).toBe(PRODUKTION);
    // echter Prozess, ohne Jeton und mit totem Proxy : Exit-Code kommt vor jedem fetch
    const env = { ...process.env, SUPABASE_ACCESS_TOKEN: "", HTTPS_PROXY: "http://127.0.0.1:9", https_proxy: "http://127.0.0.1:9" };
    const lauf = (a) => spawnSync(process.execPath, ["scripts/schalter/verlauf-pruefen.mjs", ...a], { env, encoding: "utf8", timeout: 20000 }).status;
    expect(lauf(["--ref", PRODUKTION])).toBe(2);
    expect(lauf(["--ref", "abcdefghijklmnopqrst"])).toBe(2);
    expect(lauf(["--ref", STAGING])).toBe(1);
  });

  it("② Parität : vor der Übernahme LUECKE, nach der Übernahme GLEICH (0), eine fehlende Zeile → LUECKE", async () => {
    const vor = await pruefen(lesen);
    expect(vor).toMatchObject({ urteil: "LUECKE", exit: 4 });
    expect(Number(vor.luecke)).toBe(6);
    expect(Number(vor.kv_ids)).toBe(6);
    await q("select public.verlauf_uebernahme_aus_kv(true)");
    const gleich = await pruefen(lesen);
    expect(gleich).toMatchObject({ urteil: "GLEICH", exit: 0 });
    expect(Number(gleich.luecke)).toBe(0);
    expect(Number(gleich.tab_doppelt)).toBe(0);
    expect(Number(gleich.tab_zeilen)).toBe(6);
    expect(gleich.read_from_verlauf).toBeTruthy();
    // eine Zeile kommt nach der Übernahme in den KV (dual-Fenster) → Lücke 1
    await kv("state:eventlog", [1, 2, 3, 7].map(eintrag));
    const luecke = await pruefen(lesen);
    expect(luecke).toMatchObject({ urteil: "LUECKE", exit: 4 });
    expect(Number(luecke.luecke)).toBe(1);
    await q("select public.verlauf_uebernahme_aus_kv(true)");
    expect(await pruefen(lesen)).toMatchObject({ urteil: "GLEICH", exit: 0 });
    expect((await pruefen(lesen)).read_from_zeile).toBeTypeOf("boolean");
  });

  it("② Parität : eine event_log-Zeile gelöscht → LUECKE_GESPERRT (exit 4), Übernahme holt sie NICHT nach", async () => {
    const zeile = (await q(`select * from public.event_log where idempotenz_key = 'verlauf:sv-2'`))[0];
    expect(zeile).toBeTruthy();
    await q(`delete from public.event_log where idempotenz_key = 'verlauf:sv-2'`);
    const r = await pruefen(lesen);
    expect(r).toMatchObject({ urteil: "LUECKE_GESPERRT", exit: 4 });
    expect(Number(r.luecke)).toBe(1);
    expect(Number(r.luecke_gesperrt)).toBe(1);
    const nach = (await q("select public.verlauf_uebernahme_aus_kv(true) r"))[0].r;
    expect(nach.neu, "neu: 0 trotz Lücke").toBe(0);
    expect(await pruefen(lesen)).toMatchObject({ urteil: "LUECKE_GESPERRT", exit: 4 });
    // zurück : die Zeile wieder einsetzen (nur Bank)
    await db.query(`insert into public.event_log (am, typ, domaene, aktion, payload, idempotenz_key, quelle_key)
      values ($1, $2, $3, $4, $5, $6, $7)`, [zeile.am, zeile.typ, zeile.domaene, zeile.aktion, zeile.payload, zeile.idempotenz_key, zeile.quelle_key]);
    expect(await pruefen(lesen)).toMatchObject({ urteil: "GLEICH", exit: 0 });
  });

  it("② Parität : doppelte id im KV zählt, eine doppelte Zeile in event_log → DOPPELT", async () => {
    await kv("state:eventlog_archiv", [4, 5, 1].map(eintrag));
    const r = await pruefen(lesen);
    expect(Number(r.kv_doppelt)).toBe(1);
    expect(r.urteil).toBe("GLEICH");
    await q(`insert into public.event_log (am, typ, domaene, aktion, payload, idempotenz_key, quelle_key)
      select am, typ, domaene, aktion, payload, idempotenz_key || '', quelle_key from public.event_log
       where idempotenz_key = 'verlauf:sv-1' limit 1`).catch(() => null);
    const n = (await q(`select count(*)::int n from public.event_log where idempotenz_key = 'verlauf:sv-1'`))[0].n;
    if (n > 1) {
      const d = await pruefen(lesen);
      expect(d).toMatchObject({ urteil: "DOPPELT", exit: 4 });
      await q(`delete from public.event_log where ctid = (select max(ctid) from public.event_log where idempotenz_key = 'verlauf:sv-1')`);
    } else {
      // event_log hält idempotenz_key eindeutig : Doppel nur über die reine Urteilsfunktion
      const { urteil } = await import("../../../scripts/schalter/verlauf-pruefen.mjs");
      expect(urteil({ luecke: 0, tab_doppelt: 1 })).toEqual({ urteil: "DOPPELT", exit: 4 });
    }
  });

  it("③ keine Schreibzugriffe : Abdruck gleich, Wache weist Schreiben ab", async () => {
    const vorher = await abdruck();
    for (let i = 0; i < 3; i++) await pruefen(lesen);
    expect(await abdruck()).toEqual(vorher);
    expect(() => nurLesend(PARITAET)).not.toThrow();
    // Spion : genau EINE Abfrage geht hinaus, und sie besteht die Wache
    const gesendet = [];
    await pruefen(async (sql) => { gesendet.push(sql); return lesen(sql); });
    expect(gesendet).toHaveLength(1);
    expect(() => nurLesend(gesendet[0])).not.toThrow();
    for (const s of ["update public.app_state set value = '1'", "select public.verlauf_uebernahme_aus_kv(true)", "select 1; delete from public.event_log",
      "insert into public.event_log default values"]) expect(() => nurLesend(s), s).toThrow();
  });

  // 29.10.2026 (K4-SKRIPT-FIX, Koordinator #43 6499422185) : F2 brach auf Staging mit 42501 ab, weil der
  // Read-only-Pfad kein EXECUTE hat. verlauf-pruefen ruft keine eigene Funktion — hier bewiesen : Rolle
  // wie der Lese-Pfad (SELECT, BYPASSRLS), EXECUTE auf alle Funktionen in public entzogen.
  it("④ ohne EXECUTE im Lese-Pfad : Messung läuft ohne 42501, Urteil wie als postgres", async () => {
    await db.exec(`do $x$ begin if not exists (select 1 from pg_roles where rolname = 'verlauf_nur_lesen') then
      create role verlauf_nur_lesen nologin bypassrls; end if; end $x$;
      grant usage on schema public to verlauf_nur_lesen; grant select on all tables in schema public to verlauf_nur_lesen`);
    const ohneRecht = async (sql) => {
      await db.exec("begin; revoke execute on all functions in schema public from public; set local role verlauf_nur_lesen");
      try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
    };
    // das Gestell hat Zähne : eine Funktion aus public scheitert hier wie auf Staging
    await expect(ohneRecht("select public.kv_spiegel_an('verlauf') as a")).rejects.toThrow(/permission denied for function/);
    const ro = await pruefen(ohneRecht);
    const pg = await pruefen(lesen);
    expect(ro).toEqual(pg);
    expect(PARITAET).not.toMatch(/\bpublic\.[a-z_0-9]+\s*\(/i);
  });
});
