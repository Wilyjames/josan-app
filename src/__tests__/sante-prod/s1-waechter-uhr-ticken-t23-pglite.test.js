// ============================================================
//  LAUF 4 · sante-prod S1 (a) (A.sante, T0 du 06.11.2026 21:46Z) — LE BANC
//  DE L'HORLOGE DES VEILLES AVANT SON ALLUMAGE.
//  `waechter_uhr.aktiv = false` depuis la pose du 31.10 (20261031122000) : le
//  cron rend « aus » 288 fois par jour, `erinnerungen_verarbeiten()` n'a jamais
//  tourné, la décision Q-143 (« a) Oui, tâche serveur ») n'est pas en vigueur.
//  Seul A allume (docs/W1K2-WAECHTER-UHR.md, « Wer den Schalter umlegt »).
//
//  Le banc w1k2-waechter-uhr-pglite joue l'horloge sur des ATTRAPPES. Celui-ci
//  la joue sur le SCHÉMA t23 ENTIER (toutes les migrations du dépôt, dans
//  l'ordre), avec les vraies tâches, et l'interrupteur LEVÉ seulement dans la
//  base du banc (`aktiv = true`, `uebernommen = '{}'`). Un passage de
//  `waechter_uhr_ticken()` :
//   (a) n'écrit aucune cloche des familles navigateur (ks-beleg-mahnung:*,
//       uk-bedarf:*, uk-leerstand:*, uk-freigabe:*) ;
//   (b) fait avancer d'EXACTEMENT une étape une `erinnerungen` échue, et pas
//       une non échue ;
//   (c) un 2e passage immédiat ne fait rien de plus (idempotent) ;
//   (d) ne double aucune cloche « Dokument läuft ab » déjà posée — celle du
//       porteur (dok-ablauf-ma:*, ma_fristen_glocken, joué ici pour de vrai)
//       ni celle du bureau (dok-ablauf:*, posée par le navigateur) ;
//   (e) si une tâche jette une erreur, les autres tournent et `letzte_zahlen`
//       la nomme.
//  Décor : celui de la maison (sim5-abw-notif-fz-tuev-doppelt-pglite).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");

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
const un = async (sql, p) => (await q(sql, p))[0];

const VERW = "00000000-0000-4000-8000-0000000000a1";
const EL = "00000000-0000-4000-8000-0000000000a2";
const PLAN = "00000000-0000-4000-8000-0000000000a3";
const TL = "00000000-0000-4000-8000-0000000000a4";
const MAKONTO = "00000000-0000-4000-8000-0000000000a5";
const MA = "00000000-0000-4000-8000-0000000000b1";
const TYP = "00000000-0000-4000-8000-0000000000c1";
const DOK = "00000000-0000-4000-8000-0000000000d1";
//  (d) a SON document : la clé d'unicité de log_event (dokument_warnung:<id>:<palier>) survit à
//  aufraeumen (journal append-only), et (c) a déjà fait parler DOK — (d) passerait sans rien mesurer.
const DOK_D = "00000000-0000-4000-8000-0000000000d2";
//  L'id du KV n'est PAS l'uuid de la table (miroir : ma_dokumente.source_key = id du KV) : la clé
//  du bureau doit porter celle du navigateur.
const DOK_D_KV = "dok-kv-d2";
const MA_KV = "m-anna-muster";   //  l'id du KV : dok_ablauf_ma_soll retrouve la fiche par mitarbeiter.source_key

const BROWSER_FAMILIEN = ["ks-beleg-mahnung:", "uk-bedarf:", "uk-leerstand:", "uk-freigabe:"];

const ticken = async () => (await un("select public.waechter_uhr_ticken() r")).r;
const stand = async () => un("select letzter_lauf_ok, letzter_grund, letzte_zahlen from public.waechter_uhr where id = 1");
const glocken = async () => q("select empfaenger_id::text e, typ, quelle_id, titel, ref_id::text ref from public.notifications order by created_at, id");

