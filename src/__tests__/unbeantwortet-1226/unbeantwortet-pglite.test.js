// MA-TELEFON (26.12.2026) · 20261226010900 (PGlite, arbre entier, comptes inventés) : « Unbeantwortet: Dokument läuft ab » sonne à l'Einsatzleitung, une fois par personne ;
//  Geschäftsführung, Administrator ou Einsatzleitung en deuxième profil lisent les départs des événements ; les autres restent dehors ; corps vivant gardé ; l'inverse rend les corps.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const N = "20261226010900_unbeantwortet_einsatzleitung_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const uid = (i) => `00000000-0000-4000-8000-0000122609${String(i).padStart(2, "0")}`, PAPIER = (i) => `00000000-0000-4000-8000-0000122610${String(i).padStart(2, "0")}`;
const WAHL = uid(1), ZWEIT = uid(2), AUS = uid(3), TESTKONTO = uid(4), EL = KONTEN.einsatzleiter.sub;
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (wer, s, p) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer, role: "authenticated" })]); await db.exec("set role authenticated");
  try { return (await q(s, p))[0].r; } catch (e) { return e.code; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };
const profil = (id, drole, droles = []) => q("update public.profiles set drole = $2, droles = $3 where id = $1", [id, drole, droles]);
const traeger = async (p, ...konten) => { await db.exec("delete from public.zwilling_profil_traeger"); for (const k of konten) await q("insert into public.zwilling_profil_traeger (profil, konto) values ($1, $2)", [p, k]); };
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const sagen = async (n) => { await q("delete from public.notifications where typ = 'erinnerung_offen'"); await q("select public.dok_eskalation_sagen_1224($1::uuid[], '[]'::jsonb)", [Array.from({ length: n }, (_, i) => PAPIER(i))]);
  return q("select empfaenger_id e, titel, text, prioritaet, ref_id from public.notifications where typ = 'erinnerung_offen' order by empfaenger_id"); };
const koerper = () => q("select proname n, md5(prosrc) m, proacl::text a, prosecdef d, proconfig::text c from pg_proc where pronamespace = 'public'::regnamespace and proname in ('dok_eskalation_sagen_1224', 'n3_ereignis_starts_lesen') order by 1");
const starts = (wer) => als(wer, "select public.n3_ereignis_starts_lesen() r");

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, mail, aktiv] of [[WAHL, "wahl9@probe.test", true], [ZWEIT, "zweit9@probe.test", true], [AUS, "aus9@probe.test", false], [TESTKONTO, "p-rolle-y@josan-test.invalid", true]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', 'Erfunden', $3) on conflict (id) do update set role = 'disposition', drole = 'verwaltung', name = 'Erfunden', aktiv = $3", [id, mail, aktiv]);
  }
  await karte({ "fix:nur_hauptprofil_1213": "an", "n3:q2_reste_1213": "an" });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("20261226010900 · « Unbeantwortet: Dokument läuft ab »", () => {
  it("vorher hörte sie niemand ; jetzt die Einsatzleitung, einmal, ein Papier mit seinem Verweis, mehrere als Zahl", async () => {
    expect((await q("select count(*)::int n from public.profiles where rolle = 'einsatzplaner' and aktiv"))[0].n).toBe(0);
    await db.exec(INV); expect(await sagen(1)).toEqual([]); expect(await sagen(3)).toEqual([]);
    await db.exec(MIG); const eins = await sagen(1);
    expect(eins).toEqual([{ e: EL, titel: "Unbeantwortet: Dokument läuft ab", text: "Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.", prioritaet: "wichtig", ref_id: PAPIER(0) }]);
    expect((await sagen(3)).map((x) => [x.e, x.titel, x.ref_id])).toEqual([[EL, "Unbeantwortet: 3 Dokumente laufen ab", null]]); expect(await sagen(0)).toEqual([]);
  });
  it("der gewählte Träger bekommt sie ; ohne Hauptprofil das zweite Profil ; nie ein ausgeschaltetes Konto oder ein Testkonto", async () => {
    for (const k of [WAHL, AUS, TESTKONTO]) await profil(k, "verwaltung", ["einsatzleiter"]); await traeger("einsatzleiter", WAHL, AUS, TESTKONTO); const l = (await sagen(2)).map((x) => x.e); expect(l).toContain(WAHL); for (const k of [AUS, TESTKONTO]) expect(l).not.toContain(k);
    await traeger("einsatzleiter"); for (const k of [WAHL, AUS, TESTKONTO]) await profil(k, "verwaltung"); await profil(ZWEIT, "verwaltung", ["einsatzleiter"]); await profil(EL, "qm");
    expect((await sagen(2)).map((x) => x.e)).toEqual([ZWEIT]); await profil(EL, "einsatzleiter"); await profil(ZWEIT, "verwaltung");
  });
});

