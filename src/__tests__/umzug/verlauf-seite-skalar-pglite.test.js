// ============================================================
//  Hotfix r363.7.1 · K1-BAU-VSEITE (31.10.2026) — der Verlauf verträgt
//  Altzeilen, deren details / payload KEIN Objekt sind.
//  Befund (Deploy 22:17Z) : mit read_from["verlauf:kv"] = "aus" antwortete
//  rpc/verlauf_seite in 13 von 15 Rollen HTTP 400, SQLSTATE 22023
//  « cannot delete from scalar » : `(payload -> 'details') - array[…]`
//  (Maske der Beträge, 20261027040600 → 20261031138300) trifft einen
//  jsonb-Skalar (Zahl, Text, true, null).
//   ① jede Rolle, die verlauf_seite ausführen darf (authenticated, 16 Profile),
//     liest ihre Zeilen ohne Fehler : Skalar-, Array- und Objekt-details,
//     payload als Skalar / Array / null ;
//   ② Skalare und Arrays gehen unverändert durch ; ein Objekt verliert die
//     Beträge nur ohne lohn.betraege_lesen (wie vorher) ;
//   ③ Nachbar eventlog_kv_anfuegen (U1 v2, Nachzug bei EIN) : `x - '_neu'`
//     auf einen Skalar der KV-Kopie — kein 22023, kein Eintrag geht verloren ;
//   ④ der ganze Weg bei EIN : verlauf_anhaengen mit Skalaren in state:eventlog ;
//   ⑤ gleiche Signatur, SECURITY DEFINER, gleiche Rechte, role_permissions unverändert.
//  ROT OHNE DIE MIGRATION (VSEITE_OHNE=1) : ① ② ③ ④. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031560300_r3637_verlauf_seite_skalar.sql";
const OHNE = process.env.VSEITE_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000d5e${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const OBJ = { abweichungCent: 100, satzCentProStunde: 2500, stunden: 8 };

// [fall, payload (jsonb-Text oder null), erwartete details (euro), erwartete details (ohne euro)]
const FAELLE = [
  ["zahl", '{"details": 5}', 5, 5],
  ["text", '{"details": "frei"}', "frei", "frei"],
  ["wahr", '{"details": true}', true, true],
  ["jnull", '{"details": null}', null, null],
  // r3638 (R61 A2, #43 6550069938) : der Betrag IM Array ist ohne Recht unsichtbar (vorher als Lücke festgehalten) ; der Text "abweichungCent" ist ein Wert und bleibt.
  ["array", '{"details": [1, "abweichungCent", {"abweichungCent": 7}]}', [1, "abweichungCent", { abweichungCent: 7 }], [1, "abweichungCent", {}]],
  ["objekt", JSON.stringify({ details: OBJ }), OBJ, { stunden: 8 }],
  ["p-zahl", "7", null, null],
  ["p-array", '["a", 1]', null, null],
  ["p-jnull", "null", null, null],
  ["p-sqlnull", null, null, null],
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const rp = async () => (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
const kvAlle = async () => (await q(
  `select x from public.app_state a cross join lateral jsonb_array_elements(a.value::jsonb) x
    where a.key = 'state:eventlog' or a.key like 'state:eventlog\\_tag\\_%'`)).map((z) => z.x);

let rpVorher;
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.vseite@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.vseite@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
    // Altzeilen wie aus der Übernahme / alten Clients : direkt in event_log (Superuser), Akteur = die Rolle.
    for (const [fall, payload] of FAELLE) {
      await db.query(
        `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
         values (now(), 'plan.vs_test', 'plan', 'vs_test', $1, $2, $3, $4, $5::jsonb, false, 'verlauf')`,
        [uid(i), `Test ${r}`, r, `vs-${fall}-${r}`, payload]);
    }
  }
  rpVorher = await rp();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Hotfix r363.7.1 · verlauf_seite verträgt Nicht-Objekte", () => {
  it("① ② jede Rolle liest ihre Zeilen ohne 22023 ; Skalare/Arrays unverändert, Objekte maskiert wie vorher", async () => {
    const rot = [];
    for (const r of ROLLEN) {
      let zeilen; let euro;
      const f = await fehler(() => als(r, async () => {
        euro = (await q("select public.app_state_lese_recht('lohn.betraege_lesen') e"))[0].e;
        zeilen = await q("select ref, details from public.verlauf_seite(p_domaene => 'plan', p_limit => 500) where ref like $1", [`vs-%-${r}`]);
      }));
      if (f) { rot.push(`${r}:${f}`); continue; }
      const nachRef = Object.fromEntries(zeilen.map((z) => [z.ref, z.details]));
      expect(Object.keys(nachRef).length, `${r} sieht seine ${FAELLE.length} Zeilen`).toBe(FAELLE.length);
      for (const [fall, , mitEuro, ohneEuro] of FAELLE)
        expect(nachRef[`vs-${fall}-${r}`], `${r} ${fall}`).toEqual(euro ? mitEuro : ohneEuro);
    }
    expect(rot, "Rollen mit Fehler").toEqual([]);
  }, 300000);

  it("② auch quartal/ohne Domäne und die Seitenweise (p_vor_am) laufen", async () => {
    for (const r of ["einsatzleiter", "teamleiter", "mitarbeiter", "lohn"]) {
      expect(await fehler(() => als(r, () => q("select count(*) from public.verlauf_seite()"))), r).toBeNull();
      expect(await fehler(() => als(r, () => q("select count(*) from public.verlauf_seite(p_domaene => 'quartal')"))), r).toBeNull();
      expect(await fehler(() => als(r, () => q("select count(*) from public.verlauf_seite(p_vor_am => now() + interval '1 day', p_limit => 3)"))), r).toBeNull();
    }
  }, 300000);

  it("③ eventlog_kv_anfuegen : Skalare der KV-Kopie, kein 22023, nichts geht verloren", async () => {
    const alt = [5, "x", null, [1], { id: "vs-alt", ts: "2026-10-01T08:00:00.000Z" }];
    await q("insert into public.app_state (key, value, version, updated_at) values ('state:eventlog', $1, 1, now()) on conflict (key) do update set value = excluded.value", [JSON.stringify(alt)]);
    await q("delete from public.app_state where key like 'state:eventlog\\_tag\\_%'");
    const neu = [{ id: "vs-neu", ts: new Date().toISOString(), aktion: "vs_test" }];
    expect(await fehler(() => q("select public.eventlog_kv_anfuegen($1::jsonb)", [JSON.stringify(neu)]))).toBeNull();
    const alle = await kvAlle();
    for (const x of [5, "x", null, [1]])
      expect(alle.filter((y) => JSON.stringify(y) === JSON.stringify(x)).length, `Altwert ${JSON.stringify(x)} bleibt genau einmal`).toBe(1);
    expect(alle.filter((y) => y && y.id === "vs-alt").length).toBe(1);
    expect(alle.filter((y) => y && y.id === "vs-neu").length).toBe(1);
    expect(JSON.stringify(alle)).not.toMatch(/_neu"/);
  }, 120000);

  it("④ bei EIN (verlauf=dual, schreib_zeile.eventlog=ein, verlauf:kv=aus) : verlauf_anhaengen mit Skalaren im KV", async () => {
    await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ verlauf: "dual", "schreib_zeile.eventlog": "ein", "verlauf:kv": "aus" })]);
    await q("update public.app_state set value = $1 where key = 'state:eventlog'", [JSON.stringify([3, "y", { id: "vs-alt2", ts: "2026-10-02T08:00:00.000Z" }])]);
    const ev = [{ id: "vs-ein-1", ts: new Date().toISOString(), domaene: "plan", aktion: "vs_test", details: 9 }];
    expect(await fehler(() => als("einsatzleiter", () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(ev)])))).toBeNull();
    const alle = await kvAlle();
    expect(alle.filter((y) => y === 3).length).toBe(1);
    expect(alle.filter((y) => y === "y").length).toBe(1);
    expect(alle.filter((y) => y && y.id === "vs-ein-1").length).toBe(1);
    const s = await als("einsatzleiter", () => q("select details from public.verlauf_seite(p_domaene => 'plan') where id = 'vs-ein-1'"));
    expect(s.map((z) => z.details)).toEqual([9]);
    await q("delete from public.app_config where key = 'read_from'");
  }, 120000);

  it("⑤ gleiche Signatur, SECURITY DEFINER, gleiche Rechte ; role_permissions unverändert", async () => {
    const sig = "public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";
    const f = (await q(`select p.prosecdef, p.provolatile, pg_get_function_result(p.oid) r from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
    expect(f.prosecdef).toBe(true);
    expect(f.provolatile).toBe("s");
    expect(f.r).toMatch(/^TABLE\(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text/);
    const recht = async (rolle, fn) => (await q(`select has_function_privilege('${rolle}', '${fn}', 'execute') x`))[0].x;
    expect(await recht("authenticated", sig)).toBe(true);
    expect(await recht("service_role", sig)).toBe(true);
    expect(await recht("anon", sig)).toBe(false);
    for (const fn of ["public.eventlog_kv_anfuegen(jsonb)", "public.eventlog_kv_tranche_anhaengen(text, jsonb)"]) {
      expect(await recht("authenticated", fn), fn).toBe(false);
      expect(await recht("anon", fn), fn).toBe(false);
    }
    expect(await rp()).toBe(rpVorher);
  }, 120000);
});
