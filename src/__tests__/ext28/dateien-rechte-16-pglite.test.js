// ============================================================
//  EXT-28 · STORAGE-UMZUG (Teil 1) — LES DROITS DU BUCKET `kv-dateien` POUR
//  LES 16 RÔLES, LA PARITÉ KV ↔ EMPREINTE ↔ BUCKET, LE RETOUR.
//
//  Joué sur PGlite avec TOUTES les migrations et une doublure du schéma
//  `storage` (ce que les policies lisent). Rien ne touche Staging ni Prod.
//
//   ① 16 rôles × 6 sortes de fichiers × {lire, insérer, modifier, effacer} :
//     l'objet du bucket se comporte EXACTEMENT comme la ligne KV du même nom
//     (et l'empreinte `kv_dateien_stand` se lit comme elle) ; effacer : non,
//     pour tous ; `sicherung/…` : illisible pour tous ; anon : rien.
//     Une policy assouplie (sonde de mutation) est vue.
//   ② `kv_dateien_paritaet()` (20261031010000, vormals 20261030360000) : service_role seulement,
//     des compteurs sans clé ni valeur, et chaque écart se compte.
//   ③ l'übernahme (scripts/w2-kv/dateien-uebernahme.mjs) contre cette base :
//     trockenlauf, dépôt, second passage vide, --pruefen, rollback — le KV
//     reste octet pour octet celui d'avant, la parité le prouve.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { uebernahme, rueckweg, journalLesen, sha256 } from "../../../scripts/w2-kv/dateien-uebernahme.mjs";

