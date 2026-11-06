// AUDIT-DOKUMENTE (prod a1f95e4a4) — banc de CONSTAT A3 (C.aud-doku), repris par doku-d123 : VERT après D-2.
// L'archive de la Dokumentation (state:dokumentationen) et ses PDF (file:doku-*) : un Lohnbuch
// AVEC montants par personne (betraege:true) n'est caché qu'à l'écran (archiv.js:166-175, archivFuer).
// Le serveur rend-il la clé et le PDF à un profil sans montants de paie ?
// Données inventées. PGlite + toutes les migrations + doublure storage posée AVANT
// les migrations (ordre de prod : la policy naît avec 20261027030000, B1 la resserre).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const U = (i) => `00000000-0000-4000-8000-0000000ad${String(i).padStart(3, "0")}`;
const MA1 = U(901), MA2 = U(902);
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const WERT = JSON.stringify({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,eA==" });
const BOESE = JSON.stringify({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,Qk9FU0U=" });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function probe(fn) { await db.exec("begin"); try { try { return await fn(); } catch { return -1; } } finally { await db.exec("rollback"); } }
const liest = (sub, key) => probe(() => als(sub, async () => (await q("select name from storage.objects where bucket_id='kv-dateien' and name=$1", [key])).length));
const liestKv = (sub, key) => probe(() => als(sub, async () => (await q("select key from public.app_state where key=$1", [key])).length));
const ueberschreibt = (sub, key) => probe(() => als(sub, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' and name=$1 returning name", [key])).length));
const ueberschreibtKv = (sub, key) => probe(() => als(sub, async () => (await q("update public.app_state set value=$2, version=version+1 where key=$1 returning key", [key, BOESE])).length));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;`);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("grant usage on schema storage to authenticated, anon; grant select, insert, update, delete on storage.objects to authenticated;");
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Probe','ma-1'),('Bert Probe','ma-2')");
  for (const [sub, ref, n] of [[MA1, "ma-1", "Anna Probe"], [MA2, "ma-2", "Bert Probe"]]) {
    await q("insert into auth.users (id,email) values ($1,$2)", [sub, ref + "@audit.test"]);
    await q("insert into public.profiles (id,email,role,mitarbeiter_id,name) values ($1,$2,'mitarbeiter',$3,$4)", [sub, ref + "@audit.test", ref, n]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id,email) values ($1,$2)", [KONTO[d], d + "@audit.test"]);
    await q("insert into public.profiles (id,email,role,drole,name) values ($1,$2,'dispo',$3,$3)", [KONTO[d], d + "@audit.test", d]);
  }
  const z = {
    "state:lohn": [{ id: "l2", maId: "ma-2", name: "Bert Probe", fileId: "aud-lohn-ma2" }],
    "state:antraege": [{ id: "an2", maId: "ma-2", name: "Bert Probe", typ: "krank", von: "2026-11-02", fileId: "aud-au-ma2" }],
  };
  for (const [k, v] of Object.entries(z)) await q("insert into public.app_state (key,value,version) values ($1,$2,1) on conflict (key) do update set value=excluded.value", [k, JSON.stringify(v)]);
  for (const k of ["file:aud-lohn-ma2", "file:aud-au-ma2", "file:aud-buero"]) {
    await q("insert into public.app_state (key,value,version) values ($1,$2,1)", [k, WERT]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [k]);
  }
  // une pièce du MA-2 qu'il a déposée lui-même (il en devient l'auteur par la garde)
  await als(MA2, () => q("insert into public.app_state (key,value,version) values ('file:aud-eigen-ma2',$1,1)", [WERT]));
  await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:aud-eigen-ma2')");
}, 900000);
afterAll(async () => { if (db) await db.close(); });


describe("A3 · le Lohnbuch archivé AVEC montants ne sort pas vers un profil sans paie", () => {
  beforeAll(async () => {
    const archiv = { eintraege: [{ id: "DOK-LOHN-2026-0001-v1", nummer: "DOK-LOHN-2026-0001", version: 1, abteilungId: "lohn", art: "monat",
      schluessel: "2026-10", variante: "", betraege: true, stand: "endgueltig", titel: "Lohnbuch Oktober 2026", dateiId: "doku-aud-lohnbuch" },
      // Mitarbeiter-Chronik et Unternehmensbuch tirés par la GF : ils composent le Lohnbuch AVEC montants
      // (repository.js:1040-1067, hatBetraege) → betraege:true (repository.js:1295).
      { id: "DOK-MA-2026-0001-v1", nummer: "DOK-MA-2026-0001", version: 1, abteilungId: "mitarbeiter", art: "monat", schluessel: "2026-10", fokus: "Bert Probe", variante: "", betraege: true, stand: "endgueltig", titel: "Mitarbeiter-Chronik Bert Probe", dateiId: "doku-aud-chronik", rolle: "chefin" },
      { id: "DOK-UN-2026-0001-v1", nummer: "DOK-UN-2026-0001", version: 1, abteilungId: "unternehmen", art: "monat", schluessel: "2026-10", variante: "", betraege: true, stand: "endgueltig", titel: "Unternehmensbuch Oktober 2026", dateiId: "doku-aud-unternehmen", rolle: "chefin" },
      // doku-d123 : la variante du Teamleiter (décision ③), sans montants : pas un fichier de paie.
      { id: "DOK-LOHN-2026-0001-v2", nummer: "DOK-LOHN-2026-0001", version: 2, abteilungId: "lohn", art: "monat", schluessel: "2026-10", variante: "ohneBetraege", betraege: false, stand: "endgueltig", titel: "Lohnbuch Oktober 2026 (ohne Beträge)", dateiId: "doku-aud-lohnbuch-ohne" },
      { id: "DOK-FP-2026-0001-v1", nummer: "DOK-FP-2026-0001", version: 1, abteilungId: "fuhrpark", art: "monat", schluessel: "2026-10", variante: "", betraege: false, stand: "endgueltig", titel: "Fuhrparkbuch Oktober 2026", dateiId: "doku-aud-fuhrpark" }], zaehler: {} };
    await q("insert into public.app_state (key,value,version) values ('state:dokumentationen',$1,1) on conflict (key) do update set value=excluded.value", [JSON.stringify(archiv)]);
    await q("insert into public.app_state (key,value,version) values ('file:doku-aud-lohnbuch',$1,1)", [WERT]);
    await q("insert into storage.objects (bucket_id,name) values ('kv-dateien','file:doku-aud-lohnbuch')");
    for (const k of ["file:doku-aud-chronik", "file:doku-aud-unternehmen", "file:doku-aud-lohnbuch-ohne", "file:doku-aud-fuhrpark"]) {
      await q("insert into public.app_state (key,value,version) values ($1,$2,1)", [k, WERT]);
      await q("insert into storage.objects (bucket_id,name) values ('kv-dateien',$1)", [k]);
    }
  });
  for (const d of ["teamleiter", "einsatzleiter", "fuhrpark", "qm"]) {
    for (const k of ["file:doku-aud-chronik", "file:doku-aud-unternehmen"]) {
      it(`${d} : ne lit pas ${k} (montants de paie par personne)`, async () => {
        if (!KONTO[d]) return;
        expect({ objekt: await liest(KONTO[d], k), kv: await liestKv(KONTO[d], k) }).toEqual({ objekt: 0, kv: 0 });
      });
    }
  }
  it("témoin doku-d123 : lohn lit la Chronik et l'Unternehmensbuch avec montants", async () => {
    expect({ c: await liest(KONTO.lohn, "file:doku-aud-chronik"), u: await liest(KONTO.lohn, "file:doku-aud-unternehmen") }).toEqual({ c: 1, u: 1 });
  });
  it("témoin doku-d123 : le Teamleiter lit le Lohnbuch ohneBetraege (objet, KV)", async () => {
    expect({ objekt: await liest(KONTO.teamleiter, "file:doku-aud-lohnbuch-ohne"), kv: await liestKv(KONTO.teamleiter, "file:doku-aud-lohnbuch-ohne") }).toEqual({ objekt: 1, kv: 1 });
  });
  it("témoin doku-d123 : le Teamleiter lit le Fuhrparkbuch sans montants (objet, KV)", async () => {
    expect({ objekt: await liest(KONTO.teamleiter, "file:doku-aud-fuhrpark"), kv: await liestKv(KONTO.teamleiter, "file:doku-aud-fuhrpark") }).toEqual({ objekt: 1, kv: 1 });
  });
  it("témoin : lohn lit le PDF du Lohnbuch", async () => {
    expect(await liest(KONTO.lohn, "file:doku-aud-lohnbuch")).toBe(1);
  });
  // Profils SANS lohn.select et sans sonder.verdienst_je_person effectif (B4 de audit-prod-0611 §6).
  for (const d of ["teamleiter", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "lnb", "projektmanager", "statistiker", "qm"]) {
    it(`${d} : ni le PDF du Lohnbuch avec montants (objet, KV), ni son dateiId dans l'archive`, async () => {
      if (!KONTO[d]) return;
      const archivRoh = await probe(() => als(KONTO[d], async () => (await q("select value from public.app_state where key='state:dokumentationen'"))[0]?.value || null));
      const r = {
        pdfObjekt: await liest(KONTO[d], "file:doku-aud-lohnbuch"),
        pdfKv: await liestKv(KONTO[d], "file:doku-aud-lohnbuch"),
        dateiIdImArchiv: typeof archivRoh === "string" && archivRoh.includes("doku-aud-lohnbuch") ? 1 : 0,
      };
      // doku-d123 : D-2 se juge sur le PDF (objet, KV). Le dateiId encore lisible dans
      // l'archive est D-3 (mineur, optionnel, non traité dans ce lot) : banc séparé ci-dessous.
      expect({ pdfObjekt: r.pdfObjekt, pdfKv: r.pdfKv }).toEqual({ pdfObjekt: 0, pdfKv: 0 });
    });
    // D-3, reste nommé : state:dokumentationen est rendue entière (archiv.js:166-175 ne filtre
    // qu'à l'écran). it.fails tient le constat ROUGE ; il passera au rouge quand D-3 sera corrigé.
    it.fails(`${d} : D-3 (reste) — son dateiId n'est plus dans l'archive lue`, async () => {
      if (!KONTO[d]) throw new Error("profil absent");
      const archivRoh = await probe(() => als(KONTO[d], async () => (await q("select value from public.app_state where key='state:dokumentationen'"))[0]?.value || null));
      expect(typeof archivRoh === "string" && archivRoh.includes("doku-aud-lohnbuch") ? 1 : 0).toBe(0);
    });
  }
});
