// MA-TELEFON (26.12.2026) · 20261226011100 (PGlite, arbre entier, comptes inventés) : « Unbeantwortet » pour la Schicht-Bestätigung, le Tankbeleg et le Leistungsnachweis
//  sonne à l'Einsatzleitung, une fois par rappel et par personne ; le rappel de la personne, les documents et l'escalade ne changent pas ; corps vivant gardé ; l'inverse rend le corps.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261226011100_unbeantwortet_drei_einsatzleitung_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const uid = (i) => `00000000-0000-4000-8000-0000122611${String(i).padStart(2, "0")}`, REF = (i) => `00000000-0000-4000-8000-0000122612${String(i).padStart(2, "0")}`;
const WAHL = uid(1), ZWEIT = uid(2), AUS = uid(3), TESTKONTO = uid(4), EL = KONTEN.einsatzleiter.sub, MA = KONTEN.ma.sub, FERN = "00000000-0000-0000-0000-000000000000";
const DREI = { bestaetigung: "Schicht-Bestätigung steht aus", tankbeleg: "Tankbeleg fehlt", ln_korrektur: "Leistungsnachweis korrigieren" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const profil = (id, drole, droles = []) => q("update public.profiles set drole = $2, droles = $3 where id = $1", [id, drole, droles]);
const traeger = async (...konten) => { await db.exec("delete from public.zwilling_profil_traeger"); for (const k of konten) await q("insert into public.zwilling_profil_traeger (profil, konto) values ('einsatzleiter', $1)", [k]); };
const leer = async () => { await db.exec("set session_replication_role = replica; delete from public.notifications; delete from public.erinnerungen; set session_replication_role = origin"); };
const faellig = (typ, ref, stufe = 1) => q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle) values ($1::public.erinnerung_typ, 'probe', $2, $3, now() - interval '1 minute', $4, 'teamleiter')", [typ, ref, MA, stufe]);
const lauf = async () => (await q("select public.erinnerungen_verarbeiten() n"))[0].n;
const glocken = (wo = "true") => q(`select empfaenger_id e, typ, titel, text, prioritaet::text p, ref_id from public.notifications where ${wo} order by typ, titel, ref_id, empfaenger_id`);
const offen = () => glocken("typ = 'erinnerung_offen'");
const koerper = async () => (await q("select md5(replace(prosrc, chr(13), '')) m, proacl::text a, prosecdef d, proconfig::text c from pg_proc where oid = 'public.erinnerungen_verarbeiten()'::regprocedure"))[0];
const wer = async () => { await leer(); await faellig("tankbeleg", REF(0)); await lauf(); return (await offen()).map((x) => x.e); };

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, mail, aktiv] of [[WAHL, "wahl11@probe.test", true], [ZWEIT, "zweit11@probe.test", true], [AUS, "aus11@probe.test", false], [TESTKONTO, "p-rolle-z@josan-test.invalid", true]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', 'Erfunden', $3) on conflict (id) do update set role = 'disposition', drole = 'verwaltung', name = 'Erfunden', aktiv = $3", [id, mail, aktiv]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "fix:nur_hauptprofil_1213": "an" })]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("20261226011100 · « Unbeantwortet » : Schicht-Bestätigung, Tankbeleg, Leistungsnachweis", () => {
  it("vorher hörte sie niemand ; jetzt die Einsatzleitung, jede einmal, mit ihrem Verweis ; die Person bekommt ihre Erinnerung wie bisher", async () => {
    expect((await q("select count(*)::int n from public.profiles where rolle = 'einsatzplaner' and aktiv"))[0].n).toBe(0);
    const spiel = async () => { await leer(); for (const [i, t] of Object.keys(DREI).entries()) await faellig(t, REF(i)); expect(await lauf()).toBe(3); return { offen: await offen(), person: await glocken("typ <> 'erinnerung_offen'"), rest: await q("select typ::text, stufe, aktiv from public.erinnerungen order by 1") }; };
    await db.exec(INV); const alt = await spiel(); expect(alt.offen).toEqual([]); expect(alt.person.map((x) => x.e)).toEqual([MA, MA, MA]);
    await db.exec(MIG); const neu = await spiel(); expect(neu.person).toEqual(alt.person); expect(neu.rest).toEqual(alt.rest);
    const soll = Object.values(DREI).map((t, i) => ({ e: EL, typ: "erinnerung_offen", titel: `Unbeantwortet: ${t}`, text: "Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.", p: "wichtig", ref_id: REF(i) }));
    expect(neu.offen).toHaveLength(3); expect(neu.offen).toEqual(expect.arrayContaining(soll));
  });
  it("nur einmal : gleich noch ein Lauf bringt nichts, die nächste Stufe geht an die Eskalation und nicht noch einmal an die Einsatzleitung", async () => {
    await leer(); await faellig("tankbeleg", REF(0)); await lauf(); expect(await lauf()).toBe(0); expect(await offen()).toHaveLength(1);
    await db.exec("update public.erinnerungen set naechste_am = now() - interval '1 minute'"); expect(await lauf()).toBe(1); expect(await offen()).toHaveLength(1); expect((await glocken("typ = 'eskalation_tankbeleg'")).map((x) => x.e)).toContain(KONTEN.teamleiter.sub);
    // zwei offene Erinnerungen für dieselbe Sache : eine Glocke ; zwei Sachen : zwei
    await leer(); await faellig("bestaetigung", REF(1)); await faellig("bestaetigung", REF(1)); await faellig("bestaetigung", REF(2)); expect(await lauf()).toBe(3); expect((await offen()).map((x) => [x.e, x.ref_id])).toEqual([[EL, REF(1)], [EL, REF(2)]]);
  });
  it("der gewählte Träger ; sonst das Hauptprofil ; sonst das zweite Profil ; nie ein ausgeschaltetes Konto oder ein Testkonto", async () => {
    expect(await wer()).toEqual([EL]);
    for (const k of [WAHL, AUS, TESTKONTO]) await profil(k, "verwaltung", ["einsatzleiter"]); await traeger(WAHL, AUS, TESTKONTO); const l = await wer(); expect(l).toContain(WAHL); for (const k of [AUS, TESTKONTO, FERN]) expect(l).not.toContain(k); expect(new Set(l).size).toBe(l.length);
    await traeger(); for (const k of [WAHL, AUS, TESTKONTO]) await profil(k, "verwaltung"); await profil(ZWEIT, "verwaltung", ["einsatzleiter"]); await profil(EL, "qm"); expect(await wer()).toEqual([ZWEIT]);
    await profil(EL, "einsatzleiter"); await profil(ZWEIT, "verwaltung"); expect(await wer()).toEqual([EL]);
  });
  it("die Dokumente gehen weiter ihren eigenen Weg : eine Glocke mit der Zahl", async () => {
    await leer(); for (const i of [0, 1, 2]) await faellig("dokument_ablauf", REF(i)); await faellig("tankbeleg", REF(3)); expect(await lauf()).toBe(4);
    expect((await offen()).map((x) => [x.e, x.titel])).toEqual([[EL, "Unbeantwortet: 3 Dokumente laufen ab"], [EL, "Unbeantwortet: Tankbeleg fehlt"]]);
  });
});

