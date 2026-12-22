// C2-LUECKEN-A P1 (22.12.2026, concept 4.1) — banc PGlite de 20261222160000 sur l'arbre ENTIER des migrations : chaque rappel chez
// le bon destinataire, et l'issue contrôlée après transfert. De bout en bout : le vrai job (team_anforderung_auto_erinnern) pose le
// rappel, le même job le vérifie. Clé AUS : rien ne bouge. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261222160000_v2_erinnerung_empfaenger_1222.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`), INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const TAKT = (s) => { const i = s.indexOf("create or replace function public.autopilot_terrain_1214_takt()"); return s.slice(i, s.indexOf("$$;", i)); };
const KEY = "concept:v2_erinnerung_empfaenger_1222", AUTO = { "zwilling:autopilot_1214": "an", "autopilot:terrain_1214": "an" };
const FUNKTIONEN = ["v2_erinnerung_empfaenger_an()", "v2_erinnerung_empfaenger_ersatz(uuid, date)", "v2_erinnerung_empfaenger_lauf(timestamptz)"];
const WOCHE = "14.12-20.12.26", ref = (kv, bi = 0) => `${WOCHE}:${bi}:2:${kv}`;

let W, q, woche, bs;
const sub = (k) => KONTEN[k].sub;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const job = () => q("select public.team_anforderung_auto_erinnern()");
const lauf = async () => (await q("select public.v2_erinnerung_empfaenger_lauf(now()) r"))[0].r;
const glocke = (wer, typ, id) => q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id)
  values ($1, $2, 'wichtig', 'Erinnerung', 'x', $3)`, [sub(wer), typ, id]);
const wer = Object.fromEntries(Object.entries(KONTEN).map(([k, v]) => [v.sub, k]));
const offen = async () => (await q("select empfaenger_id::text e, quelle_id i from public.notifications where quelle_id like 'auto-terrain:%' and zurueckgezogen_am is null"))
  .map((x) => `${wer[x.e]} ${x.i.replace("auto-terrain:", "")}`).sort();
const schicht = async (zeilen, { status = "geplant", bi = 0, vorMin = 60 } = {}) => {
  const s = (await q(`insert into public.schichten (baustelle_id, datum, von, typ, status, woche_id, block_index, wochentag)
      values ($1, ((now() - make_interval(mins => $5)) at time zone 'Europe/Berlin')::date, ((now() - make_interval(mins => $5)) at time zone 'Europe/Berlin')::time(0), 'Tag', $2::public.schicht_status, $3, $4, 2) returning id`,
  [bs, status, woche, bi, vorMin]))[0].id;
  for (const [i, [kv, fn]] of zeilen.entries()) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_kv_id) values ($1, $2, $3, $4, $5)", [s, i, fn, `Probe ${kv}`, kv]);
  return s;
};
const anforderung = async (id, tage = 2) => {
  await q("insert into public.team_anforderung (id, typ, von, frist) values ($1, 'checkliste', $2, now() - make_interval(days => $3))", [id, sub("teamleiter"), tage]);
  await q("insert into public.team_anforderung_empfaenger (anforderung_id, profil, auto_vor_am, auto_nach_am) values ($1, $2, now() - interval '9 days', now() - interval '9 days')", [id, sub("ma")]);
};
const abwesend = (k) => q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, current_date - 2, current_date + 2, 'selbst')", [sub(k)]);
const vertretung = (profil, durch) => q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict (profil) do update set vertretung = excluded.vertretung", [profil, durch]);

beforeAll(async () => {
  W = await weltAufbauen(); q = async (sql, p) => (await W.query(sql, p)).rows;
  woche = (await q("insert into public.plan_wochen (tag, monday) values ($1, date '2026-12-14') returning id", [WOCHE]))[0].id;
  bs = (await q("insert into public.baustellen (name) values ('BS Banc') returning id"))[0].id;
}, 600000);
afterAll(async () => { if (W) await W.close(); });
beforeEach(async () => {
  for (const t of ["notifications", "autopilot_terrain_1214_journal", "team_anforderung_verlauf", "team_anforderung_empfaenger", "team_anforderung", "schicht_zeilen", "schichten", "tagesbericht_fenster", "zwilling_vertretung", "ma_checkin_status"]) await q(`delete from public.${t}`);
  await q("update public.profiles set aktiv = true where id = $1", [sub("teamleiter")]);
  await schalter({ [KEY]: "an", ...AUTO });
});

describe("le fichier", () => {
  it("aucune table, aucun effacement, aucune paie ; le Takt = 140000 plus un bloc ; l'inverse le rend à l'octet", () => {
    const code = ohneKomm(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b|create\s+table|alter\s+table/i);
    expect(code).not.toMatch(/lohn|zeitbefund|state:ist|state:anwesen/i);
    const alt = TAKT(lies("supabase/migrations/20261214140000_autopilot_terrain.sql"));
    expect(TAKT(MIG).replace(/ {2}if public\.v2_erinnerung_empfaenger_an\(\)[\s\S]*?\n {2}end if;\n/, "")).toBe(alt);
    expect(TAKT(INV)).toBe(alt);
    expect(ohneKomm(INV)).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  });
});

describe("AUS", () => {
  it("clé AUS ou absente : le job rend et laisse tout comme hier", async () => {
    for (const v of ["aus", null]) {
      await schalter({ [KEY]: v });
      await glocke("ma", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${ref("anna-a", 7)}`);
      await schicht([["bernd-b", "SAS"]], { status: "storniert" });
      const vor = await offen();
      expect(await lauf()).toEqual({ aus: true });
      expect(Object.keys((await q("select public.autopilot_terrain_1214_takt() r"))[0].r).sort()).toEqual(["lauf", "lauf_b"]);
      expect(await offen()).toEqual(vor);
      await q("delete from public.notifications"); await q("delete from public.schicht_zeilen"); await q("delete from public.schichten");
    }
  });
});

