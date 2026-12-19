// ============================================================
//  WORTLAUT 532, LAUF 4, LOT K14 : LE LUNDI DU PLAN SE LIT À BERLIN.
//
//  Mesuré au staging le 11.10.2026 : plan_wochen.monday et schichten.datum
//  avaient un jour de retard sur toutes les semaines. packWeek envoie le lundi
//  comme un INSTANT (minuit à Berlin, donc la veille à 22 h ou 23 h en UTC) et
//  plan_woche_schreiben le ramenait à une date par ::timestamptz::date, en UTC.
//  Le banc du 10.10 (wortlaut-532-plan-woche-tabellen-pglite) envoyait
//  « 2026-10-12T00:00:00.000Z », minuit UTC : la seule forme qui tombait juste.
//  Ce banc envoie ce que le navigateur envoie vraiment.
//
//  PGlite en mémoire, TOUTES les migrations du dépôt dans l'ordre de la
//  production (même décor que le banc du 10.10), session en UTC comme chez
//  Supabase. Aucun réseau, aucun monde touché.
//
//  Ce que le banc tient (migration 20261011140000) :
//   ① la cause, mesurée : l'ancienne conversion rend le dimanche ; packWeek
//     transmet l'instant tel quel ;
//   ② la Schicht du lundi est datée du lundi : semaine d'été, d'hiver, les
//     deux semaines du changement d'heure, le Nouvel An ; minuit UTC et la
//     date nue restent justes ;
//   ③ la réparation : à blanc elle dit et n'écrit rien ; appliquée elle ne
//     corrige que la veille exacte, une seule fois, avec son journal ; le
//     Kraftstoff comptabilisé reprend son jour ; le retour remet ce qui était ;
//   ④ elle est au service seul.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { packWeek } from "../lib/woche.js";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const PLANER = "00000000-0000-4000-8000-0000000014a1";

