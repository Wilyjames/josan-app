// ============================================================
//  SRV2-SCHNELL (24.12.2026) — 20261223663000 : le journal page par page, sans relire tout le journal.
//  Monde de toutes les migrations, droits de PRODUCTION, tous les comptes (inventés), un journal inventé.
//   ① même page qu'avant, au caractère près : chaque compte, curseurs, domaine, référence, période, masques AN et AUS ;
//   ② masques et clé de lecture : même valeur pour chaque action × details × droit, posés un par un ;
//   ③ la page ne lit plus tout event_log ; ④ droits d'exécution inchangés, aide neuve fermée, textes greffés par 520400 intacts ;
//   ⑤ corps inconnu → laissé ; rejouable ; inverse à l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const NAME = "20261223663000_verlauf_seite_brut_schnell_1223";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const MIG = lies("migrations", NAME + ".sql"), INV = lies("rollback", NAME + "_inverse.sql");
const ALLE = [...DROLES, "ma", "inaktiv", "ohne", "anon"];
const T = "date_trunc('day', now())";
const FAELLE = ["null,null,null,null,null,null,500", `null,null,null,null,${T} - interval '9 days',null,60`, `null,null,null,null,(select am from public.event_log where idempotenz_key = 'probe-301'),(select id from public.event_log where idempotenz_key = 'probe-301'),25`,
  "'lohn',null,null,null,null,null,500", "'antraege',null,null,null,null,null,200", "null,null,null,'r-5',null,null,500", `null,${T} - interval '20 days',${T} - interval '6 days',null,null,null,null`, "null,null,null,null,null,null,0"];
const AKTIONEN = ["probe", "lohnsatz_geaendert", "stundenlohn_geaendert", "buero_kondition", "buero_kondition_entfernt", "eintrag_richtiggestellt", "mitarbeiter_geaendert", "ma_ausgetreten", "mitarbeiter_austritt", "urlaub_storniert",
  "zeitbefund_abwesenheit", "urlaub_aenderung_x", "dokument_neu", "lohn_konfig_geaendert"];
const DETAILS = [null, 1, "text", [], [{ satzCentProStunde: 7 }], {}, { feld: "geburtstag", maId: "X1" }, { feld: "lohn", name: " Erfunden 1 " }, { wert: 5, std: null, feste: [1], zusaetze: {}, richtig: "r", art: "a" }, { stundenlohn: 12, abweichungCent: 4, tief: { satzCentProStunde: 1 } },
  { korrigierteAktion: "buero_kondition", wert: 3, vorher: "x" }, { vorher: { aktion: "mitarbeiter_geaendert", wert: 2 }, richtig: "z", fahrer: "f" }, { vorher: { aktion: "lohnsatz_geaendert" }, wert: 9, richtig: 1 }];