describe("20261226010900 · die Starts der Ereignisse, Profil für Profil", () => {
  for (const d of DROLES) it(`${d} : als Hauptprofil wie bisher, als zweites Profil dasselbe Recht`, async () => {
    const darf = ["chefin", "master", "einsatzleiter"].includes(d), gut = (r) => (darf ? expect(Array.isArray(r.starts)).toBe(true) : expect(r).toBe("42501"));
    gut(await starts(KONTEN[d].sub)); const neben = d === "verwaltung" ? "material" : "verwaltung"; await profil(ZWEIT, neben, [d]); gut(await starts(ZWEIT)); await profil(ZWEIT, neben); expect(await starts(ZWEIT)).toBe("42501");
  });
  it("ausgeschaltetes Konto draußen ; die Direktion im zweiten Profil sieht alles, die Einsatzleitung nur ihre Abläufe", async () => {
    await profil(AUS, "verwaltung", ["chefin"]); expect(await starts(AUS)).toBe("42501"); await profil(AUS, "verwaltung");
    await db.exec("set session_replication_role = replica"); await q("insert into public.n3_ereignis_start (fakt_id, art, tun, ablauf_id, nr, anlass, stufe) values ('f:1226', 'neuer_auftrag', 'starten', 'gibt_es_nicht', 1, 'a:1226', 1)"); await db.exec("set session_replication_role = origin");
    await karte({ "netz:qv_vorschlaege_1203": "an" }); const sieht = async (wer) => (await starts(wer)).starts.length; expect(await sieht(KONTEN.chefin.sub)).toBe(1); expect(await sieht(EL)).toBe(0);
    await profil(ZWEIT, "verwaltung", ["chefin"]); expect(await sieht(ZWEIT)).toBe(1); await profil(ZWEIT, "verwaltung", ["einsatzleiter"]); expect(await sieht(ZWEIT)).toBe(0); await profil(ZWEIT, "verwaltung");
  });
});

describe("20261226010900 · Garde und Rückweg", () => {
  it("zweimal dasselbe ; der Rückweg gibt die Körper von gestern ; Rechte bleiben ; ein fremder Körper hält alles an", async () => {
    const neu = await koerper(); expect(neu).toHaveLength(2); await db.exec(MIG); expect(await koerper()).toEqual(neu);
    await db.exec(INV); const alt = await koerper(); expect(alt.map((x) => x.m)).toEqual(["e898d6a63ce64978b686d73aa3a309c5", "0e3a4d916ab9e5e31e589e1a3149da4f"]); expect(alt.map(({ m: _m, ...x }) => x)).toEqual(neu.map(({ m: _m, ...x }) => x));
    await db.exec(INV); expect(await koerper()).toEqual(alt); await db.exec(MIG); expect(await koerper()).toEqual(neu);
    await db.exec("begin"); await db.exec("create or replace function public.n3_ereignis_starts_lesen() returns jsonb language plpgsql stable security definer set search_path = '' as $$ begin return null; end $$"); await expect(db.exec(MIG)).rejects.toMatchObject({ code: "P0001" }); await db.exec("rollback"); expect(await koerper()).toEqual(neu);
  });
});
