// Der ganze Weg in der Datenbank (A5, 25.12.2026) : nicht verstanden → wily_lernt_melden → Liste « Das hat Wily nicht verstanden », für vier Profile. Erfundene Namen, darunter « von der … » und « Lang ».
import fs from "node:fs"; import { afterAll, beforeAll, expect, it } from "vitest"; import { PGlite } from "@electric-sql/pglite";
import { lerntMelden, lerntListe, lerntVergessen } from "../../modules/assistent/lernt1224/speicher.js"; import { urteil } from "../../modules/assistent/lernt1224/useWilyLernt.js"; import { nachbarnZeigen } from "../../modules/assistent/kiFluss.js";
const lies = (d, e) => fs.readFileSync(`supabase/${d}/${fs.readdirSync(`supabase/${d}`).find((f) => f.endsWith(e))}`, "utf8"), ALT = lies("migrations", "_wily_lernt_1224.sql"), NEU = lies("migrations", "_wily_lernt_namen_1225.sql"), INV = lies("rollback", "_wily_lernt_namen_1225_inverse.sql");
const P = { chefin: ["disposition", "chefin"], einsatzleiter: ["disposition", "einsatzleiter"], teamleiter: ["disposition", "teamleiter"], mitarbeiter: ["mitarbeiter", null] }, U = Object.fromEntries(Object.keys(P).map((k, i) => [k, `00000000-0000-0000-0000-00000000000${i + 1}`]));
let db; const q = async (s, p) => (await db.query(s, p)).rows, an = () => true, W = { personen: ["Jan von der Probe", "Cleo Lang"], baustellen: ["Testdorf BÜ"], kunden: [] };
const rpc = (wer) => async (name, a) => {
  await db.exec("begin");
  try { await q("select set_config('test.uid', $1, true)", [U[wer]]); await db.exec("set local role authenticated"); const k = Object.keys(a), r = (await q(`select public.${name}(${k.map((x, i) => `${x} => $${i + 1}`).join(", ")}) r`, Object.values(a)))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); throw e; }
};
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if; if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if; if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if; end $$;
    create schema if not exists auth; create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('test.uid', true), '')::uuid $f$; grant usage on schema auth to public;
    create table public.profiles (id uuid primary key, role text, drole text, droles text[], aktiv boolean); create table public.app_config (key text primary key, value jsonb); create table public.app_state (key text primary key, value text);
    create function public.zwilling_darf_regeln(p uuid) returns boolean language sql stable security definer as $f$ select exists (select 1 from public.profiles x where x.id = p and x.role = 'disposition' and x.drole in ('chefin', 'master')) $f$;`);
  for (const [k, [r, d]] of Object.entries(P)) await q("insert into public.profiles values ($1, $2, $3, '{}', true)", [U[k], r, d]);
  await q("insert into public.app_config values ('read_from', $1)", [{ "josan:wily_lernt_1224": "an" }]);
  await q("insert into public.app_state values ('app:stammdaten', $1)", [JSON.stringify({ mitarbeiter: W.personen.map((name, i) => ({ id: `m${i}`, name })) })]);
  await db.exec(ALT);
}, 120000);
afterAll(() => db && db.close());
/** Was die App des Mitarbeiters kennt : die Kollegen stehen nicht darin, darum prüft der Server. */
const OHNE = { personen: [], baustellen: [], kunden: [] };
const SATZ = "wat is los von wegen der krams, wie lang nu";
it("vorher : ein « von der … » in der Firma sperrt den Satz, ohne ein Wort", async () => {
  lerntVergessen(); expect(await lerntMelden(SATZ, OHNE, { an, rpc: rpc("mitarbeiter") })).toEqual({ ok: false, grund: "name" }); expect(await lerntListe({ rpc: rpc("chefin") })).toEqual([]);
});
it.each(Object.keys(P))("nachher, %s : der Satz steht in der Liste", async (wer) => {
  await db.exec(NEU); await db.exec(NEU);
  const kontext = { drole: P[wer][1] }, text = `${SATZ} ${wer}`, f = (await nachbarnZeigen({ q: text, w0: {}, kontext, sprache: "de" })) || { art: "refus", saetze: [{ text: "Diese Frage kenne ich nicht." }] };
  expect(urteil({ id: "a", text, e: { erkannt: true, frage: null }, f })).toBe("offen"); expect(await lerntMelden(text, OHNE, { an, rpc: rpc(wer) })).toEqual({ ok: true });
  expect((await lerntListe({ rpc: rpc("chefin") })).find((x) => x.satz === text)).toMatchObject({ anzahl: 1, profile: [P[wer][1] || "mitarbeiter"], stand: "offen" });
});
it("ein Name bleibt draußen, auch der seltene Teil von « von der Probe » ; nur die Leitung liest die Liste", async () => {
  for (const s of ["wo steckt der probe heute wieder", "is cleo mal da"]) expect(await rpc("mitarbeiter")("wily_lernt_melden", { p_satz: s, p_heisst: null }), s).toEqual({ ok: false, grund: "name" });
  await expect(lerntListe({ rpc: rpc("teamleiter") })).rejects.toMatchObject({ code: "42501" }); expect(await lerntMelden("mach den A-9001 klar von wegen", W, { an, rpc: rpc("teamleiter") })).toEqual({ ok: true });
});
it("die Umkehr bringt das alte Verhalten zurück und lässt sich wieder drehen", async () => {
  const s = { p_satz: "wat is mit der bude", p_heisst: null }; await db.exec(INV); await db.exec(INV); expect((await rpc("chefin")("wily_lernt_melden", s)).grund).toBe("name"); await db.exec(NEU); expect((await rpc("chefin")("wily_lernt_melden", s)).ok).toBe(true);
});
