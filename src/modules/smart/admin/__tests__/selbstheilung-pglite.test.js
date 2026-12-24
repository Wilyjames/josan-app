// Z0 · 24.12.2026 — 20261224005700_server_selbstheilung_1224 sur l'arbre ENTIER des migrations (PGlite, monde inventé), avec un cron de banc.
// Le vrai pg_cron (annulation, coupure du serveur, tâche lente à côté) : scripts/z0-server-heilt/echt.sh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8"), DATEI = "20261224005700_server_selbstheilung_1224";
const MIG = lies(`supabase/migrations/${DATEI}.sql`), INV = lies(`supabase/rollback/${DATEI}_inverse.sql`);
let W; const q = async (s, p) => (await W.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0];
const schalter = (v) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(v)]);
const AN = (v) => schalter({ "server:selbstheilung_1224": v });
const job = (name, plan, befehl, aktiv = true) => eins("insert into cron.job (jobname, schedule, command, active) values ($1,$2,$3,$4) returning jobid", [name, plan, befehl, aktiv]);
const lauf = (id, status, vorMin, wort = "") => q("insert into cron.job_run_details (jobid, status, start_time, end_time, return_message, job_pid) values ($1,$2, clock_timestamp() - make_interval(mins => $3), case when $2 in ('succeeded','failed') then clock_timestamp() - make_interval(mins => $3) end, $4, 1)", [id, status, vorMin, wort]);
const waechter = (min = 0) => eins("select public.server_heilung_waechter(clock_timestamp() + make_interval(mins => $1))", [min]);
const laeufer = () => eins("select public.server_heilung_lauf()");
const fall = async (name) => (await q("select *, round(extract(epoch from naechster - clock_timestamp()) / 60) as in_min from public.server_heilung_fall where name = $1 order by id desc limit 1", [name]))[0];
const effekte = () => eins("select count(*)::int from public.z0_effekt");
/** Un horaire qui n'est pas parti depuis longtemps et ne part pas bientôt : une fois par an. */
const FERN = "0 0 1 6 *";

beforeAll(async () => {
  W = await weltAufbauen(); await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  await W.exec(`drop schema if exists cron cascade; create schema cron;
    create table cron.job (jobid bigint generated always as identity primary key, schedule text, command text, nodename text, nodeport int, database text default current_database(), username text default current_user, active boolean default true, jobname text unique);
    create table cron.job_run_details (jobid bigint, runid bigint generated always as identity primary key, job_pid int, database text, username text, command text, status text, return_message text, start_time timestamptz, end_time timestamptz);
    create or replace function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command returning jobid $$;
    create or replace function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;`);
  await W.exec(MIG); await W.exec(MIG);
  await W.exec("create table public.z0_effekt (was timestamptz); create table public.z0_kaputt (ja boolean); create function public.z0_tun(p timestamptz) returns void language plpgsql as $$ begin insert into public.z0_effekt values (p); if exists (select 1 from public.z0_kaputt) then raise exception 'kaputt'; end if; end $$;");
}, 600000);
afterAll(async () => { if (W) await W.close(); });
beforeEach(async () => { await W.exec("delete from cron.job; delete from cron.job_run_details; delete from public.server_heilung_fall; delete from public.server_heilung_stand; update public.server_heilung_puls set an = false, runid = 0; delete from public.z0_effekt; delete from public.z0_kaputt;"); await AN("an"); });
const kaputt = (ja) => q(ja ? "insert into public.z0_kaputt values (true)" : "delete from public.z0_kaputt");

