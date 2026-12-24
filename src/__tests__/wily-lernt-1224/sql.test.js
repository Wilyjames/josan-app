// 20261224013300_wily_lernt_1224.sql in einer kleinen Welt : Rechte, keine Namen, keine Gesundheit, zählen, lernen, zurück. Alle Namen erfunden.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { lernKern, musterVon } from "../../lib/assistent/wilyLernt1224.js";
const MIG = fs.readFileSync("supabase/migrations/20261224013300_wily_lernt_1224.sql", "utf8"), INV = fs.readFileSync("supabase/rollback/20261224013300_wily_lernt_1224_inverse.sql", "utf8");
const U = { chefin: "00000000-0000-0000-0000-000000000001", lohn: "00000000-0000-0000-0000-000000000002", ma: "00000000-0000-0000-0000-000000000003", weg: "00000000-0000-0000-0000-000000000004" };
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (wer, sql, p) => { await db.exec("begin"); try { await q("select set_config('test.uid', $1, true)", [U[wer] || ""]); await db.exec("set local role authenticated"); const r = (await q(sql, p))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return e.code || String(e); } };
const melden = (wer, s, z = null) => als(wer, "select public.wily_lernt_melden($1, $2) r", [s, z]), liste = (wer = "chefin") => als(wer, "select public.wily_lernt_liste() r"), setzen = (wer, k, z, st) => als(wer, "select public.wily_lernt_setzen($1, $2, $3) r", [k, z, st]), lesen = (wer) => als(wer, "select public.wily_lernt_lesen() r");
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if; if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if; if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if; end $$;
    create schema if not exists auth; create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('test.uid', true), '')::uuid $f$; grant usage on schema auth to public;
    create table public.profiles (id uuid primary key, role text, drole text, droles text[], aktiv boolean); create table public.app_config (key text primary key, value jsonb); create table public.app_state (key text primary key, value text);
    create function public.zwilling_darf_regeln(p uuid) returns boolean language sql stable security definer as $f$ select exists (select 1 from public.profiles x where x.id = p and x.role = 'disposition' and x.drole in ('chefin', 'master') and coalesce(x.aktiv, true)) $f$;`);
  await q("insert into public.profiles values ($1, 'disposition', 'chefin', '{}', true), ($2, 'disposition', 'lohn', '{}', true), ($3, 'mitarbeiter', null, '{}', true), ($4, 'disposition', 'chefin', '{}', false)", Object.values(U));
  await q("insert into public.app_state values ('app:stammdaten', $1)", [JSON.stringify({ mitarbeiter: [{ id: "m1", name: "Dario Beispielmann" }], austritte: { m2: { name: "Ida Früherda" } } })]);
  await db.exec(MIG); await db.exec(MIG);
}, 120000);
afterAll(async () => { if (db) await db.close(); });
it("ohne Schlüssel : 55000 überall ; niemand liest die Tabelle direkt", async () => {
  expect([await melden("lohn", "wat is los"), await lesen("ma"), await liste(), await setzen("chefin", "a b", null, "weg")]).toEqual(["55000", "55000", "55000", "55000"]); expect(await als("chefin", "select count(*) r from public.wily_lernt")).toBe("42501");
  await q("insert into public.app_config values ('read_from', $1)", [{ "josan:wily_lernt_1224": "an" }]);
});
it("die Schlüssel des Servers und der App sind gleich", async () => { for (const s of ["Wat is mit ⟦P1⟧ ⟦Z1⟧?", "Größe, Übung & ÄÖÜ  ß!", "Schieb Bus ⟦N1⟧ nach ⟦B12⟧"]) expect((await q("select public.wily_lernt_kern($1) r", [s]))[0].r).toBe(lernKern(s)); });
it("gemeldet, gezählt, ohne Konto ; ein Name, eine Zahl, die Gesundheit bleiben draußen", async () => {
  const s = musterVon("Wat is mit Dario Beispielmann morgen?", { personen: ["Dario Beispielmann"] }).muster; expect(await melden("lohn", s)).toEqual({ ok: true }); expect(await melden("ma", s)).toEqual({ ok: true }); expect(await melden("weg", s)).toBe("42501"); expect(await melden("niemand", s)).toBe("42501");
  const l = await liste(); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ satz: "Wat is mit ⟦P1⟧ ⟦Z1⟧", anzahl: 2, profile: ["lohn", "mitarbeiter"], stand: "offen", heisst: null }); expect(JSON.stringify(l)).not.toContain(U.lohn);
  const nein = async (t) => (await melden("lohn", t)).grund; expect(await nein("wo is beispielmann heute")).toBe("name"); expect(await nein("was macht Früherda jetzt")).toBe("name"); expect(await nein("wer hat Fieber gemeldet")).toBe("gesundheit"); expect(await nein("wer braucht G25 neu")).toBe("zahl"); expect(await nein("liste au scheine")).toBe("gesundheit"); expect(await nein("ruf 0170 an")).toBe("zahl"); expect(await nein("mail a@b.de")).toBe("form"); expect(await nein("hallo")).toBe("form"); expect(await liste()).toHaveLength(1);
});
it("der Vorschlag : zweimal dasselbe zählt, ein anderer verdrängt nur einen schwachen", async () => {
  const s = "Wat is mit ⟦P1⟧ ⟦Z1⟧"; await melden("lohn", s, "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?"); await melden("ma", s, "wo arbeitet ⟦P1⟧ ⟦Z1⟧"); let z = (await liste())[0]; expect([z.vorschlag, z.vorschlag_n, z.anzahl]).toEqual(["Wo arbeitet ⟦P1⟧ ⟦Z1⟧?", 2, 2]);
  await melden("ma", s, "Wer hat ⟦Z1⟧ frei?"); z = (await liste())[0]; expect([z.vorschlag, z.vorschlag_n]).toEqual(["Wo arbeitet ⟦P1⟧ ⟦Z1⟧?", 1]); expect((await melden("ma", s, "wat is mit ⟦P1⟧ ⟦Z1⟧?")).grund).toBe("gleich");
});
it("« das heißt … » : nur Geschäftsführung und Administrator ; danach weiß es jeder, auch das Telefon", async () => {
  const k = lernKern("Wat is mit ⟦P1⟧ ⟦Z1⟧"), ziel = "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?"; expect(await setzen("lohn", k, ziel, "gelernt")).toBe("42501"); expect(await liste("lohn")).toBe("42501"); expect(await lesen("ma")).toEqual([]);
  expect((await setzen("chefin", k, "Wo ist ⟦B1⟧ heute", "gelernt")).grund).toBe("platz"); expect(await setzen("chefin", k, null, "gelernt")).toBe("22023"); expect((await setzen("chefin", k, ziel, "gelernt")).ok).toBe(true); expect(await lesen("ma")).toEqual([{ kern: k, heisst: ziel }]); expect(await lesen("weg")).toBe("42501");
  const z = await setzen("chefin", k, null, "offen"); expect(z.vorher).toEqual({ stand: "gelernt", heisst: ziel }); expect(await lesen("ma")).toEqual([]); await setzen("chefin", k, null, "weg"); expect(await liste()).toEqual([]); expect((await setzen("chefin", "gibt es nicht", null, "weg")).grund).toBe("weg");
});
it("neunzig Tage nicht mehr gesagt : weg ; die Umkehr nimmt alles mit und lässt sich wieder drehen", async () => {
  await q("insert into public.wily_lernt (kern, satz, erst, zuletzt) values ('alt satz', 'alt satz', current_date - 200, current_date - 120)"); await melden("lohn", "neuer satz kommt"); expect((await liste()).map((x) => x.kern)).toEqual(["neuer satz kommt"]);
  await db.exec(INV); expect((await q("select to_regclass('public.wily_lernt') r"))[0].r).toBeNull(); await db.exec(INV); await db.exec(MIG); expect(await liste()).toEqual([]);
});
