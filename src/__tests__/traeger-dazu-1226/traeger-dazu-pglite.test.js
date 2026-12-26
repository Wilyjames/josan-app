// MA-TELEFON (26.12.2026) · 20261226010600 (PGlite, arbre entier, comptes inventés), PROFIL PAR PROFIL : le Träger choisi et le deuxième profil entrent dans la conversation
//  d'un problème et reçoivent la cloche de la Geschäftsführung ; personne ne perd ce qu'il avait ; compte éteint et Testkonto dehors ; corps vivant gardé ; l'inverse rend les corps.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const N = "20261226010600_traeger_dazu_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const uid = (i) => `00000000-0000-4000-8000-0000122600${String(i).padStart(2, "0")}`;
const WAHL = uid(1), ZWEIT = uid(2), AUS = uid(3), TESTKONTO = uid(4), FREMD = uid(5), Q = "tagesbericht:frist-ueberfaellig";
const FACH = DROLES.filter((d) => !["master", "chefin"].includes(d));
let db, nr = 0;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (wer, s, p) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer, role: "authenticated" })]); await db.exec("set role authenticated");
  try { return (await q(s, p))[0].r; } catch (e) { return e.code; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };
const auf = (wer, dienste, k) => als(wer, "select public.zwilling_gespraech_oeffnen($1, 'Erfundenes Problem', $2) r", [k, dienste]);
const drin = async (r) => (await q("select profil from public.team_gruppen_mitglieder where gruppe = $1 and ausgetreten_am is null", [r.faden.slice(2)])).map((x) => x.profil).sort();
const traeger = async (profil, ...konten) => { await db.exec("delete from public.zwilling_profil_traeger"); for (const k of konten) await q("insert into public.zwilling_profil_traeger (profil, konto) values ($1, $2)", [profil, k]); };
const profil = (id, drole, droles = []) => q("update public.profiles set drole = $2, droles = $3 where id = $1", [id, drole, droles]);
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const lauf = async (d) => (await q("select public.tagesbericht_frist_erinnern_1225($1::date) r", [d]))[0].r;
const glocke = async (wer, quelle) => (await q("select text, ziel, zurueckgezogen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2", [wer, quelle]))[0] || null;

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, mail, aktiv] of [[WAHL, "wahl@probe.test", true], [ZWEIT, "zweit@probe.test", true], [AUS, "aus@probe.test", false], [TESTKONTO, "p-rolle-x@josan-test.invalid", true], [FREMD, "fremd@probe.test", true]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', 'Erfunden', $3) on conflict (id) do update set role = 'disposition', drole = 'verwaltung', name = 'Erfunden', aktiv = excluded.aktiv", [id, mail, aktiv]);
  }
  await karte({ "fix:nur_hauptprofil_1213": "an", "zwilling:team_1225": "an", "vernetzung:alle_tueren_1225": "an", "tagesbericht:modul": "an", "tagesbericht:fristen": "an" });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("20261226010600 · die Unterhaltung zu einem Problem, Profil für Profil", () => {
  for (const d of FACH) it(`${d} : der gewählte Träger kommt dazu, das Hauptprofil bleibt, der ausgeschaltete und das Testkonto nicht`, async () => {
    const neben = d === "verwaltung" ? "material" : "verwaltung"; for (const k of [WAHL, ZWEIT, AUS, TESTKONTO, FREMD]) await profil(k, neben);
    await profil(WAHL, neben, [d]); await profil(AUS, neben, [d]); await profil(TESTKONTO, neben, [d]); await traeger(d, WAHL, AUS, TESTKONTO);
    const r = await auf(KONTEN.master.sub, [d], `p:${++nr}`); expect(r.neu).toBe(true);
    const wer = await drin(r); expect(wer).toContain(KONTEN[d].sub); expect(wer).toContain(WAHL); for (const k of [AUS, TESTKONTO, FREMD]) expect(wer).not.toContain(k);
    // ohne Träger, mit Hauptprofil : das zweite Profil wird nicht eingetragen, darf aber eröffnen und beitreten
    await db.exec("delete from public.zwilling_profil_traeger"); await profil(ZWEIT, neben, [d]);
    const k = `p:${++nr}`, s = await auf(KONTEN[d].sub, [d], k); expect(await drin(s)).not.toContain(ZWEIT);
    expect(await auf(FREMD, [d], k)).toBe("42501"); expect(await auf(AUS, [d], k)).toBe("42501"); expect(await auf(TESTKONTO, [d], k)).toBe("42501");
    expect((await auf(ZWEIT, [d], k)).neu).toBe(false); expect(await drin(s)).toContain(ZWEIT); expect((await auf(ZWEIT, [d], `p:${++nr}`)).neu).toBe(true);
    // niemand mehr mit dem Hauptprofil : das zweite Profil trägt es
    await profil(KONTEN[d].sub, d === "qm" ? "lnb" : "qm"); const t = await auf(KONTEN.chefin.sub, [d], `p:${++nr}`); expect(await drin(t)).toContain(ZWEIT);
    await profil(KONTEN[d].sub, d);
  });
  it("wer nur gewählt ist, ohne das Profil zu tragen, eröffnet auch ; ein fremder Dienst nicht", async () => {
    await profil(WAHL, "verwaltung"); await traeger("kraftstoff", WAHL); expect((await auf(WAHL, ["kraftstoff"], `p:${++nr}`)).neu).toBe(true); expect(await auf(WAHL, ["lohn"], `p:${++nr}`)).toBe("42501");
  });
});

