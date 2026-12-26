// ============================================================
//  26.12.2026 · Jeder SQL-Leser versteht den Verweis {"kvDatei":1,…} (20261226010200).
//  Ganze Migrationskette (PGlite), Doublure des Schemas `storage`. Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261226010200_dateien_leser_1226.sql";
const INVERSE = fs.readFileSync("supabase/rollback/20261226010200_dateien_leser_1226_inverse.sql", "utf8");
const FN = ["public.kv_datei_auslagern(text,text)", "public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)",
  "public.uebernahme_chat_notif_dateien()", "public.kv_dateien_paritaet()"];
const KM = "00000000-0000-4000-8000-00000000c901";
const sha = (s) => createHash("sha256").update(s).digest("hex");
const BYTES = Buffer.from("%PDF-1.4 erfunden " + "x".repeat(9001)), SHA = sha(BYTES);
const datei = (bytes, typ, name) => JSON.stringify({ name, type: typ, data: `data:${typ};base64,` + bytes.toString("base64"), sha256: sha(bytes) });
const PDF = datei(BYTES, "application/pdf", "beleg.pdf"), TEXT = datei(BYTES, "text/plain", "notiz.txt");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const wert = async (k) => (await q("select value from public.app_state where key=$1", [k]))[0].value;
const defs = async () => { const aus = []; for (const f of FN) aus.push((await q("select pg_get_functiondef($1::regprocedure) d, (select array_to_string(proacl,',') from pg_proc where oid=$1::regprocedure) acl", [f]))[0]); return aus; };
const schalter = (k, w) => q("insert into public.app_config (key,value) values ('read_from', jsonb_build_object($1::text,$2::text)) on conflict (key) do update set value = public.app_config.value || excluded.value", [k, w]);
const raus = async (k) => (await q("select public.kv_datei_auslagern($1,$2) w", [k, sha(await wert(k))]))[0].w;
const paritaet = async () => (await q("select public.kv_dateien_paritaet() -> 'file' p"))[0].p;
async function protokoll({ id = "pdf", groesse = BYTES.length, hash = SHA } = {}) {
  await db.exec("begin");   // jeder Versuch wird zurückgenommen
  try {
    await q("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: KM, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q("select public.kraftstoff_beleg_stellvertretend_protokollieren('hochladen','tx-a',$1,'beleg.pdf',$2,$3,'papier','Papierbeleg im Büro abgegeben',null,'2026-11-20',40,null,null) r", [id, groesse, hash]);
    return r[0].r ? "ok" : "leer";
  } catch (e) { return e.message; } finally { await db.exec("rollback"); }
}
const FAELLE = [{}, { groesse: BYTES.length + 3 }, { groesse: BYTES.length + 900 }, { hash: "0".repeat(64) }, { id: "txt" }, { id: "gibtsnicht" }];
const alle = async () => { const aus = []; for (const f of FAELLE) aus.push(await protokoll(f)); return aus; };
let vorher, defVorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  for (const f of liste.filter((x) => !x.endsWith(DATEI))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));`);
  await q("insert into auth.users (id,email) values ($1,'km@t.test')", [KM]);
  await q("insert into public.profiles (id,email,role,drole,mitarbeiter_id) values ($1,'km@t.test','disposition','kraftstoff','ma-km')", [KM]);
  await db.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key,value,version) values ('state:fuelreq',$1,1)", [JSON.stringify({ anfragen: [{ id: "an-a", maId: "ma-a", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
    transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }], belege: [], bewegungen: [], konten: {}, chats: [] })]);
  await db.exec("set session_replication_role = origin");
  for (const [k, v] of [["file:pdf", PDF], ["file:txt", TEXT], ["file:da", PDF]]) {
    await q("insert into public.app_state (key,value) values ($1,$2)", [k, v]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [k]);
  }
  await schalter("kraftstoff:beleg_stellvertretend", "an"); await schalter("dateien:auslagern_1225", "an");
  vorher = await alle(); defVorher = await defs();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Leser des Verweises", () => {
  it("① vorher : die Datei in der Basis wird geprüft ; als Verweis der alten Form ist sie « nicht gefunden » und « abweichend »", async () => {
    expect(vorher[0]).toBe("ok");
    expect(vorher.slice(1)).toEqual([expect.stringMatching(/Dateigröße/), expect.stringMatching(/Dateigröße/), expect.stringMatching(/SHA-256 stimmt nicht/), "Nur PDF oder Foto", expect.stringMatching(/nicht gefunden/)]);
    expect((await paritaet()).abweichend).toBe(0);
    expect([await raus("file:pdf"), await raus("file:txt")]).toEqual(["ausgelagert", "ausgelagert"]);
    expect(await protokoll()).toMatch(/nicht gefunden/);
    expect((await paritaet()).abweichend).toBe(2);
  });
  it("② nach der Migration (zweimal gespielt) : schon ausgelagerte Dateien ohne die neuen Angaben gelten, falsche Angaben nicht", async () => {
    await spielen(db, DATEI); const einmal = await defs(); await spielen(db, DATEI); expect(await defs()).toEqual(einmal);
    expect(einmal.map((d) => d.acl)).toEqual(defVorher.map((d) => d.acl));
    expect(JSON.parse(await wert("file:pdf")).datenBytes).toBeUndefined();
    const jetzt = await alle();
    expect(jetzt[0]).toBe("ok");
    expect(jetzt.slice(2)).toEqual(vorher.slice(2));
    expect((await paritaet()).abweichend).toBe(0);
  });
  it("③ neu ausgelagert : der Verweis trägt Typ und Grösse, jede Antwort ist die von vorher", async () => {
    for (const [k, v] of [["file:pdf", PDF], ["file:txt", TEXT]]) { expect((await q("select public.kv_datei_zurueckholen($1,$2) w", [k, v]))[0].w).toBe("zurueck"); expect(await wert(k)).toBe(v); }
    expect(await alle()).toEqual(vorher);
    for (const k of ["file:pdf", "file:txt"]) expect(await raus(k)).toBe("ausgelagert");
    expect(JSON.parse(await wert("file:pdf"))).toMatchObject({ kvDatei: 1, objekt: sha(PDF), datenSha: SHA, datenBytes: BYTES.length, datenTyp: "application/pdf", name: "beleg.pdf" });
    expect(await alle()).toEqual(vorher);
  });
  it("④ das Register nennt den Ort im Bucket ; eine Datei in der Basis bleibt wie gestern", async () => {
    await q("select public.uebernahme_chat_notif_dateien()");
    const z = Object.fromEntries((await q("select source_key k, bucket, pfad, name, mime, inhalt, groesse_bytes::int g from public.dateien where source_key like 'file:%'")).map((x) => [x.k, x]));
    const laenge = JSON.parse(PDF).data.length;
    expect(z["file:pdf"]).toEqual({ k: "file:pdf", bucket: "kv-dateien", pfad: "file:pdf", name: "beleg.pdf", mime: "application/pdf", inhalt: null, g: laenge });
    expect(z["file:da"]).toEqual({ k: "file:da", bucket: "kv", pfad: "kv/file:da", name: "beleg.pdf", mime: "application/pdf", inhalt: JSON.parse(PDF).data, g: laenge });
  });
  it("⑤ der Rückweg weigert sich, solange etwas ausgelagert ist ; danach stehen die Definitionen von vorher da, Zeichen für Zeichen", async () => {
    await expect(db.exec(INVERSE)).rejects.toThrow(/zuerst zurückholen/);
    for (const [k, v] of [["file:pdf", PDF], ["file:txt", TEXT]]) await q("select public.kv_datei_zurueckholen($1,$2)", [k, v]);
    await db.exec(INVERSE);
    expect(await defs()).toEqual(defVorher);
    await spielen(db, DATEI);
  });
  it("⑥ keine Funktion der Basis liest eine Datei, ohne den Verweis zu kennen", async () => {
    const offen = await q(`select p.proname n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname in ('public','archiv') and p.prokind = 'f' and p.prosrc ~ 'file:' and p.prosrc ~ '->>?\\s*''data''' and p.prosrc !~ 'kvDatei|kv_datei_ist_verweis'`);
    expect(offen).toEqual([]);
  });
});