let db; let vorher; let antworten; let masken; let gelesen;
const q = async (s, p) => (await db.query(s, p)).rows;
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, obj_description(oid) k from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
async function als(k, fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    try { return await fn(); } catch (e) { return `${e.code} ${e.message}`; }
  } finally { await db.exec("rollback"); }
}
const seite = (k, f) => als(k, async () => (await q(`select coalesce(string_agg(x::text, E'\\n'), '') r from public.verlauf_seite_brut(${f}) x`))[0].r);
const schluessel = (an) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "verlauf:lohnsatz_maske": an, "verlauf:personendaten_ohne_wert_1223": an, "verlauf:austritt_satz_maske": an })]);
const alle = async () => {
  const o = {};
  for (const an of ["an", "aus"]) { await schluessel(an); for (const k of ALLE) for (const [i, f] of FAELLE.entries()) o[`${an} ${k} ${i}`] = await seite(k, f); }
  await schluessel("an"); return o;
};
const maskenAlle = async () => {
  const o = {};
  for (const an of ["an", "aus"]) {
    await schluessel(an);
    for (const a of AKTIONEN) for (const [i, d] of DETAILS.entries()) for (const p of [{ details: d }, { domaene_roh: "roh", details: d }]) for (const e of [true, false, null]) {
      o[`${an} ${a} ${i} ${p.domaene_roh ?? ""} ${e}`] = JSON.stringify((await q(`select public.verlauf_wert_maske($1, 'v 1', $2::jsonb, $3::boolean, 'vorher') a, public.verlauf_wert_maske($1, 'n 2', $2::jsonb, $3::boolean, 'nachher') b,
        public.verlauf_wert_maske($1, null, $2::jsonb, $3::boolean, 'vorher') c, public.verlauf_details_maske($1, $2::jsonb, $3::boolean)::text d, public.verlauf_lese_schluessel($2::jsonb, 'dom', null, 'r')::text s`, [a, JSON.stringify(p), e]))[0]);
    }
  }
  await schluessel("an");
  const ref = (t, n) => JSON.stringify({ typ: t, name: n, mitarbeiterId: "X1" });
  for (const typen of [null, [], ["urlaub"], ["krank", "urlaub", "sonstige"]]) for (const dom of ["antraege", "verwaltung", "zeitbefund", "plan", null]) for (const a of AKTIONEN) for (const r of [ref("urlaub", "Erfunden 1"), ref("krank", "Z"), ref("Abwesenheit", "Z"), "kein json", null])
    o[`g ${typen} ${dom} ${a} ${r}`] = (await q("select public.verlauf_antrag_grund($1::text[], null, 'erfunden 1', $2, $3, $4, null, 'motif') g", [typen, dom, a, r]))[0].g;
  return o;
};
const lesungen = async () => {   // Zeilen, die ein voller Durchlauf von event_log liest
  const s = async () => Number((await q("select coalesce(sum(pg_stat_get_xact_tuples_returned(c.oid)), 0) n from pg_class c join pg_inherits i on i.inhrelid = c.oid where i.inhparent = 'public.event_log'::regclass"))[0].n);
  await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
  const a = await s(); await q("select count(*) from public.verlauf_seite_brut(null,null,null,null,null,null,5)"); const n = (await s()) - a;
  await db.exec("rollback"); return n;
};

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [NAME + ".sql"] });
  await db.exec("set session_replication_role = replica");
  await q(`insert into public.event_log (am, typ, rolle, domaene, aktion, akteur_name, akteur, vorher, nachher, grund, ref_text, quelle_key, idempotenz_key, payload)
    select date_trunc('minute', now()) - (n / 3) * interval '35 minutes', 'verlauf.eintrag', 'chefin', d, a, 'Erfunden ' || n % 4, case when n % 17 = 0 then $2::uuid end, 'alt ' || n, 'neu ' || n, 'motif ' || n,
           case when n % 3 = 0 then '{"typ":"' || (array['urlaub','krank','sonst','Abwesenheit'])[1 + n % 4] || '","name":"Erfunden ' || n % 4 || '","mitarbeiterId":"X' || n % 5 || '"}' else 'r-' || n % 13 end, 'verlauf', 'probe-' || n,
           jsonb_build_object('details', ($3::jsonb) -> (n % jsonb_array_length($3::jsonb)), 'dateien', jsonb_build_array('d' || n)) || case when n % 5 = 0 then jsonb_build_object('id', 'e-' || n, 'domaene_roh', d || '-roh') else '{}'::jsonb end
      from (select n, (array['ln','plan','lohn','verwaltung','antraege','zeitbefund','bestaetigung'])[1 + n % 7] d, ($1::text[])[1 + (n / 7) % cardinality($1::text[])] a from generate_series(1, 1500) n) x`, [AKTIONEN, KONTEN.ma.sub, JSON.stringify(DETAILS)]);
  await db.exec("set session_replication_role = origin; analyze public.event_log");
  await schluessel("an");
  vorher = await stand(); antworten = await alle(); masken = await maskenAlle(); gelesen = await lesungen();
  await db.exec(MIG);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223663000 · verlauf_seite_brut", () => {
  it("① même page et même refus pour chaque compte, masques AN et AUS", async () => {
    const neu = await alle();
    for (const k of Object.keys(antworten)) expect(neu[k] === antworten[k], k).toBe(true);
    const v = Object.values(antworten).filter((x) => x && !/^\d{5} /.test(x));
    expect(v.length).toBeGreaterThan(200); expect(new Set(v).size).toBeGreaterThan(40);
    expect(v.some((x) => x.includes("—"))).toBe(true);
    expect(antworten["an anon 0"]).toMatch(/^42501/);
  }, 600_000);
  it("② chaque masque, chaque clé : même valeur", async () => {
    const neu = await maskenAlle();
    for (const k of Object.keys(masken)) expect(neu[k] === masken[k], `${k} : ${masken[k]} / ${neu[k]}`).toBe(true);
    expect(new Set(Object.values(masken)).size).toBeGreaterThan(60);
    expect(Object.values(masken).filter((x) => x === null).length).toBeGreaterThan(20);
  }, 600_000);
  it("③ cinq lignes demandées : plus de lecture de tout le journal", async () => {
    expect(gelesen).toBeGreaterThan(1500);
    expect(await lesungen()).toBeLessThan(200);
  });
  it("④ droits inchangés, aide fermée, textes de greffe intacts", async () => {
    const acl = (s) => Object.fromEntries(JSON.parse(s).map((x) => [x.f, x.a])); const a = acl(vorher), b = acl(await stand());
    expect(Object.keys(b).filter((f) => !(f in a))).toEqual(["verlauf_lohnsatz_details_1223(jsonb)"]);
    for (const f of Object.keys(a)) expect(b[f]).toBe(a[f]);
    expect((await q("select has_function_privilege('authenticated','public.verlauf_lohnsatz_details_1223(jsonb)','execute') c, has_function_privilege('anon','public.verlauf_lohnsatz_details_1223(jsonb)','execute') a"))[0]).toEqual({ c: false, a: false });
    const n = async (f, t) => (await q("select pg_get_functiondef(p.oid) d from pg_proc p where proname = $1", [f]))[0].d.split(t).length - 1;
    expect(await n("verlauf_wert_maske", "    when p_euro then p_wert")).toBe(1);
    expect(await n("verlauf_details_maske", "    when p_euro then p_payload -> 'details'")).toBe(1);
  });
  it("⑤ rejouable ; inverse à l'octet ; un corps inconnu reste tel quel", async () => {
    const mit = await stand(); await db.exec(MIG); expect(await stand()).toBe(mit);
    await db.exec(INV); await db.exec(INV); expect(await stand()).toBe(vorher);
    const def = (await q("select pg_get_functiondef(oid) d from pg_proc where proname = 'verlauf_seite_brut'"))[0].d;
    await db.exec(def.replace("order by s.ts desc", "order by  s.ts desc")); const fremd = (await q("select md5(prosrc) m from pg_proc where proname = 'verlauf_seite_brut'"))[0].m;
    await db.exec(MIG); expect((await q("select md5(prosrc) m from pg_proc where proname = 'verlauf_seite_brut'"))[0].m).toBe(fremd);
    await db.exec(def); await db.exec(MIG); expect(await stand()).toBe(mit);
  });
});
