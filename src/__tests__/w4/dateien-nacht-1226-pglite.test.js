// ============================================================
//  26.12.2026 · dateien-nacht : die Uhr wählt, die Funktion prüft (20261226010300).
//  Ganze Migrationskette (PGlite) ; pg_net und Storage sind Doubluren. Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { lauf } from "../../../supabase/functions/dateien-auslagern/kern.js";

const DATEI = "20261226010300_dateien_nacht_1226.sql", ALT = "20261224017100_dateien_lauf_1225.sql";
const INVERSE = fs.readFileSync("supabase/rollback/20261226010300_dateien_nacht_1226_inverse.sql", "utf8");
const URL_ = "https://" + "a".repeat(20) + ".supabase.co/functions/v1/dateien-auslagern";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const beleg = (n) => JSON.stringify({ name: `${n}.pdf`, type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from((n + " ").repeat(2500)).toString("base64") });
let db; const bucket = new Map();
const q = async (s, p) => (await db.query(s, p)).rows;
const nacht = async () => (await q("select public.kv_dateien_nacht() w"))[0].w;
const rufe = async () => (await q("select count(*)::int n from net.gerufen"))[0].n;
const draussen = async () => (await q("select key from public.kv_dateien_stand where ausgelagert_am is not null order by key")).map((z) => z.key);
const schalter = (o) => q("insert into public.app_config (key,value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const legen = async (k, tage, text = beleg(k)) => { bucket.set(k, text);
  await q("insert into public.app_state (key,value,updated_at) values ($1,$2, now() - make_interval(days => $3)) on conflict (key) do update set value=excluded.value, updated_at=excluded.updated_at", [k, text, tage]);
  await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1) on conflict do nothing", [k]); };
