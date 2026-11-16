// ============================================================
//  R3.5.5 · EXT-28 B1 — LE BUCKET `kv-dateien` ÉCRIT COMME LE KV, AUSSI
//  POUR LE MITARBEITER (migration 20261030360100).
//
//  BEFUND B1 (28.10.2026, banc 16×6×4 d'EXT-28, #36) : la garde du MA vit dans
//  le déclencheur trg_15_app_state_ma_eigene (20261027035900) ; la policy du
//  bucket ne lisait que app_state_schreibbar (kv_dateien_schreibbar,
//  20261027030000). Le MA pouvait donc réécrire dans le bucket les fichiers
//  d'autrui et déposer la photo d'un autre — 7 cases où l'objet disait « oui »
//  et le KV « non ». Décision du coordinateur (#20, 6479209610) : resserrer,
//  sans rien ouvrir.
//
//  Joué sur PGlite avec toutes les migrations et une doublure du schéma
//  `storage` (ce que les policies lisent). Rien ne touche Staging ni Prod.
//   ① 16 rôles × 6 sortes × {lire, insérer, modifier, effacer} : l'objet du
//     bucket se comporte EXACTEMENT comme la ligne KV du même nom ;
//     effacer : non, pour tous ; anon : rien ;
//   ② le chemin réel du MA (dual) : KV d'abord — il devient l'auteur — puis
//     l'objet : oui ; sa propre photo : oui ;
//   ③ sonde de mutation : la règle du MA retirée de la policy, l'écart revient.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const BUCKET_MIG = "20261027030000_dateien_storage_bucket.sql";
const NEU = "20261030360100_r355_dateien_bucket_ma_schreibregel.sql";
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const U = (i) => `00000000-0000-4000-8000-0000000b01${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));
const MA2 = U(99);

const WERT = JSON.stringify({ name: "x.txt", type: "text/plain", data: "data:text/plain;base64,eA==" });
// Les six sortes : chacune passe par une autre branche des droits.
const ARTEN = {
  normal: "file:b1-normal",
  lohn: "file:b1-lohn",                // #lohndateien : state:lohn, maId = ma-1
  gesundheit: "file:b1-au",            // #gesundheitsdateien : AU d'un AUTRE MA (ma-2)
  foto: "foto:b1",                     // la photo de quelqu'un d'autre
  foto_d: "foto:d:probe@b1.test",
  demo: "demo:file:b1-demo",
};
const OPS = ["lesen", "einfuegen", "aendern", "loeschen"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
// Chaque essai d'écriture vit dans une transaction annulée : la base ne bouge pas.
async function probe(vorbereiten, fn) {
  await db.exec("begin");
  try {
    if (vorbereiten) await vorbereiten();
    try { return await fn(); } catch { return 0; }
  } finally { await db.exec("rollback"); }
}
const weg = async (key) => {
  await q("delete from public.app_state where key = $1", [key]);
  await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1", [key]);
};

// Ce que la base répond pour (compte, clé, opération), côté KV et côté objet.
// Insérer : les deux côtés partent du MÊME monde — ni ligne KV, ni objet.
async function urteil(sub, key) {
  const kv = {}, obj = {};
  kv.lesen = await als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length);
  obj.lesen = await als(sub, async () =>
    (await q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [key])).length);

  kv.einfuegen = await probe(() => weg(key), () => als(sub, async () =>
    (await q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, WERT])).length));
  obj.einfuegen = await probe(() => weg(key), () => als(sub, async () =>
    (await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) returning name", [key])).length));

  kv.aendern = await probe(null, () => als(sub, async () =>
    (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [key, WERT])).length));
  obj.aendern = await probe(null, () => als(sub, async () =>
    (await q("update storage.objects set metadata = '{\"e\":1}' where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length));

  kv.loeschen = await probe(null, () => als(sub, async () =>
    (await q("delete from public.app_state where key = $1 returning key", [key])).length));
  obj.loeschen = await probe(null, () => als(sub, async () =>
    (await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length));
  return { kv, obj };
}
function abweichungen(M, d) {
  const abw = [];
  for (const art of Object.keys(ARTEN)) {
    const { kv, obj } = M[d][art];
    for (const op of OPS) if (kv[op] !== obj[op]) abw.push(`${art}.${op}: kv=${kv[op]} objekt=${obj[op]}`);
  }
  return abw;
}
async function messen() {
  const M = {};
  for (const d of ROLLEN) {
    M[d] = {};
    for (const [art, key] of Object.entries(ARTEN)) M[d][art] = await urteil(KONTO[d], key);
  }
  return M;
}

let M;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  expect(migrationsListe()).toContain(BUCKET_MIG);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  // La doublure de Storage (comme dateien-storage-policies-pglite), puis le bucket et ses policies.
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon;
    grant select, insert, update, delete on storage.objects to authenticated;
  `);
  await spielen(db, BUCKET_MIG);
  // Rejouer la correction après le bucket : elle ne touche que des fonctions, les policies les appellent.
  if (migrationsListe().includes(NEU)) await spielen(db, NEU);

  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, d, ref] of [[KONTO.mitarbeiter, "mitarbeiter", "ma-1"], [MA2, "ma2", "ma-2"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, d + "@b1.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, d + "@b1.test", ref, ref === "ma-1" ? "Anna Muster" : "Bert Beispiel"]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@b1.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@b1.test", d]);
  }
  const zeiger = {
    "state:lohn": [{ id: "l1", maId: "ma-1", name: "Anna Muster", fileId: "b1-lohn" }],
    "state:antraege": [{ id: "an1", maId: "ma-2", name: "Bert Beispiel", typ: "krank", von: "2026-10-20", fileId: "b1-au" }],
  };
  for (const [k, v] of Object.entries(zeiger))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  for (const key of Object.values(ARTEN)) {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, WERT]);
    await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [key]);
  }
  M = await messen();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.5.5 B1 · ① l'objet = la ligne KV, 16 rôles × 6 sortes × 4 opérations", () => {
  it("les 16 rôles sont là ; la garde du MA est armée ; la matrice n'est pas triviale", async () => {
    expect(new Set(ROLLEN).size).toBe(16);
    for (const d of ALLE_PROFILE) expect(ROLLEN).toContain(d);
    expect((await q("select scharf from public.app_state_ma_schalter limit 1"))[0].scharf).toBe(true);
    const alle = ROLLEN.flatMap((d) => Object.keys(ARTEN).flatMap((a) => OPS.map((o) => M[d][a].kv[o])));
    expect(alle).toContain(0);
    expect(alle).toContain(1);
    expect(M.mitarbeiter.lohn.kv.lesen).toBe(1);        // sa fiche de paie
    expect(M.mitarbeiter.gesundheit.kv.lesen).toBe(0);  // l'AU d'un autre
    expect(M.mitarbeiter.foto.kv.aendern).toBe(0);      // la photo d'un autre
  });

  for (const d of ROLLEN) {
    it(`${d} : objet = ligne KV pour chaque sorte et chaque opération`, () => {
      expect(abweichungen(M, d)).toEqual([]);
    });
  }

  it("effacer : non, pour les 16 rôles et les 6 sortes (KV comme bucket)", () => {
    const ja = [];
    for (const d of ROLLEN) for (const art of Object.keys(ARTEN)) {
      if (M[d][art].kv.loeschen) ja.push(`${d}.${art}.kv`);
      if (M[d][art].obj.loeschen) ja.push(`${d}.${art}.objekt`);
    }
    expect(ja).toEqual([]);
  });

  it("anon : ni objet, ni fonction", async () => {
    await db.exec("set role anon");
    try {
      for (const sql of ["select name from storage.objects", "select public.kv_dateien_schreibbar('file:b1-normal')"]) {
        let e = null; try { await q(sql); } catch (x) { e = String(x.message); }
        expect(e, sql).toMatch(/permission denied/);
      }
    } finally { await db.exec("reset role"); }
  });
});

