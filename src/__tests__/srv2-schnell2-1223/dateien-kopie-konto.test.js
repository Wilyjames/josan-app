// ============================================================
//  SRV2-SCHNELL (24.12.2026) — 20261223664000 : le compte de la copie de nuit lit le casier kv-dateien, et rien d'autre.
//  Monde de toutes les migrations, droits de PRODUCTION, tous les comptes (inventés).
//   ① liste vide : chaque compte voit et écrit exactement comme avant ; ② inscrit : lit tout kv-dateien et la liste des empreintes, aucun autre casier,
//   n'écrit, ne change, n'efface rien ; ③ dans le reste de la base il voit exactement ce que voit un compte sans profil ; ④ un compte avec profil inscrit
//   par erreur n'obtient rien ; ⑤ fermeture, rejouable, inverse exact.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const NAME = "20261223664000_dateien_kopie_konto_1223";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const MIG = lies("migrations", NAME + ".sql"), INV = lies("rollback", NAME + "_inverse.sql");
const KOPIE = "00000000-0000-4000-8000-000011110099", ALLE = [...DROLES, "ma", "inaktiv", "ohne"];
let db, vor, stand0, tabellen, ohneVor;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (sub, f, rolle = "authenticated") => {
  await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(sub ? { sub, role: rolle } : { role: rolle })]); await db.exec(`set local role ${rolle}`); return await f(); } finally { await db.exec("rollback"); }
};
const versuch = async (s, p) => { await db.exec("savepoint v"); try { const r = (await db.query(s, p)); const n = r.affectedRows || r.rows.length; await db.exec("rollback to savepoint v"); return n; } catch (e) { await db.exec("rollback to savepoint v"); return e.code; } };
const speicher = (sub) => als(sub, async () => ({
  sieht: (await q("select bucket_id || '/' || name n from storage.objects order by 1")).map((x) => x.n),
  neu: await versuch("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'file:erfunden-neu')"), neuAnhang: await versuch("insert into storage.objects (bucket_id, name) values ('anderer', 'x-neu')"),
  aendern: await versuch("update storage.objects set metadata = '{}'"), loeschen: await versuch("delete from storage.objects"),
}));
const sichtbar = (sub) => als(sub, async () => { const o = {}; for (const t of tabellen) o[t] = await versuch(`select 1 from public.${t}`); return o; });
const stand = async () => JSON.stringify([await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"),
  await q("select policyname, permissive, cmd, qual, with_check, roles::text from pg_policies where schemaname in ('storage', 'public') order by schemaname, tablename, policyname"), await q("select tabelle from public.tabellen_klassen order by 1"), await q("select relname, relacl::text from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1")]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [NAME + ".sql"] });
  await db.exec("set session_replication_role = replica; insert into storage.buckets (id, name) values ('anderer', 'anderer') on conflict do nothing");
  for (const k of ["file:erfunden-1", "file:erfunden-2", "foto:m1", "demo:file:d", "sicherung/w4/x/file:alt"]) await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [k]);
  await q("insert into storage.objects (bucket_id, name) values ('anderer', 'geheim')");
  for (const k of ["file:erfunden-1", "file:erfunden-2", "foto:m1"]) await q("insert into public.app_state (key, value, version) values ($1, '{\"data\":\"x\"}', 1)", [k]);
  await db.exec("insert into public.kv_dateien_stand (key, version, sha256, bytes) select key, 1, encode(sha256(convert_to(value, 'UTF8')), 'hex'), octet_length(value) from public.app_state where key ~ '^(file|foto):' on conflict (key) do nothing");
  await q("insert into auth.users (id, email) values ($1, 'kopie@erfunden.test')", [KOPIE]); await q("delete from public.profiles where id = $1", [KOPIE]);
  await db.exec("set session_replication_role = origin");
  await db.exec("create policy probe_offen on storage.objects for all to authenticated using (bucket_id = 'anderer') with check (bucket_id = 'anderer')");   // un autre casier, ouvert à tout compte connecté : pas à celui-ci
  tabellen = (await q("select format('%I', relname) t from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'v', 'p', 'm') order by 1")).map((x) => x.t);
  stand0 = await stand(); vor = {}; for (const k of ALLE) vor[k] = await speicher(KONTEN[k].sub); ohneVor = await sichtbar(KOPIE);
  await db.exec(MIG);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223664000 · le compte de la copie de nuit", () => {
  it("① liste vide : rien ne change, pour aucun compte ; la fonction refuse tout le monde", async () => {
    for (const k of ALLE) { expect(await speicher(KONTEN[k].sub), k).toEqual(vor[k]); expect(await als(KONTEN[k].sub, () => versuch("select * from public.dateien_kopie_stand()")), k).toBe("42501"); }
    expect(Object.values(vor).some((v) => v.sieht.length)).toBe(true); expect(await als(null, () => versuch("select * from public.dateien_kopie_stand()"), "anon")).toBe("42501");
    expect(await als(KONTEN.master.sub, () => versuch("select * from public.dateien_kopie_konten"))).toBe("42501"); expect(await als(KONTEN.master.sub, () => versuch("insert into public.dateien_kopie_konten (konto) values ($1)", [KONTEN.master.sub]))).toBe("42501");
  });
  it("② ③ inscrit : lit kv-dateien, rien d'autre", async () => {
    await q("insert into public.dateien_kopie_konten (konto) values ($1)", [KOPIE]);
    const s = await speicher(KOPIE); expect(s.sieht.length).toBe(5); expect(s.sieht.every((n) => n.startsWith("kv-dateien/"))).toBe(true); expect(s).toMatchObject({ neu: "42501", neuAnhang: "42501", aendern: 0, loeschen: 0 });
    expect(await als(KOPIE, async () => [(await q("select key from public.dateien_kopie_stand()")).length, (await q("select key from public.dateien_kopie_stand('file:erfunden-1', 1)")).map((x) => x.key)])).toEqual([3, ["file:erfunden-2"]]);
    expect(await sichtbar(KOPIE)).toEqual({ ...ohneVor, tabellen_klassen: ohneVor.tabellen_klassen + 1 /* la ligne de cette migration */ });   // chaque table et chaque vue de public : comme tout compte sans profil, avant
    for (const k of ALLE) expect(await speicher(KONTEN[k].sub), k).toEqual(vor[k]);
    // app_state : aucune ligne ajoutée ni changée par ce compte ; les autres comptes comme avant
    const kv = (sub) => als(sub, async () => { const o = []; for (const key of ["file:neu", "foto:neu", "state:neu"]) o.push(await versuch("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [key])); for (const m of ["file:%", "foto:%", "state:%"]) { const r = await versuch("update public.app_state set value = '{}' where key like $1", [m]); o.push(r); } return o; });
    const k = await kv(KOPIE); expect(k.slice(0, 3)).toEqual(["42501", "42501", "42501"]); expect(k.slice(3).every((x) => x === 0 || x === "42501"), JSON.stringify(k)).toBe(true); expect((await kv(KONTEN.master.sub))[0]).toBe(1);
  }, 300_000);
  it("④ un compte avec profil, inscrit par erreur : rien de plus", async () => {
    for (const k of ["ma", "qm", "inaktiv"]) { await q("insert into public.dateien_kopie_konten (konto) values ($1)", [KONTEN[k].sub]); expect(await speicher(KONTEN[k].sub), k).toEqual(vor[k]); }
    await q("delete from public.dateien_kopie_konten where konto <> $1", [KOPIE]);
  });
  it("⑤ rejouable ; retirer la ligne ferme ; l'inverse rend tout", async () => {
    const mit = await stand(); await db.exec(MIG); expect(await stand()).toBe(mit); expect((await speicher(KOPIE)).sieht.length).toBe(5);
    await q("delete from public.dateien_kopie_konten"); expect((await speicher(KOPIE)).sieht).toEqual((await speicher(KONTEN.ohne.sub)).sieht);
    await db.exec(INV); await db.exec(INV); expect(await stand()).toBe(stand0); await db.exec(MIG); expect(await stand()).toBe(mit);
  });
});