async function aufraeumen() {
  await db.exec(`
    delete from public.notifications;
    delete from public.erinnerungen;
    delete from public.ma_dokumente;
    delete from public.event_log where typ like 'dokument.%' or typ like 'erinnerung.%';
    update public.waechter_uhr set aktiv = true, uebernommen = '{}', letzter_lauf = null,
      letzter_lauf_ok = null, letzter_grund = null, letzte_zahlen = null where id = 1;
  `);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  //  LOT H · F-S5 (A.q-waechter, 11.11.2026) — LE SCHÉMA SE BÂTIT COMME LA PROD L'A VÉCU. 20260717000003 pose les
  //  partitions d'event_log en dur (07.2026 → 06.2027). Bâti après le 30.06.2027 au jour réel, le banc écrivait ses
  //  lignes d'audit dans event_log_default, event_log_partitionen_vorbereiten jetait, le tick rendait « teilweise » :
  //  7 rouges pour toujours. En prod les migrations ont été posées À LEUR DATE et le cron a tenu les partitions prêtes
  //  depuis. Le banc fait de même : l'horloge est tenue au jour de la dernière migration pendant le rejeu (joué en
  //  vrai, sans l'image modèle), puis rendue, et les partitions du jour réel sont préparées AVANT la première ligne
  //  du décor — la partition par défaut reste vide. L'assertion « event_log_partitionen = ok » de chaque tick reste.
  const letzte = dateien[dateien.length - 1].slice(0, 8);
  vi.useFakeTimers({ now: new Date(`${letzte.slice(0, 4)}-${letzte.slice(4, 6)}-${letzte.slice(6, 8)}T12:00:00.000Z`), toFake: ["Date"] });
  try {
    await db.exec(DECOR);
    for (const f of dateien) {
      try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
      catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
    }
    await db.exec("set timezone to 'UTC'");
  } finally { vi.useRealTimers(); }
  await db.exec("select public.event_log_partitionen_vorbereiten(3)");
  await db.exec(`
    insert into auth.users (id, email) values
      ('${VERW}', 'verwaltung@beispiel.de'), ('${EL}', 'el@beispiel.de'), ('${PLAN}', 'plan@beispiel.de'),
      ('${TL}', 'tl@beispiel.de'), ('${MAKONTO}', 'ma@beispiel.de');
    insert into public.mitarbeiter (id, name, source_key) values ('${MA}', 'Anna Muster', '${MA_KV}');
    insert into public.profiles (id, email, role, drole, aktiv) values
      ('${VERW}', 'verwaltung@beispiel.de', 'verwaltung', 'verwaltung', true),
      ('${EL}', 'el@beispiel.de', 'einsatzleiter', 'einsatzleiter', true),
      ('${PLAN}', 'plan@beispiel.de', 'einsatzplaner', 'einsatzplaner', true),
      ('${TL}', 'tl@beispiel.de', 'teamleiter', 'teamleiter', true);
    insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id) values
      ('${MAKONTO}', 'ma@beispiel.de', 'mitarbeiter', 'mitarbeiter', true, '${MA_KV}');
    insert into public.dokument_typen (id, name, warnung_tage) values ('${TYP}', 'Sachkunde §34a', '{30,7}');
  `);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("S1 (a) · waechter_uhr_ticken() sur le schéma t23, interrupteur levé dans le banc seulement", () => {
  it("le dépôt pose l'interrupteur BAS (rien n'est allumé par ce lot)", async () => {
    const src = fs.readFileSync(path.join(MIG, "20261031122000_w1k2_waechter_uhr.sql"), "utf8");
    expect(src).toMatch(/aktiv\s+boolean not null default false/);
    const neu = fs.readdirSync(MIG).filter((f) => f >= "20261108120000" && f < "20261108125000");
    for (const f of neu) expect(fs.readFileSync(path.join(MIG, f), "utf8")).not.toMatch(/set\s+aktiv\s*=\s*true/i);
  });

  it("(a) aucune cloche des familles navigateur", async () => {
    await aufraeumen();
    expect(await ticken()).toBe("gelaufen");
    const l = await glocken();
    for (const g of l) for (const p of BROWSER_FAMILIEN) expect(String(g.quelle_id || "")).not.toMatch(new RegExp("^" + p));
  }, 120000);

  //  (b) CORRIGÉ par A.sante (T1 C05, 20261106T222215Z-A_sante-B-8vye §2) : la table erinnerungen est
  //  VIDE en prod — pas d'arriéré, pas de vague à l'allumage. Ce qui compte : ce que le tick CRÉE.
  it("(b) un document qui expire dans 7 jours : au plus une erinnerungen par (document, destinataire) ; un 2e passage n'en crée pas", async () => {
    await aufraeumen();
    const DOK7 = "00000000-0000-4000-8000-0000000000d7";
    await db.query(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten)
      values ($1::uuid, $2, $3, (now() at time zone 'Europe/Berlin')::date + 7, $4::text, $5)`,
      [DOK7, MA, TYP, "dok-kv-d7", JSON.stringify({ id: "dok-kv-d7", mitarbeiterId: MA_KV, typId: TYP })]);
    expect(Number((await un("select count(*) n from public.erinnerungen")).n), "prod : table vide").toBe(0);
    const zaehlen = async () => q(`select coalesce(empfaenger_id::text, '-') e, count(*)::int n from public.erinnerungen
      where ref_tabelle = 'ma_dokumente' and ref_id = $1 group by 1`, [DOK7]);
    expect(await ticken()).toBe("gelaufen");
    const nach1 = await zaehlen();
    expect(nach1.length, "le tick pose l'escalade de la pièce").toBeGreaterThan(0);
    for (const z of nach1) expect(z.n, `une seule erinnerungen pour (${DOK7}, ${z.e})`).toBe(1);
    const st = await un("select stufe, aktiv, naechste_am::date::text d from public.erinnerungen where ref_id = $1", [DOK7]);
    expect([st.stufe, st.aktiv], "J-7 : étape 2, non échue avant l'échéance").toEqual([2, true]);
    expect(await ticken()).toBe("gelaufen");
    expect(await zaehlen()).toEqual(nach1);
    expect(Number((await un("select count(*) n from public.erinnerungen")).n)).toBe(nach1.reduce((a, z) => a + z.n, 0));
  }, 120000);

  it("(b2) complément : une erinnerungen échue avance d'une étape exactement ; une non échue ne bouge pas", async () => {
    await aufraeumen();
    await db.exec(`
      insert into public.erinnerungen (id, typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values
        ('00000000-0000-4000-8000-0000000000e1', 'tankbeleg', 'tankbelege', '00000000-0000-4000-8000-0000000000f1', now() - interval '1 hour', 1, 'teamleiter'),
        ('00000000-0000-4000-8000-0000000000e2', 'bestaetigung', 'zuweisungen', '00000000-0000-4000-8000-0000000000f2', now() - interval '1 hour', 2, 'teamleiter'),
        ('00000000-0000-4000-8000-0000000000e3', 'ln_korrektur', 'leistungsnachweise', '00000000-0000-4000-8000-0000000000f3', now() + interval '3 hours', 1, 'teamleiter');
    `);
    expect(await ticken()).toBe("gelaufen");
    const e = Object.fromEntries((await q("select id::text, stufe, aktiv from public.erinnerungen")).map((r) => [r.id.slice(-2), r]));
    expect([e.e1.stufe, e.e1.aktiv]).toEqual([2, true]);
    expect([e.e2.stufe, e.e2.aktiv]).toEqual([3, false]);
    expect([e.e3.stufe, e.e3.aktiv]).toEqual([1, true]);
    expect((await stand()).letzte_zahlen.erinnerungen).toBe(2);
  }, 120000);

  it("(c) un 2e passage immédiat ne fait rien de plus", async () => {
    await aufraeumen();
    await db.exec(`
      insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values
        ('tankbeleg', 'tankbelege', '00000000-0000-4000-8000-0000000000f4', now() - interval '1 hour', 1, 'teamleiter'),
        ('bestaetigung', 'zuweisungen', '00000000-0000-4000-8000-0000000000f5', now() - interval '1 hour', 2, 'teamleiter');
      insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ('${DOK}', '${MA}', '${TYP}', current_date + 30);
    `);
    await ticken();
    const n1 = await glocken();
    const e1 = await q("select id, stufe, aktiv, naechste_am from public.erinnerungen order by id");
    expect(await ticken()).toBe("gelaufen");
    expect(await glocken()).toEqual(n1);
    expect(await q("select id, stufe, aktiv, naechste_am from public.erinnerungen order by id")).toEqual(e1);
    expect((await stand()).letzte_zahlen.erinnerungen).toBe(0);
  }, 120000);

  it("(d) ne double aucune cloche « Dokument läuft ab » déjà posée (porteur ET bureau)", async () => {
    await aufraeumen();
    const heute = (await un("select (now() at time zone 'Europe/Berlin')::date::text d")).d;
    const ablauf = (await un("select ((now() at time zone 'Europe/Berlin')::date + 30)::text d")).d;
    //  Le même document dans les deux mondes : le KV (lu par ma_fristen_glocken et le navigateur)
    //  et la table (lue par dokumente_ablauf_pruefen).
    await db.query(`insert into public.app_state (key, value) values ('state:verwaltung', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify({
      dokumentTypen: [{ id: TYP, name: "Sachkunde §34a", warnungTage: [30, 7] }],
      maDokumente: [{ id: DOK_D_KV, mitarbeiterId: MA_KV, typId: TYP, ablaufAm: ablauf, createdAt: "2026-01-01T00:00:00.000Z" }],
    })]);
    //  La ligne de table telle que le miroir la pose (kvs_verwaltung_dokumente) : source_key = l'id du KV, daten = l'entrée.
    await db.query(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten) values ($1::uuid, $2, $3, $4::date, $6::text, $5)
      on conflict (id) do update set ablauf_am = excluded.ablauf_am, deleted_at = null, source_key = excluded.source_key, daten = excluded.daten`,
      [DOK_D, MA, TYP, ablauf, JSON.stringify({ id: DOK_D_KV, mitarbeiterId: MA_KV, typId: TYP, ablaufAm: ablauf }), DOK_D_KV]);
    //  Le porteur : la vraie tâche serveur du 05.11.
    await un("select public.ma_fristen_glocken($1::date) r", [heute]);
    //  Le bureau : la cloche que le navigateur pose (verwaltung/repository.js, dok-ablauf:<id>:<date>:<stufe>).
    await un(`select public.notification_upsert($1, 'dokument_ablauf', 'wichtig', 'Dokument läuft ab',
      $2, '{"view":"dokumente"}'::jsonb, $3, null, false) as id`,
      [VERW, `Anna Muster · Sachkunde §34a — bis ${ablauf}`, `dok-ablauf:${DOK_D_KV}:${ablauf}:30`]);
    const vorher = (await glocken()).filter((g) => g.typ === "dokument_ablauf");
    const buero = async () => un(`select text, created_at::text c, gelesen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2`,
      [VERW, `dok-ablauf:${DOK_D_KV}:${ablauf}:30`]);
    await db.query("update public.notifications set gelesen_am = now() - interval '1 minute' where empfaenger_id = $1", [VERW]);
    const bueroVorher = await buero();
    expect(vorher.some((g) => String(g.quelle_id).startsWith("dok-ablauf-ma:")), "le porteur a sa cloche (ma_fristen_glocken)").toBe(true);
    expect(await ticken()).toBe("gelaufen");
    const nachher = (await glocken()).filter((g) => g.typ === "dokument_ablauf");
    //  Par destinataire : au plus UNE cloche « Dokument läuft ab » pour ce document.
    const proEmpf = {};
    for (const g of nachher) proEmpf[g.e] = (proEmpf[g.e] || 0) + 1;
    //  (l'Einsatzleiter reçoit une cloche NEUVE et neutre — décision droits-fuites 120510 ① — ce n'est pas un jumeau)
    for (const [e, n] of Object.entries(proEmpf)) expect(n, `une seule cloche chez ${e}`).toBe(1);
    for (const g of vorher) expect(proEmpf[g.e], "chacune des cloches d'avant est encore là, seule").toBe(1);
    //  Le bureau : UNE cloche, celle de la clé du navigateur.
    expect(nachher.filter((g) => g.e === VERW).map((g) => g.quelle_id)).toEqual([`dok-ablauf:${DOK_D_KV}:${ablauf}:30`]);
    expect(await buero(), "la cloche du navigateur n'est ni réécrite, ni rajeunie, ni remise à non lue").toEqual(bueroVorher);
    //  L'escalade, elle, est bien posée (c'est le rôle de la tâche serveur).
    expect(Number((await un("select count(*) n from public.erinnerungen where typ = 'dokument_ablauf' and ref_id = $1", [DOK_D])).n)).toBe(1);
  }, 120000);

  it("(d') ordre inverse : le serveur d'abord, puis la cloche du navigateur — toujours une seule au bureau", async () => {
    await aufraeumen();
    const DOK_E = "00000000-0000-4000-8000-0000000000d3";
    const ablauf = (await un("select ((now() at time zone 'Europe/Berlin')::date + 7)::text d")).d;
    await db.query(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten) values ($1::uuid, $2, $3, $4::date, $6::text, $5)`,
      [DOK_E, MA, TYP, ablauf, JSON.stringify({ id: "dok-kv-d3", mitarbeiterId: MA_KV, typId: TYP, ablaufAm: ablauf }), "dok-kv-d3"]);
    expect(await ticken()).toBe("gelaufen");
    const id = `dok-ablauf:dok-kv-d3:${ablauf}:7`;
    const vomServer = (await glocken()).filter((g) => g.e === VERW && g.typ === "dokument_ablauf");
    expect(vomServer.map((g) => g.quelle_id), "le serveur prévient le bureau sans navigateur (Q-143)").toEqual([id]);
    //  Le navigateur passe ensuite, avec SA clé (glocke_senden → notification_upsert, même quelle_id).
    await un(`select public.notification_upsert($1, 'dokument_ablauf', 'wichtig', 'Dokument läuft ab',
      $2, '{"view":"dokumente"}'::jsonb, $3, null, false) as id`, [VERW, `Anna Muster · Sachkunde §34a — bis ${ablauf}`, id]);
    expect((await glocken()).filter((g) => g.e === VERW && g.typ === "dokument_ablauf").length).toBe(1);
  }, 120000);

  //  LOT H · décision n°32 (11.11.2026) — MINUIT À BERLIN. Le 11.11 à 00:35, (b), (d) et (d') étaient rouges : la session
  //  est en UTC (comme le cron), et dokumente_ablauf_pruefen comptait J-7 par current_date — encore la veille de 00h à
  //  01h (02h l'été). Corrigé par 20261111301000 (jour de Berlin). Ici l'heure est TENUE (PGlite lit l'horloge du
  //  banc) : rouge sans la migration à toute heure du jour, vert avec.
  for (const [nom, instant, berlin] of [
    ["hiver, 00:30 à Berlin (23:30 UTC la veille)", "2026-11-20T23:30:00.000Z", "2026-11-21"],
    ["été, 01:30 à Berlin (23:30 UTC la veille)", "2027-06-14T23:30:00.000Z", "2027-06-15"],
    ["midi (les deux jours coïncident)", "2026-11-21T11:00:00.000Z", "2026-11-21"],
  ]) {
    it(`(f) le J-7 du bureau se compte au jour de Berlin — ${nom}`, async () => {
      await aufraeumen();
      vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
      try {
        expect((await un("select (now() at time zone 'Europe/Berlin')::date::text d")).d).toBe(berlin);
        const n = berlin.replace(/-/g, "").slice(2) + nom.length;   //  un document par cas : la clé du journal survit à aufraeumen
        const id = `00000000-0000-4000-8000-0000${n.padStart(8, "0")}`;
        const kv = `dok-kv-f-${n}`;
        const ablauf = (await un("select ($1::date + 7)::text d", [berlin])).d;
        await db.query(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten) values ($1::uuid, $2, $3, $4::date, $6::text, $5)`,
          [id, MA, TYP, ablauf, JSON.stringify({ id: kv, mitarbeiterId: MA_KV, typId: TYP, ablaufAm: ablauf }), kv]);
        expect(await ticken()).toBe("gelaufen");
        const buero = (await glocken()).filter((g) => g.e === VERW && g.typ === "dokument_ablauf").map((g) => g.quelle_id);
        expect(buero, "à J-7 de Berlin, le bureau est prévenu à ce passage").toEqual([`dok-ablauf:${kv}:${ablauf}:7`]);
        expect(Number((await un("select count(*) n from public.erinnerungen where typ = 'dokument_ablauf' and ref_id = $1", [id])).n), "et l'escalade est posée").toBe(1);
        //  la veille de Berlin (J-8) n'avait rien fait partir : un 2e passage ne double rien
        expect(await ticken()).toBe("gelaufen");
        expect((await glocken()).filter((g) => g.e === VERW && g.typ === "dokument_ablauf").length).toBe(1);
      } finally { vi.useRealTimers(); }
    }, 120000);
  }

  it("(e) une tâche qui jette : les autres tournent, letzte_zahlen la nomme", async () => {
    await aufraeumen();
    await db.exec("alter table public.erinnerungen rename to erinnerungen_weg");
    try {
      expect(await ticken()).toBe("teilweise");
      const s = await stand();
      expect(s.letzter_lauf_ok).toBe(false);
      expect(s.letzter_grund).toBe("aufgabe_fehlgeschlagen");
      expect(String(s.letzte_zahlen.erinnerungen)).toMatch(/^fehler: /);
      expect(s.letzte_zahlen.dokumente_ablauf).toHaveProperty("alerts");
      expect(s.letzte_zahlen.event_log_partitionen).toBe("ok");
    } finally {
      await db.exec("alter table public.erinnerungen_weg rename to erinnerungen");
    }
  }, 120000);
});