describe("R3.5.5 B1 · ② le chemin réel du Mitarbeiter reste ouvert", () => {
  it("dual : un fichier neuf — KV d'abord (il en devient l'auteur), puis l'objet : oui ; le réécrire : oui", async () => {
    const key = "file:b1-neu-vom-ma";
    await db.exec("begin");
    try {
      const kv = await als(KONTO.mitarbeiter, async () =>
        (await q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, WERT])).length);
      expect(kv).toBe(1);
      const obj = await als(KONTO.mitarbeiter, async () =>
        (await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) returning name", [key])).length);
      expect(obj).toBe(1);
      const neu = await als(KONTO.mitarbeiter, async () =>
        (await q("update storage.objects set metadata = '{\"v\":2}' where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length);
      expect(neu).toBe(1);
      // un autre MA ne réécrit pas le fichier d'Anna
      const fremd = await als(MA2, async () =>
        (await q("update storage.objects set metadata = '{}' where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length);
      expect(fremd).toBe(0);
    } finally { await db.exec("rollback"); }
  });

  it("sa propre photo (foto:<son id>) : KV et objet, oui ; celle d'un autre : non", async () => {
    await db.exec("begin");
    try {
      const eigen = "foto:ma-1";
      expect(await als(KONTO.mitarbeiter, async () =>
        (await q("insert into public.app_state (key, value) values ($1, '\"data:image/jpeg;base64,/9j/\"') returning key", [eigen])).length)).toBe(1);
      expect(await als(KONTO.mitarbeiter, async () =>
        (await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) returning name", [eigen])).length)).toBe(1);
    } finally { await db.exec("rollback"); }
    let e = null;
    try { await als(KONTO.mitarbeiter, () => q("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'foto:ma-2')")); }
    catch (x) { e = String(x.message); }
    expect(e).toMatch(/row-level security/);
  });
});

describe("R3.5.5 B1 · ③ sonde de mutation", () => {
  it("la règle du MA retirée de la policy : les 7 cases de B1 reviennent, rien d'autre", async () => {
    // Pas de transaction englobante : chaque essai d'urteil() a la sienne. La
    // migration rejouée remet la règle.
    let ohne;
    try {
      await db.exec(`create or replace function public.kv_dateien_schreibbar(p_name text) returns boolean
        language sql stable security definer set search_path to 'public', 'pg_temp'
        as $$ select coalesce(p_name ~ '^(demo:)?(file|foto):', false) and public.app_state_schreibbar(p_name) $$`);
      ohne = { mitarbeiter: {} };
      for (const [art, key] of Object.entries(ARTEN)) ohne.mitarbeiter[art] = await urteil(KONTO.mitarbeiter, key);
    } finally { await spielen(db, NEU); }
    // S1 (03.11.2026, 20261103180290 EIN) : les fichiers d'AUTRUI ne sont plus lisibles par la
    // session MA (liste blanche : « eigene_datei »), donc plus inscriptibles — app_state_schreibbar
    // ferme déjà normal/demo.aendern ; restent à la garde propre du bucket (kv_dateien_ma_urteil)
    // les photos (foto:*, lisibles par tous) et SA fiche de paie (lisible, pas inscriptible).
    // Sans EIN : les 7 cases de B1.
    const ein = (await db.query("select lesen_scharf from public.app_state_ma_schalter")).rows[0]?.lesen_scharf === true;
    expect(abweichungen(ohne, "mitarbeiter")).toEqual([
      ...(ein ? [] : ["normal.aendern: kv=0 objekt=1"]), "lohn.aendern: kv=0 objekt=1",
      "foto.einfuegen: kv=0 objekt=1", "foto.aendern: kv=0 objekt=1",
      "foto_d.einfuegen: kv=0 objekt=1", "foto_d.aendern: kv=0 objekt=1",
      ...(ein ? [] : ["demo.aendern: kv=0 objekt=1"]),
    ]);
  });
  // la migration rejouée : la règle est revenue, les 16 rôles concordent de nouveau
  it("après la sonde : la migration rejouée remet tout (MA sans écart)", async () => {
    const wieder = { mitarbeiter: {} };
    for (const [art, key] of Object.entries(ARTEN)) wieder.mitarbeiter[art] = await urteil(KONTO.mitarbeiter, key);
    expect(abweichungen(wieder, "mitarbeiter")).toEqual([]);
  });
});