async function als(rolle, sub, fn) {
  // A03 (26.10.2026) : le serveur lit les rôles dans profiles (aktuelle_rollen),
  // plus dans le claim. Un jeton FRAIS dit ce que dit le profil : on aligne donc
  // profiles.rolle sur le rôle joué (les salariés gardent leur rôle).
  await db.query("update public.profiles set rolle = $1::public.rolle where id = $2 and role <> 'mitarbeiter'", [rolle, sub]);
  const claims = JSON.stringify({ sub, user_role: rolle, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [sub]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

/** L'instant UTC où il est minuit à Berlin ce jour-là : ce que le navigateur
 *  d'un planificateur envoie (revDate(monday).toISOString()). Calculé sans
 *  dépendre du fuseau de la machine qui joue le banc. */
function berlinMitternacht(j, m, t) {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric",
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const soll = `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")} 00:00`;
  for (const stunden of [1, 2]) {
    const kandidat = new Date(Date.UTC(j, m - 1, t) - stunden * 3600000);
    const g = Object.fromEntries(fmt.formatToParts(kandidat).map((x) => [x.type, x.value]));
    if (`${g.year}-${g.month}-${g.day} ${g.hour}:${g.minute}` === soll) return kandidat.toISOString();
  }
  throw new Error(`pas de minuit berlinois pour ${soll}`);
}
const plusTage = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const tag7 = (sid) => ["07:00 - 15:00", "InfraGO", "A-K14", "", "", "", "", "", "", "", "", "", "", sid];
/** Une semaine compacte, un Kasten, les sept jours occupés. */
const woche = (tag, monday) => ({
  tag, monday,
  blocks: [{ a: "", rn: "", t: ["Strecke K14", "", "", "", "", "", ""],
    d: [0, 1, 2, 3, 4, 5, 6].map((d) => tag7(`k14-${tag}-${d}`)),
    p: [[["150 SA", "Anna Muster", "", ""], null, null, null, null, null, null]], m: [] }],
});
// 30.10.2026 (K05.4b) : l'acteur de ce banc était `einsatzplaner`, rôle
// désactivé par défaut depuis le retrait (Inhaber, QCM) — il ne porte plus
// plan.write et n'écrit donc plus une semaine. Le planificateur du standard
// est `einsatzleiter` (seed.sql, même ligne plan.write que l'ancien rôle).
// Les zusicherungen sont inchangées. Pour les refus de « ④ au service seul »
// le changement d'acteur RENFORCE la mesure : le refus est désormais prouvé
// contre un compte qui PORTE les droits de planification, au lieu d'un rôle
// qui n'en a plus aucun.
const schreiben = (w) => als("einsatzleiter", PLANER, async () =>
  (await eins("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [w.tag, JSON.stringify(w)])).r);
const montagIn = async (tag) => (await eins("select monday::text as m from public.plan_wochen where tag = $1", [tag])).m;
const datenIn = async (tag) => (await q(
  `select s.wochentag, s.datum::text as datum from public.schichten s
     join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 order by s.wochentag`, [tag]))
  .map((r) => r.datum);
const reparieren = async (anwenden) => (await eins("select public.plan_datum_reparieren($1) as r", [anwenden])).r;
const zurueck = async (anwenden) => (await eins("select public.plan_datum_reparatur_zurueck($1) as r", [anwenden])).r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  // Supabase parle en UTC : le défaut ne se voit qu'ainsi.
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values ('${PLANER}', 'planer-k14@test');
    insert into public.profiles (id, email, role) values ('${PLANER}', 'planer-k14@test', 'dispo');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K14 ① · la cause, mesurée", () => {
  it("le navigateur envoie la veille à 22 h (été) ou 23 h (hiver), et packWeek ne la touche pas", () => {
    expect(berlinMitternacht(2026, 10, 19)).toBe("2026-10-18T22:00:00.000Z");
    expect(berlinMitternacht(2026, 12, 14)).toBe("2026-12-13T23:00:00.000Z");
    expect(packWeek({ tag: "19.10-25.10.26", monday: "2026-10-18T22:00:00.000Z", blocks: [] }).monday)
      .toBe("2026-10-18T22:00:00.000Z");
  });

  it("l'ancienne ligne, ::timestamptz::date en UTC, rend le DIMANCHE ; plan_montag rend le lundi", async () => {
    const r = await eins(`select ('2026-10-18T22:00:00.000Z'::timestamptz)::date::text as alt,
                                 public.plan_montag('2026-10-18T22:00:00.000Z')::text as neu`);
    expect(r.alt).toBe("2026-10-18");
    expect(r.neu).toBe("2026-10-19");
  });
});

describe("K14 ② · la Schicht du lundi est datée du lundi", () => {
  const FAELLE = [
    ["semaine d'été", "19.10-25.10.26", [2026, 10, 19]],
    ["semaine d'hiver", "14.12-20.12.26", [2026, 12, 14]],
    ["première semaine d'heure d'hiver (passage le dimanche 25.10)", "26.10-01.11.26", [2026, 10, 26]],
    ["première semaine d'heure d'été (passage le dimanche 29.03)", "30.03-05.04.26", [2026, 3, 30]],
    ["semaine du Nouvel An", "28.12-03.01.27", [2026, 12, 28]],
  ];
  for (const [name, tag, [j, m, t]] of FAELLE) {
    it(`${name} (${tag}) : plan_wochen.monday et les sept jours`, async () => {
      const r = await schreiben(woche(tag, berlinMitternacht(j, m, t)));
      expect(r.ok, JSON.stringify(r)).toBe(true);
      const montag = `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
      expect(await montagIn(tag)).toBe(montag);
      expect(await datenIn(tag)).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => plusTage(montag, d)));
    });
  }

  it("minuit UTC (import Excel, outil sans TZ) et la date nue restent justes", async () => {
    expect((await schreiben(woche("02.11-08.11.26", "2026-11-02T00:00:00.000Z"))).ok).toBe(true);
    expect(await montagIn("02.11-08.11.26")).toBe("2026-11-02");
    expect((await schreiben(woche("09.11-15.11.26", "2026-11-09"))).ok).toBe(true);
    expect((await datenIn("09.11-15.11.26"))[0]).toBe("2026-11-09");
  });

  it("un lundi illisible reste refusé par son code, comme avant", async () => {
    const r = await schreiben(woche("16.11-22.11.26", "kein Datum"));
    expect(r.ok).toBe(false);
    expect(r.code).toBe("woche_ohne_montag");
  });
});

describe("K14 ③ · la réparation des lignes déjà écrites", () => {
  const A = "23.11-29.11.26";   // écrite par le navigateur, puis décalée comme l'ancienne fonction le faisait
  const B = "30.11-06.12.26";   // juste, et une Schicht qui s'écarte autrement : dite, jamais touchée
  let schichtMontagA;

  beforeAll(async () => {
    expect((await schreiben(woche(A, berlinMitternacht(2026, 11, 23)))).ok).toBe(true);
    expect((await schreiben(woche(B, berlinMitternacht(2026, 11, 30)))).ok).toBe(true);
    // ce que l'ancienne plan_woche_schreiben laissait : un jour de moins partout
    await db.exec(`
      select set_config('josan.intern', 'on', false);
      update public.plan_wochen set monday = monday - 1 where tag = '${A}';
      update public.schichten s set datum = s.datum - 1
        from public.plan_wochen w where w.id = s.woche_id and w.tag = '${A}';
      update public.schichten s set datum = s.datum - 3
        from public.plan_wochen w where w.id = s.woche_id and w.tag = '${B}' and s.wochentag = 4;
      select set_config('josan.intern', '', false);
    `);
    schichtMontagA = (await eins(`select s.id from public.schichten s join public.plan_wochen w on w.id = s.woche_id
                                   where w.tag = $1 and s.wochentag = 0`, [A])).id;
    // une demande de Kraftstoff acceptée, rattachée au lundi décalé : elle est comptée la veille
    const ma = (await eins("insert into public.mitarbeiter (name) values ('Kurt K14') returning id")).id;
    await q(`insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id, status, betrag_freigegeben)
             values ($1, $2, 'angenommen', 12.50)`, [ma, schichtMontagA]);
    const k = await eins("select verbucht_tag::text as t from public.kraftstoff_anfragen where schicht_id = $1", [schichtMontagA]);
    expect(k.t, "le Kraftstoff a bien été compté au jour décalé").toBe("2026-11-22");
  });

  it("à blanc : elle dit ce qu'elle toucherait, et n'écrit rien", async () => {
    const r = await reparieren(false);
    expect(r.angewendet).toBe(false);
    expect(r.wochen.einen_tag_frueh).toBe(1);
    expect(r.schichten.einen_tag_frueh).toBe(7);
    expect(r.schichten.abweichend).toBe(1);
    expect(r.kraftstoff_neu_zu_verbuchen).toBe(1);
    expect(r.nicht_angefasst).toEqual([expect.objectContaining({ tag: B, wochentag: 4, befund: "abweichend" })]);
    expect(await montagIn(A)).toBe("2026-11-22");
    expect((await eins("select count(*)::int as n from public.plan_datum_reparatur")).n).toBe(0);
  });

  it("appliquée : la veille exacte redevient le jour voulu, le reste ne bouge pas", async () => {
    const r = await reparieren(true);
    expect(r.angewendet, JSON.stringify(r)).toBe(true);
    expect(r.geaendert).toEqual({ wochen: 1, schichten: 7, kraftstoff_neu_verbucht: 1 });
    expect(r.nachher.wochen.einen_tag_frueh).toBe(0);
    expect(r.nachher.schichten.einen_tag_frueh).toBe(0);
    expect(await montagIn(A)).toBe("2026-11-23");
    expect(await datenIn(A)).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => plusTage("2026-11-23", d)));
    // le vendredi 04.12 posé trois jours plus tôt : dit, pas corrigé
    expect((await datenIn(B))[4], "l'écart de trois jours est dit, pas corrigé").toBe("2026-12-01");
    const j = await q("select tabelle, alt::text, neu::text from public.plan_datum_reparatur where lauf = $1", [r.lauf]);
    expect(j).toHaveLength(8);
    expect(j.every((x) => plusTage(x.alt, 1) === x.neu)).toBe(true);
    const k = await eins("select verbucht_tag::text as t from public.kraftstoff_anfragen where schicht_id = $1", [schichtMontagA]);
    expect(k.t, "le Kraftstoff a repris le jour de la Schicht").toBe("2026-11-23");
    const agg = await q("select tag::text as tag, baustellen_kosten::text as b from public.agg_kraftstoff where tag in ('2026-11-22','2026-11-23') order by tag");
    expect(agg.find((x) => x.tag === "2026-11-23").b).toBe("12.50");
    expect(Number((agg.find((x) => x.tag === "2026-11-22") || { b: 0 }).b)).toBe(0);
  });

  it("une seconde application est refusée, et n'écrit rien", async () => {
    const r = await reparieren(true);
    expect(r.angewendet).toBe(false);
    expect(r.code).toBe("bereits_angewendet");
    expect((await eins("select count(*)::int as n from public.plan_datum_reparatur")).n).toBe(8);
  });

  it("le chemin de retour remet ce qui était, puis rouvre la porte d'un nouveau passage", async () => {
    const vorschau = await zurueck(false);
    expect(vorschau).toMatchObject({ angewendet: false, wochen_zuruecknehmbar: 1, schichten_zuruecknehmbar: 7,
      wochen_seither_geaendert: 0, schichten_seither_geaendert: 0 });
    expect(await montagIn(A)).toBe("2026-11-23");
    const r = await zurueck(true);
    expect(r.zurueckgenommen).toEqual({ wochen: 1, schichten: 7, kraftstoff_neu_verbucht: 1 });
    expect(await montagIn(A)).toBe("2026-11-22");
    expect((await datenIn(A))[0]).toBe("2026-11-22");
    expect((await zurueck(false)).code).toBe("nichts_zurueckzunehmen");
    const neu = await reparieren(true);
    expect(neu.angewendet).toBe(true);
    expect(neu.geaendert.schichten).toBe(7);
    expect(await montagIn(A)).toBe("2026-11-23");
  });

  it("une semaine réécrite après la correction garde le jour juste (l'écrivain ne redécale plus)", async () => {
    const l = (await als("einsatzleiter", PLANER, async () =>
      (await eins("select public.plan_woche_lesen($1) as r", [A])).r));
    l.woche.blocks[0].d[0][0] = "06:00 - 14:00";
    const r = await als("einsatzleiter", PLANER, async () =>
      (await eins("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r",
        [A, JSON.stringify(l.woche), JSON.stringify(l.gelesen)])).r);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await datenIn(A)).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => plusTage("2026-11-23", d)));
    expect((await reparieren(false)).schichten.einen_tag_frueh).toBe(0);
  });
});

describe("K14 ④ · au service seul", () => {
  it("un compte connecté, même planificateur, ne lance ni la réparation ni son retour", async () => {
    expect(await fehler(als("einsatzleiter", PLANER, () => reparieren(false)))).toMatch(/permission denied/i);
    expect(await fehler(als("einsatzleiter", PLANER, () => zurueck(false)))).toMatch(/permission denied/i);
    expect(await fehler(als("einsatzleiter", PLANER, () => q("select * from public.plan_datum_reparatur")))).toMatch(/permission denied/i);
  });
});