describe("20261226011100 · Garde und Rückweg", () => {
  it("zweimal dasselbe ; der Rückweg gibt den Körper von gestern ; Rechte bleiben ; Windows-Zeilenenden stören nicht ; ein fremder Körper hält alles an", async () => {
    const neu = await koerper(); await db.exec(MIG); expect(await koerper()).toEqual(neu);
    await db.exec(INV); const alt = await koerper(); expect(alt.m).toBe("ba3459b98ca1348818e2f950cdd8e9a4"); expect({ ...alt, m: 0 }).toEqual({ ...neu, m: 0 }); await db.exec(INV); expect(await koerper()).toEqual(alt);
    await db.exec("do $w$ declare d text := pg_get_functiondef('public.erinnerungen_verarbeiten()'::regprocedure); i int := position('AS $function$' in d); begin execute left(d, i - 1) || replace(substr(d, i), E'\\n', E'\\r\\n'); end $w$");
    await db.exec(MIG); expect(await koerper()).toEqual(neu);
    for (const s of [MIG, INV]) { await db.exec("begin"); await db.exec("create or replace function public.erinnerungen_verarbeiten() returns integer language plpgsql security definer set search_path to 'public', 'pg_temp' as $$ begin return 0; end $$"); await expect(db.exec(s)).rejects.toMatchObject({ code: "P0001" }); await db.exec("rollback"); }
    expect(await koerper()).toEqual(neu);
  });
});
