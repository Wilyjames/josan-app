// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223637000 — les fichiers quittent app_state, un petit renvoi reste.
//  PGlite, arbre entier, un double du stockage dans la même base (objets, taille, eTag = md5, comme Supabase), l'adaptateur de l'application branché dessus.
//   ① poser la migration ne change rien ; sans clé, rien ne sort ; l'essai à blanc compte et n'écrit pas ;
//   ② ne sort QUE ce qui est prouvé identique (absent, autre taille, autre contenu, suivi en écart, trop récent, pas un fichier : reste entier) ;
//      version, heure, nom, type, taille, empreinte, cloche : comme avant ; le contrôle de la maison (paritaet) reste à zéro ;
//   ③ l'application lit le même contenu, à l'octet, dans les trois modes, seule et en lot ; objet injoignable ou faux : erreur, jamais vide ni « absent » ;
//   ④ les mêmes profils lisent, les mêmes ne lisent pas (ligne et objet) ; personne n'écrase l'objet d'un renvoi, n'écrit un renvoi, ne vide un fichier par erreur ;
//      remplacer et effacer pour de bon marchent encore ;
//   ⑤ un dépôt resté en attente sur un vieux poste ne remplace jamais le contenu par le renvoi ;
//   ⑥ retour des données à l'octet, empreinte vérifiée ; l'inverse refuse tant qu'il reste un renvoi, puis rend les corps d'avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { dateienAnbinden, dateiZeiger } from "../../lib/dateienSpeicher.js";
import { auslagern, zurueck } from "../../../scripts/w2-kv/dateien-zeiger.mjs";

const N = "20261223637000_dateien_zeiger_1223";
const MIG = fs.readFileSync(path.join(process.cwd(), `supabase/migrations/${N}.sql`), "utf8"), INV = fs.readFileSync(path.join(process.cwd(), `supabase/rollback/${N}_inverse.sql`), "utf8");
const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex"), sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const b64 = (n, z) => Buffer.from(z.repeat(n)).toString("base64");
const datei = (name, n, z = "ä1€") => JSON.stringify({ name, type: "application/pdf", data: "data:application/pdf;base64," + b64(n, z), sha256: sha(name) });
const GUT = { "file:p-eins": datei("eins.pdf", 9000), "file:p-zwei": datei("zwei „ü“.pdf", 5000, "xyz"), "file:p-drei": datei("drei.pdf", 3000) };
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const alsDienst = async (fn) => { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); return fn(); };
const als = async (drole, fn) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]); await db.exec("set role authenticated"); try { return await fn(); } finally { await alsDienst(async () => {}); } };
const objekt = (name, text, meta) => q("insert into storage.objects (bucket_id, name, inhalt, metadata) values ('kv-dateien', $1, $2, $3) on conflict (bucket_id, name) do update set inhalt = excluded.inhalt, metadata = excluded.metadata",
  [name, text, JSON.stringify({ size: Buffer.byteLength(text), eTag: `"${md5(text)}"`, ...meta })]);