describe("AN · le rappel suit la Schicht", () => {
  it("de bout en bout : le job rappelle Anna ; Bernd la remplace → le rappel d'Anna part au passage suivant, Bernd reçoit le sien", async () => {
    const s = await schicht([["anna-a", "SAS"]]);
    await job(); expect(await offen()).toEqual([`ma checkin-ma:${ref("anna-a")}`]);
    await job();   // 45 min : l'Einsatzleitung est prévenue pour Anna
    expect(await offen()).toContain(`einsatzleiter checkin-einsatzleitung:${ref("anna-a")}`);
    await q("update public.schicht_zeilen set gemeldet_kv_id = 'bernd-b' where schicht_id = $1", [s]);
    await job();
    expect(await offen()).toEqual([`ma2 checkin-ma:${ref("bernd-b")}`]);
  });
  it("Schicht stornée → les rappels partent ; Schicht inchangée → ils restent ; semaine pas dans les tables → ils restent", async () => {
    await schicht([["anna-a", "SAS"]], { status: "storniert" }); await schicht([["bernd-b", "SAS"]], { bi: 1 });
    await glocke("ma", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${ref("anna-a")}`);
    await glocke("ma", "ma_feierabend_erinnerung", `auto-terrain:feierabend-ma:${ref("anna-a")}`);
    await glocke("ma2", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${ref("bernd-b", 1)}`);
    await glocke("ma2", "ma_checkin_erinnerung", "auto-terrain:checkin-ma:01.02-07.02.27:0:1:bernd-b");
    expect(await lauf()).toMatchObject({ schicht_weg: 2, sakra_gewechselt: 0 });
    expect(await offen()).toEqual(["ma2 checkin-ma:01.02-07.02.27:0:1:bernd-b", `ma2 checkin-ma:${ref("bernd-b", 1)}`]);
  });
  it("le Sakra prévenu ne l'est plus sur cette Schicht → son alarme part ; tant qu'il l'est, elle reste", async () => {
    const s = await schicht([["anna-a", "SAS"], ["bernd-b", "SA-UV"]]);
    await glocke("ma2", "ma_checkin_fehlt", `auto-terrain:checkin-sakra:${ref("anna-a")}`);
    expect((await lauf()).sakra_gewechselt).toBe(0);
    await q("update public.schicht_zeilen set funktion = 'SAS' where schicht_id = $1 and gemeldet_kv_id = 'bernd-b'", [s]);
    expect((await lauf()).sakra_gewechselt).toBe(1);
    expect(await offen()).toEqual([]);
  });
});

