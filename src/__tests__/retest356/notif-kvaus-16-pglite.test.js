// ============================================================
//  RETEST r356 · notifications:kv = aus (29.10.2026, K3-STORAGE, Koordinator
//  #36 6494173344) — scripts/retest356/notif-kvaus.mjs auf einer PGlite aller
//  Migrationen, 16 echte Konten (RLS wie Staging) :
//   ① Schalter steht anders als die Phase : Exit 3, nichts geschrieben ;
//   ② Phase aus : 16/16 grün ; je Rolle genau die eigene Zeile, glocke_meldungen
//     so weit wie der KV (alle 16 Rollen lesen state:notifv2 → die Büro-Rollen alle 16 ;
//     G39 : die Mitarbeiter-Sitzung nur ihre eine), alles
//     zurückgezogen, state:notifv2 unverändert ; geschrieben nur VT2609 ;
//   ③ Mutationen : eine Schreibung der KV-Kopie → ⑥ rot ; glocke_meldungen, die
//     die Glocken nur in der Tabelle nicht liefert → ④ rot bei allen 16 ;
//   ④ Phase kv (Rückweg) grün, ⑥ entfällt ;
//   ⑤ nurVt2609 und der Läufer : fremde Meldung verweigert, Prod → Exit 2 ;
//   ⑥ ⑦ ohne EXECUTE im Lese-Pfad : „nur als postgres messbar“, kein Exit 1.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { retest, nurVt2609, schalterPasst, testMeldung, ROLLEN, KV_KEY, paritaetLesen, NUR_POSTGRES } from "../../../scripts/retest356/notif-kvaus.mjs";

