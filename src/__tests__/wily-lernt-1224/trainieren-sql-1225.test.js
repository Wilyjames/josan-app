// 20261224022100_wily_trainieren_1225.sql in einer kleinen Welt : lehren (alle / nur für mich), die geschriebene Antwort, was nie hineinkommt, zurück, Umkehr. Alle Namen erfunden.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { lernKern } from "../../lib/assistent/wilyLernt1224.js";
const lies = (p) => fs.readFileSync(`supabase/${p}`, "utf8"), M1 = lies("migrations/20261224013300_wily_lernt_1224.sql"), M2 = lies("migrations/20261224022100_wily_trainieren_1225.sql"), INV = lies("rollback/20261224022100_wily_trainieren_1225_inverse.sql");
const U = { chefin: "00000000-0000-0000-0000-000000000001", lohn: "00000000-0000-0000-0000-000000000002", ma: "00000000-0000-0000-0000-000000000003", weg: "00000000-0000-0000-0000-000000000004", lnb: "00000000-0000-0000-0000-000000000005" };
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (wer, sql, p) => { await db.exec("begin"); try { await q("select set_config('test.uid', $1, true)", [U[wer] || ""]); await db.exec("set local role authenticated"); const r = (await q(sql, p))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return e.code; } };
const lehren = (wer, satz, o = {}) => als(wer, "select public.wily_lernt_lehren($1, $2, $3, $4, $5, $6) r", [satz, o.heisst || null, o.antwort || null, o.ziel || null, o.als || null, o.kreis || "alle"]), lesen = (wer) => als(wer, "select public.wily_lernt_lesen() r"), liste = () => als("chefin", "select public.wily_lernt_liste() r"), zeile = async (s) => (await liste()).find((x) => x.kern === lernKern(s));
const keys = (o) => q("insert into public.app_config values ('read_from', $1) on conflict (key) do update set value = excluded.value", [o]), SATZ = "Wat is mit ⟦P1⟧ ⟦Z1⟧";
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if; if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if; if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if; end $$;
    create schema if not exists auth; create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('test.uid', true), '')::uuid $f$; grant usage on schema auth to public;
    create table public.profiles (id uuid primary key, role text, drole text, droles text[], aktiv boolean); create table public.app_config (key text primary key, value jsonb); create table public.app_state (key text primary key, value text);
    create function public.zwilling_darf_regeln(p uuid) returns boolean language sql stable security definer as $f$ select exists (select 1 from public.profiles x where x.id = p and x.role = 'disposition' and x.drole in ('chefin', 'master') and coalesce(x.aktiv, true)) $f$;`);
  await q("insert into public.profiles values ($1, 'disposition', 'chefin', '{}', true), ($2, 'disposition', 'lohn', '{}', true), ($3, 'mitarbeiter', null, '{}', true), ($4, 'disposition', 'chefin', '{}', false), ($5, 'disposition', 'lnb', '{}', true)", Object.values(U));
  await q("insert into public.app_state values ('app:stammdaten', $1)", [JSON.stringify({ mitarbeiter: [{ id: "m1", name: "Dario Beispielmann" }] })]);
  await db.exec(M1); await db.exec(M2); await db.exec(M2);
}, 120000);
afterAll(async () => { if (db) await db.close(); });
it("Schlüssel aus : die neuen Türen sind zu, das Lesen ist das alte ; die Tabelle des Eigenen liest niemand direkt", async () => {
  await keys({ "josan:wily_lernt_1224": "an" }); expect(await lehren("chefin", SATZ, { heisst: "⇢plan-f1" })).toBe("55000"); expect(await als("ma", "select public.wily_lernt_vergessen('a b') r")).toBe("55000"); expect(await als("chefin", "select count(*) r from public.wily_lernt_eigen")).toBe("42501");
  await keys({ "josan:wily_lernt_1224": "an", "josan:wily_trainieren_1225": "an" }); expect(await lehren("weg", SATZ)).toBe("42501"); expect(await lehren(null, SATZ)).toBe("42501");
});
it("nur « Falsch verstanden? » : gezählt, mit der falschen Klasse, nichts gelernt", async () => {
  expect(await lehren("lohn", SATZ, { als: "pers-f30" })).toEqual({ ok: true, gezaehlt: true }); await lehren("ma", SATZ, { als: "g:fahrzeug" }); expect(await zeile(SATZ)).toMatchObject({ stand: "offen", falsch: 2, falsch_als: "g:fahrzeug", anzahl: 1, profile: ["lohn", "mitarbeiter"] }); expect(await lesen("ma")).toEqual([]);
  await lehren("lohn", SATZ, { als: "'; drop" }); expect((await zeile(SATZ)).falsch).toBe(2);
});
it("ein Profil lehrt für sich : nur es selbst liest es, die Firma bekommt den Vorschlag ; zurück", async () => {
  expect(await lehren("lohn", SATZ, { heisst: "⇢plan-f1", ziel: "plan-f1" })).toEqual({ ok: true, alle: false }); const k = lernKern(SATZ);
  expect(await lesen("lohn")).toEqual([{ kern: k, heisst: "⇢plan-f1", eigen: true }]); expect(await lesen("lnb")).toEqual([]); expect(await zeile(SATZ)).toMatchObject({ stand: "offen", vorschlag: "⇢plan-f1", vorschlag_ziel: "plan-f1", vorschlag_n: 1 });
  await lehren("lnb", SATZ, { heisst: "⇢plan-f1", ziel: "plan-f1" }); expect((await zeile(SATZ)).vorschlag_n).toBe(2); await lehren("ma", SATZ, { heisst: "⇢plan-f2", ziel: "plan-f2" }); expect(await zeile(SATZ)).toMatchObject({ vorschlag: "⇢plan-f1", vorschlag_n: 1 });
  expect(await als("lnb", "select public.wily_lernt_vergessen($1) r", [k])).toEqual({ ok: true }); expect(await lesen("lnb")).toEqual([]); expect((await lesen("lohn")).length).toBe(1);
});
it("die Geschäftsführung lehrt für alle ; das Eigene geht vor ; ihr Zurück nimmt es allen, das Eigene bleibt", async () => {
  const k = lernKern(SATZ); expect(await lehren("chefin", SATZ, { heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?", ziel: "plan-f17" })).toEqual({ ok: true, alle: true }); expect(await lesen("ma")).toEqual([{ kern: k, heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" }, { kern: k, heisst: "⇢plan-f2", eigen: true }]); expect(await lesen("lnb")).toEqual([{ kern: k, heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" }]);
  expect((await als("chefin", "select public.wily_lernt_setzen($1, null, 'offen') r", [k])).ok).toBe(true); expect(await lesen("lnb")).toEqual([]); expect((await lesen("ma"))[0].eigen).toBe(true);
});
it("eine geschriebene Antwort : ohne Zahl, Namen, Gesundheit, Link ; nur das Büro, wenn so gewählt", async () => {
  const nein = async (a) => { const r = await lehren("chefin", "Wer macht die Post", { antwort: a }); return r.ok ? "ok" : `${r.grund}/${r.wo}`; };
  expect(await nein("Ruf im Büro an, Durchwahl 42.")).toBe("zahl/antwort"); expect(await nein("Das macht bei uns immer der liebe nette Kollege aus dem Büro oben, frag bitte Beispielmann danach.")).toBe("name/antwort"); expect(await nein("Schreib dem Büro, wenn du krank bist.")).toBe("gesundheit/antwort"); expect(await nein("Sieh nach unter https://beispiel.test bitte")).toBe("form/antwort"); expect(await nein("Ja")).toBe("form/antwort"); expect(await nein("Kostet zwanzig € im Monat")).toBe("zahl/antwort");
  expect(await lehren("chefin", "Wer macht die Post", { antwort: "Das macht bei uns die Verwaltung,\n jeden Morgen.", heisst: "⇢koo-f20", kreis: "buero" })).toEqual({ ok: true, alle: true }); const k = lernKern("Wer macht die Post");
  expect((await lesen("lohn")).find((x) => x.kern === k)).toEqual({ kern: k, heisst: "⇢koo-f20", antwort: "Das macht bei uns die Verwaltung, jeden Morgen." }); expect((await lesen("ma")).some((x) => x.kern === k)).toBe(false);
  await keys({ "josan:wily_lernt_1224": "an" }); expect(await lesen("lohn")).toEqual([]); await keys({ "josan:wily_lernt_1224": "an", "josan:wily_trainieren_1225": "an" });   // Schlüssel aus : alte Seiten sehen weder Antworten noch Nummern
  expect((await lehren("chefin", SATZ, { heisst: "Wo ist ⟦B1⟧ heute" })).grund).toBe("platz"); expect((await lehren("chefin", SATZ, { heisst: "wat is mit ⟦P1⟧ ⟦Z1⟧?" })).grund).toBe("gleich"); expect((await lehren("lohn", "wo is Beispielmann heute", { heisst: "⇢plan-f1" })).grund).toBe("name");
});
it("höchstens 200 eigene Sätze ; das Konto weg, seine Sätze weg", async () => {
  await q("insert into public.wily_lernt_eigen (konto, kern, satz, heisst, am) select $1, 'alt satz ' || i, 'alt satz', '⇢plan-f1', now() - interval '1 day' from generate_series(1, 230) i", [U.lnb]); await lehren("lnb", SATZ, { heisst: "⇢plan-f1" });
  expect((await q("select count(*)::int n from public.wily_lernt_eigen where konto = $1", [U.lnb]))[0].n).toBe(200); expect((await lesen("lnb")).some((x) => x.kern === lernKern(SATZ))).toBe(true); await q("delete from public.profiles where id = $1", [U.lnb]); expect((await q("select count(*)::int n from public.wily_lernt_eigen where konto = $1", [U.lnb]))[0].n).toBe(0);
});
it("die Umkehr bringt den Stand von gestern : das alte Lehren geht, das Neue ist weg ; zweimal hin und her", async () => {
  await lehren("chefin", SATZ, { heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" }); await db.exec(INV); await db.exec(INV); expect((await q("select to_regclass('public.wily_lernt_eigen') r"))[0].r).toBeNull();
  const l = await liste(); expect(l.find((x) => x.kern === lernKern(SATZ))).toMatchObject({ stand: "gelernt", heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" }); expect(l.find((x) => x.kern === lernKern("Wer macht die Post"))).toMatchObject({ stand: "offen", heisst: null }); expect(Object.keys(l[0])).not.toContain("antwort");
  expect((await als("chefin", "select public.wily_lernt_setzen($1, $2, 'gelernt') r", [lernKern("Wer macht die Post"), "Welche Aufgaben sind offen?"])).ok).toBe(true); await db.exec(M2); await db.exec(M2); expect((await lehren("chefin", "Wer macht die Post", { antwort: "Das macht bei uns die Verwaltung." })).ok).toBe(true);
});