/** Was die Edge Function mit dem letzten Ticket tut. */
const arbeiten = async () => {
  const t = (await q("select headers->>'x-lauf-ticket' t from net.gerufen order by id desc limit 1"))[0].t;
  const auftrag = (await q("select public.kv_dateien_lauf_nehmen($1) a", [t]))[0].a;
  const { bericht, keys } = await lauf({ auftrag, sha256: async (x) => sha(x), objekt: async (k) => bucket.get(k) ?? null,
    auslagern: async (k, s) => (await q("select public.kv_datei_auslagern($1,$2) w", [k, s]))[0].w, zurueckholen: async (k, w) => (await q("select public.kv_datei_zurueckholen($1,$2) w", [k, w]))[0].w });
  await q("select public.kv_dateien_lauf_fertig($1,$2,$3::jsonb)", [auftrag.id, keys, JSON.stringify(bericht)]);
  return bericht;
};
const vergehen = (tage) => q("update public.kv_dateien_lauf set erstellt_am = erstellt_am - make_interval(days => $1), genommen_am = genommen_am - make_interval(days => $1), fertig_am = fertig_am - make_interval(days => $1)", [tage]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    create schema if not exists net; create table if not exists net.gerufen (id bigserial, url text, headers jsonb);
    drop function if exists net.http_post(text,jsonb,jsonb,jsonb,integer);
    create function net.http_post(url text, body jsonb, params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000) returns bigint language sql as $$ insert into net.gerufen (url, headers) values ($1, $4) returning id $$;
    create or replace function cron.unschedule(job_name text) returns boolean language sql as $$ delete from cron.job where jobname = $1 returning true $$;`);
  await spielen(db, DATEI); await spielen(db, DATEI);
  await legen("file:alt1", 30); await legen("file:alt2", 8); await legen("file:jung", 6); await legen("file:fest", 30);
  await db.exec(`create function public.t_fest() returns trigger language plpgsql as $$ begin raise exception 'gehalten' using errcode='check_violation'; end $$;
    create trigger trg_13_t_fest before update on public.app_state for each row when (old.key='file:fest' and new.value is distinct from old.value) execute function public.t_fest();`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("dateien-nacht", () => {
  it("① beide Schalter müssen an sein ; ohne fertigen Lauf von Hand gibt es keine Adresse", async () => {
    expect(await nacht()).toBe("aus");
    await schalter({ "dateien:nacht_1226": "an" }); expect(await nacht()).toBe("aus");
    await schalter({ "dateien:nacht_1226": "aus", "dateien:auslagern_1225": "an" }); expect(await nacht()).toBe("aus");
    await schalter({ "dateien:nacht_1226": "an" }); expect(await nacht()).toBe("url_fehlt");
    expect(await rufe()).toBe(0);
    await q("select public.kv_dateien_lauf_starten('pruefen',$1,1)", [URL_]); await arbeiten();
  });
  it("② eine Nacht : nur was 7 Tage ruht ; ein zweiter Ruf in derselben Nacht tut nichts", async () => {
    expect(await nacht()).toBe("gestartet");
    expect((await arbeiten()).woerter).toEqual({ ausgelagert: 2, gehalten: 1 });
    expect(await draussen()).toEqual(["file:alt1", "file:alt2"]);
    const n = await rufe(); expect(await nacht()).toBe("schon_gelaufen"); expect(await rufe()).toBe(n);
  });
  it("③ die gehaltene Datei kommt erst nach 30 Tagen wieder ; eine neu geschriebene früher", async () => {
    await vergehen(1); expect(await nacht()).toBe("nichts");
    await vergehen(20); expect(await nacht()).toBe("nichts");
    await legen("file:alt1", 8); expect(await draussen()).toEqual(["file:alt2"]);
    expect(await nacht()).toBe("gestartet"); expect((await arbeiten()).woerter).toEqual({ ausgelagert: 1 });
    await vergehen(10); expect(await nacht()).toBe("gestartet"); expect((await arbeiten()).woerter).toEqual({ gehalten: 1 });
  });
  it("④ höchstens 50 je Nacht, auch wenn mehr warten", async () => {
    for (let i = 0; i < 60; i++) await legen("file:v" + String(i).padStart(2, "0"), 9);
    await vergehen(1); expect(await nacht()).toBe("gestartet"); expect((await arbeiten()).woerter).toEqual({ ausgelagert: 50 });
    await vergehen(1); expect(await nacht()).toBe("gestartet"); expect((await arbeiten()).woerter).toEqual({ ausgelagert: 10 });
  });
  it("⑤ von Hand bleibt alles wie vorher : auch junge Dateien ; niemand sonst darf die Nacht rufen ; die Uhr steht ausserhalb von 0–2 Uhr UTC", async () => {
    await vergehen(2);
    await q("select public.kv_dateien_lauf_starten('auslagern',$1,20)", [URL_]);
    expect((await arbeiten()).woerter).toEqual({ ausgelagert: 1, gehalten: 1 });
    for (const rolle of ["authenticated", "anon", "service_role"]) { await db.exec("set role " + rolle); try { await expect(nacht()).rejects.toThrow(/permission denied/); await expect(q("select * from public.kv_dateien_lauf_wahl('auslagern',1,false,true)")).rejects.toThrow(/permission denied/); } finally { await db.exec("reset role"); } }
    expect(await q("select schedule from cron.job where jobname='dateien-nacht'")).toEqual([{ schedule: "53 3 * * *" }]);
  });
  it("⑥ Rückweg : Uhr weg, starten und nehmen wie in 20261224017100, die Dateien bleiben, wo sie sind", async () => {
    const vorher = await draussen();
    await db.exec(INVERSE);
    const d = async () => (await q("select proname, prosrc, array_to_string(proacl,',') acl from pg_proc where proname in ('kv_dateien_lauf_starten','kv_dateien_lauf_nehmen') order by 1"));
    const nachher = await d(); await spielen(db, ALT); expect(nachher).toEqual(await d());
    expect(await q("select 1 from cron.job where jobname='dateien-nacht'")).toEqual([]);
    expect(await draussen()).toEqual(vorher);
    await spielen(db, DATEI);
  });
});
