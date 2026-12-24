// Z0 (24.12.2026) · 20261224006100_zwilling_nachpruefung_1224 (PGlite, ganzer Baum). ALLES ERFUNDEN.
//  Der Server schließt, was nicht mehr wahr ist ; er öffnet nichts, läutet nicht, und er schließt nichts, was niemand ganz gemessen hat.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { traegerOhneRechtListe } from "../../lib/n3TraegerOhneRecht1213.js";
import { entscheidungId } from "../../lib/entscheidungen.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";

const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
const cronDa = () => db.exec("create or replace function cron.unschedule(text) returns boolean language plpgsql as $$ begin delete from cron.job where jobname = $1; return true; end $$");
const N = "20261224006100_zwilling_nachpruefung_1224", MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`), ZAEHLEN = lies("scripts/z0-nachpruefung/zaehlen.sql");
let db, nr = 0;
const q = async (s, p) => (await db.query(s, p)).rows, id = (d) => KONTEN.find((k) => k.drole === d).id;
const als = async (drole, sql, p) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id(drole), role: "authenticated" })]); await db.exec("set role authenticated");
  try { return await q(sql, p); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const F = (regel, n, inhaber) => ({ id: `${regel}:${n}`, herkunft: regel, regel, titel: "Fall", daten: { text: "x" }, schwere: "orange", inhaber });
const melden = (drole, regel, fakten) => als(drole, "select public.zwilling_fakten_melden('kompass', array[$1], $2::jsonb) r", [regel, JSON.stringify(fakten)]);
const vor = (min) => `now() - interval '${min} minutes'`;
const alt = (min) => db.exec(`update public.zwilling_fakten set letzte_am = ${vor(min)} where offen and quelle = 'kompass'; update public.zwilling_zeuge set zuletzt = ${vor(min)}`);
const sitzung = (drole, regel, seit) => db.exec(`update public.zwilling_regel_zeuge set seit = ${vor(seit)} where regel = '${regel}' and profil_id = '${id(drole)}'`);
const lauf = async () => (await q("select public.zwilling_nachpruefung() r"))[0].r, offen = async (regel) => (await q("select id from public.zwilling_fakten where offen and regel = $1 order by id", [regel])).map((x) => x.id.replace(`kompass:${regel}:`, ""));
const an = (k, v) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [k]: v })]);
const leer = () => db.exec("delete from public.zwilling_fakten; delete from public.zwilling_regel_zeuge; delete from public.zwilling_zeuge; delete from public.zwilling_melde_puls");
const zaehlen = async () => Object.fromEntries((await db.exec(ZAEHLEN)).flatMap((r) => r.rows || []).filter((x) => x.regel).map((x) => [x.regel, x]));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG); await db.exec(MIG); await db.exec(lies("supabase/migrations/20261224014700_zwilling_nachpruefung_traeger_1224.sql"));   // 24.12, abends : der neue Körper des Schirms ist bekannt
  for (const k of ["zwilling:ein_zustand_1213", "concept:v2_ueberwachung_1218", "n3:q2_reste_1213", "zwilling:nachpruefung_1224"]) await an(k, "an");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("gemessen und nicht mehr gesagt", () => {
  const R = "rechnung_fehlt", I = ["chefin", "verwaltung"];
  it("der Fall aus der Produktion : ein Zeuge kommt nie zurück, ein anderer Träger misst ganz und sagt ihn nicht : zu, ohne Glocke ; der wahre bleibt", async () => {
    await leer(); await melden("chefin", R, [F(R, "a", I), F(R, "b", I)]); await alt(1440);
    const vorher = (await q("select (select count(*) from public.notifications)::int n, (select count(*) from public.zwilling_fakten)::int f"))[0];
    await melden("verwaltung", R, [F(R, "b", I)]); expect(await lauf(), "erster Durchgang der Sitzung : die Wochen kommen noch").toEqual({ geschlossen: {} });
    await sitzung("verwaltung", R, 11); expect(await lauf()).toEqual({ geschlossen: { [R]: 1 } }); expect(await offen(R)).toEqual(["b"]);
    expect((await q("select ende, daten ->> 'abschluss' a, cardinality(melder) m from public.zwilling_fakten where id = 'kompass:rechnung_fehlt:a'"))[0]).toEqual({ ende: "nicht_mehr_gemeldet", a: "Vom Server nachgeprüft", m: 0 });
    expect((await q("select (select count(*) from public.notifications)::int n, (select count(*) from public.zwilling_fakten)::int f"))[0]).toEqual(vorher); expect(await lauf()).toEqual({ geschlossen: {} });
  });
  it("wer ihn noch sieht, öffnet ihn wieder, ohne den Vermerk", async () => {
    await melden("chefin", R, [F(R, "a", I)]); expect(await offen(R)).toContain("a"); expect((await q("select daten ? 'abschluss' x, ende from public.zwilling_fakten where id = 'kompass:rechnung_fehlt:a'"))[0]).toEqual({ x: false, ende: null });
  });
  it("Feiertage, niemand misst : nach Tagen bleibt alles offen", async () => { await leer(); await melden("chefin", R, [F(R, "a", I)]); await alt(9 * 1440); expect(await lauf()).toEqual({ geschlossen: {} }); expect(await offen(R)).toEqual(["a"]); });
  it("ein Konto, das den Fall nicht trägt, zählt nicht ; ein Zeuge, der noch da ist, hält ihn ; zu früh zählt nicht", async () => {
    await melden("lohn", R, []); await sitzung("lohn", R, 60); expect(await lauf()).toEqual({ geschlossen: {} });
    await melden("verwaltung", R, []); await sitzung("verwaltung", R, 60); await db.exec(`update public.zwilling_zeuge set zuletzt = ${vor(44)} where profil_id = '${id("chefin")}'`); expect(await lauf()).toEqual({ geschlossen: {} });
    await db.exec(`update public.zwilling_zeuge set zuletzt = ${vor(46)} where profil_id = '${id("chefin")}'; update public.zwilling_fakten set letzte_am = ${vor(44)}`); expect(await lauf()).toEqual({ geschlossen: {} });
    await db.exec(`update public.zwilling_fakten set letzte_am = ${vor(46)}`); expect(await lauf()).toEqual({ geschlossen: { [R]: 1 } });
  });
  it("Nachweise sieht jedes Profil nur zum Teil : es braucht dieselben Profile wie der stumme Zeuge", async () => {
    const W = "nachweis_laeuft_ab"; await leer(); await melden("chefin", W, [F(W, "p", I)]); await alt(1440);
    await melden("verwaltung", W, []); await sitzung("verwaltung", W, 60); expect(await lauf()).toEqual({ geschlossen: {} });
    await q("update public.profiles set droles = array['verwaltung','chefin'], drole = 'chefin' where id = $1", [id("verwaltung")]);
    try { const p = async (d) => (await q("select public.zwilling_verteil_profile($1) p", [id(d)]))[0].p; expect((await p("chefin")).length).toBeGreaterThan(0); expect(await p("verwaltung")).toEqual(expect.arrayContaining(await p("chefin")));
      expect(await lauf()).toEqual({ geschlossen: { [W]: 1 } }); } finally { await q("update public.profiles set droles = array['verwaltung'], drole = 'verwaltung' where id = $1", [id("verwaltung")]); }
  });
  it("die Zählung vorher sagt nie weniger, als danach geschlossen wird, und sie schreibt nichts", async () => {
    await leer(); await melden("chefin", R, [F(R, "a", I), F(R, "b", I)]); await alt(1440); await melden("verwaltung", R, [F(R, "b", I)]); await sitzung("verwaltung", R, 60);
    expect((await zaehlen())[R]).toEqual({ regel: R, offen: 2, sicher: 0, hoechstens: 1, anfragen_noch: null, koerper_ok: true }); expect(await lauf()).toEqual({ geschlossen: { [R]: 1 } });
  });
});

describe("der Server rechnet selbst", () => {
  const T = "traeger_ohne_recht", uuid = () => `00000000-0000-4000-9000-${String((nr += 1)).padStart(12, "0")}`;
  const wahr = async () => (await q("select public.zwilling_traeger_wahr() w"))[0].w;
  const schirm = async () => traegerOhneRechtListe((await als("master", "select public.n3_traeger_ohne_recht() r"))[0].r).map((x) => `kompass:${entscheidungId(T, x.id)}`.toLowerCase());
  it("Träger ohne Recht : dieselbe Liste wie der Schirm, Fall für Fall ; was nicht mehr stimmt, geht zu", async () => {
    await leer(); await q("insert into public.tagesbericht_funktionen (id, name) values ('tank_ln', 'Tank') on conflict (id) do update set archiviert_am = null");
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('probe_6100', 'Probe', $1::jsonb)", [JSON.stringify([{ nr: 1, funktion_id: "tank_ln", titel: "Tank", frist_tage: 1 }])]);
    for (const [d, art] of [["verwaltung", "haupt"], ["lohn", "vertretung"], ["einsatzleiter", "vertretung"]]) await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'tank_ln', $3, current_date - 9)", [uuid(), id(d), art]);
    const s = await schirm(); expect(s.length).toBeGreaterThan(1); expect((await wahr()).sort()).toEqual([...new Set(s)].sort());
    await melden("master", T, [...new Set(s)].map((x) => ({ ...F(T, "x", ["master", "chefin"]), id: x.replace("kompass:", "") }))); expect((await zaehlen())[T]).toMatchObject({ sicher: 0, koerper_ok: true }); expect(await lauf()).toEqual({ geschlossen: {} });
    await q("update public.profiles set droles = array['verwaltung','kraftstoff'] where id = $1", [id("verwaltung")]);
    const s2 = await schirm(); expect(s2.length).toBeLessThan(s.length); expect((await wahr()).sort()).toEqual([...new Set(s2)].sort());
    const n = new Set(s).size - new Set(s2).size; expect((await zaehlen())[T]).toMatchObject({ offen: new Set(s).size, sicher: n }); expect(await lauf()).toEqual({ geschlossen: { [T]: n } }); expect((await offen(T)).length).toBe(new Set(s2).size);
  });
  it("die Funktion des Schirms ist eine andere geworden, oder ihr Schlüssel ist aus : nichts geht zu", async () => {
    await q("update public.tagesbericht_zuordnungen set archiviert_am = now() where funktion_id = 'tank_ln'"); expect((await wahr()).filter((x) => x.includes("tank_ln"))).toEqual([]); const n = (await offen(T)).length; expect(n).toBeGreaterThan(0);
    await an("n3:q2_reste_1213", "aus"); expect(await wahr()).toBe(null); expect(await lauf()).toEqual({ geschlossen: {} }); await an("n3:q2_reste_1213", "an");
    await db.exec("begin"); try { const def = (await q("select pg_get_functiondef('public.n3_traeger_ohne_recht()'::regprocedure) d"))[0].d; await db.exec(def.replace("v_heute date :=", "v_heute  date :=")); expect(await wahr()).toBe(null); expect(await lauf()).toEqual({ geschlossen: {} }); expect((await zaehlen0())[T].koerper_ok).toBe(false); } finally { await db.exec("rollback"); }
    expect(await lauf()).toEqual({ geschlossen: { [T]: n } });
  });
  const zaehlen0 = async () => Object.fromEntries((await db.exec(ZAEHLEN.replace(/begin transaction read only;|commit;/g, ""))).flatMap((r) => r.rows || []).filter((x) => x.regel).map((x) => [x.regel, x]));
  it("Abwesenheit ungeklärt : zu, wenn keine Anfrage mehr auf eine Entscheidung wartet ; unlesbar : nichts", async () => {
    const A = "abwesenheit_offen", setze = (v) => q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [v]), a = (status, m = {}) => ({ id: "x", typ: "urlaub", status, von: "2026-12-28", bis: "2026-12-30", ...m });
    await db.exec("begin"); try {
      await db.exec("set local session_replication_role = replica"); await leer(); await setze(JSON.stringify([a("eingereicht"), a("genehmigt")]));
      await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, schwere, inhaber, geschuetzt, melder) values ('kompass:abwesenheit_offen:gesamt','kompass',$1,$1,'x','orange',array['verwaltung'],true,array[$2]::uuid[])", [A, id("verwaltung")]);
      expect(await lauf()).toEqual({ geschlossen: {} }); await setze("{kaputt"); expect(await lauf()).toEqual({ geschlossen: {} }); await setze('{"a":1}'); expect(await lauf()).toEqual({ geschlossen: {} });
      for (const s of ["eingereicht", "in_pruefung", "beantragt", "pruefung", "rueckfrage", "kollege", "genehmigt", "abgelehnt", "zurueckgezogen", ""]) { await setze(JSON.stringify([a(s)])); expect((await q("select public.zwilling_abwesenheit_wahr() w"))[0].w, s).toBe(abwesenheitUnentschieden(s)); }
      await setze(JSON.stringify([a("eingereicht", { deletedAt: "2026-12-24" }), a("eingereicht", { typ: "vorschuss" }), a("genehmigt")])); expect(await lauf()).toEqual({ geschlossen: { [A]: 1 } });
    } finally { await db.exec("rollback"); }
  });
});

describe("Schlüssel, Rechte, zurück", () => {
  it("AUS : nichts notiert, nichts geschlossen", async () => {
    await an("zwilling:nachpruefung_1224", "aus"); await leer(); await melden("chefin", "rechnung_fehlt", [F("rechnung_fehlt", "a", ["chefin"])]); expect((await q("select count(*)::int n from public.zwilling_regel_zeuge"))[0].n).toBe(0); expect(await lauf()).toEqual({ aus: true }); expect(await offen("rechnung_fehlt")).toEqual(["a"]);
  });
  it("kein Konto ruft es, kein Konto liest die Tabelle", async () => {
    for (const f of ["zwilling_nachpruefung()", "zwilling_nachpruefung_faelle()", "zwilling_traeger_wahr()", "zwilling_abwesenheit_wahr()", "zwilling_nachpruefung_an()"]) await expect(als("master", `select public.${f}`), f).rejects.toThrow(/permission denied/);
    await expect(als("master", "select * from public.zwilling_regel_zeuge")).rejects.toThrow(/permission denied/);
  });
  it("zurück : alles weg, das Melden geht weiter wie vorher ; noch einmal hin", async () => {
    await cronDa(); await db.exec(INV); expect((await q("select count(*)::int n from pg_proc where proname like 'zwilling_nachpruefung%' or proname like 'zwilling_regel_zeuge%' or proname in ('zwilling_traeger_wahr','zwilling_abwesenheit_wahr')"))[0].n).toBe(0);
    await melden("chefin", "rechnung_fehlt", [F("rechnung_fehlt", "c", ["chefin"])]); expect(await offen("rechnung_fehlt")).toEqual(["c"]); await db.exec(INV); await db.exec(MIG);
  });
  it("die Migration öffnet nichts und fasst keine bestehende Funktion an", () => {
    const s = MIG.replace(/--.*$/gm, ""); expect(s).not.toMatch(/offen = true|insert into public\.(zwilling_fakten|notifications)/i);
    const vorher = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql") && f < N && !/lohn/i.test(f)).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const m of s.matchAll(/create or replace function (public\.\w+)\(/g)) expect(vorher.includes(`function ${m[1]}(`), m[1]).toBe(false);
  });
});
