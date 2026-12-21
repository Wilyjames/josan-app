// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (c) les fichiers de paie : meine_lohnabrechnungen,
//  les clés file:<fileId> de state:lohn, et le bucket kv-dateien.
//
//  Où vivent les Lohnabrechnungen : state:lohn = [{ id, maId, monat, fname,
//  fileId, ts }] (l'index) ; le PDF dans app_state file:<fileId> (et, quand
//  read_from.dateien = dual|storage, dans le bucket privé kv-dateien sous le
//  même nom — 20261027030000 ; aucun autre bucket ne porte de policy dans le
//  dépôt, sicherung-privat n'en a aucune et ne sert pas à la paie).
//  Juges : app_state_datei_urteil (#lohndateien → lohn.betraege_lesen, ou le
//  maId de l'entrée parmi app_state_eigene_ids) ; kv_dateien_lesbar pour le
//  bucket (= app_state_lesbar du même nom) ; meine_lohnabrechnungen
//  (SECURITY DEFINER, maId = mitarbeiter.source_key du compte).
//  Le bucket : PGlite n'a pas Storage ; on pose un schéma storage MINIMAL
//  (buckets, objects, RLS active, grants Supabase par défaut) et l'on rejoue
//  20261027030000 telle quelle pour que ses policies naissent — rien d'autre.
//  Attendu : un MA ne lit QUE les siennes, anon rien, un profil sans droit de
//  paie rien. Mesuré : TOUT tient (aucune faute ouverte ici) ; une remarque :
//  l'Einsatzleiter (lohn.select) lit l'INDEX state:lohn de tous (noms de
//  fichiers, mois), sans les PDF — droit de prod, figé comme constat.
//  Convention : voir _lohn-srv-basis.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lohnWeltAufbauen, lesen, versuch, DATEI, KONTEN_LSB } from "./_lohn-srv-basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const BETRAEGE = ["master", "chefin", "lohn"];
const OHNE = Object.keys(KONTEN_LSB).filter((r) => !BETRAEGE.includes(r) && r !== "ma" && r !== "ma2");

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await db.exec(`
    create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb);
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon;
    grant select, insert, update, delete on storage.objects to authenticated;
  `);
  await spielen(db, "20261027030000_dateien_storage_bucket.sql");
  await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', 'file:lsbf1'), ('kv-dateien', 'file:lsbf2')");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const eigeneAbrechnungen = (r) => lesen(db, r, "select id, monat, fname, datei_id from public.meine_lohnabrechnungen() order by id");
const dateien = (r) => lesen(db, r, "select key from public.app_state where key in ('file:lsbf1', 'file:lsbf2') order by key").then((x) => x.map((z) => z.key));
const objekte = (r) => lesen(db, r, "select name from storage.objects where bucket_id = 'kv-dateien' order by name").then((x) => x.map((z) => z.name));

describe("(c) fichiers de paie — chacun les siens", () => {
  it("le bucket kv-dateien est privé et porte ses trois policies (select / insert / update, pas de delete)", async () => {
    expect(await q("select id, public from storage.buckets")).toEqual([{ id: "kv-dateien", public: false }]);
    expect((await q("select policyname, cmd from pg_policies where schemaname = 'storage' order by 1")).map((p) => `${p.policyname}:${p.cmd}`))
      .toEqual(["kv_dateien_aendern:UPDATE", "kv_dateien_einfuegen:INSERT", "kv_dateien_lesen:SELECT"]);
  });

  it("meine_lohnabrechnungen : Anna ne voit que la sienne, Bert que la sienne", async () => {
    expect(await eigeneAbrechnungen("ma")).toEqual([{ id: "l1", monat: "2026-09", fname: "abrechnung-anna-2026-09.pdf", datei_id: "lsbf1" }]);
    expect(await eigeneAbrechnungen("ma2")).toEqual([{ id: "l2", monat: "2026-09", fname: "abrechnung-bert-2026-09.pdf", datei_id: "lsbf2" }]);
  });

  it("meine_lohnabrechnungen : un compte Dispo sans fiche liée n'obtient rien (jamais « tout le monde »)", async () => {
    for (const r of ["lohn", "einsatzleiter", "teamleiter"]) expect([r, await eigeneAbrechnungen(r)]).toEqual([r, []]);
  });

  it("le PDF (app_state file:) : le MA lit le sien seul ; l'index state:lohn lui est fermé", async () => {
    expect(await dateien("ma")).toEqual(["file:lsbf1"]);
    expect(await dateien("ma2")).toEqual(["file:lsbf2"]);
    expect(await lesen(db, "ma", "select key from public.app_state where key = 'state:lohn'")).toEqual([]);
  });

  it("le bucket : le MA ne lit que l'objet de sa Lohnabrechnung", async () => {
    expect(await objekte("ma")).toEqual(["file:lsbf1"]);
    expect(await objekte("ma2")).toEqual(["file:lsbf2"]);
  });

  it("Admin, GF, Lohn lisent les deux (lohn.betraege_lesen) — app_state et bucket", async () => {
    for (const r of BETRAEGE) {
      expect([r, await dateien(r)]).toEqual([r, ["file:lsbf1", "file:lsbf2"]]);
      expect([r, await objekte(r)]).toEqual([r, ["file:lsbf1", "file:lsbf2"]]);
    }
  });

  it("aucun autre profil ne lit un PDF de paie (app_state ni bucket)", async () => {
    for (const r of OHNE) {
      expect([r, await dateien(r)]).toEqual([r, []]);
      expect([r, await objekte(r)]).toEqual([r, []]);
    }
  });

  it("constat (droit de prod) : hors Admin/GF/Lohn, plus personne ne lit l'index state:lohn (noms et mois, sans PDF)", async () => {
    const leser = [];
    for (const r of OHNE) if ((await lesen(db, r, "select 1 from public.app_state where key = 'state:lohn'")).length) leser.push(r);
    // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) : [einsatzleiter, lohn.select] fait partie des 4
    // retraits (G40 posée en prod) — au 03.11 l'Einsatzleiter lisait cet index ; au 22.11 personne hors Admin/GF/Lohn.
    expect(leser).toEqual([]);
  });

  it("anon : ni app_state, ni bucket, ni meine_lohnabrechnungen, ni kv_dateien_lesbar", async () => {
    const anon = async (sql) => { await db.exec("set role anon"); try { await db.query(sql); return "ok"; } catch (e) { return e.code; } finally { await db.exec("reset role"); } };
    expect(await anon("select key from public.app_state where key like 'file:lsbf%'")).toBe("42501");
    expect(await anon("select name from storage.objects")).toBe("42501");
    expect(await anon("select * from public.meine_lohnabrechnungen()")).toBe("42501");
    expect(await anon("select public.kv_dateien_lesbar('file:lsbf1')")).toBe("42501");
  });

  it("écrire : personne hors du droit de paie ne remplace le PDF d'autrui (app_state et bucket : 0 ligne ou refus)", async () => {
    const neu = JSON.stringify(DATEI("faux"));
    for (const r of ["ma", "ma2", ...OHNE]) {
      const fremd = r === "ma" ? "file:lsbf2" : "file:lsbf1";
      const a = await versuch(db, r, "update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [fremd, neu]);
      const b = await versuch(db, r, "update storage.objects set metadata = '{\"x\":1}' where name = $1 returning name", [fremd]);
      expect([r, a.startsWith("ok") ? "ECRIT" : "non", b.startsWith("ok") ? "ECRIT" : "non"]).toEqual([r, "non", "non"]);
    }
  }, 60000);
});
