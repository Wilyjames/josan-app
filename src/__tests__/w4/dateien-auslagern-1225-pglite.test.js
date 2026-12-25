// ============================================================
//  25.12.2026 · Dateien auslagern : auf der ganzen Migrationskette (PGlite), mit
//  einer Doublure des Schemas `storage`. Lauf : Skript → Funktion → App-Lesung.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { auslagernLauf, zurueckLauf } from "../../../scripts/w4-storage/auslagern.mjs";
import { dateienAnbinden, dateiVerweis } from "../../lib/dateienSpeicher.js";

const NEU = migrationsListe().find((f) => f.endsWith("_dateien_auslagern_1225.sql"));
const LOHN = "00000000-0000-4000-8000-00000000e0a2";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const beleg = (n, fuell) => JSON.stringify({ name: `ä-${n}.pdf`, type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from(String(n).repeat(fuell)).toString("base64"), sha256: "app-" + n });
const A = beleg("a", 9000), B = beleg("b", 9000), KLEIN = beleg("k", 3), FEST = beleg("f", 9000), NACKT = JSON.stringify("data:image/png;base64," + "QUJD".repeat(3000));
let db; const bucket = new Map();
const q = async (s, p) => (await db.query(s, p)).rows;
const wert = async (k) => (await q("select value from public.app_state where key=$1", [k]))[0]?.value;
const stand = async (k) => (await q("select version::int, sha256, bytes, ausgelagert_am is not null weg from public.kv_dateien_stand where key=$1", [k]))[0];
const legen = async (k, v, objekt = v) => {
  await q("insert into public.app_state (key,value) values ($1,$2) on conflict (key) do update set value=excluded.value", [k, v]);
  if (objekt != null) { bucket.set(k, objekt); await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1) on conflict do nothing", [k]); }
};
const schalter = (an) => q("insert into public.app_config (key,value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "dateien:auslagern_1225": an ? "an" : "aus" })]);
const tuer = { standZeilen: async function* () { for (const z of await q("select * from public.kv_dateien_stand order by key")) yield z; },
  objekt: async (k) => bucket.get(k) ?? null,
  auslagern: async (k, s) => (await q("select public.kv_datei_auslagern($1,$2) w", [k, s]))[0].w,
  zurueckholen: async (k, v) => (await q("select public.kv_datei_zurueckholen($1,$2) w", [k, v]))[0].w };
async function als(sub, fn) {
  await q("select set_config('request.jwt.claims',$1,false)", [JSON.stringify({ sub, user_role: "lohn", user_roles: ["lohn"], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims','',false)"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon; grant select, insert, update, delete on storage.objects to authenticated;`);
  await spielen(db, "20261027030000_dateien_storage_bucket.sql");
  await spielen(db, NEU); await spielen(db, NEU);   // rejouable
  await db.exec(`insert into auth.users (id,email) values ('${LOHN}','lohn-e@test'); insert into public.profiles (id,email,role,drole) values ('${LOHN}','lohn-e@test','dispo','lohn');`);
  await legen("file:a", A); await legen("file:b", B, A); await legen("file:c", B, null); await legen("file:klein", KLEIN); await legen("file:nackt", NACKT); await legen("file:fest", FEST);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dateien auslagern", () => {
  it("① aus : der Trockenlauf misst, die Funktion verweigert, kein Wert ändert sich", async () => {
    await schalter(false);
    const t = await auslagernLauf(tuer);
    expect(t).toMatchObject({ klein: 1, objekt_fehlt: 1, objekt_anders: 1, bereit: 3, bytes_bereit: [A, NACKT, FEST].reduce((s, x) => s + Buffer.byteLength(x), 0) });
    await expect(tuer.auslagern("file:a", sha(A))).rejects.toThrow(/ist aus/);
    expect(await wert("file:a")).toBe(A);
  });
  it("①b der Vergleich ohne Schlüssel (nur SQL) kommt zum selben Urteil wie das Zurücklesen", async () => {
    const md5 = (t) => createHash("md5").update(t, "utf8").digest("hex");
    for (const [k, t] of bucket) await q("update storage.objects set metadata=$2::jsonb where name=$1", [k, JSON.stringify({ eTag: `"${md5(t)}"`, size: Buffer.byteLength(t) })]);
    const sql = fs.readFileSync("scripts/w4-storage/vergleich-ohne-schluessel.sql", "utf8");
    const urteil = async () => Object.fromEntries((await q(sql)).map((z) => [z.urteil, Number(z.dateien)]));
    expect(await urteil()).toEqual({ bereit: 3, inhalt_anders: 1, objekt_fehlt: 1, klein_bleibt: 1 });
    await q("update storage.objects set metadata = metadata || '{\"eTag\":\"\\\"abc-3\\\"\"}' where name='file:a'"); await q("update storage.objects set metadata = metadata || '{\"size\":5}' where name='file:nackt'");
    expect(await urteil()).toEqual({ bereit: 1, inhalt_anders: 1, objekt_fehlt: 1, klein_bleibt: 1, etag_unklar: 1, groesse_anders: 1 });
  });
  it("② an : falsche Anzahl schreibt nichts ; nur bewiesen gleiche gehen, der Rest bleibt Byte für Byte", async () => {
    await schalter(true);
    expect((await auslagernLauf({ ...tuer, ja: true, erwartet: 9 })).abbruch).toMatch(/nichts geschrieben/);
    expect(await wert("file:a")).toBe(A);
    // ein Beleg-Schutz hält file:fest (Doublure des echten : gleicher Fehlercode, BEFORE UPDATE)
    await db.exec(`create function public.t_fest() returns trigger language plpgsql as $$ begin raise exception 'gehalten' using errcode='check_violation'; end $$;
      create trigger trg_13_t_fest before update on public.app_state for each row when (old.key='file:fest') execute function public.t_fest();`);
    const v0 = (await stand("file:a")).version;
    const vorherDoppel = (await q("select public.tankbeleg_doppel_sha('a') h"))[0].h;
    const vorherKopf = (await q("select k.wert->>'name' n, k.wert->>'type' t, k.wert->>'sha256' s, k.laenge::int l from public.app_state a, public.audit_g6_datei_kopf(a.value) k where a.key='file:a'"))[0];
    const r = await auslagernLauf({ ...tuer, ja: true, erwartet: 3 });
    expect(r.ergebnis).toEqual({ ausgelagert: 1, form: 1, gehalten: 1 });
    expect(r.bytes_frei).toBe(Buffer.byteLength(A));
    const neu = await wert("file:a");
    expect(neu.length).toBeLessThan(600);
    expect(dateiVerweis(neu)).toMatchObject({ kvDatei: 1, objekt: sha(A), name: "ä-a.pdf", type: "application/pdf", sha256: "app-a" });
    expect(await stand("file:a")).toMatchObject({ sha256: sha(A), bytes: Buffer.byteLength(A), weg: true });
    expect((await stand("file:a")).version).toBeGreaterThan(v0);
    expect([await wert("file:b"), await wert("file:c"), await wert("file:klein"), await wert("file:nackt"), await wert("file:fest")]).toEqual([B, B, KLEIN, NACKT, FEST]);
    // Listen und Doppel-Prüfung der Tankbelege antworten wie vorher
    expect(vorherDoppel).toMatch(/^[0-9a-f]{64}$/);
    expect((await q("select public.tankbeleg_doppel_sha('a') h"))[0].h).toBe(vorherDoppel);
    expect((await q("select k.wert->>'name' n, k.wert->>'type' t, k.wert->>'sha256' s, k.laenge::int l from public.app_state a, public.audit_g6_datei_kopf(a.value) k where a.key='file:a'"))[0]).toEqual(vorherKopf);
    expect((await q("select name, typ, groesse::int g from public.app_state_datei_kopf where key='file:a'"))[0]).toEqual({ name: "ä-a.pdf", typ: "application/pdf", g: vorherKopf.l });
    expect(await tuer.auslagern("file:a", sha(A))).toBe("schon_da");
  });
  it("③ kein angemeldetes Gerät überschreibt das Objekt einer ausgelagerten Datei ; nach einem vollen Schreiben wieder", async () => {
    const aendern = () => als(LOHN, async () => (await db.query("update storage.objects set metadata='{}'::jsonb where name='file:a' returning name")).rows.length);
    const andere = await als(LOHN, async () => (await db.query("update storage.objects set metadata='{}'::jsonb where name='file:b' returning name")).rows.length);
    expect([await aendern(), andere]).toEqual([0, 1]);
    const C = beleg("c", 9000);
    await legen("file:a", C);
    expect(await stand("file:a")).toMatchObject({ sha256: sha(C), weg: false });
    expect(await aendern()).toBe(1);
    await expect(als(LOHN, () => db.query("select public.kv_datei_auslagern('file:a','" + sha(C) + "')"))).rejects.toThrow(/permission denied/);
    await legen("file:a", A); expect(await tuer.auslagern("file:a", sha(A))).toBe("ausgelagert");
  });
  it("④ die App liest die Datei in jedem Modus Byte für Byte ; Objekt weg → Fehler, nie der Verweis", async () => {
    for (const modus of ["kv", "dual", "storage"]) {
      const speicher = { get: async (k) => (await q("select value, version::int from public.app_state where key=$1", [k]))[0] || null,
        getViele: async (ks) => Object.fromEntries((await q("select key,value,version::int from public.app_state where key=any($1)", [ks])).map((z) => [z.key, { value: z.value, version: z.version }])), set: async () => ({}) };
      let da = true;
      dateienAnbinden(speicher, { modus: () => modus, localStorage: null, onlineQuelle: null, warn: () => {},
        bucket: () => ({ createSignedUrls: async (n) => ({ data: n.map((p) => ({ path: p, signedUrl: p })), error: null }) }), holen: async (u) => (da ? bucket.get(u) : null),
        stand: async (ks) => Object.fromEntries((await q("select key,version::int,sha256 from public.kv_dateien_stand where key=any($1)", [ks])).map((z) => [z.key, z])) });
      da = false;
      await expect(speicher.get("file:a")).rejects.toThrow(/nicht lesbar/);
      await expect(speicher.getViele(["file:a", "file:c"])).rejects.toThrow(/nicht lesbar/);
      da = true;
      expect((await speicher.get("file:a")).value).toBe(A);
      const v = await speicher.getViele(["file:a", "file:c", "file:gibtsnicht"]);
      expect([v["file:a"].value, v["file:c"].value, v["file:gibtsnicht"]]).toEqual([A, B, undefined]);
    }
  });
  it("⑤ ein altes Nachholen legt nie den Verweis in den Bucket", async () => {
    const ls = { w: JSON.stringify(["file:a"]), getItem() { return this.w; }, setItem(_, x) { this.w = x; }, removeItem() { this.w = null; } };
    const hoch = [];
    const speicher = { get: async (k) => (await q("select value from public.app_state where key=$1", [k]))[0], getViele: async () => ({}), set: async () => ({}) };
    dateienAnbinden(speicher, { modus: () => "dual", localStorage: ls, onlineQuelle: null, bucket: () => ({ upload: async (n) => { hoch.push(n); return { error: null }; } }), stand: async () => ({}) });
    await speicher.dateienNachholen();
    expect([hoch, ls.w]).toEqual([[], null]);
  });
  it("⑥ der Rückweg : falscher Inhalt wird abgelehnt, der richtige steht wieder Byte für Byte da", async () => {
    expect(await tuer.zurueckholen("file:a", B)).toBe("ungleich");
    expect(await zurueckLauf({ ...tuer, ja: true })).toMatchObject({ ausgelagert: 1, ergebnis: { zurueck: 1 }, fehler: [] });
    expect(await wert("file:a")).toBe(A);
    expect(await stand("file:a")).toMatchObject({ sha256: sha(A), weg: false });
  });
  it("⑦ die Prüfsumme folgt jedem gewöhnlichen Schreiben wie bisher : geleert, gelöscht, ohne Version", async () => {
    const v = (await stand("file:c")).version;
    await q("update public.app_state set value=$1, version=version where key='file:c'", [A]);
    expect(await stand("file:c")).toMatchObject({ sha256: sha(A), weg: false });
    expect((await stand("file:c")).version).toBeGreaterThanOrEqual(v);
    await q("update public.app_state set value=null where key='file:c'");
    expect(await stand("file:c")).toMatchObject({ sha256: null, bytes: null, weg: false });
    await q("insert into public.app_state (key,value) values ('foto:x','\"x\"')");
    expect((await stand("foto:x")).sha256).toBe(sha('"x"'));
    await q("delete from public.app_state where key='foto:x'");
    expect(await stand("foto:x")).toBe(undefined);
  });
});
