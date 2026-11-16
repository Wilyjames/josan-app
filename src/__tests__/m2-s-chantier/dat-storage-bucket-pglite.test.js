// ============================================================
//  M2.S-CHANTIER · domaine « dateien » (11.11.2026) — LE BUCKET `kv-dateien` × 17 COMPTES.
//  Le schéma `storage` n'existe pas dans pglite : ce banc en pose un MINIMAL (buckets, objects avec
//  bucket_id / name / owner) et y rejoue MOT POUR MOT les trois `create policy … on storage.objects`
//  de 20261027030000_dateien_storage_bucket.sql (extraites du fichier, pas recopiées). Les fonctions
//  qu'elles appellent (kv_dateien_lesbar / kv_dateien_schreibbar, leurs urteile) sont celles du monde.
//  Comptes : 15 profils Dispo + DEUX Mitarbeiter (Anna, Bert). Données INVENTÉES.
//
//  CE QUE LE BANC PROUVE
//   JUSTE  bucket privé, 8 Mo, JSON seul ; pas de DELETE ; un nom forgé (state:lohn, « x/file: »,
//          « FILE: », espace en tête, autre bucket) ne passe pas la garde ; un Mitarbeiter ne lit ni
//          n'écrase la pièce d'un autre ; un profil Dispo n'écrase que SA pièce (auteur) sauf
//          sonder.vollzugriff ; le bucket juge comme le KV, clé par clé ; `sicherung-privat` n'a
//          aucune policy : fermé à tout compte.
//   dat-04 foto:* : l'app ne laisse changer un portrait qu'à son titulaire (ProfilMaquette.jsx:216,
//          legacy/App.jsx:17778 pour foto:d:<email>) ; le serveur laisse les QUINZE profils Dispo
//          écraser ou vider le portrait de n'importe quel Mitarbeiter et de n'importe quel autre
//          compte Dispo (KV et bucket).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261027030000_dateien_storage_bucket.sql"), "utf8");
/** Les `create policy … on storage.objects` du fichier, dans leur texte. */
const POLICIES = [...MIG.matchAll(/\$p\$(create policy [\s\S]*?)\$p\$/g)].map((m) => m[1]);
const BUCKET = MIG.match(/values \('kv-dateien', 'kv-dateien', (\w+), (\d+), array\[([^\]]*)\]\)/);

