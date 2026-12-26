// 24.12.2026 (COORD, 17:56) — die Summe der Lohnkosten auf dem Server, von Ende zu Ende auf PGlite mit den Rechten der Produktion :
//  der Plan wird über die Tür des Planers gespeichert, die Uhr findet die Monate, `lauf` (kern.js, wie in der Edge-Funktion) liest, rechnet und legt ab,
//  der Statistiker liest. pg_net und Vault sind Attrappen : kein Netz, kein echtes Geheimnis. Monde de démonstration, inventé.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";
import { demoData } from "../../lib/demoData.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { lauf } from "../../../supabase/functions/lohnkosten-rechnen/kern.js";
import { rechnen } from "../../../supabase/functions/lohnkosten-rechnen/rechner.gen.js";
import { LOHN_SERVER_QUELLEN } from "../../modules/statistik/lohnServer1224.js";

const SQL = fs.readFileSync("supabase/migrations/20261224009200_lohnkosten_server_rechnen_1224.sql", "utf8");
const SQL3 = fs.readFileSync("supabase/migrations/20261224009300_statistik_kosten_ergaenzt_1224.sql", "utf8");
const SQL4 = fs.readFileSync("supabase/migrations/20261224015400_lohnkosten_server_abschluss_1224.sql", "utf8");
const SQL5 = "supabase/migrations/20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226.sql", ZURUECK5 = SQL5.replace("migrations", "rollback").replace(".sql", "_inverse.sql");   // 26.12. : ein Monat nach dem anderen
let db, D, wochen;
const q = async (s, p = []) => (await db.query(s, p)).rows;
const setze = async (key, wert) => { await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp()) on conflict (key) do update set value = excluded.value, version = coalesce(app_state.version, 0) + 1, updated_at = clock_timestamp()", [key, JSON.stringify(wert)]);
  await db.exec("set session_replication_role = origin"); };
/** PostgREST mit dem Dienstschlüssel. */
const rpc = async (name, args) => { const k = Object.keys(args); await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]); await db.exec("set role service_role");
  try { return (await q(`select public.${name}(${k.map((x, i) => `${x} => $${i + 1}`).join(", ")}) as r`, k.map((x) => (args[x] !== null && typeof args[x] === "object" && !Array.isArray(args[x]) ? JSON.stringify(args[x]) : args[x]))))[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };
const foto = async () => JSON.parse((await q("select value from public.app_state where key = 'state:lohnkosten'"))[0].value);
const ohneTs = (o) => { const r = { ...(o || {}) }; delete r._ts; return r; };
const summe = (o) => Object.values(ohneTs(o)).reduce((a, b) => a + b, 0);
const faellig = async (wann = null) => (await q("select f from public.lohnkosten_server_faellig(coalesce($1::timestamptz, now())) f", [wann])).map((x) => x.f);

beforeAll(async () => {
  db = await weltAufbauen(); D = demoData();
  await db.exec(`create schema if not exists net; create schema if not exists vault; create table if not exists public.rufe_bank (url text, body jsonb, kopf jsonb);
    create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000) returns bigint language plpgsql as $$ begin insert into public.rufe_bank values (url, body, headers); return 1; end $$;
    create table if not exists vault.decrypted_secrets (name text, decrypted_secret text);`);
  await db.exec("update public.app_config set value = value || '{\"planung\":\"tables\"}'::jsonb where key = 'read_from'");
  await setze("app:stammdaten", D.stammdaten); await setze("state:lohnsaetze", { loehne: D.stammdaten.loehne, zuschlaege: D.stammdaten.zuschlaege });
  wochen = D.weeks.map((w) => packWeek(unpackWeek(packWeek(w))));
  for (const [i, w] of wochen.entries()) { const r = await als(db, "master", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [D.weeks[i].tag, JSON.stringify(w)]))[0].r); if (!r.ok) throw new Error(JSON.stringify(r).slice(0, 300)); }
}, 600000);
afterAll(async () => { await db?.close(); });

