// C2-VITESSE-SERVEUR (23.12.2026) — 20261223132000 : dokumente_ablauf_pruefen saute le recalcul de planbar quand rien de ce qu'il lit
// n'a changé. La même suite d'événements, ancien corps contre nouveau : même personnel, mêmes pièces, mêmes cloches chez trois
// profils, même journal. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const M = "20261223132000_waechter_ablauf_gemerkt_1223";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NEU = lies(`supabase/migrations/${M}.sql`), ALT = lies(`supabase/rollback/${M}_inverse.sql`);
const FN = [["100 SI"], ["150 SA", "100 SI"], ["300 SAS"], []];
let W, q;

// les deux suites se jouent l'une après l'autre : l'heure d'écriture des lignes n'est pas comparée
const ohneUhr = (r) => JSON.parse(JSON.stringify(r).replace(/"(updated_at|created_at|deleted_at)":"[^"]*"/g, '"$1":"Uhr"'));
const bild = async () => ohneUhr({
  personal: await q("select name, aktiv, planbar, gesperrte_funktionen g from public.mitarbeiter order by name"),
  stuecke: await q("select source_key k, status::text s, ablauf_am::text a from public.ma_dokumente order by source_key"),
  glocken: await q(`select p.drole d, n.typ, n.titel, n.text, n.prioritaet::text pr, count(*)::int n from public.notifications n join public.profiles p on p.id = n.empfaenger_id group by 1, 2, 3, 4, 5 order by 1, 2, 3, 4, 5`),
  journal: await q("select typ, payload, count(*)::int n from public.event_log where typ like 'dokument%' or typ like 'mitarbeiter.%' group by 1, 2 order by 1, 2::text"),
  mahnungen: await q("select typ, stufe, eskalation_rolle r, count(*)::int n from public.erinnerungen group by 1, 2, 3 order by 1, 2, 3"),
});
const rufe = async () => Number((await q("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = 'mitarbeiter_planbar_setzen'"))[0].n);
const EREIGNISSE = [
  ["nichts", null],
  ["nichts", null],
  ["eine Pflicht-Unterlage läuft ab", "update public.ma_dokumente set ablauf_am = current_date - 1 where source_key = 'pd-1-0'"],
  ["nichts", null],
  ["sie wird erneuert", "update public.ma_dokumente set ablauf_am = current_date + 400 where source_key = 'pd-1-0'"],
  ["ein Typ wird Pflicht", "update public.dokument_typen set pflicht = true where name = 'Probe C'"],
  ["neue Funktion", "update public.mitarbeiter set funktionen = '{150 SA}' where name = 'Probe 3'"],
  ["planbar von Hand verstellt", "update public.mitarbeiter set planbar = not planbar where name = 'Probe 2'"],
  ["Regel der Stammdaten", "update public.app_state set value = '{\"dokumentRegel\":\"auch_fehlend\"}' where key = 'app:stammdaten'"],
  ["ein Schalter", "update public.app_config set value = value || '{\"plan.sperre_serveur\":\"ein\",\"plansperre.je_funktion\":\"ein\"}' where key = 'read_from'"],
  ["Unterlage gelöscht", "update public.ma_dokumente set deleted_at = now() where source_key = 'pd-2-0'"],
  ["Warnung J-30", "update public.ma_dokumente set ablauf_am = (now() at time zone 'Europe/Berlin')::date + 30 where source_key = 'pd-4-1'"],
  ["nichts", null],
];
const folge = async (koerper) => {
  await W.exec("begin"); await W.exec("set local track_functions = 'all'"); await W.exec(koerper);
  const out = [];
  for (const [was, sql] of [["Start", null], ...EREIGNISSE]) {
    if (sql) { await W.exec("set local session_replication_role = replica"); expect((await W.query(sql)).affectedRows, was).toBe(1); await W.exec("set local session_replication_role = origin"); }   // sans déclencheur : seul le passage peut rattraper
    const vor = await rufe(), r = (await q("select public.dokumente_ablauf_pruefen() r"))[0].r;
    out.push({ was, r, rufe: (await rufe()) - vor, bild: await bild() });
  }
  await W.exec("rollback"); return out;
};

beforeAll(async () => {
  W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows;
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await W.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key, value) values ('app:stammdaten', '{}') on conflict (key) do update set value = '{}'");
  await q("delete from public.ma_dokumente"); await q("delete from public.dokument_typen");
  const typ = [];
  for (const [n, p, f] of [["Probe A", true, []], ["Probe B", false, ["100 SI"]], ["Probe C", false, ["150 SA"]]]) typ.push((await q("insert into public.dokument_typen (name, pflicht, voraussetzung_fuer_funktionen) values ($1, $2, $3) returning id", [n, p, f]))[0].id);
  for (let i = 0; i < 8; i++) {
    const m = (await q("insert into public.mitarbeiter (name, funktionen, aktiv) values ($1, $2, $3) returning id", [`Probe ${i}`, FN[i % 4], i !== 7]))[0].id;
    for (let t = 0; t < 3; t++) if ((i + t) % 4 !== 3) await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, source_key) values ($1, $2, case when $3 < 0 then null else current_date + $3::int end, $4)", [m, typ[t], [200, -5, 500, -1][(i * 3 + t) % 4], `pd-${i}-${t}`]);
  }
  await W.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223132000 · le passage des pièces", () => {
  it("droits : la table et le stempel sont fermés aux postes ; dokumente_ablauf_pruefen garde les siens, search_path vide", async () => {
    const t = (await q("select relrowsecurity r, has_table_privilege('authenticated', oid, 'select') s, has_table_privilege('anon', oid, 'select') a from pg_class where oid = 'public.waechter_gemerkt_1223'::regclass"))[0];
    expect(t).toEqual({ r: true, s: false, a: false });
    const f = await q("select proname n, prosecdef s, proconfig::text c, has_function_privilege('authenticated', oid, 'execute') x, has_function_privilege('service_role', oid, 'execute') z from pg_proc where proname in ('waechter_ablauf_stempel_1223', 'dokumente_ablauf_pruefen') order by 1");
    for (const x of f) expect(x).toMatchObject({ s: true, c: '{"search_path=\\"\\""}', x: false, z: true });
    expect(f.length).toBe(2);
  });
  it("la même suite d'événements donne le même état à chaque passage ; seul le passage sans changement est sauté", async () => {
    const a = await folge(ALT), n = await folge(NEU);
    for (let i = 0; i < a.length; i++) expect({ was: n[i].was, r: n[i].r, bild: n[i].bild }).toEqual({ was: a[i].was, r: a[i].r, bild: a[i].bild });
    expect(a.every((x) => x.rufe > 0)).toBe(true);
    // après un passage qui change quelque chose, le suivant recalcule encore une fois ; ensuite plus rien
    expect(n[0].rufe).toBeGreaterThan(0); expect(n[2].rufe).toBe(0);
    for (const x of n.filter((y) => y.was !== "nichts" && y.was !== "Warnung J-30")) expect(x.rufe, x.was).toBeGreaterThan(0);
    // les événements ont vraiment changé quelque chose, et trois profils ont reçu la même chose
    expect(new Set(a.map((x) => JSON.stringify(x.bild.personal))).size).toBeGreaterThan(3);
    const wer = new Set(a.at(-1).bild.glocken.map((g) => g.d)); expect(wer.has("einsatzleiter") && wer.has("verwaltung")).toBe(true);
  });
  it("une heure plus tard, ou si le corps d'une règle change : un passage complet", async () => {
    await W.exec("begin"); await W.exec("set local track_functions = 'all'");
    for (let i = 0; i < 3; i++) await q("select public.dokumente_ablauf_pruefen()");
    let v = await rufe(); await q("select public.dokumente_ablauf_pruefen()"); expect((await rufe()) - v).toBe(0);
    const s = async () => (await q("select public.waechter_ablauf_stempel_1223() s"))[0].s, s0 = await s();
    await W.exec("create or replace function public.als_array(p jsonb) returns jsonb language sql immutable set search_path = public, pg_temp as $$ select case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end /* neu */ $$");
    expect(await s()).not.toBe(s0);
    v = await rufe(); await q("select public.dokumente_ablauf_pruefen()"); expect((await rufe()) - v).toBeGreaterThan(0);
    await W.exec("rollback");
    expect(NEU).toMatch(/date_trunc\('hour', now\(\)\), public\.server_heute\(\), \(now\(\) at time zone 'Europe\/Berlin'\)::date/);
  });
});