const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-00000356a${String(i + 1).padStart(3, "0")}`]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setze = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(wert)]);
let zwischendurch = null;   // Mutation : etwas schreibt die KV-Kopie mitten im Lauf
const weltFuer = async (rolle) => ({
  uid: SUB[rolle],
  readFrom: async () => ((await als(rolle, () => q("select value from public.app_config where key = 'read_from'")))[0] || {}).value || {},
  kvVersion: async (key) => { const r = await als(rolle, () => q("select version from public.app_state where key = $1", [key])); return r.length ? { version: Number(r[0].version) } : null; },
  meldungen: (typen) => als(rolle, () => q("select * from public.glocke_meldungen($1::text[])", [typen])),
  senden: async (liste) => { const r = (await als(rolle, () => q("select public.glocke_senden($1::jsonb) r", [JSON.stringify(nurVt2609(liste))])))[0].r; if (zwischendurch) await zwischendurch(); return r; },
  zurueckziehen: async (ids) => (await als(rolle, () => q("select public.glocke_zurueckziehen($1::text[]) r", [ids])))[0].r,
  eigeneZeilen: (ids) => als(rolle, () => q("select quelle_id, zurueckgezogen_am from public.notifications where quelle_id = any($1::text[])", [ids])),
});
const abdruck = async () => ({
  kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
  fremd: (await q("select count(*)::int n from public.notifications where quelle_id is null or quelle_id not like 'VT2609-r356-notif:%'"))[0].n,
  cfg: await q("select key, value from public.app_config order by key"),
});
const paritaet = async () => (await q("select public.glocke_kv_paritaet() r"))[0].r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'r356-nt')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@r356nt.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', 'r356-nt', 'Rolle Probe', true)", [SUB[r], r + "@r356nt.test"]);
    else await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'dispo', $3, true)", [SUB[r], r + "@r356nt.test", r]);
  }
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 807)", [KV_KEY]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Retest r356 · notifications:kv = aus (PGlite, 16 Rollen)", () => {
  it("① Schalter steht anders als die Phase : Exit 3, nichts geschrieben", async () => {
    await setze({ notifications: "tables" });
    const vorher = await abdruck();
    const n0 = (await q("select count(*)::int n from public.notifications"))[0].n;
    const aus = await retest({ phase: "aus", weltFuer, lauf: "e1" });
    expect(aus.exit).toBe(3);
    expect(await abdruck()).toEqual(vorher);
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(n0);
    expect(schalterPasst({ notifications: "kv", "notifications:kv": "aus" }, "aus")).toBe(false);   // kvAus gilt nur unter tables
  });

  it("② Phase aus : 16/16 grün, KV eingefroren, nur VT2609 geschrieben, nichts gelöscht", async () => {
    await setze({ notifications: "tables", "notifications:kv": "aus" });
    const vorher = await abdruck();
    const aus = await retest({ phase: "aus", weltFuer, lauf: "a1", paritaet });
    expect(aus.schritte.filter((s) => !s.ok)).toEqual([]);
    expect(aus.exit).toBe(0);
    expect(Object.values(aus.rollen).every((r) => r.eigen === 1 && r.zurueck && !r.befunde.length)).toBe(true);
    // die KV-Kopie lesen alle 16 Rollen ; die Büro-Rollen sehen alle 16 Meldungen.
    // G39 (le propriétaire 09.11.2026) : die Mitarbeiter-Sitzung sieht in glocke_meldungen genau IHRE Meldung.
    for (const r of ROLLEN) expect(aus.rollen[r], r).toMatchObject({ kv: true, meldungen: r === "mitarbeiter" ? 1 : 16 });
    expect(aus.kv).toEqual({ vorher: 807, nachher: 807 });
    expect(await abdruck()).toEqual(vorher);   // app_state, app_config, keine fremde Meldung
    const z = await q("select count(*)::int n, count(zurueckgezogen_am)::int weg from public.notifications where quelle_id like 'VT2609-r356-notif:a1:%'");
    expect(z).toEqual([{ n: 16, weg: 16 }]);   // stehen geblieben, zurückgezogen
    expect(JSON.stringify(aus)).not.toMatch(/00000000-0000-4000|@r356nt/);   // keine uid, keine E-Mail
  });

  it("③ Mutationen : KV-Kopie geschrieben → ⑥ rot ; glocke_meldungen ohne die Tabellen-Glocken → ④ rot", async () => {
    zwischendurch = () => q("update public.app_state set version = version + 1 where key = $1", [KV_KEY]);
    try {
      const aus = await retest({ phase: "aus", weltFuer, lauf: "m1" });
      expect(aus.exit).toBe(1);
      expect(aus.schritte.filter((s) => !s.ok).map((s) => s.name)).toEqual(["⑥ state:notifv2 eingefroren (gleiche Version)"]);
    } finally { zwischendurch = null; }

    const def = (await q("select pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure) d"))[0].d;
    // die Leser unter kvAus sähen die Glocken nur in der Tabelle nicht (der Fehler vor 3c66147ae)
    await db.exec(def.replace("and n.typ <> 'push_probe'", "and n.typ <> 'push_probe' and n.quelle_id not like 'VT2609-r356-notif:%'"));
    try {
      const aus = await retest({ phase: "aus", weltFuer, lauf: "m2" });
      expect(aus.exit).toBe(1);
      expect(aus.schritte.filter((s) => !s.ok).map((s) => s.name)).toEqual(["④ glocke_meldungen so weit wie der KV"]);
      expect(ROLLEN.every((r) => aus.rollen[r].befunde.some((b) => b.startsWith("④ glocke_meldungen 0/16")))).toBe(true);
    } finally { await db.exec(def); }
  });

  it("④ Phase kv (Rückweg) : grün, die KV-Prüfung entfällt", async () => {
    await setze({ notifications: "tables" });
    const aus = await retest({ phase: "kv", weltFuer, lauf: "k1" });
    expect(aus.exit).toBe(0);
    expect(aus.schritte.map((s) => s.name)).not.toContain("⑥ state:notifv2 eingefroren (gleiche Version)");
    expect((await retest({ phase: "aus", weltFuer, lauf: "k2" })).exit).toBe(3);
  });

  it("⑤ nurVt2609 und der Läufer : fremde Meldung verweigert, Prod und fremde Ref → Exit 2", () => {
    expect(() => nurVt2609([{ ...testMeldung("x", "master", "u"), id: "echt:1" }])).toThrow(/VT2609/);
    expect(() => nurVt2609([{ ...testMeldung("x", "master", "u"), titel: "Echte Meldung" }])).toThrow(/VT2609/);
    expect(nurVt2609([testMeldung("x", "master", "u")])).toHaveLength(1);
    for (const ref of ["uvtruhrykxkvjutbzkup", "irgendwas"]) {
      // mit gesetztem Schlüssel : der Abbruch muss vom Wächter kommen, nicht vom fehlenden Schlüssel (PRÜFER-7 6494726504)
      const r = spawnSync(process.execPath, ["scripts/retest356/notif-kvaus.mjs", "--ref", ref, "--phase", "aus"], { encoding: "utf8", env: { PATH: process.env.PATH, SUPABASE_ANON_KEY: "x" } });
      expect(r.status, ref).toBe(2);
      expect(r.stderr, ref).toMatch(/Erlaubnisliste/);
    }
    const ohne = spawnSync(process.execPath, ["scripts/retest356/notif-kvaus.mjs", "--ref", "sbiwnyrmfroabvnbjslj", "--phase", "aus"], { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(ohne.status).toBe(2);
    expect(ohne.stderr).toMatch(/SUPABASE_ANON_KEY/);
  });

  // 29.10.2026 (K3-TRAIN, Koordinator #36 6496456378) : Staging-Retest brach bei ⑦ mit 42501 ab — der
  // Read-only-Pfad der Management-API hat auf glocke_kv_paritaet() kein EXECUTE (ACL : postgres, service_role).
  it("⑥ ⑦ ohne EXECUTE im Lese-Pfad : „nur als postgres messbar“, kein Exit 1 ; mit Recht gemessen ; fremder Fehler bleibt", async () => {
    await q("do $$ begin if not exists (select 1 from pg_roles where rolname = 'r356_nur_lesen') then create role r356_nur_lesen nologin; end if; end $$");
    const lesenOhneRecht = async (sql) => {
      await db.exec("set role r356_nur_lesen");
      try { return await q(sql); } finally { await db.exec("reset role"); }
    };
    // der Weg von vorher scheitert wirklich am Recht (das ist der Staging-Befund, hier nachgestellt)
    await expect(lesenOhneRecht("select public.glocke_kv_paritaet() as r")).rejects.toThrow(/permission denied/);
    expect(await paritaetLesen(lesenOhneRecht)).toMatchObject({ nurPostgres: true });

    await setze({ notifications: "tables", "notifications:kv": "aus" });
    const aus = await retest({ phase: "aus", weltFuer, lauf: "p1", paritaet: () => paritaetLesen(lesenOhneRecht) });
    expect(aus.exit).toBe(0);
    const s7 = aus.schritte.find((s) => s.name.startsWith("⑦"));
    expect(s7).toMatchObject({ ok: true, uebersprungen: true, name: `⑦ glocke_kv_paritaet : ${NUR_POSTGRES}` });

    // mit Recht (postgres) wird gemessen, wie bisher
    const gemessen = await paritaetLesen((sql) => q(sql));
    expect(gemessen.nurPostgres).toBeUndefined();
    expect(Number(gemessen.unlesbar)).toBe(0);
    // Recht gemeldet, Aufruf trotzdem 42501 → ebenso übersprungen ; jeder andere Fehler bleibt ein Fehler
    const fake = (fehler) => async (sql) => { if (/has_function_privilege/.test(sql)) return [{ darf: true }]; throw new Error(fehler); };
    expect(await paritaetLesen(fake("403 {\"message\":\"ERROR: 42501: permission denied for function glocke_kv_paritaet\"}"))).toMatchObject({ nurPostgres: true });
    await expect(paritaetLesen(fake("500 Zeitüberschreitung"))).rejects.toThrow(/Zeitüberschreitung/);
  });
});
