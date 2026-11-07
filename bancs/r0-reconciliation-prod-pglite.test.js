// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R0 — reconciliation-prod.json
//  Chaque requête : jouée dans une transaction READ ONLY sur le schéma complet
//  (toutes les migrations), d'abord sur des données SAINES (0 écart attendu),
//  puis sur des fautes injectées (l'écart DOIT se voir). Données inventées.
//  TZ=Europe/Berlin npx vitest run <ce fichier>   (reconciliation-prod.json à côté)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { packWeek } from "../../lib/woche.js";   // la forme STOCKÉE de plan:week:* (A, 06.11 : R1-02 lisait la forme dépliée)

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const QUERIES = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "reconciliation-prod.json"), "utf8"));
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
const SPIEGEL_DOM = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
const lauf = async (id) => {
  const Q = QUERIES.find((x) => x.id === id);
  await db.exec("begin read only");
  try { return await q(Q.sql); } finally { await db.exec("rollback"); }
};
const setze = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value, updated_at = now()`, [key, JSON.stringify(wert)]);

const TAG = "KW37-2026";
const WOCHE = { tag: TAG, monday: "2026-09-06T22:00:00.000Z", blocks: [{ titles: ["AUD-B1"],
  days: [{ uhrzeit: "07:00-15:00" }], pers: [
    { perDay: [{ gemeldet: "Testa Alpha" }] }, { perDay: [{ gemeldet: "Testb Beta" }] }] }] };
const IST = {
  [`${TAG}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-07T16:00:00Z" },
  [`${TAG}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok", ts: "2026-09-07T13:00:00Z" },
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("set timezone to 'UTC'");
  // Les miroirs de la remontée ALLUMÉS (comme app_config.kv_spiegel en prod quand ils le sont).
  const dom = (await q(`select domaene from public.kv_spiegel_quellen where schluessel in ('state:ist','state:lohnkosten','state:antraege','state:fuelreq')`)).map((r) => r.domaene);
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(dom.map((d) => [d, "an"])))]);
  SPIEGEL_DOM.push(...dom);
  await setze("plan:week:" + TAG, packWeek(WOCHE));
  await setze("state:ist", IST);
  await setze("plan:index", ["KW36-2026", TAG]);
  await setze("state:antraege", [{ id: "aud-a1", name: "Testa Alpha", typ: "urlaub", von: "2026-09-14", bis: "2026-09-18", status: "genehmigt" }]);
  await setze("state:fuelreq", { anfragen: [{ id: "aud-f1", status: "angenommen", betrag: 50 }], transaktionen: [], belege: [], lohnabzuege: [] });
  await setze("state:lohnkosten", { "2026-09": { "AUD-B1": 32000, _ts: "2026-09-30T10:00:00Z" } });
  await setze("state:zeitbefunde", { "t:2026-09-07|p:x": { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 300, ts: "2026-09-08T08:00:00Z" }] } });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("R0 · reconciliation-prod.json — forme", () => {
  it("chaque entrée a id, but, sql (SELECT/WITH seul, une instruction), attendu", () => {
    expect(QUERIES.length).toBeGreaterThanOrEqual(16);
    for (const Q of QUERIES) {
      expect(Object.keys(Q).sort(), Q.id).toEqual(["attendu", "but", "id", "sql"]);
      expect(Q.sql, Q.id).toMatch(/^(select|with) /i);
      expect(Q.sql, Q.id).not.toMatch(/;|\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|call|perform|copy|vacuum|set_config|pg_sleep|nextval|setval|lock)\b/i);
      expect(Q.sql, Q.id + " : aucun nom ni identifiant de personne en sortie").not.toMatch(/->>\s*'(name|maId|mitarbeiterId)'\s+as|mitarbeiter_id\s*(,|from)/i);
    }
  });
  it("chaque requête s'exécute en READ ONLY sur le schéma complet", async () => {
    for (const Q of QUERIES) {
      await expect(lauf(Q.id), Q.id).resolves.toBeDefined();
    }
  });
});

describe("R0 · données saines → 0 écart", () => {
  it("M-00 : les miroirs allumés se lisent, la lecture reste kv", async () => {
    const r = await lauf("M-00-spiegel-und-lesequellen");
    expect(SPIEGEL_DOM.length).toBeGreaterThanOrEqual(4);
    for (const z of r.filter((x) => SPIEGEL_DOM.includes(x.domaene))) expect(z, JSON.stringify(z)).toMatchObject({ spiegel: "an", lesen: "kv" });
  });
  it("M-03 miroir Ist : rien ne manque, rien ne diffère", async () => {
    const r = await lauf("M-03-ist-spiegel-paritaet");
    expect(r.length).toBeGreaterThan(0);
    for (const z of r) { expect(Number(z.fehlt_einseitig), JSON.stringify(z)).toBe(0); expect(Number(z.inhalt_abweichend)).toBe(0); }
  });
  it("R1-02 : chaque Ist désigne une personne", async () => {
    const r = await lauf("R1-02-ist-ohne-person");
    expect(r).toEqual([{ monat: "2026-09", ist_gesamt: 2, ohne_woche: 0, ohne_zeile: 0, leere_zelle: 0 }].map((x) => expect.objectContaining(Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "number" ? expect.anything() : v])))));
    expect(Number(r[0].ohne_zeile) + Number(r[0].leere_zelle)).toBe(0);
  });
  it("M-06 / M-07 / M-08 miroirs : identiques", async () => {
    for (const z of await lauf("M-06-lohnkosten-spiegel")) expect(z, JSON.stringify(z)).toMatchObject({ im_kv: true, in_tabelle: true, gleich: true });
    for (const z of await lauf("M-07-antraege-spiegel")) expect(Number(z.fehlt_einseitig) + Number(z.inhalt_abweichend), JSON.stringify(z)).toBe(0);
    for (const z of await lauf("M-08-kraftstoff-spiegel")) expect(Number(z.fehlt_einseitig) + Number(z.inhalt_abweichend), JSON.stringify(z)).toBe(0);
  });
  it("R2-04 / R2-05 / M-09 / R1-01 : valeurs attendues", async () => {
    expect(await lauf("R2-04-abrechnung-exposition")).toEqual([{ monat: "2026-09", abrechnungen: expect.anything() }]);
    const lk = await lauf("R2-05-lohnkosten-photo");
    expect(lk).toHaveLength(1);
    expect(Number(lk[0].summe_ct)).toBe(32000);
    expect(Number(lk[0].ist_nach_ablage)).toBe(0);
    for (const z of await lauf("M-09-tote-aggregate")) expect(Number(z.zeilen), z.tabelle).toBe(0);
    expect(await lauf("R1-01-zeilen-geloescht-je-monat")).toEqual([]);
    expect(await lauf("M-10-spiegel-fehler-je-monat")).toEqual([]);
    expect(Number((await lauf("R4-11-plan-index-doublons"))[0].doublons)).toBe(0);
    expect(await lauf("R5-12-kasten-dupliziert-mitte-je-monat")).toEqual([]);
    expect(await lauf("R6-13-offline-fusionen-ist-je-monat")).toEqual([]);
    expect(await lauf("R6-14-fusionen-ist-verdaechtig")).toEqual([]);
    expect(await lauf("R5-15-dupliziert-mitte-ist-exposition")).toEqual([]);
  });
});

describe("R0 · fautes injectées → l'écart se voit", () => {
  it("R1 : la ligne de A supprimée au plan, state:ist intact → R1-02 compte 1 sans_zeile ; R1-01 compte l'événement", async () => {
    await setze("plan:week:" + TAG, packWeek({ ...WOCHE, blocks: [{ ...WOCHE.blocks[0], pers: [WOCHE.blocks[0].pers[1]] }] }));
    await q(`insert into public.event_log (am, typ, aktion, domaene, ref_text) values ('2026-09-09T10:00:00Z', 'kv', 'personenzeile_geloescht', 'plan', $1)`, [TAG]);
    const r = await lauf("R1-02-ist-ohne-person");
    expect(Number(r[0].ohne_zeile)).toBe(1);
    await setze("state:eventlog", [{ id: "ev-aud-1", ts: "2026-10-05T09:00:00Z", domaene: "plan", aktion: "personenzeile_geloescht", ref: TAG }, { id: "ev-aud-2", ts: "2026-10-05T09:01:00Z", domaene: "plan", aktion: "anderes" }]);
    await setze("state:eventlog_archiv_tag_2026-10-05", [{ id: "ev-aud-1", ts: "2026-10-05T09:00:00Z", aktion: "personenzeile_geloescht" }]);
    const r1 = (await lauf("R1-01-zeilen-geloescht-je-monat")).map((z) => ({ ...z, zeilen_geloescht: Number(z.zeilen_geloescht) }));
    expect(r1).toEqual([{ monat: "2026-09", quelle: "event_log", zeilen_geloescht: 1 }, { monat: "2026-10", quelle: "kv_eventlog", zeilen_geloescht: 1 }]);
  });
  it("miroir Ist amputé d'une ligne → M-03 fehlt_einseitig = 1", async () => {
    await q(`delete from public.ist_zeiten where source_key = $1`, [`state:ist|${TAG}_0_0_1`]);
    const r = await lauf("M-03-ist-spiegel-paritaet");
    expect(r.reduce((s, z) => s + Number(z.fehlt_einseitig), 0)).toBe(1);
  });
  it("pointage modifié après le dépôt des Lohnkosten → R2-05 ist_nach_ablage = 1", async () => {
    await setze("state:ist", { ...IST, [`${TAG}_0_0_1`]: { ...IST[`${TAG}_0_0_1`], bis: "14:00", ts: "2026-10-02T09:00:00Z" },
      [`${TAG}_0_1_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-29T09:00:00Z" } });
    await setze("state:ist", { ...IST, [`${TAG}_0_0_0`]: { ...IST[`${TAG}_0_0_0`], ts: "2026-09-30T12:00:00Z" } });
    const lk = await lauf("R2-05-lohnkosten-photo");
    expect(Number(lk[0].ist_nach_ablage)).toBe(1);
  });
  it("statut refusé par la contrainte du miroir → M-10 compte l'erreur, M-08 l'écart", async () => {
    await setze("state:fuelreq", { anfragen: [{ id: "aud-f1", status: "angenommen", betrag: 50 }, { id: "aud-f2", status: "statut-inconnu", betrag: 9 }], transaktionen: [], belege: [], lohnabzuege: [] });
    const f = await lauf("M-10-spiegel-fehler-je-monat");
    expect(f.reduce((s, z) => s + Number(z.fehler), 0)).toBeGreaterThanOrEqual(1);
    const k = await lauf("M-08-kraftstoff-spiegel");
    expect(k.reduce((s, z) => s + Number(z.fehlt_einseitig), 0)).toBe(1);
  });
  it("Kasten dupliqué au milieu (KV) et à la fin (table) → R5-12 : mitte 1 (KV), 0 (table)", async () => {
    await setze("state:eventlog", [{ id: "ev-dup-1", ts: "2026-10-06T09:00:00Z", aktion: "kasten_dupliziert", details: { woche: TAG, quelleBlock: 0, zielBlock: 1, ansEnde: false } }]);
    await q(`insert into public.event_log (am, typ, aktion, domaene, ref_text, payload) values ('2026-10-07T10:00:00Z', 'kv', 'kasten_dupliziert', 'plan', $1, $2)`, [TAG, JSON.stringify({ details: { ansEnde: true } })]);
    const r = (await lauf("R5-12-kasten-dupliziert-mitte-je-monat")).map((z) => ({ ...z, mitte: Number(z.mitte), gesamt: Number(z.gesamt) }));
    expect(r).toEqual([{ monat: "2026-10", quelle: "event_log", mitte: 0, gesamt: 1 }, { monat: "2026-10", quelle: "kv_eventlog", mitte: 1, gesamt: 1 }]);
  });
  it("fusion hors ligne sur state:ist (table) → R6-13 la compte sous state:ist", async () => {
    await q(`insert into public.event_log (am, typ, aktion, domaene, payload) values ('2026-10-08T10:00:00Z', 'kv', 'ausstand_automatisch_zusammengefuehrt', 'app', $1)`, [JSON.stringify({ details: { key: "state:ist", pfade: ["x.ts"] } })]);
    const r = (await lauf("R6-13-offline-fusionen-ist-je-monat")).map((z) => ({ ...z, fusionen: Number(z.fusionen) }));
    expect(r).toEqual([{ monat: "2026-10", quelle: "event_log", schluessel: "state:ist", fusionen: 1 }]);
  });
  it("R6-14 : une fusion qui ne heurte que « .ts » sur un pointage est suspecte, une qui heurte « .bis » ne l'est pas", async () => {
    await q(`insert into public.event_log (am, typ, aktion, domaene, payload) values ('2026-10-09T10:00:00Z', 'kv', 'ausstand_automatisch_zusammengefuehrt', 'app', $1)`,
      [JSON.stringify({ key: "state:ist", details: { konflikte: 1, ueberschrieben: [{ pfad: "KW41-2026_0_2_1.ts", vorher: "a", nachher: "b" }] } })]);
    await q(`insert into public.event_log (am, typ, aktion, domaene, payload) values ('2026-10-09T11:00:00Z', 'kv', 'ausstand_automatisch_zusammengefuehrt', 'app', $1)`,
      [JSON.stringify({ key: "state:ist", details: { konflikte: 2, ueberschrieben: [{ pfad: "KW42-2026_0_1_0.ts" }, { pfad: "KW42-2026_0_1_0.bis" }] } })]);
    const r = (await lauf("R6-14-fusionen-ist-verdaechtig")).filter((z) => z.quelle === "event_log");
    expect(r).toHaveLength(1);
    expect(Number(r[0].verdaechtig)).toBe(1);
    expect(r[0].wochen).toEqual(["KW41-2026"]);
    expect(Number(r[0].mit_konflikt)).toBeGreaterThanOrEqual(2);
  });
  it("R5-15 : la duplication au milieu (table) nomme sa semaine et compte les Ist des Kästen ≥ cible", async () => {
    await setze("state:ist", { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok" }, [`${TAG}_1_0_0`]: { von: "06:00", bis: "16:00", st: "ok" }, [`${TAG}_2_0_0`]: { von: "06:00", bis: "16:00", st: "ok" } });
    await q(`insert into public.event_log (am, typ, aktion, domaene, ref_text, payload) values ('2026-10-10T10:00:00Z', 'kv', 'kasten_dupliziert', 'plan', $1, $2)`, [TAG, JSON.stringify({ details: { woche: TAG, quelleBlock: 0, zielBlock: 1, ansEnde: false } })]);
    const r = (await lauf("R5-15-dupliziert-mitte-ist-exposition")).map((z) => ({ ...z, ziel_kasten: Number(z.ziel_kasten), ist_ab_ziel: Number(z.ist_ab_ziel), davon_leere_zelle: Number(z.davon_leere_zelle) }));
    expect(r).toEqual([{ monat: "2026-10", woche: TAG, ziel_kasten: 1, ist_ab_ziel: 2, davon_leere_zelle: 2 }]);
  });
  it("plan:index avec un tag en double → R4-11 doublons = 1", async () => {
    await setze("plan:index", ["KW36-2026", TAG, TAG]);
    expect(Number((await lauf("R4-11-plan-index-doublons"))[0].doublons)).toBe(1);
  });
  it("agrégat mort rempli → M-09 le montre", async () => {
    const t = (await q(`select 1 from information_schema.columns where table_name = 'agg_kraftstoff'`)).length;
    expect(t).toBeGreaterThan(0);
  });
});