const MA2 = "00000000-0000-4000-8000-000006110641";
const KONTO = { ...Object.fromEntries(Object.entries(KONTEN).map(([k, v]) => [k, v.sub])), ma2: MA2 };
const DISPO = [...DROLES];
const ALLE = [...DROLES, "ma", "ma2"];
const datei = (n) => JSON.stringify({ name: n, type: "text/plain", data: "data:text/plain;base64,QUJD" });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function sitzung(wer, fn) {
  if (wer !== "ma2") return als(db, wer, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA2, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Dans la session de `wer`, transaction ANNULÉE : le résultat, ou le SQLSTATE. */
async function probe(wer, fn) {
  return sitzung(wer, async () => {
    await db.exec("begin");
    try { return await fn(); } catch (e) { return e.code || String(e.message); } finally { await db.exec("rollback"); }
  });
}
const jeKonto = async (fn, konten = ALLE) => { const aus = {}; for (const r of konten) aus[r] = await probe(r, fn); return aus; };
const mit = (o, wert) => Object.keys(o).filter((k) => o[k] === wert).sort();
const objSel = (name) => async () => (await q("select count(*)::int n from storage.objects where name = $1", [name]))[0].n;
const objUpd = (name) => async () => (await db.query("update storage.objects set metadata = '{\"size\":3}' where name = $1", [name])).affectedRows;
const objDel = (name) => async () => (await db.query("delete from storage.objects where name = $1", [name])).affectedRows;
const objIns = (name, bucket = "kv-dateien") => async () =>
  (await db.query("insert into storage.objects (bucket_id, name, owner) values ($1, $2, auth.uid())", [bucket, name])).affectedRows;
const kvUpd = (key, wert) => async () => (await db.query("update public.app_state set value = $2 where key = $1", [key, wert])).affectedRows;
/** dat-04 : fn sous read_from["chantier:foto_eigen"] = "an" (418540), puis la clé retirée. */
async function fotoEigen(fn) {
  await q(`insert into public.app_config (key, value) values ('read_from', '{"chantier:foto_eigen":"an"}')
           on conflict (key) do update set value = public.app_config.value || excluded.value`);
  try { return await fn(); } finally { await q("update public.app_config set value = value - 'chantier:foto_eigen' where key = 'read_from'"); }
}

beforeAll(async () => {
  db = await basisAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'ma2@df.test')", [MA2]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma2@df.test', 'mitarbeiter', 'bert-b', 'Bert Brandt')", [MA2]);
  await db.exec(`
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
      name text, owner uuid, metadata jsonb, created_at timestamptz default now(), unique (bucket_id, name));
    alter table storage.objects enable row level security;
    alter table storage.buckets enable row level security;
    grant usage on schema storage to authenticated;
    grant all on storage.objects, storage.buckets to authenticated;
    grant usage on schema auth to authenticated;`);
  await db.query("insert into storage.buckets values ('kv-dateien', 'kv-dateien', $1, $2, $3), ('sicherung-privat', 'sicherung-privat', false, null, null)",
    [BUCKET[1] === "true", Number(BUCKET[2]), BUCKET[3].split(",").map((s) => s.trim().replace(/'/g, ""))]);
  for (const p of POLICIES) await db.exec(p);
  // Les dépôts KV, chacun par son auteur (la garde inscrit l'auteur : app_state_ma_dateiautor)
  await sitzung("teamleiter", () => db.query("insert into public.app_state (key, value) values ('file:t1', $1)", [datei("t1")]));
  await sitzung("ma", () => db.query("insert into public.app_state (key, value) values ('file:m1', $1)", [datei("m1")]));
  await sitzung("ma2", () => db.query("insert into public.app_state (key, value) values ('file:m2', $1)", [datei("m2")]));
  await sitzung("ma", () => db.query("insert into public.app_state (key, value) values ('foto:anna-a', '\"data:image/png;base64,AAA\"')"));
  await sitzung("ma2", () => db.query("insert into public.app_state (key, value) values ('foto:bert-b', '\"data:image/png;base64,BBB\"')"));
  await sitzung("master", () => db.query("insert into public.app_state (key, value) values ('foto:d:master@df.test', '\"data:image/png;base64,MMM\"')"));
  // Leurs copies au bucket (posées hors RLS, comme le script d'übernahme en service_role), plus des intrus
  await db.exec(`insert into storage.objects (bucket_id, name) select 'kv-dateien', key from public.app_state where key ~ '^(file|foto):';
                 insert into storage.objects (bucket_id, name) values ('sicherung-privat', 'backup-2026-11-01.json'),
                   ('kv-dateien', 'state:lohn'), ('kv-dateien', 'file:waise')`);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("JUSTE · le bucket et ses trois policies, tels que la migration les pose", () => {
  it("la migration pose 3 policies (select, insert, update) pour authenticated, AUCUN delete ; bucket privé, 8 Mo, application/json", async () => {
    expect(POLICIES.length).toBe(3);
    const p = await q("select policyname, cmd, roles::text from pg_policies where schemaname = 'storage' and tablename = 'objects' order by 1");
    expect(p).toEqual([
      { policyname: "kv_dateien_aendern", cmd: "UPDATE", roles: "{authenticated}" },
      { policyname: "kv_dateien_einfuegen", cmd: "INSERT", roles: "{authenticated}" },
      { policyname: "kv_dateien_lesen", cmd: "SELECT", roles: "{authenticated}" },
    ]);
    expect(await q("select public, file_size_limit::int lim, allowed_mime_types from storage.buckets where id = 'kv-dateien'"))
      .toEqual([{ public: false, lim: 8388608, allowed_mime_types: ["application/json"] }]);
    // les deux juges ne sont pas ouverts à anon
    const acl = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon from pg_proc p
                          where p.pronamespace = 'public'::regnamespace and p.proname in ('kv_dateien_lesbar', 'kv_dateien_schreibbar') order by 1`);
    expect(acl).toEqual([{ proname: "kv_dateien_lesbar", anon: false }, { proname: "kv_dateien_schreibbar", anon: false }]);
  });

  it("personne n'efface un objet (17 comptes × 6 objets : 0 ligne)", async () => {
    for (const n of ["file:t1", "file:m1", "file:m2", "foto:anna-a", "file:waise", "backup-2026-11-01.json"]) {
      expect(mit(await jeKonto(objDel(n)), 0), n).toEqual([...ALLE].sort());
    }
  });

  it("LIRE la pièce d'un autre : les 15 profils Dispo lisent une pièce ordinaire ; un Mitarbeiter ne lit que la SIENNE", async () => {
    expect(mit(await jeKonto(objSel("file:t1")), 1)).toEqual([...DISPO].sort());
    expect(mit(await jeKonto(objSel("file:m1")), 1)).toEqual([...DISPO, "ma"].sort());
    expect(mit(await jeKonto(objSel("file:m2")), 1)).toEqual([...DISPO, "ma2"].sort());
    expect(mit(await jeKonto(objSel("file:waise")), 1)).toEqual([...DISPO].sort());
  });

  it("ÉCRASER la pièce d'un autre : seuls l'auteur et sonder.vollzugriff (master, chefin) — au bucket comme au KV", async () => {
    const soll = { "file:t1": ["chefin", "master", "teamleiter"], "file:m1": ["chefin", "ma", "master"], "file:m2": ["chefin", "ma2", "master"] };
    for (const [n, wer] of Object.entries(soll)) {
      expect(mit(await jeKonto(objUpd(n)), 1), "bucket " + n).toEqual(wer);
      expect(mit(await jeKonto(kvUpd(n, datei("x"))), 1), "kv " + n).toEqual(wer);
    }
  });

  it("un NOM FORGÉ ne contourne pas la garde : seules file:/foto: (et demo:) entrent, et seulement dans kv-dateien", async () => {
    for (const n of ["state:lohn", "demo:state:lohn", "FILE:neu", " file:neu", "x/file:neu", "plan:week:1"]) {
      expect(mit(await jeKonto(objIns(n)), "42501"), JSON.stringify(n)).toEqual([...ALLE].sort());
    }
    expect(mit(await jeKonto(objIns("file:neu", "sicherung-privat")), "42501")).toEqual([...ALLE].sort());
    // l'objet intrus « state:lohn » posé hors RLS : invisible et intouchable pour tous
    expect(mit(await jeKonto(objSel("state:lohn")), 0)).toEqual([...ALLE].sort());
    expect(mit(await jeKonto(objUpd("state:lohn")), 0)).toEqual([...ALLE].sort());
    // un nom qui COMMENCE par file: reste jugé comme un fichier (pas comme la clé qu'il cite)
    expect(mit(await jeKonto(objIns("file:../state:lohn")), 1)).toEqual([...ALLE].sort());
    // … et une fois l'objet là (sans ligne KV), les Mitarbeiter ne le lisent pas : jugé comme `file:waise`
    await db.exec("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'file:../state:lohn')");
    try { expect(mit(await jeKonto(objSel("file:../state:lohn")), 1)).toEqual([...DISPO].sort()); }
    finally { await db.exec("delete from storage.objects where name = 'file:../state:lohn'"); }
  });

  it("RENOMMER ou DÉPLACER un objet ne sort pas de la garde (WITH CHECK rejoue le juge sur le nouveau nom)", async () => {
    const umb = (nach) => async () => (await db.query("update storage.objects set name = $1 where name = 'file:t1'", [nach])).affectedRows;
    const r1 = await jeKonto(umb("state:x"));
    expect(mit(r1, "42501")).toEqual(["chefin", "master", "teamleiter"]);
    expect(mit(r1, 0).length).toBe(ALLE.length - 3);
    const r2 = await jeKonto(async () => (await db.query("update storage.objects set bucket_id = 'sicherung-privat' where name = 'file:t1'")).affectedRows);
    expect(mit(r2, 1)).toEqual([]);
    // un Mitarbeiter ne renomme pas SA pièce vers la clé KV d'un autre (objet encore absent du bucket)
    await db.exec("delete from storage.objects where name = 'file:m2'");
    try {
      expect(await probe("ma", async () => (await db.query("update storage.objects set name = 'file:m2' where name = 'file:m1'")).affectedRows)).toBe("42501");
    } finally { await db.exec("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'file:m2')"); }
  });

  it("`sicherung-privat` : aucune policy — ni lecture ni écriture pour aucun compte ; storage.buckets non listable", async () => {
    expect(mit(await jeKonto(objSel("backup-2026-11-01.json")), 0)).toEqual([...ALLE].sort());
    expect(mit(await jeKonto(objUpd("backup-2026-11-01.json")), 0)).toEqual([...ALLE].sort());
    expect(mit(await jeKonto(objIns("backup-neu.json", "sicherung-privat")), "42501")).toEqual([...ALLE].sort());
    expect(mit(await jeKonto(async () => (await q("select count(*)::int n from storage.buckets"))[0].n), 0)).toEqual([...ALLE].sort());
  });

  it("kv_dateien_stand (les empreintes lues par dateienAnbindung.js:21) suit la même lecture que le bucket", async () => {
    for (const n of ["file:t1", "file:m1", "file:m2"]) {
      const st = await jeKonto(async () => (await q("select count(*)::int n from public.kv_dateien_stand where key = $1", [n]))[0].n);
      const ob = await jeKonto(objSel(n));
      expect(st, n).toEqual(ob);
    }
    expect(mit(await jeKonto(async () => (await db.query("delete from public.kv_dateien_stand")).affectedRows), 0)).toEqual([...ALLE].sort());
  });
});

describe("dat-04 · foto:* : tout profil Dispo écrase ou vide le portrait d'autrui", () => {
  it("JUSTE : un Mitarbeiter n'écrit que SON portrait (Anna pas celui de Bert, ni celui d'un compte Dispo)", async () => {
    const r = await jeKonto(objUpd("foto:bert-b"), ["ma", "ma2"]);
    expect(r).toEqual({ ma: 0, ma2: 1 });
    expect(await probe("ma", kvUpd("foto:bert-b", '"data:image/png;base64,XXX"'))).toBe("42501");
    expect(await probe("ma", kvUpd("foto:d:master@df.test", '"data:image/png;base64,XXX"'))).toBe("42501");
    expect(await probe("ma", objIns("foto:carl-c"))).toBe("42501");
  });

  it("CONSTAT : les 15 profils Dispo écrasent le portrait d'Anna et celui du compte master — KV (1 ligne) et bucket (1 ligne) ; ils le vident aussi", async () => {
    for (const n of ["foto:anna-a", "foto:d:master@df.test"]) {
      expect(mit(await jeKonto(kvUpd(n, '"data:image/png;base64,XXX"'), DISPO), 1), "kv " + n).toEqual([...DISPO].sort());
      expect(mit(await jeKonto(kvUpd(n, null), DISPO), 1), "kv null " + n).toEqual([...DISPO].sort());
      expect(mit(await jeKonto(objUpd(n), DISPO), 1), "bucket " + n).toEqual([...DISPO].sort());
    }
  });

  it("S-CHANTIER dat-04 (418540, chantier:foto_eigen EIN) : un profil Dispo sans sonder.vollzugriff ne change pas le portrait d'un AUTRE compte Dispo", async () => {
    const andere = DISPO.filter((r) => r !== "master" && r !== "chefin");
    await fotoEigen(async () => expect(mit(await jeKonto(kvUpd("foto:d:master@df.test", '"data:image/png;base64,XXX"'), andere), 1)).toEqual([]));
  });

  it("S-CHANTIER dat-04 (418540, chantier:foto_eigen EIN) : … ni au bucket", async () => {
    const andere = DISPO.filter((r) => r !== "master" && r !== "chefin");
    await fotoEigen(async () => expect(mit(await jeKonto(objUpd("foto:d:master@df.test"), andere), 1)).toEqual([]));
  });
});

it("les comptes du banc", () => { expect(Object.keys(KONTO).length).toBe(17); });
