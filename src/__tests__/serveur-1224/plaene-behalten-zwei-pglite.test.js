// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224015800 : « Mein Zwilling » plus vite, mêmes réponses (PGlite, monde de banc).
//   ① affectations, absences, ordres et cloches tirés au sort : même texte (ou même refus) avant et après ; ② les bords d'une journée de Berlin ;
//   ③ un titulaire présent : la question chère n'est plus posée ; ④ rejeu, retour exact, corps Windows.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224015800_plaene_behalten_zwei_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db, P, F, G; const q = async (s, p) => (await db.query(s, p)).rows;
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const ohneUhr = (t) => t.replace(/"gelesen_am": "[^"]*"/g, '"gelesen_am": 0');
const frage = (k, s) => als(k, async () => { try { return ohneUhr(String((await q(s))[0].t)); } catch (e) { return `${e.code} ${e.message}`; } });
let s = 11; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; }, aus = (l) => l[z(l.length)];
const chefin = KONTEN.find((k) => k.drole === "chefin"), HEUTE = "(now() at time zone 'Europe/Berlin')::date";
const LEER = "delete from public.notifications; delete from public.zwilling_auftraege; delete from public.tagesbericht_zuordnungen; delete from public.tagesbericht_absagen; delete from public.tagesbericht_fenster";
const stand = async () => JSON.stringify(await q("select p.oid::regprocedure::text f, md5(replace(pg_get_functiondef(p.oid), e'\\r', '')) d, proacl::text a from pg_proc p where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const heute = async () => (await q(`select ${HEUTE}::text d`))[0].d;
const FRAGEN = ["select public.zwilling_schirm_mein_lesen()::text t", "select public.zwilling_mein_zwilling_profil_lesen()::text t", `select coalesce(string_agg(x::text, '|'), 'leer') t from public.v2_erinnerungen_zurueckgezogen(${HEUTE} - 9, ${HEUTE}) x`];
const innen = `select p.id::text k, public.tagesbericht_zu_vertreten(p.id, ${HEUTE} - 9, ${HEUTE} + 40)::text a, public.tagesbericht_zu_vertreten(p.id, ${HEUTE}, ${HEUTE} + 13)::text b, public.tagesbericht_zu_vertreten(p.id, ${HEUTE} + 3, ${HEUTE})::text c, public.zwilling_verteil_profile(p.id)::text d,
  (select string_agg(concat_ws(',', i, public.tagesbericht_abwesend_am(p.id, ${HEUTE} + i)), ';' order by i) from generate_series(-3, 12) i) e from public.profiles p order by p.id`;
const lauf = async (wer) => { const o = { innen: await q(innen), profile: await q(`select b, public.zwilling_verteil_konten(b)::text k, public.zwilling_profil_abwesend(b, ${HEUTE})::text w, public.zwilling_zeile_profile(array[b, 'jedes'])::text z from unnest(public.zwilling_buero_profile() || array['gibts_nicht', null]) b order by b`),
    lohn: await q("select x, public.zwilling_schirm_lohn(x) l from unnest(array['a.lohn_b', 'D2.dokumentation.monatArchiv', 'xlohn', '', null]) x") };
  for (const k of wer) for (const f of FRAGEN) o[`${k.drole} ${f}`] = await frage(k, f); return o; };
const welt = () => frei(async () => {
  await db.exec(LEER);
  const tag = () => `${HEUTE} + ${z(50) - 12}`;
  for (let i = 0; i < 6 + z(40); i++) await db.exec(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, rang, gueltig_ab, gueltig_bis, archiviert_am) values (gen_random_uuid(), '${aus(P)}', '${aus(F)}', '${z(3) ? "vertretung" : "haupt"}', ${aus(["null", "1", "2", "3"])}, ${HEUTE} - ${z(30)}, ${z(3) ? "null" : tag()}, ${z(6) ? "null" : "now()"}) on conflict do nothing`).catch(() => {});
  for (let i = 0; i < z(12); i++) await db.exec(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) select gen_random_uuid(), '${aus(P)}', d, ${z(4) ? "d + " + z(20) : "null"}, 'leitung' from (select ${tag()} d) x`);
  for (let i = 0; i < z(10); i++) await db.exec(`insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('${aus(F)}', '${aus(P)}', ${tag()}) on conflict do nothing`);
  await db.exec(`update public.tagesbericht_funktionen set geteilt = (id = '${aus(F)}'), archiviert_am = case when id = '${aus(F)}' then now() end`);
  for (let i = 0; i < z(30); i++) await q("insert into public.zwilling_auftraege (id, schluessel, geste, ablauf, schritt, entwurf, stufe, status, erstellt_am, ausgefuehrt_am, entschieden_von) values (gen_random_uuid(), $1, $2, $3, 's1', '{\"x\":1}', $4, $5, now() - make_interval(hours => $6), case when $5 in ('ausgefuehrt', 'rueckgaengig') then now() - make_interval(mins => $6) end, $7)",
    [`z1-${s}-${i}`, aus(["g.a", "g.b", "g.c"]), aus(G), aus([2, 3, 4]), aus(["vorschlag", "wartet_ja", "faellig", "fehler", "ausgefuehrt", "rueckgaengig"]), z(200), aus([...P, null])]);
  for (let i = 0; i < z(150); i++) await db.exec(`insert into public.notifications (empfaenger_id, an, typ, titel, created_at, zurueckgezogen_am) values ('${aus(P)}', 'dispo:chefin', '${aus(["plan_neu", "lohn_da", "KRANK_x", "tausch", "fz_tuev"])}', 'erfunden', now(), ${aus(["null", `now() - interval '${z(20000)} minutes'`, `((${HEUTE} - ${z(11)})::timestamp at time zone 'Europe/Berlin') - interval '${z(2)} microseconds'`])})`);
});

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  const an = ["tagesbericht:modul", "zwilling:mein_zwilling_1205", "fix:eine_abwesenheit_1217", "zwilling:ja_nur_zustaendige_1223", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "zwilling:nach_planspiel_1223", "zwilling:regler_1213", "zwilling:q2_konzept_1213", "zwilling:katalog_verteilung_1213", "zwilling:ein_zustand_1213", "fix:nur_hauptprofil_1213"];
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(an.map((x) => [x, "an"])))]);
  P = KONTEN.map((k) => k.id); F = (await q("select id from public.tagesbericht_funktionen order by id")).map((x) => x.id).slice(0, 7);
  if (F.length < 5) { F = ["einsatzleitung", "verwaltung", "qm", "ln_ausgang", "tank_ln", "lager_fuhrpark"]; await frei(async () => { for (const f of F) await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $1) on conflict do nothing", [f]); }); }
  G = ["D2.ln.mahnen", "D1.app.krankmeldung", "D5.zwilling.machbarkeitPruefen", "a.lohn_x", null, ...(await q("select distinct ablauf_id a from public.jumeau_katalog_1216 order by 1 limit 6")).map((x) => x.a)];
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224015800 : Mein Zwilling, schneller", () => {
  it("① gezogene Welten : dieselben Texte, dieselben Ablehnungen", async () => {
    let vertr = 0, zeilen = 0, gut = 0;
    for (let i = 0; i < 30; i++) {
      await db.exec(INV); await welt(); const wer = i ? [chefin, aus(KONTEN)] : KONTEN;
      let tag, vor, nach;   // schlägt es zwischen den beiden Lesungen Mitternacht, noch einmal
      do { await db.exec(INV); tag = await heute(); vor = await lauf(wer); await db.exec(MIG); nach = await lauf(wer); } while (tag !== await heute());
      expect(nach).toEqual(vor);
      vertr += vor.innen.filter((x) => x.a !== "[]").length; const m = vor[`chefin ${FRAGEN[0]}`]; if (m.startsWith("{")) { gut++; zeilen += JSON.parse(m).teile.auftraege?.offen || 0; }
    }
    expect(vertr).toBeGreaterThan(30); expect(gut).toBe(30); expect(zeilen).toBeGreaterThan(50);
  }, 600000);
  it("② Mitternacht in Berlin : die Mikrosekunde davor zählt zum Vortag", async () => {
    await frei(async () => { await db.exec(LEER); await db.exec(`insert into public.notifications (empfaenger_id, an, typ, titel, zurueckgezogen_am) select '${chefin.id}', 'dispo:chefin', 'plan_neu', 'erfunden', (t::timestamp at time zone 'Europe/Berlin') from unnest(array['2026-10-25 00:00:00', '2026-10-25 23:59:59.999999', '2026-10-24 23:59:59.999999', '2026-10-26 00:00:00', '2026-03-29 00:00:00']) t`); });
    const f = (a, b) => frage(chefin, `select coalesce(string_agg(x::text, '|'), 'leer') t from public.v2_erinnerungen_zurueckgezogen('${a}', '${b}') x`);
    expect(await f("2026-10-25", "2026-10-25")).toBe("(2026-10-25,plan_neu,2)"); expect(await f("2026-10-24", "2026-10-26")).toBe("(2026-10-24,plan_neu,1)|(2026-10-25,plan_neu,2)|(2026-10-26,plan_neu,1)"); expect(await f("2026-03-29", "2026-03-29")).toBe("(2026-03-29,plan_neu,1)");
  });
  it("③ die Inhaber sind da : tagesbericht_traeger_am wird für die Vertretung nicht mehr gefragt", async () => {
    const wer = KONTEN.find((k) => k.drole === "lohn").id;
    await q("update public.profiles set aktiv = true where id = any ($1::uuid[])", [[wer, chefin.id]]);
    await frei(async () => { await db.exec(LEER); await db.exec("update public.tagesbericht_funktionen set archiviert_am = null"); for (const f of F) { await db.exec(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), '${chefin.id}', '${f}', 'haupt', ${HEUTE} - 9), (gen_random_uuid(), '${wer}', '${f}', 'vertretung', ${HEUTE} - 9)`); } });
    const wie = "select coalesce(sum(calls), 0)::int n from pg_stat_xact_user_functions where funcname = 'tagesbericht_traeger_am'";
    const zahl = async () => { await db.exec("begin; set local track_functions = 'all'"); const vor = (await q(wie))[0].n; await q(`select public.tagesbericht_zu_vertreten('${wer}', ${HEUTE}, ${HEUTE} + 13)`); const n = (await q(wie))[0].n - vor; await db.exec("rollback"); return n; };
    await db.exec(INV); expect(await zahl()).toBe(14 * F.length); await db.exec(MIG); expect(await zahl()).toBe(0);
  });
  it("④ zweimal, zurück, wieder : jedes Mal genau derselbe Stand, auch mit Windows-Zeilenenden ; ein späterer Text hält das Zurück an", async () => {
    await db.exec(MIG); const neu = await stand(); await db.exec(MIG); expect(await stand()).toBe(neu); await db.exec(INV); const alt = await stand(); expect(alt).not.toBe(neu); await db.exec(INV); expect(await stand()).toBe(alt);
    for (const f of ["tagesbericht_zu_vertreten(uuid,date,date)", "v2_erinnerungen_zurueckgezogen(date,date)", "zwilling_ja_zeile(zwilling_auftraege)"]) await db.exec((await q("select pg_get_functiondef($1::regprocedure) d", [`public.${f}`]))[0].d.replace(/\r?\n/g, "\r\n"));
    await db.exec(MIG); await db.exec(INV); expect(await stand()).toBe(alt); await db.exec(MIG);
    await db.exec((await q("select pg_get_functiondef('public.zwilling_ja_zustaendige_an()'::regprocedure) d"))[0].d.replace("= 'an'", "= 'aN'")); await expect(db.exec(INV)).rejects.toThrow(/danach geändert/);
  });
  it("⑤ die Sammel-Lesungen, die eine dieser Funktionen an ihrer Prüfsumme erkennen, nehmen weiter den schnellen Weg", async () => {
    const wie = async () => (await q(`select public.netz_traeger_tage_1223(${HEUTE} - 30, ${HEUTE}, now() - interval '30 days') is not null a, public.tagesbericht_traeger_tage_1224(${HEUTE}, ${HEUTE} + 13) is not null b`))[0];
    await db.exec((await q("select pg_get_functiondef('public.zwilling_ja_zustaendige_an()'::regprocedure) d"))[0].d.replace("= 'aN'", "= 'an'"));
    for (const x of [INV, MIG, MIG, INV, MIG]) { await db.exec(x); expect(await wie()).toEqual({ a: true, b: true }); }
  });
});