describe("20261226010600 · die Glocke der Geschäftsführung", () => {
  beforeAll(async () => {
    await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '2026-12-11' $$;");
    await q("insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buchhaltung', 901, false)");
    await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'buch', 'Umsatzsteuer', 1, '2026-01-01')", [uid(11)]);
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($2, $1, 'buch', 'haupt', '2026-01-01')", [WAHL, uid(31)]);
    await q("insert into public.tagesbericht_fristen (id, thema_id, regel, gueltig_ab) values ($1, $2, '{\"art\":\"monatlich\",\"tag\":8}', '2026-12-01')", [uid(21), uid(11)]);
    for (const k of [WAHL, AUS, TESTKONTO]) await profil(k, "verwaltung", ["chefin"]); await traeger("chefin", WAHL, AUS, TESTKONTO);
  });
  it("Hauptprofil und Träger, beide ; der Träger behält seine eigene Glocke ; ausgeschaltet und Testkonto : nichts", async () => {
    expect((await lauf("2026-12-11")).lauf).toBe("getan");
    const gf = await glocke(KONTEN.chefin.sub, Q), w = await glocke(WAHL, `${Q}:leitung`); expect(gf.text).toContain("Buchhaltung (1)"); expect(w).toMatchObject({ text: gf.text, ziel: { view: "tagesberichte_team" }, zurueckgezogen_am: null });
    expect((await glocke(WAHL, Q)).text).toContain("Noch offen: Umsatzsteuer"); for (const k of [AUS, TESTKONTO]) expect(await glocke(k, `${Q}:leitung`)).toBeNull();
    expect((await lauf("2026-12-11")).leitung_unveraendert).toBe(2);
  });
  it("nicht mehr Träger : seine Glocke der Leitung geht weg, die anderen bleiben", async () => {
    await db.exec("delete from public.zwilling_profil_traeger"); await lauf("2026-12-11"); expect((await glocke(WAHL, `${Q}:leitung`)).zurueckgezogen_am).not.toBeNull();
    expect((await glocke(WAHL, Q)).zurueckgezogen_am).toBeNull(); expect((await glocke(KONTEN.chefin.sub, Q)).zurueckgezogen_am).toBeNull();
  });
});

describe("20261226010600 · Rechte, zweimal, zurück", () => {
  const koerper = () => q("select p.proname n, md5(p.prosrc) m, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('tagesbericht_frist_glocke_1225','tagesbericht_frist_erinnern_1225','zwilling_gespraech_oeffnen','zwilling_gespraech_gehoert_1226') order by 1");
  it("die neue Frage ist für die App zu ; Rechte der drei anderen wie vorher ; zweimal gespielt gleich ; zurück = die alten Körper ; ein fremder Körper hält alles an", async () => {
    expect((await q("select has_function_privilege('authenticated', 'public.zwilling_gespraech_gehoert_1226(uuid,text[])', 'execute') a, has_function_privilege('anon', 'public.zwilling_gespraech_gehoert_1226(uuid,text[])', 'execute') b"))[0]).toEqual({ a: false, b: false });
    const neu = await koerper(); await db.exec(MIG); expect(await koerper()).toEqual(neu); await db.exec(INV); await db.exec(INV); const alt = await koerper();
    expect(alt.map((x) => x.a)).toEqual(neu.filter((x) => x.n !== "zwilling_gespraech_gehoert_1226").map((x) => x.a)); for (const x of alt) expect(MIG).toContain(`'${x.m}'`);
    await db.exec(MIG); expect(await koerper()).toEqual(neu);
    await db.exec("begin; create or replace function public.tagesbericht_frist_erinnern_1225(p_heute date default null) returns jsonb language sql volatile security definer set search_path = '' as $$ select '{}'::jsonb $$;"); await expect(db.exec(MIG)).rejects.toThrow(/nicht|n'est pas celui attendu/); await db.exec("rollback"); expect(await koerper()).toEqual(neu);
  });
});
