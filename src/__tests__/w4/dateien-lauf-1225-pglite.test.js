// ============================================================
//  25.12.2026 · dateien-auslagern : Befehl in der Basis → Einmal-Ticket → Kern der
//  Edge Function → Ergebnis. pg_net ist eine Doublure, die den Ruf aufschreibt.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { lauf } from "../../../supabase/functions/dateien-auslagern/kern.js";

const NEU = migrationsListe().find((f) => f.endsWith("_dateien_auslagern_1225.sql")), LAUF = migrationsListe().find((f) => f.endsWith("_dateien_lauf_1225.sql"));
const URL_ = "https://" + "a".repeat(20) + ".supabase.co/functions/v1/dateien-auslagern";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const beleg = (n) => JSON.stringify({ name: `ä-${n}.pdf`, type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from(String(n).repeat(9000)).toString("base64") });
let db; const bucket = new Map(), WERTE = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const wert = async (k) => (await q("select value from public.app_state where key=$1", [k]))[0]?.value;
const schalter = (an) => q("insert into public.app_config (key,value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "dateien:auslagern_1225": an })]);
const starten = async (aktion, n = 20, neu = false) => { await q("select public.kv_dateien_lauf_starten($1,$2,$3,$4)", [aktion, URL_, n, neu]); return (await q("select headers->>'x-lauf-ticket' t, url from net.gerufen order by id desc limit 1"))[0].t; };
const nehmen = async (t) => (await q("select public.kv_dateien_lauf_nehmen($1) a", [t]))[0].a;
const spiele = async (aktion, n, neu, extra = {}) => {
  const auftrag = await nehmen(await starten(aktion, n, neu));
  const { bericht, keys } = await lauf({ auftrag, sha256: async (t) => sha(t), objekt: async (k) => bucket.get(k) ?? null,
    auslagern: async (k, s) => (await q("select public.kv_datei_auslagern($1,$2) w", [k, s]))[0].w, zurueckholen: async (k, w) => (await q("select public.kv_datei_zurueckholen($1,$2) w", [k, w]))[0].w, ...extra });
  await q("select public.kv_dateien_lauf_fertig($1,$2,$3::jsonb)", [auftrag.id, keys, JSON.stringify(bericht)]);
  return (await q("select ergebnis from public.kv_dateien_lauf where id=$1", [auftrag.id]))[0].ergebnis;
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    create schema if not exists net; create table if not exists net.gerufen (id bigserial, url text, body jsonb, headers jsonb);
    drop function if exists net.http_post(text,jsonb,jsonb,jsonb,integer); create function net.http_post(url text, body jsonb, params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000) returns bigint language sql as $$ insert into net.gerufen (url,body,headers) values ($1,$2,$4) returning id $$;`);
  await spielen(db, NEU); await spielen(db, LAUF); await spielen(db, LAUF);
  for (const n of ["a", "b", "c", "d", "e"]) { const k = "file:" + n; WERTE[k] = beleg(n); bucket.set(k, WERTE[k]); await q("insert into public.app_state (key,value) values ($1,$2)", [k, WERTE[k]]); await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [k]); }
  bucket.set("file:e", beleg("x"));   // veraltet im Bucket
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("dateien-auslagern : der Lauf", () => {
  it("① das Ticket gilt einmal, zwei Minuten, und steht nirgends im Klartext ; falsche Adresse und fremde Rollen werden abgewiesen", async () => {
    const t = await starten("pruefen", 1);
    expect(JSON.stringify(await q("select * from public.kv_dateien_lauf"))).not.toContain(t);
    expect((await nehmen(t)).zeilen.length).toBe(1);
    expect(await nehmen(t)).toBe(null);
    const alt = await starten("pruefen", 1); await q("update public.kv_dateien_lauf set erstellt_am = now() - interval '3 minutes' where genommen_am is null");
    expect([await nehmen(alt), await nehmen("0".repeat(64)), await nehmen(null)]).toEqual([null, null, null]);
    await expect(q("select public.kv_dateien_lauf_starten('pruefen','https://boese.example/functions/v1/dateien-auslagern')")).rejects.toThrow(/Adresse/);
    for (const rolle of ["authenticated", "anon", "service_role"]) { await db.exec("set role " + rolle); try { await expect(q("select public.kv_dateien_lauf_starten('pruefen',$1)", [URL_])).rejects.toThrow(/permission denied/); await expect(q("select * from public.kv_dateien_lauf")).rejects.toThrow(/permission denied/); } finally { await db.exec("reset role"); } }
  });
  it("② Schalter aus : prüfen geht und ändert nichts, auslagern startet nicht einmal", async () => {
    await schalter("aus");
    expect(await spiele("pruefen")).toMatchObject({ bearbeitet: 5, woerter: { gleich: 4, objekt_anders: 1 }, fehler: 0 });
    const n = (await q("select count(*)::int n from net.gerufen"))[0].n;
    await expect(starten("auslagern")).rejects.toThrow(/ist aus/);
    expect((await q("select count(*)::int n from net.gerufen"))[0].n).toBe(n);
    for (const k in WERTE) expect(await wert(k)).toBe(WERTE[k]);
  });
  it("③ an : in Schritten zu zwei, jeder Lauf kommt weiter, die veraltete Datei bleibt ganz in der Basis", async () => {
    await schalter("an");
    expect((await spiele("auslagern", 2)).woerter).toEqual({ ausgelagert: 2 });
    expect((await spiele("auslagern", 2)).woerter).toEqual({ ausgelagert: 2 });
    expect((await spiele("auslagern", 2)).woerter).toEqual({ objekt_anders: 1 });
    expect((await spiele("auslagern", 2)).dateien).toBe(0);
    expect(await wert("file:e")).toBe(WERTE["file:e"]);
    expect((await wert("file:a")).length).toBeLessThan(600);
    expect(await spiele("pruefen", 20, true)).toMatchObject({ woerter: { gleich: 4, objekt_anders: 1 } });
  });
  it("④ Ablage gestört : nach drei Fehlern hält der Lauf an, nichts gilt als bearbeitet ; Zeitgrenze ebenso", async () => {
    const vorher = await q("select key, md5(value) m from public.app_state where key like 'file:%' order by 1");
    expect(await spiele("zurueck", 20, false, { objekt: async () => { throw new Error("weg"); } })).toMatchObject({ bearbeitet: 0, fehler: 3, angehalten: true });
    let t = 0; expect(await spiele("zurueck", 20, false, { uhr: () => (t += 100_000) })).toMatchObject({ bearbeitet: 0, angehalten: true });
    expect(await q("select key, md5(value) m from public.app_state where key like 'file:%' order by 1")).toEqual(vorher);
  });
  it("⑤ Rückweg, auch bei Schalter aus : jede Datei steht wieder Byte für Byte da ; dann geht die Migration zurück", async () => {
    await schalter("aus");
    const inverse = fs.readFileSync("supabase/rollback/" + LAUF.replace(".sql", "_inverse.sql"), "utf8");
    await expect(db.exec(inverse)).rejects.toThrow(/noch Dateien ausgelagert/);
    expect((await spiele("zurueck")).woerter).toEqual({ zurueck: 4 });
    for (const k in WERTE) expect(await wert(k)).toBe(WERTE[k]);
    await db.exec(inverse);
    expect((await q("select to_regclass('public.kv_dateien_lauf') t"))[0].t).toBe(null);
  });
});