describe("AN · le destinataire absent", () => {
  it("présent : rien n'est transmis ; absent avec Vertretung : UNE cloche à la Vertretung, une seule fois ; l'original reste", async () => {
    await anforderung("a1"); await job();
    expect(await offen()).toEqual(["teamleiter anf-absender:a1"]);
    await vertretung("teamleiter", "einsatzleiter"); await abwesend("teamleiter");
    await job(); await job();
    expect(await offen()).toEqual(["einsatzleiter anf-absender:a1", "teamleiter anf-absender:a1"]);
    expect((await q("select text from public.notifications where empfaenger_id = $1", [sub("einsatzleiter")]))[0].text).toMatch(/^In Vertretung · /);
    expect((await q("select grund from public.autopilot_terrain_1214_journal where empfaenger = $1", [sub("einsatzleiter")]))[0].grund).toMatch(/an die Vertretung$/);
  });
  it("compte désactivé : pareil ; personne n'est réglé : rien d'inventé, compté « ohne_vertretung » ; Vertretung absente aussi : rien", async () => {
    await anforderung("a1"); await job();
    await q("update public.profiles set aktiv = false where id = $1", [sub("teamleiter")]);
    expect(await lauf()).toMatchObject({ weitergeleitet: 0, ohne_vertretung: 1 });
    await vertretung("teamleiter", "einsatzleiter"); await abwesend("einsatzleiter");
    expect((await lauf()).weitergeleitet).toBe(0);
    await q("delete from public.tagesbericht_fenster");
    expect((await lauf()).weitergeleitet).toBe(1);
  });
  it("« wird geschlossen » : l'Einspruch suit la Vertretung, qui peut arrêter le geste", async () => {
    await anforderung("a2", 9); await job();
    expect(await offen()).toEqual(["teamleiter anf-schliessen:a2"]);
    await vertretung("teamleiter", "einsatzleiter"); await abwesend("teamleiter"); await lauf();
    const id = (await q("select id from public.autopilot_terrain_1214_journal where art = 'anforderung_schliessen' and empfaenger = $1", [sub("einsatzleiter")]))[0].id;
    await W.exec("begin");
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("einsatzleiter"), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    expect((await q("select public.autopilot_terrain_1214_einspruch($1) r", [id]))[0].r).toBe(true);
    await W.exec("commit");
  });
  it("l'issue après transfert : la demande est réglée → les deux cloches partent ensemble", async () => {
    await anforderung("a1"); await job(); await vertretung("teamleiter", "einsatzleiter"); await abwesend("teamleiter"); await lauf();
    await q("update public.team_anforderung_empfaenger set status = 'erledigt' where anforderung_id = 'a1'");
    expect(await lauf()).toMatchObject({ erledigt: 2, weitergeleitet: 0 });
    expect(await offen()).toEqual([]);
  });
  it("Autopilot AUS : le retrait marche, aucune cloche n'est envoyée ; plafond du jour atteint : au passage suivant", async () => {
    await anforderung("a1"); await job(); await vertretung("teamleiter", "einsatzleiter"); await abwesend("teamleiter");
    await schalter({ "autopilot:terrain_1214": "aus" });
    expect((await lauf()).weitergeleitet).toBe(0);
    await schalter(AUTO);
    for (let i = 0; i < 3; i += 1) await q("insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand) values ('checkin_ma', $1, $2, 'x', 'erledigt')", [`voll${i}`, sub("einsatzleiter")]);
    expect(await lauf()).toMatchObject({ weitergeleitet: 0, gekappt: 1 });
  });
});

describe("droits et retour", () => {
  it("fermées aux comptes ; une erreur n'arrête pas le job ; inverse propre, puis deux rejeux", async () => {
    for (const f of FUNKTIONEN) for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, $2, 'execute') r", [r, `public.${f}`]))[0].r).toBe(false);
    const zahl = async () => (await q("select count(*)::int n from pg_proc where proname like 'v2_erinnerung_empfaenger%'"))[0].n;
    await W.exec("alter function public.v2_erinnerung_empfaenger_ersatz(uuid, date) rename to _weg");
    await anforderung("a1"); await job();
    expect(await offen()).toEqual(["teamleiter anf-absender:a1"]);
    await W.exec("alter function public._weg(uuid, date) rename to v2_erinnerung_empfaenger_ersatz");
    expect(await zahl()).toBe(3);
    await W.exec(INV); expect(await zahl()).toBe(0); await job();
    await W.exec(MIG); await W.exec(MIG); expect(await zahl()).toBe(3);
  });
});