const BUCKET_MIG = "20261027030000_dateien_storage_bucket.sql";
const NEU = "20261031010000_ext28_dateien_paritaet.sql";
// B1 (3.5.5, 20261030360100) : kv_dateien_schreibbar = règle d'avant ET kv_dateien_ma_urteil.
// Rejouer le bucket (BUCKET_MIG) après la doublure Storage recrée la FONCTION
// d'avant ; B1 doit donc être rejoué après lui (comme r355/dateien-b1-rechte-16-pglite).
const B1_MIG = "20261030360100_r355_dateien_bucket_ma_schreibregel.sql";
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const U = (i) => `00000000-0000-4000-8000-0000000e28${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));
const MA2 = U(99);

const WERT = JSON.stringify({ name: "x.txt", type: "text/plain", data: "data:text/plain;base64,eA==" });
// Les six sortes : chacune passe par une autre branche de app_state_lesbar.
const ARTEN = {
  normal: "file:ext28-normal",
  lohn: "file:ext28-lohn",             // #lohndateien : state:lohn, maId = ma-1
  gesundheit: "file:ext28-au",         // #gesundheitsdateien : AU d'un AUTRE MA (ma-2)
  foto: "foto:ext28",
  foto_d: "foto:d:probe@ext28.test",
  demo: "demo:file:ext28-demo",
};
const SICHERUNG = "sicherung/w4/lauf-x/file:ext28-normal";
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

// S1 (29.10.2026) : insérer, c'est partir du MÊME monde des deux côtés — ni ligne
// KV, ni objet (comme r355/dateien-b1-rechte-16-pglite). Avant, la probe objet
// gardait la ligne KV d'autrui : B1 (kv_dateien_ma_urteil) la voyait et refusait
// au MA ce que le KV, sans ligne, lui accorde — un écart du banc, pas du droit.
const weg = async (key) => {
  await q("delete from public.app_state where key = $1", [key]);
  await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1", [key]);
};

// Ce que la base répond pour (compte, clé, opération), côté KV et côté objet.
async function urteil(sub, key) {
  const kv = {}, obj = {};
  kv.lesen = await als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length);
  obj.lesen = await als(sub, async () =>
    (await q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [key])).length);
  const stand = await als(sub, async () => (await q("select key from public.kv_dateien_stand where key = $1", [key])).length);

  kv.einfuegen = await probe(() => weg(key),
    () => als(sub, async () => (await q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, WERT])).length));
  obj.einfuegen = await probe(() => weg(key),
    () => als(sub, async () => (await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) returning name", [key])).length));

  kv.aendern = await probe(null, () => als(sub, async () =>
    (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [key, WERT])).length));
  obj.aendern = await probe(null, () => als(sub, async () =>
    (await q("update storage.objects set metadata = '{\"e\":1}' where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length));

  kv.loeschen = await probe(null, () => als(sub, async () =>
    (await q("delete from public.app_state where key = $1 returning key", [key])).length));
  obj.loeschen = await probe(null, () => als(sub, async () =>
    (await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1 returning name", [key])).length));
  return { kv, obj, stand };
}

const M = {};   // M[rolle][art] = urteil
function abweichungen(d) {
  const abw = [];
  for (const art of Object.keys(ARTEN)) {
    const { kv, obj, stand } = M[d][art];
    for (const op of OPS) if (kv[op] !== obj[op]) abw.push(`${art}.${op}: kv=${kv[op]} objekt=${obj[op]}`);
    if (stand !== kv.lesen) abw.push(`${art}.stand: kv=${kv.lesen} stand=${stand}`);
  }
  return abw;
}
const kvAbdruck = async () => (await q(`select key, encode(sha256(convert_to(coalesce(value, '∅'), 'UTF8')), 'hex') h
  from public.app_state order by key`)).map((r) => r.key + "=" + r.h).join("\n");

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
    grant usage on schema storage to authenticated, anon, service_role;
    grant select, insert, update, delete on storage.objects to authenticated;
    grant all on storage.objects, storage.buckets to service_role;
  `);
  await spielen(db, BUCKET_MIG);
  // S1 (29.10.2026) : la correction B1 ne touche que des fonctions, les policies les appellent.
  expect(migrationsListe()).toContain(B1_MIG);
  await spielen(db, B1_MIG);

  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, d, ref] of [[KONTO.mitarbeiter, "mitarbeiter", "ma-1"], [MA2, "ma2", "ma-2"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, d + "@e28.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, d + "@e28.test", ref, ref === "ma-1" ? "Anna Muster" : "Bert Beispiel"]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@e28.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@e28.test", d]);
  }
  const zeiger = {
    "state:lohn": [{ id: "l1", maId: "ma-1", name: "Anna Muster", fileId: "ext28-lohn" }],
    "state:antraege": [{ id: "an1", maId: "ma-2", name: "Bert Beispiel", typ: "krank", von: "2026-10-20", fileId: "ext28-au" }],
  };
  for (const [k, v] of Object.entries(zeiger))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  for (const key of Object.values(ARTEN)) {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, WERT]);
    await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [key]);
  }
  await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [SICHERUNG]);

  for (const d of ROLLEN) {
    M[d] = {};
    for (const [art, key] of Object.entries(ARTEN)) M[d][art] = await urteil(KONTO[d], key);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-28 · ① les droits du bucket = les droits du KV, 16 rôles × 6 sortes × 4 opérations", () => {
  it("les 16 rôles sont là et la matrice n'est pas triviale (des oui ET des non)", () => {
    expect(new Set(ROLLEN).size).toBe(16);
    for (const d of ALLE_PROFILE) expect(ROLLEN).toContain(d);
    const lesen = ROLLEN.flatMap((d) => Object.keys(ARTEN).map((a) => M[d][a].kv.lesen));
    expect(lesen).toContain(0);
    expect(lesen).toContain(1);
    // les deux branches fines mordent : la fiche de paie de ma-1, l'AU de ma-2
    expect(M.mitarbeiter.lohn.kv.lesen).toBe(1);
    expect(M.mitarbeiter.gesundheit.kv.lesen).toBe(0);
    expect(M.lohn.lohn.kv.lesen).toBe(1);
  });

  // BEFUND EXT28-B1 (28.10.2026, premier passage de ce banc) — le bucket était
  // plus large que le KV pour le mitarbeiter, à l'écriture (7 cellules :
  // normal/lohn/demo.aendern, foto/foto_d.einfuegen+aendern) : la garde du MA
  // (trg_15_app_state_ma_eigene, 20261027035900) n'était pas vue par
  // kv_dateien_schreibbar (20261027030000). TRANCHÉ par le coordinateur (#36
  // 6479522884) : 20261030360100 (B1, dans 3.5.5) aligne la fonction sur la
  // garde. Depuis S1 (29.10.2026) ce banc rejoue B1 après le bucket et exige
  // zéro écart pour les 16 rôles — tout écart est un Befund (FRAGE, pas de
  // réparation silencieuse).
  for (const d of ROLLEN) {
    it(`${d} : objet = ligne KV pour chaque sorte et chaque opération ; empreinte lue comme la ligne`, () => {
      expect(abweichungen(d)).toEqual([]);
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

  it("sicherung/… : illisible et inaltérable pour les 16 rôles", async () => {
    for (const d of ROLLEN) {
      const n = await als(KONTO[d], async () =>
        (await q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [SICHERUNG])).length);
      expect(n, d).toBe(0);
      const u = await probe(null, () => als(KONTO[d], async () =>
        (await q("update storage.objects set metadata = '{}' where name = $1 returning name", [SICHERUNG])).length));
      expect(u, d).toBe(0);
    }
  });

  it("anon : ni objet, ni empreinte, ni fonction", async () => {
    await db.exec("set role anon");
    try {
      for (const sql of ["select name from storage.objects", "select key from public.kv_dateien_stand",
        "select public.kv_dateien_lesbar('file:ext28-normal')"]) {
        let e = null; try { await q(sql); } catch (x) { e = String(x.message); }
        expect(e, sql).toMatch(/permission denied/);
      }
    } finally { await db.exec("reset role"); }
  });

  it("sonde de mutation : une policy de lecture assouplie se voit aussitôt", async () => {
    await db.exec("begin");
    try {
      await db.exec(`create or replace function public.kv_dateien_lesbar(p_name text) returns boolean
        language sql stable security definer set search_path to 'public', 'pg_temp'
        as $$ select coalesce(p_name ~ '^(demo:)?(file|foto):', false) $$`);
      const r = await urteil(KONTO.mitarbeiter, ARTEN.gesundheit);
      expect(r.kv.lesen).toBe(0);
      expect(r.obj.lesen).toBe(1);   // l'écart que ① rendrait rouge
    } finally { await db.exec("rollback"); }
    expect((await urteil(KONTO.mitarbeiter, ARTEN.gesundheit)).obj.lesen).toBe(0);
  });
});

describe("EXT-28 · ② kv_dateien_paritaet()", () => {
  const paritaet = async () => {
    await db.exec("set role service_role");
    try { return (await q("select public.kv_dateien_paritaet() p"))[0].p; } finally { await db.exec("reset role"); }
  };

  it("la migration est rejouable et n'ouvre la fonction qu'à service_role", async () => {
    expect(migrationsListe()).toContain(NEU);
    await spielen(db, NEU);
    for (const d of ["mitarbeiter", "master"]) {
      let e = null; try { await als(KONTO[d], () => q("select public.kv_dateien_paritaet()")); } catch (x) { e = String(x.message); }
      expect(e, d).toMatch(/permission denied/);
    }
    await db.exec("set role anon");
    let e = null; try { await q("select public.kv_dateien_paritaet()"); } catch (x) { e = String(x.message); } finally { await db.exec("reset role"); }
    expect(e).toMatch(/permission denied/);
  });

  it("état propre : tout concorde ; aucun nom de clé dans la sortie", async () => {
    const p = await paritaet();
    expect(p.storage_schema).toBe(true);
    for (const fam of ["file", "foto", "demo:file", "demo:foto"])
      expect(p[fam], fam).toMatchObject({ ohne_stand: 0, abweichend: 0, stand_waisen: 0, ohne_objekt: 0, objekte_ohne_kv: 0 });
    expect(p.file).toMatchObject({ kv_zeilen: 3, stand_zeilen: 3, objekte: 3 });
    expect(p.foto).toMatchObject({ kv_zeilen: 2, objekte: 2 });
    expect(p["demo:file"]).toMatchObject({ kv_zeilen: 1, objekte: 1 });
    expect(JSON.stringify(p)).not.toMatch(/ext28|probe|sicherung/);
  });

  it("chaque écart se compte : empreinte fausse, empreinte manquante, orpheline, objet sans clé, clé sans objet", async () => {
    await db.exec("begin");
    try {
      await q("update public.kv_dateien_stand set sha256 = 'faux' where key = 'file:ext28-normal'");
      await q("delete from public.kv_dateien_stand where key = 'foto:ext28'");
      await q("insert into public.kv_dateien_stand (key, sha256) values ('file:ext28-weg', 'x')");
      await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'demo:foto:ext28-waise')");
      await q("delete from storage.objects where name = 'demo:file:ext28-demo'");
      const p = await paritaet();
      expect(p.file).toMatchObject({ abweichend: 1, stand_waisen: 1 });
      expect(p.foto).toMatchObject({ ohne_stand: 1 });
      expect(p["demo:foto"]).toMatchObject({ objekte_ohne_kv: 1 });
      expect(p["demo:file"]).toMatchObject({ ohne_objekt: 1 });
    } finally { await db.exec("rollback"); }
  });

  it("lecture seule : la fonction est STABLE et n'écrit rien", async () => {
    const vol = (await q("select provolatile v from pg_proc where proname = 'kv_dateien_paritaet'"))[0].v;
    expect(vol).toBe("s");
    const vorher = await kvAbdruck();
    await paritaet();
    expect(await kvAbdruck()).toBe(vorher);
  });
});