describe("der Takt", () => {
  const vor = (p, t) => eins("select to_char(public.server_takt($1, $2::timestamptz, true) at time zone 'UTC', 'MM-DD HH24:MI')", [p, t]), nach = (p, t) => eins("select to_char(public.server_takt($1, $2::timestamptz, false) at time zone 'UTC', 'MM-DD HH24:MI')", [p, t]);
  it("Listen, Schritte, Wochentage, Monatstag", async () => {
    const t = "2030-01-10T07:20:30Z";   // Donnerstag
    expect([await vor("* * * * *", t), await nach("* * * * *", t)]).toEqual(["01-10 07:20", "01-10 07:21"]);
    expect([await vor("9-59/15 * * * *", t), await nach("9-59/15 * * * *", t)]).toEqual(["01-10 07:09", "01-10 07:24"]);
    expect([await vor("7 4,5 * * *", t), await nach("7 4,5 * * *", t)]).toEqual(["01-10 05:07", "01-11 04:07"]);
    expect([await vor("35 5 * * 1", t), await nach("35 5 * * 1", t)]).toEqual(["01-07 05:35", "01-14 05:35"]);
    expect([await vor("17 5 * * 0,2-6", "2030-01-14T07:00:00Z"), await nach("23 3 2 * *", t)]).toEqual(["01-13 05:17", "02-02 03:23"]);
    for (const p of ["30 seconds", "", null, "99 * * * *", "x * * * *", "*/0 * * * *"]) expect(await vor(p, t)).toBe(null);
  });
  it("jeder Takt aus den Migrationen wird verstanden", async () => {
    const alle = fs.readdirSync("supabase/migrations").flatMap((f) => [...lies(`supabase/migrations/${f}`).matchAll(/cron\.schedule\(\s*'[^']+'\s*,\s*'([^']+)'/g)].map((m) => m[1]));
    expect(alle.length).toBeGreaterThan(60); for (const p of new Set(alle)) expect(await vor(p, "2030-01-10T07:20:30Z"), p).toBeTruthy();
  });
});

describe("nachholen", () => {
  it("nach 1, 5 und 15 Minuten, dann jede Stunde ; am Ende genau eine Wirkung, mit der Zeit des verpassten Laufs", async () => {
    const id = await job("probe", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(id, "failed", 0); await kaputt(true);
    expect(await waechter()).toMatchObject({ neu: 1, dran: null }); const pausen = []; pausen.push(+(await fall("probe")).in_min);
    for (let i = 1; i <= 4; i += 1) { const w = await waechter(70); expect(w.dran).toBe("probe"); expect((await waechter(70)).dran).toBe(null); expect(await laeufer()).toMatchObject({ versuch: i }); pausen.push(+(await fall("probe")).in_min); expect(await effekte()).toBe(0); }
    expect(pausen).toEqual([1, 5, 15, 60, 60]);
    await kaputt(false); await waechter(70); expect(await laeufer()).toMatchObject({ nachgeholt: true }); expect(await laeufer()).toEqual({ nichts: true });
    expect(await effekte()).toBe(1); const f = await fall("probe"); expect([f.zustand, f.ende]).toEqual(["zu", "nachgeholt"]); expect(await eins("select was = $1::timestamptz from public.z0_effekt", [f.soll])).toBe(true);
    expect(await waechter(80)).toMatchObject({ neu: 0, dran: null });
  });
  it("eine nach der anderen ; ein guter normaler Lauf schließt den Fall ohne Nachholen", async () => {
    const a = await job("a", FERN, "select public.z0_tun(now())"), b = await job("b", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(a, "failed", 2); await lauf(b, "failed", 2);
    expect((await waechter()).dran).toBe("a"); expect((await waechter()).dran).toBe(null); await laeufer(); await lauf(b, "succeeded", 0); expect(await waechter()).toMatchObject({ von_allein: 1, dran: null }); expect(await effekte()).toBe(1);
  });
  it("stumm : zwei verpasste Takte ; eine tägliche Aufgabe nach einem", async () => {
    const id = await job("stuendlich", "0 * * * *", "select public.z0_tun(now())"); await waechter(); await lauf(id, "succeeded", 1); await waechter();
    expect((await waechter(59)).neu).toBe(0); expect((await waechter(125)).neu).toBe(1); expect((await fall("stuendlich")).grund).toBe("stumm");
    await W.exec("delete from cron.job; delete from public.server_heilung_fall"); await job("sicherung-taeglich", "17 1 * * *", "select public.z0_tun(now())"); await waechter(); expect((await waechter(24 * 60 + 31)).neu).toBe(1);
  });
  it("Lexoffice nie von allein ; was eine Person ausschaltet, bleibt aus", async () => {
    const l = await job("kraftstoff-lexoffice", FERN, "select public.z0_tun(now())"), l2 = await job("anders", FERN, "select public.lexoffice_x()"), aus = await job("aus", FERN, "select public.z0_tun(now())"); await waechter();
    for (const x of [l, l2, aus]) await lauf(x, "failed", 5); await q("update cron.job set active = false where jobname = 'aus'");
    for (const m of [0, 10, 100]) expect((await waechter(m)).dran).toBe(null); expect(await fall("aus")).toBe(undefined); expect((await fall("anders")).versuche).toBe(0); expect(await effekte()).toBe(0);
    // éteinte pendant qu'elle attend : le cas se ferme, rien n'est rejoué
    const m = await job("mitten", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(m, "failed", 5); expect((await waechter()).dran).toBe("mitten"); await q("update cron.job set active = false where jobname = 'mitten'"); expect(await laeufer()).toMatchObject({ ausgeschaltet: true }); expect(await effekte()).toBe(0);
  });
  it("unklar (Server mitten im Lauf gestoppt) : nur was sicher ist ; der Tagesbericht nur in seiner halben Stunde", async () => {
    const a = await job("a-mail", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(a, "failed", 5, "server restarted"); expect((await waechter()).dran).toBe(null);
    const s = await job("sicherung-taeglich", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(s, "failed", 5, "server restarted"); expect((await waechter()).dran).toBe("sicherung-taeglich"); await laeufer();
    const t = await job("tagesbericht-auto-erinnerung-morgen", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(t, "failed", 5); expect((await waechter(40)).dran).toBe(null); expect((await waechter()).dran).toBe("tagesbericht-auto-erinnerung-morgen");
  });
  it("nie neben einem laufenden oder gleich kommenden Lauf ; jede Minute : der nächste Lauf ist das Nachholen, gezählt", async () => {
    const id = await job("lang", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(id, "failed", 5); await lauf(id, "running", 1); expect((await waechter()).dran).toBe(null);
    const m = await job("push-uhr", "* * * * *", "select public.z0_tun(now())"); await waechter(); for (let i = 0; i < 4; i += 1) { await lauf(m, "failed", 0); expect((await waechter()).dran).toBe(null); } expect((await fall("push-uhr")).versuche).toBe(3);
  });
  it("Schlüssel aus : nichts ; beim Einschalten wird nichts Altes nachgeholt", async () => {
    await AN("aus"); const id = await job("probe", FERN, "select public.z0_tun(now())"); await lauf(id, "failed", 5); expect(await waechter()).toEqual({ aus: true }); expect(await laeufer()).toEqual({ aus: true });
    await AN("an"); expect(await waechter()).toMatchObject({ neu: 0, dran: null }); expect(await fall("probe")).toBe(undefined);
  });
});

describe("die echten Aufgaben", () => {
  it("jeder Befehl läuft hier zweimal für dieselbe Zeit : der zweite Lauf legt keine Glocke, keine Mail, keinen Auftrag dazu", async () => {
    const alle = new Map(fs.readdirSync("supabase/migrations").sort().flatMap((f) => [...lies(`supabase/migrations/${f}`).replace(/--[^\n]*/g, "").matchAll(/cron\.schedule\(\s*'([^']+)'\s*,\s*'[^']+'\s*,\s*(\$\w*\$|')([\s\S]*?)\2/g)].map((m) => [m[1], m[3].trim()])));
    const zahl = async () => { const l = await q("select format('%I.%I', schemaname, tablename) t from pg_tables where schemaname in ('public','net') and tablename !~ '^(server_heilung|event_log|.*_puls$|.*lauf.*|.*journal.*|.*log$)'"); return Object.fromEntries((await q(l.map((x) => `select '${x.t}' t, count(*)::int n from ${x.t}`).join(" union all "))).map((x) => [x.t, x.n])); };
    const dazu = [], ging = []; expect(alle.size).toBeGreaterThan(65);
    for (const [name, b] of alle) { if (/lexoffice|server-heilung|kehraus/.test(name + b)) continue; const s = b.replace(/now\(\)/g, "'2030-01-10T07:00:00Z'::timestamptz"); try { await W.exec(s); const v = await zahl(); await W.exec(s); const n = await zahl(); ging.push(name); for (const t of Object.keys(n)) if (n[t] > v[t]) dazu.push(`${name} ${t} +${n[t] - v[t]}`); } catch (e) { await W.exec("rollback").catch(() => {}); if (process.env.ZEIGEN) console.log(name, e.message); } }
    if (process.env.ZEIGEN) fs.writeFileSync(process.env.ZEIGEN, `${ging.join(' ')}\n${dazu}`); if (process.env.ZEIGEN) console.log(ging.length, "von", alle.size, dazu); expect(ging.length).toBeGreaterThan(50); expect(dazu).toEqual([]);
  }, 300000);
  it("keiner schließt seine Transaktion selbst : ein gescheiterter Lauf hinterlässt nichts", () => {
    for (const f of fs.readdirSync("supabase/migrations")) for (const m of lies(`supabase/migrations/${f}`).matchAll(/cron\.schedule\([\s\S]{0,400}?\)\s*;/g)) expect(m[0]).not.toMatch(/\bcommit\b|\bcall\b|vacuum/i);
  });
});

describe("wer darf", () => {
  const als = async (k, sql) => { await W.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); const r = await eins(sql); await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); return e.code; } };
  it("lesen nur die Leitung, ohne Fehlertext ; nachholen lässt sich von keinem Konto anstoßen", async () => {
    const id = await job("probe", FERN, "select public.z0_tun(now())"); await waechter(); await lauf(id, "failed", 0, "geheimer Text"); await waechter();
    const leitung = Object.keys(KONTEN), r = {}; for (const k of leitung) r[k] = await als(k, "select public.server_heilung_lesen()");
    const ja = leitung.filter((k) => r[k] && r[k].offen); expect(ja.sort()).toEqual(["chefin", "master"]); expect(r[ja[0]].offen[0]).toMatchObject({ name: "probe", grund: "fehlgeschlagen", versuche: 0, allein: true }); expect(JSON.stringify(r)).not.toContain("geheimer");
    for (const k of leitung) { expect(r[k] === "42501" || !!r[k].offen, k).toBe(true); for (const f of ["server_heilung_lauf()", "server_heilung_waechter()"]) expect(await als(k, `select public.${f}`)).toBe("42501"); expect(await als(k, "select count(*) from public.server_heilung_fall")).toBe("42501"); }
    await AN("aus"); expect(await als(ja[0], "select public.server_heilung_lesen()")).toBe("55000");
  });
  it("die Umkehr nimmt alles weg", async () => { await W.exec(INV); expect(await eins("select count(*)::int from pg_proc where proname ~ '^server_(heilung|takt)'")).toBe(0); expect(await eins("select to_regclass('public.server_heilung_fall') is null")).toBe(true); });
});