const karte = (m) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(m)]);
const zeile = async (k) => (await q("select value, version, updated_at::text am from public.app_state where key = $1", [k]))[0];
const rpc = async (name, a) => (name === "kv_dateien_auslagern" ? (await q("select public.kv_dateien_auslagern($1, $2::interval) r", [a.p_max, a.p_alter]))[0].r : (await q("select public.kv_dateien_zurueckholen($1, $2) r", [a.p_key, a.p_text]))[0].r);
async function* zeiger() { for (const z of await q("select key, value from public.app_state where key like 'file:%' and octet_length(value) <= 4096 order by key")) yield z; }
const bucketRoh = { lesen: async (k) => (await q("select inhalt from storage.objects where bucket_id = 'kv-dateien' and name = $1", [k]))[0]?.inhalt ?? null };
/** L'application : l'adaptateur vrai, sur cette base, avec les droits du compte. */
const app = (modus, { kaputt = null, ls = null } = {}) => {
  const lese = async (k) => (await q("select value, version from public.app_state where key = $1", [k]))[0];
  const sp = { get: async (k) => { const z = await lese(k); return z ? { ...z, da: true } : null; }, getViele: async (ks) => Object.fromEntries((await Promise.all(ks.map(async (k) => [k, await sp0.get(k)]))).filter(([, z]) => z)), set: async (k, v) => { await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]); return {}; } };
  const sp0 = { ...sp };
  return dateienAnbinden(sp, { modus: () => modus, localStorage: ls, onlineQuelle: null, warn: () => {},
    stand: async (ks) => Object.fromEntries((await q("select key, version, sha256 from public.kv_dateien_stand where key = any ($1)", [ks])).map((z) => [z.key, z])),
    bucket: () => ({ createSignedUrls: async (ks) => ({ data: (await q("select name from storage.objects where bucket_id = 'kv-dateien' and name = any ($1)", [ks])).map((z) => ({ path: z.name, signedUrl: "obj:" + z.name })) }),
      upload: async (k, blob) => { try { const t = await blob.text(); const r = await q("update storage.objects set inhalt = $2, metadata = $3 where bucket_id = 'kv-dateien' and name = $1 returning name", [k, t, JSON.stringify({ size: Buffer.byteLength(t), eTag: `"${md5(t)}"` })]); if (!r.length) await q("insert into storage.objects (bucket_id, name, inhalt) values ('kv-dateien', $1, $2)", [k, t]); return {}; } catch (error) { return { error }; } } }),
    holen: async (u) => (kaputt === "weg" ? null : kaputt === "falsch" ? "{}" : (await q("select inhalt from storage.objects where name = $1", [u.slice(4)]))[0]?.inhalt ?? null) });
};
const koerper = async () => (await q("select p.proname n, md5(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '')) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname ~ '(datei|tankbeleg|kv_)' order by 1, 2")).map((x) => x.n + x.m).join();
let KOPF; let SCHREIBER = 0; const kopf = () => q("select key, version, am::text, objekt, name, typ, groesse, sha256 from public.app_state_datei_kopf where key like 'file:p-%' order by key");
const STAND = () => q("select key, version, sha256, bytes from public.kv_dateien_stand where key like 'file:p-%' order by key");

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects add column if not exists inhalt text; alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon, service_role; grant select, insert, update, delete on storage.objects to authenticated;
    insert into storage.buckets (id, name) values ('kv-dateien', 'kv-dateien') on conflict do nothing;
    drop policy if exists kv_dateien_lesen on storage.objects; create policy kv_dateien_lesen on storage.objects for select to authenticated using (bucket_id = 'kv-dateien' and public.kv_dateien_lesbar(name));
    drop policy if exists kv_dateien_einfuegen on storage.objects; create policy kv_dateien_einfuegen on storage.objects for insert to authenticated with check (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name));
    drop policy if exists kv_dateien_aendern on storage.objects; create policy kv_dateien_aendern on storage.objects for update to authenticated using (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name)) with check (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name));`);
  const alt = "2026-10-01T08:00:00Z";
  const ANDERS = { "file:p-ohne": datei("ohne.pdf", 2000), "file:p-groesse": datei("groesse.pdf", 2000), "file:p-inhalt": datei("inhalt.pdf", 2000), "file:p-stand": datei("stand.pdf", 2000), "file:p-neu": datei("neu.pdf", 2000), "file:p-text": JSON.stringify("nur Text"), "file:p-leer": "null" };
  await db.exec("alter table public.app_state disable trigger trg_99z_app_state_stempel");
  for (const [k, v] of Object.entries({ ...GUT, ...ANDERS })) { await q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 3, $3)", [k, v, k === "file:p-neu" ? new Date().toISOString() : alt]); if (k !== "file:p-ohne") await objekt(k, v); }
  await db.exec("alter table public.app_state enable trigger trg_99z_app_state_stempel");
  await objekt("file:p-groesse", ANDERS["file:p-groesse"] + " "); await objekt("file:p-inhalt", ANDERS["file:p-inhalt"].replace("4oKs", "4oKt"));
  await q("update public.kv_dateien_stand set sha256 = repeat('0', 64) where key = 'file:p-stand'");
  KOPF = await kopf();
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223637000 : les fichiers quittent app_state, un renvoi reste", () => {
  it("① posée, rien ne change ; sans clé rien ne sort ; l'essai à blanc n'écrit pas ; l'inverse rend tout", async () => {
    await db.exec(INV); const vor = await koerper(), werte = await q("select key, md5(value) m from public.app_state order by key");
    await db.exec(MIG); const mit = await koerper(); expect(mit).not.toBe(vor); await db.exec(MIG); expect(await koerper()).toBe(mit);
    await db.exec(INV); await db.exec(INV); expect(await koerper()).toBe(vor); await db.exec(MIG);
    await karte({ dateien_file: "dual", "dateien:zeiger_1223": "an" }); await expect(rpc("kv_dateien_auslagern", { p_max: 5, p_alter: "30 days" })).rejects.toThrow(/storage/);
    await karte({ dateien_file: "storage", "dateien:zeiger_1223": "aus" }); await expect(rpc("kv_dateien_auslagern", { p_max: 5, p_alter: "30 days" })).rejects.toThrow(/an/);
    await expect(rpc("kv_dateien_auslagern", { p_max: 0, p_alter: "2 days" })).rejects.toThrow(/14 Tage/);
    const plan = await rpc("kv_dateien_auslagern", { p_max: 0, p_alter: "30 days" });
    expect(plan).toMatchObject({ moeglich: 3, ausgelagert: 0, ohne_objekt: 1, andere_groesse: 1, anderer_inhalt: 1, stand_anders: 1, keine_datei: 1 }); expect(plan.bytes).toBe(Object.values(GUT).reduce((s, v) => s + Buffer.byteLength(v), 0));
    expect(await q("select key, md5(value) m from public.app_state order by key")).toEqual(werte);
    // le banc voit la différence : AVANT le renvoi, des profils peuvent réécrire l'objet (④ : après, aucun)
    await db.exec("begin"); try { for (const k of KONTEN) await als(k.drole, async () => { SCHREIBER += (await q("update storage.objects set inhalt = inhalt where name = 'file:p-eins' returning name").catch(() => [])).length; }); } finally { await db.exec("rollback"); } expect(SCHREIBER).toBeGreaterThan(0);
    for (const r of ["anon", "authenticated"]) for (const f of ["kv_dateien_auslagern(integer,interval)", "kv_dateien_zurueckholen(text,text)"]) expect((await q(`select has_function_privilege('${r}', 'public.${f}', 'execute') d`))[0].d).toBe(false);
  }, 120000);

  it("② ne sort que le prouvé ; tout ce que la base dit du fichier reste", async () => {
    const vorher = Object.fromEntries(await Promise.all((await q("select key from public.app_state where key like 'file:p-%'")).map(async ({ key }) => [key, await zeile(key)]))), stand = await STAND(), doppel = await q("select public.tankbeleg_doppel_sha('p-eins') s"), signal = await q("select * from public.app_state_signal order by 1").catch(() => []), par = (await q("select public.kv_dateien_paritaet() p"))[0].p.file;
    await karte({ dateien_file: "storage", "dateien:zeiger_1223": "an" });
    const r = await auslagern({ rpc, max: 50, alter: 30, ja: true, zeiger, bucket: bucketRoh }); expect(r.ausgelagert).toBe(3); expect(r.abbruch).toBeUndefined();
    for (const [k, v] of Object.entries(vorher)) { const n = await zeile(k); expect([n.version, n.am], k).toEqual([v.version, v.am]);
      if (GUT[k]) { expect(dateiZeiger(n.value)).toEqual({ sha256: sha(GUT[k]), bytes: Buffer.byteLength(GUT[k]) }); expect(n.value.length).toBeLessThan(700); const { name, type } = JSON.parse(GUT[k]); expect(JSON.parse(n.value)).toMatchObject({ name, type }); expect(n.value).not.toContain("base64"); } else expect(n.value, k).toBe(v.value); }
    expect(await kopf()).toEqual(KOPF); expect(await STAND()).toEqual(stand); expect(await q("select public.tankbeleg_doppel_sha('p-eins') s")).toEqual(doppel); expect(doppel[0].s).toMatch(/^[0-9a-f]{64}$/);
    expect(await q("select * from public.app_state_signal order by 1").catch(() => [])).toEqual(signal);
    const nach = (await q("select public.kv_dateien_paritaet() p"))[0].p.file; expect([nach.abweichend, nach.ohne_stand, nach.ohne_objekt]).toEqual([par.abweichend, par.ohne_stand, par.ohne_objekt]);
    expect((await q("select public.app_state_datei_kopf_nachziehen() r"))[0].r).toMatchObject({ gesetzt: 0, offen: 0 });
    expect((await rpc("kv_dateien_auslagern", { p_max: 5, p_alter: "30 days" }))).toMatchObject({ schon_zeiger: 3, ausgelagert: 0 });
  }, 120000);

  it("③ l'application lit le même contenu dans les trois modes ; injoignable = erreur, jamais vide", async () => {
    const ks = [...Object.keys(GUT), "file:p-ohne", "file:gibt-es-nicht"];
    for (const modus of ["kv", "dual", "storage"]) {
      const sp = app(modus); await als("chefin", async () => {
        for (const [k, v] of Object.entries(GUT)) expect((await sp.get(k)).value, `${modus} ${k}`).toBe(v);
        const viele = await app(modus).getViele(ks); for (const [k, v] of Object.entries(GUT)) expect(viele[k].value).toBe(v); expect(JSON.parse(viele["file:p-ohne"].value).name).toBe("ohne.pdf"); expect(viele["file:gibt-es-nicht"]).toBeUndefined();
        for (const kaputt of ["weg", "falsch"]) { await expect(app(modus, { kaputt }).get("file:p-eins")).rejects.toThrow(/Dateispeicher/); await expect(app(modus, { kaputt }).getViele(ks)).rejects.toThrow(/Dateispeicher/); }
      });
    }
  }, 120000);

  it("④ droits pareils ; l'objet d'un renvoi ne s'écrase pas ; remplacer et effacer marchent", async () => {
    let ja = 0, nein = 0;
    for (const k of KONTEN) await als(k.drole, async () => {
      for (const f of Object.keys(GUT)) { const z = (await q("select 1 from public.app_state where key = $1", [f])).length, o = (await q("select 1 from storage.objects where name = $1", [f])).length; expect(o, `${k.drole} ${f}`).toBe(z); if (z) ja++; else nein++;
        const r = await q("update storage.objects set inhalt = 'x' where name = $1 returning name", [f]).catch(() => []); expect(r, `${k.drole} überschreibt ${f}`).toEqual([]); }
    });
    expect(ja).toBeGreaterThan(5);
    await als("chefin", async () => {
      const w = (await q("select value from public.app_state where key = 'file:p-eins'"))[0].value;
      await expect(q("insert into public.app_state (key, value) values ('file:p-kopie', $1)", [w])).rejects.toThrow(/Dateispeicher/);
      await expect(q("update public.app_state set value = $1, version = version + 1 where key = 'file:p-ohne'", [w])).rejects.toThrow();
      await expect(q("update public.app_state set value = $1, version = version + 1 where key = 'file:p-eins'", [JSON.stringify({ name: "eins.pdf", type: "x" })])).rejects.toThrow();
    });
    await db.exec("begin");
    try { // remplacer (par une porte du serveur) puis redéposer ; effacer pour de bon
      const neu = datei("eins neu.pdf", 100); await q("update public.app_state set value = $1, version = version + 1 where key = 'file:p-eins'", [neu]);
      expect((await q("select sha256 from public.kv_dateien_stand where key = 'file:p-eins'"))[0].sha256).toBe(sha(neu)); expect((await q("select public.kv_datei_zeiger(value) z from public.app_state where key = 'file:p-eins'"))[0].z).toBe(null);
      await q("update public.app_state set value = 'null', version = version + 1 where key = 'file:p-zwei'"); expect((await zeile("file:p-zwei")).value).toBe("null");
    } finally { await db.exec("rollback"); }
  }, 120000);

  it("⑤ un dépôt en attente sur un vieux poste ne remplace pas le contenu par le renvoi", async () => {
    const lager = { "josan:dateien:nachholen": JSON.stringify(["file:p-eins", "file:p-zwei"]) }, ls = { getItem: (k) => lager[k] ?? null, setItem: (k, v) => { lager[k] = v; }, removeItem: (k) => { delete lager[k]; } };
    await alsDienst(async () => { await app("dual", { ls }).dateienNachholen(); }); expect(lager["josan:dateien:nachholen"]).toBeUndefined(); for (const [k, v] of Object.entries(GUT)) expect(await bucketRoh.lesen(k)).toBe(v);
    // l'ANCIENNE application (sans ce lot) : le serveur refuse
    const w = (await zeile("file:p-eins")).value; await als("chefin", async () => { expect(await q("update storage.objects set inhalt = $1 where name = 'file:p-eins' returning name", [w]).catch(() => [])).toEqual([]); }); expect(await bucketRoh.lesen("file:p-eins")).toBe(GUT["file:p-eins"]);
  }, 60000);

  it("⑥ retour à l'octet ; l'inverse refuse tant qu'il reste un renvoi", async () => {
    await expect(db.exec(INV)).rejects.toThrow(/zurückholen/); await db.exec("rollback").catch(() => {});
    expect(await rpc("kv_dateien_zurueckholen", { p_key: "file:p-eins", p_text: GUT["file:p-zwei"] })).toBe("anderer_inhalt"); expect(await rpc("kv_dateien_zurueckholen", { p_key: "file:p-ohne", p_text: "x" })).toBe("kein_zeiger");
    expect(await zurueck({ rpc, zeiger, bucket: bucketRoh })).toMatchObject({ zeiger: 3, lesbar: 3, zurueck: 0, fehler: 0 });
    expect(await zurueck({ rpc, zeiger, bucket: bucketRoh, ja: true })).toMatchObject({ zurueck: 3, fehler: 0 });
    for (const [k, v] of Object.entries(GUT)) { const z = await zeile(k); expect(z.value).toBe(v); expect(z.version).toBe(3); } expect(await kopf()).toEqual(KOPF);
    expect((await q("select public.app_state_datei_kopf_nachziehen() r"))[0].r).toMatchObject({ gesetzt: 0, offen: 0 });
    await db.exec(INV); expect((await q("select count(*)::int n from pg_proc where proname in ('kv_datei_zeiger','kv_dateien_auslagern','kv_dateien_zurueckholen','kv_dateien_zeiger_garde')"))[0].n).toBe(0);
  }, 60000);
});
