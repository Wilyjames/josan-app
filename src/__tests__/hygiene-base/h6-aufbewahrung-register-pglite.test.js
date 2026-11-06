// ============================================================
//  HYGIÈNE BASE · POINTS 6 ET 9 — INVENTORIER, COPIER, MARQUER ; JAMAIS
//  SUPPRIMER. Migrations :
//   20261106150300_hygiene_h6_aufbewahrung_register.sql
//   20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql
//   20261106150320_hygiene_h9_speicher_befunde_markieren.sql
//  La chaîne entière est jouée, puis les trois fichiers une SECONDE fois
//  (idempotence). Ensuite :
//   6a le registre relève les sauvegardes (schémas *sicherung, public.audit_*,
//      bucket sicherung-privat, famille KV), garde une décision posée à la main,
//      marque absent ce qui a disparu sans l'effacer ;
//   6b la copie des archives du journal : à blanc par défaut, puis à l'octet
//      (md5), sans jamais réécrire une copie identique ni toucher app_state ;
//   9  le marquage du stockage : orphelin, hors index, vide, doublon (md5),
//      copie KV et bucket ; à blanc par défaut ; rien n'est supprimé ;
//   ⊘ ni anon ni authenticated n'exécutent ni ne lisent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const EIGENE = [
  "20261106150300_hygiene_h6_aufbewahrung_register.sql",
  "20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql",
  "20261106150320_hygiene_h9_speicher_befunde_markieren.sql",
];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const kvSetzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
const kvAbdruck = async () => (await eins("select count(*)::int n, md5(string_agg(key || '=' || coalesce(value, '∅'), '|' order by key)) h from public.app_state")) ;
async function alsAuthenticated(sql) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: "00000000-0000-4000-8000-00000000h601", role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.query(sql);
    return "ok";
  } catch (e) { return String(e.message || e); } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  for (const f of EIGENE) expect(liste, `${f} fehlt in supabase/migrations`).toContain(f);
  for (const f of liste) await spielen(db, f);
  for (const f of EIGENE) await spielen(db, f);   // ZWEITES Mal : idempotent
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // un bout de Supabase Storage (absent du décor) : les fonctions le lisent par execute
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (bucket_id text, name text, metadata jsonb, created_at timestamptz default now());`);
  await db.exec(`create schema if not exists sicherung;
    create table sicherung.probe_kv_20261029 (k text);
    create table sicherung.probe_ohne_datum (k text);
    create table if not exists public.audit_g6_nz_sicherung_20261104 (k text);
    create table if not exists s0x_sicherung_ohne_datum_probe (k text);`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("6a · registre des sauvegardes", () => {
  it("relève tables, objet de bucket et famille KV ; règle et échéance justes", async () => {
    await q("insert into storage.objects (bucket_id, name, metadata, created_at) values ('sicherung-privat', 'probe/sich.json', '{\"size\":\"1060000\"}', '2026-10-27')");
    await kvSetzen("state:eventlog_archiv_tag_2026-10-25", "[1,2,3]");
    await kvSetzen("state:eventlog_archiv_tag_2026-10-26", "[4,5]");
    const vorher = await kvAbdruck();
    const r = await eins("select public.aufbewahrung_inventar() r");
    expect(r.r.objekte).toBeGreaterThanOrEqual(4);
    const reg = Object.fromEntries((await q("select * from archiv.aufbewahrung_register")).map((z) => [z.objekt, z]));
    const s2 = reg["sicherung.probe_kv_20261029"];
    expect(s2).toMatchObject({ art: "tabelle", regel: "s2_6_monate", vorhanden: true, entscheidung: "offen", frist_vorschlag: null });
    const g6 = reg["public.audit_g6_nz_sicherung_20261104"];
    expect(g6).toMatchObject({ art: "tabelle", regel: "keine", entscheidung: "offen" });
    expect(g6.frist_vorschlag.toISOString().slice(0, 10)).toBe("2027-02-02");
    expect(reg["sicherung-privat/probe/sich.json"]).toMatchObject({ art: "bucket_objekt", regel: "keine" });
    expect(Number(reg["sicherung-privat/probe/sich.json"].octets)).toBe(1060000);
    expect(reg["app_state:state:eventlog_archiv_tag_*"]).toMatchObject({ art: "kv_familie" });
    expect(Number(reg["app_state:state:eventlog_archiv_tag_*"].anzahl)).toBe(2);
    // sans _JJJJMMTT dans le nom, s2 ne la supprimera jamais : 'keine', et 90 jours PROPOSÉS
    expect(reg["sicherung.probe_ohne_datum"]).toMatchObject({ regel: "keine", datum_im_namen: null });
    expect(reg["sicherung.probe_ohne_datum"].frist_vorschlag).not.toBeNull();
    expect(reg["public.s0x_sicherung_ohne_datum_probe"]).toBeUndefined();   // pas audit_*, pas *sicherung : hors registre
    expect(await kvAbdruck()).toEqual(vorher);
  });

  it("une décision posée à la main survit ; un objet disparu est marqué, pas effacé", async () => {
    await q("update archiv.aufbewahrung_register set entscheidung = 'behalten', notiz = 'Inhaber' where objekt = 'public.audit_g6_nz_sicherung_20261104'");
    await db.exec("drop table sicherung.probe_kv_20261029");   // ce que s2 ferait dans 6 mois
    await eins("select public.aufbewahrung_inventar()");
    await eins("select public.aufbewahrung_inventar()");
    const g6 = await eins("select * from archiv.aufbewahrung_register where objekt = 'public.audit_g6_nz_sicherung_20261104'");
    expect(g6).toMatchObject({ entscheidung: "behalten", notiz: "Inhaber", vorhanden: true });
    const weg = await eins("select * from archiv.aufbewahrung_register where objekt = 'sicherung.probe_kv_20261029'");
    expect(weg).toMatchObject({ vorhanden: false, entscheidung: "offen" });
    expect(await eins("select to_regclass('public.audit_g6_nz_sicherung_20261104') is not null as da")).toEqual({ da: true });
  });

  it("R4 · l'échéance proposée ne glisse pas d'un inventaire à l'autre", async () => {
    await q("update archiv.aufbewahrung_register set frist_vorschlag = '2026-01-01' where objekt = 'sicherung.probe_ohne_datum'");
    await eins("select public.aufbewahrung_inventar()");
    const z = await eins("select frist_vorschlag from archiv.aufbewahrung_register where objekt = 'sicherung.probe_ohne_datum'");
    expect(z.frist_vorschlag.toISOString().slice(0, 10)).toBe("2026-01-01");
  });

  it("m12 · les trois fonctions gardent search_path = public, pg_temp (security definer)", async () => {
    const z = await q(`select proname, prosecdef, array_to_string(proconfig, ',') cfg from pg_proc
      where pronamespace = 'public'::regnamespace and proname in ('aufbewahrung_inventar', 'eventlog_kv_tage_archivieren', 'speicher_befund_markieren') order by 1`);
    expect(z).toEqual([
      { proname: "aufbewahrung_inventar", prosecdef: true, cfg: "search_path=public, pg_temp" },
      { proname: "eventlog_kv_tage_archivieren", prosecdef: true, cfg: "search_path=public, pg_temp" },
      { proname: "speicher_befund_markieren", prosecdef: true, cfg: "search_path=public, pg_temp" },
    ]);
  });

  it("une seule tâche cron, inventaire seulement", async () => {
    const jobs = await q("select command from cron.job where jobname = 'aufbewahrung-inventar'");
    expect(jobs).toEqual([{ command: "select public.aufbewahrung_inventar()" }]);
  });
});

describe("6b · copie des archives du journal, à l'octet", () => {
  it("à blanc par défaut ; puis copie ; puis rien à recopier ; app_state jamais touché", async () => {
    const vorher = await kvAbdruck();
    const blanc = (await eins("select public.eventlog_kv_tage_archivieren() r")).r;
    expect(blanc).toMatchObject({ angewendet: false, kv_schluessel: 2, neu: 2, kopiert: 0, nicht_gesichert: 2, archiv_schluessel: 0 });
    const echt = (await eins("select public.eventlog_kv_tage_archivieren(true) r")).r;
    expect(echt).toMatchObject({ angewendet: true, kopiert: 2, nicht_gesichert: 0, archiv_schluessel: 2 });
    const kopie = await eins("select value, md5, octets from archiv.eventlog_kv_tage where key = 'state:eventlog_archiv_tag_2026-10-25'");
    expect(kopie).toMatchObject({ value: "[1,2,3]", md5: (await eins("select md5('[1,2,3]') m")).m });
    expect(Number(kopie.octets)).toBe(7);
    const nochmal = (await eins("select public.eventlog_kv_tage_archivieren(true) r")).r;
    expect(nochmal).toMatchObject({ kopiert: 0, neu: 0, geaendert: 0, nicht_gesichert: 0 });
    expect(await kvAbdruck()).toEqual(vorher);
  });

  it("une clé changée est recopiée ; une clé disparue du KV reste dans l'archive", async () => {
    await kvSetzen("state:eventlog_archiv_tag_2026-10-26", "[4,5,6]");
    const r = (await eins("select public.eventlog_kv_tage_archivieren(true) r")).r;
    expect(r).toMatchObject({ geaendert: 1, kopiert: 1, nicht_gesichert: 0 });
    await q("delete from public.app_state where key = 'state:eventlog_archiv_tag_2026-10-25'");   // le banc simule, la fonction ne le fait jamais
    const r2 = (await eins("select public.eventlog_kv_tage_archivieren(true) r")).r;
    expect(r2).toMatchObject({ kv_schluessel: 1, kopiert: 0, archiv_schluessel: 2 });
  });
});

describe("9 · marquage du stockage", () => {
  it("à blanc : les comptes par motif, rien d'écrit ; puis le registre ; rien supprimé", async () => {
    await kvSetzen("state:fileindex", JSON.stringify({ a: { name: "x" }, ids: ["file-a", "file-b"] }));
    await kvSetzen("file:file-a", "AAAA");
    await kvSetzen("file:file-b", "AAAA");      // doublon de file-a (même md5)
    await kvSetzen("file:file-c", "CCCCCC");    // hors index
    await kvSetzen("file:file-d", "");          // vide
    await q("update public.app_state set updated_at = '2026-10-26' where key = 'file:file-a'");
    await q("update public.app_state set updated_at = '2026-10-28' where key = 'file:file-b'");
    await q("insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', 'file:file-a', '{\"size\":\"4\"}'), ('kv-dateien', 'file:verwaist', '{\"size\":\"6600\"}')");
    const vorher = await kvAbdruck();
    const objekte = (await eins("select count(*)::int n from storage.objects")).n;
    const blanc = (await eins("select public.speicher_befund_markieren() r")).r;
    expect(blanc.angewendet).toBe(false);
    expect(blanc.motive).toMatchObject({
      doublon: { anzahl: 1, octets: 4 }, file_ohne_index: { anzahl: 1, octets: 6 }, file_leer: { anzahl: 1 },
      objekt_ohne_kv: { anzahl: 1, octets: 6600 }, kv_auch_im_bucket: { anzahl: 1, octets: 4 },
    });
    expect(blanc.register).toBe(0);
    expect(blanc.purge_kv_moeglich).toBe(false);
    expect((await eins("select count(*)::int n from archiv.speicher_befunde")).n).toBe(0);

    const echt = (await eins("select public.speicher_befund_markieren(true) r")).r;
    expect(echt.register).toBe(5);
    const d = await eins("select * from archiv.speicher_befunde where motiv = 'doublon'");
    expect(d).toMatchObject({ objekt: "file:file-b", doublon_de: "file:file-a", entscheidung: "offen" });
    expect(await kvAbdruck()).toEqual(vorher);
    expect((await eins("select count(*)::int n from storage.objects")).n).toBe(objekte);
  });

  it("rejoué : rien en double, la décision reste ; un constat résolu est marqué absent", async () => {
    await q("update archiv.speicher_befunde set entscheidung = 'behalten' where objekt = 'kv-dateien/file:verwaist'");
    await q("delete from storage.objects where name = 'file:verwaist'");   // le banc simule
    await eins("select public.speicher_befund_markieren(true)");
    const z = await q("select objekt, motiv, vorhanden, entscheidung from archiv.speicher_befunde order by 1, 2");
    expect(z).toHaveLength(5);
    expect(z.find((x) => x.motiv === "objekt_ohne_kv")).toMatchObject({ vorhanden: false, entscheidung: "behalten" });
  });
});

describe("9 · R3 et m16", () => {
  it("R3 · même nom mais taille différente dans le bucket : PAS candidate à la purge du KV", async () => {
    await kvSetzen("file:file-r3", "RRRR");
    await q("insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', 'file:file-r3', '{\"size\":\"99\"}')");
    await eins("select public.speicher_befund_markieren(true)");
    const z = await q("select motiv from archiv.speicher_befunde where objekt = 'file:file-r3' and vorhanden order by 1");
    expect(z.map((r) => r.motiv)).not.toContain("kv_auch_im_bucket");
    await q("update storage.objects set metadata = '{\"size\":\"4\"}' where name = 'file:file-r3'");
    await eins("select public.speicher_befund_markieren(true)");
    const z2 = await q("select motiv from archiv.speicher_befunde where objekt = 'file:file-r3' and vorhanden order by 1");
    expect(z2.map((r) => r.motiv)).toContain("kv_auch_im_bucket");
  });

  it("m16 · un constat ENCORE présent garde sa décision au marquage suivant", async () => {
    await q("update archiv.speicher_befunde set entscheidung = 'behalten', notiz = 'Inhaber' where objekt = 'file:file-b' and motiv = 'doublon'");
    await eins("select public.speicher_befund_markieren(true)");
    const d = await eins("select entscheidung, notiz, vorhanden from archiv.speicher_befunde where objekt = 'file:file-b' and motiv = 'doublon'");
    expect(d).toEqual({ entscheidung: "behalten", notiz: "Inhaber", vorhanden: true });
  });
});

describe("⊘ · droits", () => {
  it.each(["archiv.aufbewahrung_register", "archiv.eventlog_kv_tage", "archiv.speicher_befunde"])(
    "%s : aucun droit de table pour anon ni authenticated (même si le schéma s'ouvrait un jour)", async (t) => {
      for (const rolle of ["anon", "authenticated"]) {
        for (const recht of ["select", "insert", "update", "delete"]) {
          expect(await eins(`select has_table_privilege('${rolle}', '${t}', '${recht}') as h`), `${rolle} ${recht} ${t}`).toEqual({ h: false });
        }
      }
      expect(await eins(`select has_schema_privilege('authenticated', 'archiv', 'usage') as h`)).toEqual({ h: false });
    });
  it.each([
    "select public.aufbewahrung_inventar()",
    "select public.eventlog_kv_tage_archivieren(false)",
    "select public.speicher_befund_markieren(false)",
    "select count(*) from archiv.aufbewahrung_register",
    "select count(*) from archiv.eventlog_kv_tage",
    "select count(*) from archiv.speicher_befunde",
  ])("authenticated refusé : %s", async (sql) => {
    expect(await alsAuthenticated(sql)).toMatch(/permission denied/);
  });
});