describe("die Summe der Lohnkosten auf dem Server", () => {
  it("alle Schlüssel, die die Rechnung liest, werden auch überwacht", async () => {
    expect((await q("select public.lohnkosten_server_schluessel() as r"))[0].r).toEqual([...LOHN_SERVER_QUELLEN]);
  });
  it("die Wochen kommen genau so, wie der Planer sie liest", async () => {
    const tags = D.weeks.map((w) => w.tag).sort(), a = await rpc("lohnkosten_server_wochen", { p_tags: tags });
    const b = await als(db, "master", async () => (await q("select public.plan_wochen_lesen($1) as r", [tags]))[0].r);
    expect(a).toEqual(tags.map((t) => b[t].woche));
  });
  it("die Uhr ohne Adresse und ohne Schlüssel sagt, was fehlt, und ruft nichts", async () => {
    await db.exec("update public.tagesbericht_netz_uhr set edge_url = null"); expect((await q("select public.lohnkosten_server_ticken() r"))[0].r).toBe("url_fehlt");
    await db.exec("update public.tagesbericht_netz_uhr set edge_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/netz-vorschlaege'"); expect((await q("select public.lohnkosten_server_ticken() r"))[0].r).toBe("schluessel_fehlt");
    expect(await q("select * from public.rufe_bank")).toEqual([]);
  });
  it("mit beidem ruft sie die fälligen Monate, den laufenden zuerst, und keinen zweimal in zehn Minuten", async () => {
    await db.exec("insert into vault.decrypted_secrets (name, decrypted_secret) values ('netz_vorschlaege_schluessel', 'nur-bank')");
    const soll = await faellig(), jetzt = (await q("select to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM') m"))[0].m;
    expect(soll).toContain(jetzt); expect(soll[0]).toBe(jetzt);
    let n = 0; while ((await q("select public.lohnkosten_server_ticken() r"))[0].r === "aufgerufen" && n < 20) { n++; await db.exec("update public.lohnkosten_server_monate set gerechnet_am = now() where gerechnet_am is null"); }   // jeder hat geantwortet, dann der nächste
    await db.exec("update public.lohnkosten_server_monate set gerechnet_am = null");
    const rufe = await q("select url, body ->> 'monat' m, kopf ->> 'Authorization' a from public.rufe_bank");
    expect(rufe.map((r) => r.m).sort()).toEqual([...soll].sort()); expect(new Set(rufe.map((r) => r.url))).toEqual(new Set(["https://abcdefghijklmnopqrst.supabase.co/functions/v1/lohnkosten-rechnen"])); expect(rufe[0].a).toBe("Bearer nur-bank");
  });
  it("jeder Monat wird gerechnet ; Quartal und Jahr erscheinen erst mit dem letzten und sind die Summe der Monate", async () => {
    const soll = (await q("select m from public.lohnkosten_server_monate_soll((now() at time zone 'Europe/Berlin')::date) m")).map((x) => x.m), jahr = (await q("select to_char(now() at time zone 'Europe/Berlin', 'YYYY') j"))[0].j, imJahr = soll.filter((m) => m.startsWith(jahr));
    for (const m of soll) {
      const r = await lauf({ monat: m, rpc }); expect(r.fehler).toBeUndefined(); expect(r.ok).toBe(true);
      if (m < imJahr[imJahr.length - 1]) expect(Object.keys(await foto())).not.toContain(jahr);
    }
    const f = await foto(); let gesamt = 0; const je = {};
    for (const m of imJahr) { gesamt += summe(f[m]); for (const [b, c] of Object.entries(ohneTs(f[m]))) je[b] = (je[b] || 0) + c; }
    expect(gesamt).toBeGreaterThan(0); expect(ohneTs(f[jahr])).toEqual(je); expect(f[jahr]._ts.slice(0, 10)).toBe(new Date().toISOString().slice(0, 10));
    for (const k of Object.keys(f).filter((x) => /Q/.test(x))) { const n = +k.slice(-1), l = imJahr.filter((m) => k.startsWith(m.slice(0, 4)) && Math.ceil(+m.slice(5) / 3) === n); expect(summe(f[k]), k).toBe(l.reduce((a, m) => a + summe(f[m]), 0)); }
    const werte = Object.fromEntries(LOHN_SERVER_QUELLEN.map((k) => [k, k === "app:stammdaten" ? D.stammdaten : k === "state:lohnsaetze" ? { loehne: D.stammdaten.loehne, zuschlaege: D.stammdaten.zuschlaege } : null]));
    const karte = (await q("select value v from public.app_config where key = 'read_from'"))[0].v, m = imJahr.find((x) => summe(f[x]) > 0), heute = (await q("select to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') h"))[0].h;
    expect(ohneTs(f[m])).toEqual((await rechnen({ monat: m, werte, wochen, karte, heute })).perioden[m]);
  }, 300000);
  it("der Statistiker liest sie, mit ihrem Datum ; ein Mitarbeiter nicht", async () => {
    const lesen = () => q("select value from public.app_state where key = 'state:lohnkosten'");
    expect((await als(db, "statistiker", lesen)).length).toBe(1); expect((await als(db, "ma", lesen)).length).toBe(0);
  });
  it("danach ist nichts fällig ; eine geänderte Schicht macht ihren Monat fällig, ein neuer Tag alle", async () => {
    expect(await faellig("now")).toEqual([]);
    await db.exec("update public.lohnkosten_server_monate set gerechnet_am = now() - interval '11 minutes', aufgerufen_am = now() - interval '11 minutes'"); await setze("state:lohnkosten", Object.fromEntries(Object.entries(await foto()).map(([k, v]) => [k, { ...v, _ts: new Date(Date.parse(v._ts) - 11 * 60e3).toISOString() }]))); const gleicherTag = (await q("select (now() - interval '11 minutes')::date = now()::date g"))[0].g;
    if (gleicherTag) expect(await faellig()).toEqual([]);
    const w = structuredClone(wochen[0]); w.blocks = []; const tag = D.weeks[0].tag, g = await als(db, "master", async () => (await q("select public.plan_wochen_lesen(array[$1]) r", [tag]))[0].r[tag].gelesen);
    const s = await als(db, "master", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [tag, JSON.stringify(w), JSON.stringify(g)]))[0].r); expect(s.ok).toBe(true);
    const montag = (await q("select to_char(public.lohnkosten_server_montag(monday, tag), 'YYYY-MM') m from public.plan_wochen where tag = $1", [tag]))[0].m; expect(await faellig()).toContain(montag);
    expect((await faellig(new Date(Date.now() + 26 * 3600e3).toISOString())).length).toBe((await q("select count(*)::int n from public.lohnkosten_server_monate_soll((now() at time zone 'Europe/Berlin')::date + 1)"))[0].n);
  });
  it("gleich und von heute : es wird nicht geschrieben ; gelöschte Schichten senken die Summe", async () => {
    const m = (await q("select to_char(public.lohnkosten_server_montag(monday, tag), 'YYYY-MM') m from public.plan_wochen where tag = $1", [D.weeks[0].tag]))[0].m, vor = await foto();
    expect((await lauf({ monat: m, rpc })).geschrieben).toBeGreaterThan(0); const nach = await foto(); expect(summe(nach[m])).toBeLessThan(summe(vor[m]));
    expect(summe(nach[m.slice(0, 4)])).toBe(summe(vor[m.slice(0, 4)]) - summe(vor[m]) + summe(nach[m]));
    const v = (await q("select version v from public.app_state where key = 'state:lohnkosten'"))[0].v; expect((await lauf({ monat: m, rpc })).geschrieben).toBe(0); expect((await q("select version v from public.app_state where key = 'state:lohnkosten'"))[0].v).toBe(v);
  });
  it("eine nicht lesbare Quelle : nichts wird abgelegt, der Grund steht beim Monat, ohne Betrag", async () => {
    const vor = await foto(), m = D.weeks[0].tag && Object.keys(vor).find((k) => /^\d{4}-\d{2}$/.test(k)); await setze("state:lohnsaetze", null);
    expect(await lauf({ monat: m, rpc })).toMatchObject({ ok: false }); expect(await foto()).toEqual(vor);
    expect((await q("select fehler from public.lohnkosten_server_monate where monat = $1", [m]))[0].fehler).toBe("Stammdaten oder Lohnsätze nicht gelesen");
    await setze("state:lohnsaetze", { loehne: D.stammdaten.loehne }); expect(await lauf({ monat: "2026-13", rpc })).toMatchObject({ ok: false, monat: null });
  });
  it("009300 : eine fremde Summe über der des Servers wird neu gerechnet ; Monat, Quartal und Jahr", async () => {
    const m = (await faellig(new Date(Date.now() + 26 * 3600e3).toISOString()))[0], [j, mo] = m.split("-");
    await db.exec("update public.lohnkosten_server_monate set aufgerufen_am = now() - interval '11 minutes', gerechnet_am = now() - interval '11 minutes', stand_quellen = public.lohnkosten_server_stand_quellen(), stand_plan = public.lohnkosten_server_stand_plan(monat)");
    const vor = await foto(), alt = new Date(Date.now() - 20 * 60e3).toISOString(), ruhig = Object.fromEntries(Object.entries(vor).map(([k, v]) => [k, { ...v, _ts: alt }]));
    await setze("state:lohnkosten", ruhig); const basis = await faellig();
    for (const k of [m, `${j}-Q${Math.ceil(+mo / 3)}`, j]) { await setze("state:lohnkosten", { ...ruhig, [k]: { "Alte Seite": 1, _ts: new Date().toISOString() } }); expect(await faellig(), k).toContain(m); expect(basis).not.toContain(m); }
    expect((await lauf({ monat: m, rpc })).ok).toBe(true); expect(Object.keys((await foto())[j])).not.toContain("Alte Seite");
  });
  it("009300 : der Lohn setzt den Satz der Arbeitgeberanteile, und er steht danach da ; ein Fahrer nicht", async () => {
    const lies = async () => JSON.parse((await q("select value from public.app_state where key = 'app:stammdaten'"))[0].value).arbeitgeberProzent;
    const schreib = (rolle, n) => als(db, rolle, async () => { const r = (await q("select public.app_state_eigen_lesen('app:stammdaten') r"))[0].r, v = typeof r.value === "string" ? JSON.parse(r.value) : r.value; return q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2) r", [JSON.stringify({ ...v, arbeitgeberProzent: n }), r.version]); });
    await schreib("lohn", 22.5); expect(await lies()).toBe(22.5); await schreib("ma", 1).catch(() => null); expect(await lies()).toBe(22.5);
  });
  it("009300 : die bestätigten Abzüge ohne Person, nur für den, der die Lohnkosten liest", async () => {
    const e = (id, x) => ({ id, art: "bussgeld", ereignisId: "e-" + id, maId: "m1", maName: "Test Person", betrag: 60, grund: "x", status: "bestaetigt", entschiedenAm: "2026-12-01T23:30:00Z", ...x });
    await setze("state:lohnabzug_fuhrpark", { entscheidungen: [e("1"), e("2", { status: "abgelehnt" }), e("3", { art: "material_verlust" })] }); const f = () => q("select * from public.fuhrpark_abzuege_bestaetigt()");
    for (const r of ["statistiker", "lohn", "master"]) expect((await als(db, r, f)).map((x) => ({ ...x, betrag: +x.betrag })), r).toEqual([{ ereignis_id: "e-1", art: "bussgeld", betrag: 60, tag: "2026-12-02" }]);
    await expect(als(db, "ma", f)).rejects.toThrow(/Lohn/);
  });
  it("009300 : die Zahl der Personen ohne Satz steht beim Monat ; der Statistiker liest sie, ein Mitarbeiter nicht", async () => {
    const stand = () => als(db, "statistiker", () => q("select * from public.lohnkosten_stand()")), l = await stand(), m = l[0].monat; expect(l.some((x) => x.ohne_satz === 0)).toBe(true);
    expect((await lauf({ monat: m, rpc, rechner: async (a) => ({ ...(await rechnen(a)), ohneSatz: 3 }) })).ok).toBe(true); expect((await stand()).find((x) => x.monat === m).ohne_satz).toBe(3); await lauf({ monat: m, rpc });
    await expect(als(db, "ma", () => q("select * from public.lohnkosten_stand()"))).rejects.toThrow(/Lohn/);
  });
  it("die Türen gehören dem Dienstschlüssel ; krumme Summen werden abgewiesen ; zweimal eingespielt und zurück", async () => {
    for (const f of ["lohnkosten_server_quellen('2026-10')", "lohnkosten_server_wochen('{}')", "lohnkosten_server_ablegen('2026-10', '{}', '', '')", "lohnkosten_server_ticken()"]) await expect(als(db, "master", () => q(`select public.${f}`)), f).rejects.toThrow(/permission denied/);
    for (const p of [{ "2026-10": { A: 1.5 } }, { "2026-10": { A: "x" } }, { "2026-10": {}, frei: {} }, { "2026-09": {} }]) await expect(rpc("lohnkosten_server_ablegen", { p_monat: "2026-10", p_perioden: p, p_stand_plan: "", p_stand_quellen: "" })).rejects.toThrow(/Summe|Summen/);
    await db.exec(fs.readFileSync(ZURUECK5, "utf8")); await db.exec(SQL3); await db.exec(SQL3); await db.exec(fs.readFileSync("supabase/rollback/20261224009300_statistik_kosten_ergaenzt_1224_inverse.sql", "utf8")); expect((await q("select count(*)::int n from pg_proc where proname in ('lohnkosten_server_fremd', 'fuhrpark_abzuege_bestaetigt')"))[0].n).toBe(0);
    await db.exec(SQL); await db.exec(fs.readFileSync("supabase/rollback/20261224009200_lohnkosten_server_rechnen_1224_inverse.sql", "utf8"));
    expect((await q("select count(*)::int n from pg_proc where proname like 'lohnkosten_server_%'"))[0].n).toBe(0); await db.exec(SQL); await db.exec(SQL3); await db.exec(SQL4); await db.exec(fs.readFileSync(SQL5, "utf8"));
  });
});
