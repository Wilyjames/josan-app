// JUMEAU-1 (25.12.2026) — 20261224022800 : « Unterwegs », « Feierabend » und « PSA vollständig » schreiben je EINE Zeile ins Verlauf, mit den echten Türen (ma_status_melden, ma_status_nachmelden, app_state). ERFUNDENE DATEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../../__tests__/bugs947/l15/_pglite-dekor.js";
const N = "20261224022800_ma_gesten_journal_1225", W = "02.11-08.11.26", MA1 = "00000000-0000-4000-8000-0000000c6101", MA2 = "00000000-0000-4000-8000-0000000c6102", REF = (b) => `${W}:${b}:5:MA-J1`;
let db; const q = async (s, p) => (await db.query(s, p)).rows, wert = async (s, p) => Object.values((await q(s, p))[0])[0];
const als = async (sub, fn) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]); await db.exec("set role authenticated"); try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const alsServer = async (sub, fn) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]); try { return await fn(); } finally { await q("select set_config('request.jwt.claims', '', false)"); } };
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "zwilling:live_1225": w })]);
const zeilen = () => q("select aktion, domaene, akteur, akteur_name, rolle, ref_text::jsonb ref, nachher, payload -> 'details' details from public.event_log where quelle_key = 'verlauf' and payload ->> 'id' like 'mageste-%' order by id");
const melden = (b, st) => q("select public.ma_status_melden($1, $2)", [REF(b), st]);
const psaq = (o) => q("insert into public.app_state (key, value) values ('state:psaq', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(o)]);
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f); await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-J1', 'Ada Beispiel') returning id"), M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-J2', 'Bo Beispiel') returning id");
  for (const [id, n, m, k] of [[MA1, "j1", M1, "MA-J1"], [MA2, "j2", M2, "MA-J2"]]) { await q(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]); await q(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values ($1, '${n}@beispiel.de', 'mitarbeiter', null, '{}', true, $2, $3)`, [id, k, m]); }
  const w = await wert("insert into public.plan_wochen (tag, monday) values ($1, date '2026-11-02') returning id", [W]), b = await wert("insert into public.baustellen (name) values ('Probebau') returning id");
  for (const i of [0, 1]) { const s = await wert("insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag) values ($1, (now() at time zone 'Europe/Berlin')::date, '00:00', null, 'Tag', 'geplant', $2, $3, 5) returning id", [b, w, i]); await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 0, 'Ada Beispiel', $2)", [s, M1]); }
  await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", ["plan:week:" + W, JSON.stringify({ tag: W, monday: "2026-11-02T00:00:00.000Z", blocks: Array.from({ length: 31 }, () => ({ a: "Probebau", rn: "R1", t: Array(7).fill("Tag"), d: Array(7).fill(["07:00", "Probe"]), p: [Array(7).fill(["150", "Ada Beispiel", "", "", "MA-J1", ""])], m: [] })) })]);   // die Wache des Servers : die eigene Zelle im Plan
}, 300000);
afterAll(async () => { if (db) await db.close(); });
describe(N, () => {
  it("Schlüssel aus : die Geste gilt, keine Zeile", async () => { await schalter("aus"); await als(MA1, () => melden(0, "unterwegs")); expect(await zeilen()).toEqual([]); expect(await wert("select unterwegs_am is not null from public.ma_checkin_status")).toBe(true); });
  it("Vor Ort schreibt hier nichts (steht schon als Check-in da) ; Feierabend : eine Zeile, zweimal getippt immer noch eine", async () => {
    await schalter("an"); await als(MA1, () => melden(0, "vor_ort")); expect(await zeilen()).toEqual([]); await als(MA1, () => melden(0, "feierabend")); await als(MA1, () => melden(0, "feierabend"));
    const z = await zeilen(); expect(z).toHaveLength(1); expect(z[0]).toMatchObject({ aktion: "feierabend_gemeldet", domaene: "durchfuehrung", akteur: MA1, akteur_name: "Ada Beispiel", rolle: "mitarbeiter", ref: { zuweisungRef: REF(0), baustelle: "Probebau" }, details: { mitarbeiterId: "MA-J1" } }); expect(z[0].nachher).toMatch(/^\d\d:\d\d Uhr$/);
  });
  it("ohne Netz nachgemeldet : die Zeile trägt die Uhrzeit der Geste", async () => {
    const am = new Date(Date.now() - 90 * 60000).toISOString(); await als(MA1, () => q("select public.ma_status_nachmelden($1, 'unterwegs', $2::timestamptz)", [REF(1), am])); const z = (await zeilen()).at(-1);
    expect(z.aktion).toBe("unterwegs_gemeldet"); expect(Math.abs(new Date(z.details.am) - new Date(am))).toBeLessThan(1000);
  });
  const K = `${W}_0_5_0`, ts = new Date().toISOString(), ada = { ts, name: "Ada Beispiel" }, psa = async () => (await zeilen()).filter((z) => /^psa_/.test(z.aktion)).map((z) => [z.aktion, z.ref.zuweisungRef]);
  it("PSA vollständig : eine Zeile an der Schicht ; verrutscht die Zeile im Plan : keine ; zurückgenommen : eine", async () => {
    await alsServer(MA1, () => psaq({ [K]: ada })); expect(await psa()).toEqual([["psa_bestaetigt", `${W}:0:5:0`]]);
    await psaq({ [`${W}_1_5_0`]: ada }); expect(await psa()).toHaveLength(1);
    await alsServer(MA1, () => psaq({})); expect((await psa()).at(-1)).toEqual(["psa_bestaetigung_zurueckgenommen", `${W}:1:5:0`]);
  });
  it("der Name eines anderen, eine zurückgespielte Sicherung, ein Schreiben ohne Mensch, ein kaputter Wert : keine Zeile, der Wert steht", async () => {
    const n = (await psa()).length; await alsServer(MA1, () => psaq({ [K]: { ts: "2026-11-02T06:00:00Z", name: "Bo Beispiel" } }));
    await alsServer(MA1, () => psaq(Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${W}_${i}_1_0`, { ts: `2026-11-03T06:${10 + i}:00Z`, name: "Ada Beispiel" }]))));
    await psaq({ [K]: { ...ada, ts: "2026-11-04T06:00:00Z" } }); expect(await psa()).toHaveLength(n); expect(Object.keys(JSON.parse(await wert("select value from public.app_state where key = 'state:psaq'")))).toEqual([K]);
  });
  it("das Journal fällt aus : Feierabend und PSA stehen trotzdem", async () => {
    await db.exec("alter function public.ma_geste_journal(text, text, jsonb, jsonb, timestamptz) rename to weg_1225"); await als(MA1, () => melden(1, "vor_ort")); await als(MA1, () => melden(1, "feierabend")); await alsServer(MA1, () => psaq({ [K]: { ...ada, ts: "2026-11-05T06:00:00Z" } }));
    expect(await wert("select feierabend_am is not null from public.ma_checkin_status where zuweisung_ref = $1", [REF(1)])).toBe(true); expect(await wert("select value from public.app_state where key = 'state:psaq'")).toMatch(/11-05/); await db.exec("alter function public.weg_1225(text, text, jsonb, jsonb, timestamptz) rename to ma_geste_journal");
  });
  it("niemand ruft die Schreiber selbst ; Inverse zweimal, dann noch einmal hin", async () => {
    for (const f of ["ma_geste_journal(text, text, jsonb, jsonb, timestamptz)", "ma_status_journal()", "psaq_journal()"]) expect(await wert(`select has_function_privilege('authenticated', 'public.${f}', 'execute')`)).toBe(false);
    const da = () => wert("select count(*)::int from pg_trigger where tgname in ('trg_97_ma_status_journal', 'trg_97_psaq_journal') and not tgisinternal"), n = (await zeilen()).length;
    for (let i = 0; i < 2; i++) await db.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); expect(await da()).toBe(0); expect(await zeilen()).toHaveLength(n); for (let i = 0; i < 2; i++) await db.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); expect(await da()).toBe(2);
  });
});
