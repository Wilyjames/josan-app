// doku-mineurs · D-3 (AUDIT-dokumente, C.aud-doku) — les MÉTADONNÉES de state:dokumentationen.
// Une entrée archivée « avec montants » (betraege:true : Lohnbuch, Mitarbeiter-Chronik,
// Unternehmensbuch tirés par la GF) ne sort, ni entière ni en part, vers un profil sans
// lohn.betraege_lesen : ni titre, ni nom (fokus), ni dateiId. Les autres entrées restent.
// Décor repris de doku-d123/a3 (données inventées).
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



const ARCHIV = { eintraege: [
  { id: "DOK-LOHN-2026-0001-v1", nummer: "DOK-LOHN-2026-0001", version: 1, abteilungId: "lohn", art: "monat", schluessel: "2026-10", variante: "", betraege: true, stand: "endgueltig", titel: "Lohnbuch Oktober 2026", dateiId: "doku-d3-lohnbuch" },
  { id: "DOK-MA-2026-0001-v1", nummer: "DOK-MA-2026-0001", version: 1, abteilungId: "mitarbeiter", art: "monat", schluessel: "2026-10", fokus: "Bert Probe", variante: "", betraege: true, stand: "endgueltig", titel: "Mitarbeiter-Chronik Bert Probe", dateiId: "doku-d3-chronik" },
  { id: "DOK-UN-2026-0001-v1", nummer: "DOK-UN-2026-0001", version: 1, abteilungId: "unternehmen", art: "monat", schluessel: "2026-10", variante: "", betraege: true, stand: "endgueltig", titel: "Unternehmensbuch Oktober 2026", dateiId: "doku-d3-unternehmen" },
  // une entrée Lohnbuch d'avant R33 (sans le champ betraege, variante vide) : avec montants (règle de D-2)
  { id: "DOK-LOHN-2025-0012-v1", nummer: "DOK-LOHN-2025-0012", version: 1, abteilungId: "lohn", art: "monat", schluessel: "2025-12", variante: "", stand: "endgueltig", titel: "Lohnbuch Dezember 2025", dateiId: "doku-d3-alt" },
  { id: "DOK-LOHN-2026-0001-v2", nummer: "DOK-LOHN-2026-0001", version: 2, abteilungId: "lohn", art: "monat", schluessel: "2026-10", variante: "ohneBetraege", betraege: false, stand: "endgueltig", titel: "Lohnbuch Oktober 2026 (ohne Beträge)", dateiId: "doku-d3-lohnbuch-ohne" },
  { id: "DOK-FP-2026-0001-v1", nummer: "DOK-FP-2026-0001", version: 1, abteilungId: "fuhrpark", art: "monat", schluessel: "2026-10", variante: "", betraege: false, stand: "endgueltig", titel: "Fuhrparkbuch Oktober 2026", dateiId: "doku-d3-fuhrpark" }],
  zaehler: { "lohn|2026": 1 } };
const GEHEIM = [/doku-d3-lohnbuch(?!-)/, /doku-d3-chronik/, /doku-d3-unternehmen/, /Bert Probe/, /Mitarbeiter-Chronik/, /Unternehmensbuch Oktober/, /doku-d3-alt/];
const OFFEN = [/doku-d3-lohnbuch-ohne/, /doku-d3-fuhrpark/];
const OHNE_BETRAEGE = ["teamleiter", "einsatzleiter", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "lnb", "projektmanager", "statistiker", "qm", "verwaltung"];
const MIT_BETRAEGE = ["master", "chefin", "lohn"];
const enthaelt = (txt, liste) => liste.filter((re) => typeof txt === "string" && re.test(txt)).map(String);
const zeile = (sub) => probe(() => als(sub, async () => (await q("select value from public.app_state where key='state:dokumentationen'"))[0]?.value ?? null));
const teil = (sub) => probe(() => als(sub, async () => { const r = (await q("select public.app_state_eigen_lesen('state:dokumentationen') v"))[0].v; return r ? (typeof r === "string" ? JSON.parse(r) : r).value : null; }));
const tabellen = (sub) => probe(() => als(sub, async () => JSON.stringify((await q("select * from public.kv_tabellen_lesen(array['state:dokumentationen'])")))));
const tabelle = (sub) => probe(() => als(sub, async () => JSON.stringify((await q("select daten from public.dokumentationen")))));
const sicht = async (sub) => { const z = await zeile(sub); return z !== null && z !== -1 ? z : await teil(sub); };

