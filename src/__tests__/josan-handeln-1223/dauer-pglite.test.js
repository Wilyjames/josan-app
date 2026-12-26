// S2-HANDELN (23.12.2026) — 20261223300000 sur un vrai Postgres (PGlite), comptes inventés : clé AUS comme hier ; clé AN : la cloche,
// une seule préparation en attente par ordre, le résultat une fois, une seule lecture ; l'inverse rend l'état d'avant et se rejoue.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, schalter, rpcAls, code, glocken, sqlDatei, KLE } from "./_welt.js";

const DATEI = "20261223300000_josan_dauerauftrag_voll_1223";
let db;
const takt = async (iso) => (await db.query("select public.smart_dauerauftraege_vorbereiten($1::timestamptz) n", [iso])).rows[0].n;
const setzen = async (id, satz, seit = "2026-11-12T08:00:00Z", rhythmus = { wochentag: 4, uhrzeit: "15:00" }) => {
  await rpcAls(db, "tom")("smart_dauerauftrag_setzen", { p_id: id, p_satz: satz, p_rhythmus: rhythmus, p_stand: "aktiv" });
  await db.query("update public.smart_dauerauftraege set erstellt_am = $2 where id = $1", [id, seit]);
};
beforeAll(async () => { db = await welt(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("clé AUS : hier", () => {
  it("prépare sans cloche, deux semaines font deux préparations, les portes neuves refusent", async () => {
    await schalter(db, { "smart.dauerauftrag_server": "ein" });
    await setzen("a", "LN der Woche vorbereiten");
    expect([await takt("2026-11-13T14:05:00Z"), await takt("2026-11-20T14:05:00Z")]).toEqual([1, 1]);
    expect((await rpcAls(db, "tom")("smart_vorbereitungen_lesen")).map((v) => v.stand)).toEqual(["wartet_auf_ja", "wartet_auf_ja"]);
    expect(await glocken(db, "tom", "assistent_vorbereitung")).toEqual([]);
    expect(await code(rpcAls(db, "tom")("josan_dauer_lage"))).toBe("42501");
    expect(await code(rpcAls(db, "tom")("josan_vorbereitung_ausgang", { p_dauerauftrag_id: "a", p_faellig_am: "2026-11-13T14:00:00Z", p_ok: true }))).toBe("42501");
  });
});

describe("clé AN", () => {
  it("la nouvelle échéance remplace les anciennes, sonne une fois, et la lecture dit combien ont été manquées", async () => {
    await schalter(db, { [KLE]: "an" });
    expect(await takt("2026-11-27T14:05:00Z")).toBe(1);
    expect(await takt("2026-11-27T14:20:00Z")).toBe(0);
    const l = await rpcAls(db, "tom")("josan_dauer_lage");
    expect(l.auftraege.map((a) => a.id)).toEqual(["a"]);
    expect(l.vorbereitungen).toHaveLength(1);
    expect(l.vorbereitungen[0]).toMatchObject({ stand: "wartet_auf_ja", verpasst: 2, satz: "LN der Woche vorbereiten" });
    const g = await glocken(db, "tom", "assistent_vorbereitung");
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain("LN der Woche vorbereiten");
    expect(await glocken(db, "eva", "assistent_vorbereitung")).toEqual([]);
  });
  it("un seul oui : la cloche se retire, le second appareil est refusé, le résultat s'écrit une fois", async () => {
    const tom = rpcAls(db, "tom");
    const v = (await tom("josan_dauer_lage")).vorbereitungen[0];
    const wo = { p_dauerauftrag_id: v.dauerauftragId, p_faellig_am: v.faelligAm };
    expect((await tom("josan_vorbereitung_ausgang", { ...wo, p_ok: true })).gemerkt).toBe(0);   // pas de résultat sans oui
    expect((await tom("smart_vorbereitung_antworten", { ...wo, p_ja: true })).stand).toBe("ja");
    expect(await code(tom("smart_vorbereitung_antworten", { ...wo, p_ja: true }))).toBe("P0002");
    expect(await glocken(db, "tom", "assistent_vorbereitung")).toEqual([]);
    expect((await tom("josan_vorbereitung_ausgang", { ...wo, p_ok: false, p_text: "Die Tür hat abgelehnt." })).gemerkt).toBe(1);
    expect((await tom("josan_vorbereitung_ausgang", { ...wo, p_ok: true })).gemerkt).toBe(0);
    expect((await tom("josan_dauer_lage")).vorbereitungen[0]).toMatchObject({ stand: "ja", ausgang: "gescheitert", ausgangText: "Die Tür hat abgelehnt.", verpasst: 0 });
    expect(await takt("2026-12-04T14:05:00Z")).toBe(1);
    expect((await tom("josan_dauer_lage")).vorbereitungen[0].verpasst).toBe(0);
  });
  it("chacun chez soi : ni Eva, ni anon, ni un compte inactif", async () => {
    expect(await rpcAls(db, "eva")("josan_dauer_lage")).toEqual({ auftraege: [], vorbereitungen: [], wachen: [] });
    expect(await code(rpcAls(db, null)("josan_dauer_lage"))).toBe("42501");
    expect(await code(rpcAls(db, "alt")("josan_dauer_lage"))).toBe("42501");
  });
  it("les clés du serveur pas lues (ligne absente) : rien ne se prépare", async () => {
    await db.query("update public.app_config set key = 'read_from_weg' where key = 'read_from'");
    expect(await takt("2026-12-11T14:05:00Z")).toBe(0);
    await db.query("update public.app_config set key = 'read_from' where key = 'read_from_weg'");
  });
});

it("aller, retour, aller : l'inverse rend les fonctions d'hier, la migration se rejoue", async () => {
  // 26.12 (MA-TELEFON) : les migrations posées depuis s'appuient sur celle-ci ; on les défait d'abord, la plus jeune en premier, et on les repose à la fin
  const DANACH = ["20261223301000_josan_relais_voll_1223", "20261223302000_josan_lauf_einmal_1223", "20261223303000_josan_wachen_1223", "20261223304000_josan_wachen_fakten_1223", "20261223308000_josan_ruf_1223", "20261224007200_wily_name_1224", "20261224009400_wily_abend_schicht_1224"];
  await db.exec("create or replace function cron.unschedule(p text) returns boolean language sql as $$ with w as (delete from cron.job where jobname = p returning 1) select count(*) > 0 from w $$");   // le monde d'essai n'a pas pg_cron en entier
  for (const d of [...DANACH].reverse()) await db.exec(sqlDatei(`supabase/rollback/${d}_inverse.sql`));
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`));
  expect((await db.query("select count(*)::int n from public.smart_vorbereitungen where stand = 'ueberholt'")).rows[0].n).toBe(0);
  expect((await db.query("select to_regprocedure('public.josan_dauer_lage()') r")).rows[0].r).toBeNull();
  expect(await takt("2026-12-11T14:05:00Z")).toBe(1);
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect(await takt("2026-12-18T14:05:00Z")).toBe(1);
  expect((await rpcAls(db, "tom")("josan_dauer_lage")).vorbereitungen.filter((v) => v.stand === "wartet_auf_ja")).toHaveLength(1);
  for (const d of DANACH) await db.exec(sqlDatei(`supabase/migrations/${d}.sql`));
  expect(await takt("2026-12-25T14:05:00Z")).toBe(1);
});