describe("EXT-28 · ③ l'übernahme contre PGlite : trockenlauf, dépôt, parité, rollback", () => {
  // Le contenu des objets n'est pas dans la base : la doublure le garde à côté,
  // et pose/retire la ligne storage.objects comme le ferait Storage (service_role).
  const inhalt = new Map();
  const bucket = {
    async lesen(k) { return (await q("select 1 from storage.objects where bucket_id = 'kv-dateien' and name = $1", [k])).length && inhalt.has(k) ? inhalt.get(k) : null; },
    async ablegen(k, t) {
      await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1) on conflict (bucket_id, name) do nothing", [k]);
      inhalt.set(k, t);
    },
    async kopieren(von, nach) { await bucket.ablegen(nach, inhalt.get(von)); },
    async entfernen(names) {
      for (const k of names) { await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1", [k]); inhalt.delete(k); }
    },
  };
  const standZeilen = async function* () {
    for (const z of await q("select key, sha256, bytes from public.kv_dateien_stand order by key")) yield z;
  };
  const kvWert = async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; };
  const zeilen = [];
  const journal = { ...journalLesen(""), schreiben(z) { zeilen.push(z); Object.assign(journal, journalLesen(zeilen.map((x) => JSON.stringify(x)).join("\n")), { schreiben: journal.schreiben }); } };
  const lauf = (extra = {}) => uebernahme({ standZeilen, kvWert, bucket, journal, lauf: "e28", ...extra });
  const paritaet = async () => {
    await db.exec("set role service_role");
    try { return (await q("select public.kv_dateien_paritaet() p"))[0].p; } finally { await db.exec("reset role"); }
  };
  let vorher;

  it("trockenlauf : six clés, aucun contenu déposé → six « neu » ; rien n'est écrit", async () => {
    vorher = await kvAbdruck();
    const b = await lauf();
    expect(b).toMatchObject({ gelesen: 6, neu: 6, veraltet: 0, geplant: 6, abgelegt: 0, fehler: [] });
    expect(inhalt.size).toBe(0);
  });

  it("--ja --erwartet 6 : déposé et relu, second passage vide ; --pruefen sans écart", async () => {
    expect((await lauf({ ja: true, erwartet: "5" })).abbruch).toMatch(/≠ geplant 6/);
    expect(inhalt.size).toBe(0);
    const b = await lauf({ ja: true, erwartet: "6" });
    expect(b).toMatchObject({ abgelegt: 6, gesichert: 0, fehler: [] });
    for (const k of Object.values(ARTEN)) expect(sha256(inhalt.get(k))).toBe(sha256(await kvWert(k)));
    expect((await lauf()).geplant).toBe(0);
    const pr = await lauf({ pruefen: true });
    expect(pr).toMatchObject({ geplant: 0, schon_da: 6 });
    const p = await paritaet();
    for (const fam of ["file", "foto", "demo:file"]) expect(p[fam]).toMatchObject({ abweichend: 0, ohne_objekt: 0, objekte_ohne_kv: 0 });
    expect(await kvAbdruck()).toBe(vorher);
  });

  it("rollback du passage : les objets déposés repartent ; le KV n'a pas bougé, ses empreintes non plus", async () => {
    expect((await rueckweg({ journal, lauf: "e28", bucket })).entfernt).toBe(0);   // sans --ja : rien
    const r = await rueckweg({ journal, lauf: "e28", bucket, ja: true });
    expect(r).toMatchObject({ entfernt: 6, zurueck: 0, fehler: [] });
    for (const k of Object.values(ARTEN)) expect(inhalt.has(k)).toBe(false);
    expect(await kvAbdruck()).toBe(vorher);
    const p = await paritaet();
    expect(p.file).toMatchObject({ kv_zeilen: 3, objekte: 0, ohne_objekt: 3, abweichend: 0, ohne_stand: 0, stand_waisen: 0 });
  });
});