describe("D-3 · l'archive de la Dokumentation sans les entrées avec montants", () => {
  beforeAll(async () => {
    await q("insert into public.app_state (key,value,version) values ('state:dokumentationen',$1,1) on conflict (key) do update set value=excluded.value, version=1", [JSON.stringify(ARCHIV)]);
  });
  for (const d of OHNE_BETRAEGE) {
    it(`${d} : aucune métadonnée d'une entrée avec montants, par aucune porte (ligne, part, tables, table)`, async () => {
      if (!KONTO[d]) throw new Error("profil absent : " + d);
      const r = {
        zeile: enthaelt(await zeile(KONTO[d]), GEHEIM),
        teil: enthaelt(await teil(KONTO[d]), GEHEIM),
        tabellen: enthaelt(await tabellen(KONTO[d]), GEHEIM),
        tabelle: enthaelt(await tabelle(KONTO[d]), GEHEIM),
      };
      expect(r).toEqual({ zeile: [], teil: [], tabellen: [], tabelle: [] });
    });
    it(`${d} : garde la vue de l'archive sans montants (Lohnbuch ohneBetraege, Fuhrparkbuch)`, async () => {
      expect(enthaelt(await sicht(KONTO[d]), OFFEN)).toEqual(OFFEN.map(String));
    });
  }
  for (const d of MIT_BETRAEGE) {
    it(`témoin ${d} : lit l'archive entière (les cinq entrées)`, async () => {
      const v = await sicht(KONTO[d]);
      expect(enthaelt(v, [...GEHEIM, ...OFFEN]).length).toBe(GEHEIM.length + OFFEN.length);
    });
  }
  it("témoin : le Mitarbeiter ne gagne aucune lecture (ni ligne, ni part)", async () => {
    expect({ zeile: await zeile(MA1), teil: await teil(MA1) }).toEqual({ zeile: null, teil: null });
  });
  it("écrire par la part (teamleiter archive un livre) : les entrées cachées restent au serveur", async () => {
    const r = await probe(async () => {
      const t = await als(KONTO.teamleiter, async () => (await q("select public.app_state_eigen_lesen('state:dokumentationen') v"))[0].v);
      const vorher = typeof t === "string" ? JSON.parse(t) : t;
      const wert = JSON.parse(vorher.value);
      wert.eintraege.push({ id: "DOK-TL-2026-0001-v1", nummer: "DOK-TL-2026-0001", version: 1, abteilungId: "teamleiter", art: "monat", schluessel: "2026-10", variante: "", betraege: false, stand: "endgueltig", titel: "Teamleiterbuch Oktober 2026", dateiId: "doku-d3-tl" });
      await als(KONTO.teamleiter, () => q("select public.app_state_eigen_schreiben('state:dokumentationen', $1, $2)", [JSON.stringify(wert), vorher.version]));
      const voll = JSON.parse((await q("select value from public.app_state where key='state:dokumentationen'"))[0].value);
      return voll.eintraege.map((e) => e.id).sort();
    });
    expect(r).toEqual([...ARCHIV.eintraege.map((e) => e.id), "DOK-TL-2026-0001-v1"].sort());
  });
  it("écrire par la part ne peut pas poser une entrée « avec montants » (elle ne passe pas)", async () => {
    const r = await probe(async () => {
      const t = await als(KONTO.teamleiter, async () => (await q("select public.app_state_eigen_lesen('state:dokumentationen') v"))[0].v);
      const vorher = typeof t === "string" ? JSON.parse(t) : t;
      const wert = JSON.parse(vorher.value);
      wert.eintraege.push({ id: "DOK-FALSCH-v1", abteilungId: "lohn", betraege: true, titel: "falsch", dateiId: "doku-d3-falsch" });
      await als(KONTO.teamleiter, () => q("select public.app_state_eigen_schreiben('state:dokumentationen', $1, $2)", [JSON.stringify(wert), vorher.version]));
      const voll = JSON.parse((await q("select value from public.app_state where key='state:dokumentationen'"))[0].value);
      return voll.eintraege.some((e) => e.id === "DOK-FALSCH-v1");
    });
    expect(r).toBe(false);
  });
});
