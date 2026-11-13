// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL : FAUTE-A2-sql-12 (S2), -13 (S3), -14 (S4).
//  Migration 20261113432810_a2m_smart_mineurs.sql. DONNÉES INVENTÉES, PGlite locale.
//  ① S2 : la même question (même id) posée par deux comptes du même profil = UNE entrée
//    « wartet » dans la Lage du destinataire ;
//  ② S3 : un ordre pausé puis repris ne reçoit pas l'échéance tombée pendant la pause ;
//    la suivante est préparée ; un renvoi identique d'un ordre actif ne change rien ;
//  ③ S4 : le plafond de 20 est compté sous verrou consultatif par compte, et tient ;
//  ④ grants inchangés, anon → 42501 ; ⑤ rejouable.
//  Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432810_a2m_smart_mineurs.sql";
const ROT = process.env.M_ROT === "1";
let db;
const schalter = (k) => db.query("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, 'ein') where key = 'read_from'", [k]);
const q = (wer, sql, p) => als(db, wer, () => db.query(sql, p));
const setzen = (wer, id, rh, stand) => q(wer, "select public.smart_dauerauftrag_setzen($1, 'Satz erfunden', $2::jsonb, $3) r", [id, JSON.stringify(rh), stand]);
const takt = async (sqlZeit) => (await db.query(`select public.smart_dauerauftraege_vorbereiten(${sqlZeit}) n`)).rows[0].n;
const TAEGLICH = { taeglich: true, uhrzeit: "07:30" };

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ⑤ rejouable : une seconde fois
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await schalter("smart.staffelstab_lage");
  await schalter("smart.dauerauftrag_server");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① S2 — une question, une entrée « wartet »", () => {
  it("deux Teamleiter posent la même question (même id) : la Lage Lohn n'en montre qu'une", async () => {
    for (const wer of ["tom", "eva"])
      await db.query("insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage) values ('a2m-s2', $1, 'teamleiter', 'lohn', 'Darf ich Überstunden freigeben? (erfunden)')", [KONTEN[wer].sub]);
    const lage = (await q("probe", "select public.smart_relais_lage() l")).rows[0].l;
    expect(lage.wartet.map((w) => w.id)).toEqual(["a2m-s2"]);
    // une réponse ferme les deux (voulu, inchangé)
    expect((await q("probe", "select public.smart_relais_beantworten('a2m-s2', 'Ja (erfunden)') r")).rows[0].r.beantwortet).toBe(2);
    expect((await q("probe", "select public.smart_relais_lage() l")).rows[0].l.wartet).toEqual([]);
  });
});

describe("② S3 — la reprise après une pause ne rattrape pas l'échéance passée", () => {
  it("ordre quotidien ancien, en pause, repris : rien maintenant, l'échéance de demain oui", async () => {
    expect((await setzen("tom", "a2m-s3", TAEGLICH, "aktiv")).rows[0].r.stand).toBe("aktiv");
    await db.query("update public.smart_dauerauftraege set erstellt_am = now() - interval '30 days', letzte_vorbereitung = now() - interval '20 days' where id = 'a2m-s3'");
    await setzen("tom", "a2m-s3", TAEGLICH, "pausiert");
    expect(await takt("now()")).toBe(0);                       // en pause : rien (inchangé)
    await setzen("tom", "a2m-s3", TAEGLICH, "aktiv");          // reprise
    expect(await takt("now()")).toBe(0);                       // l'échéance tombée pendant la pause ne compte pas
    expect(await takt("now() + interval '1 day'")).toBe(1);    // la suivante, oui
  });
  it("changer le rythme d'un ordre actif : l'échéance passée de l'ancien rythme ne part pas", async () => {
    await setzen("tom", "a2m-s3b", TAEGLICH, "aktiv");
    await db.query("update public.smart_dauerauftraege set erstellt_am = now() - interval '30 days', letzte_vorbereitung = now() - interval '20 days' where id = 'a2m-s3b'");
    await setzen("tom", "a2m-s3b", { taeglich: true, uhrzeit: "06:00" }, "aktiv");
    expect((await db.query("select count(*)::int n from public.smart_vorbereitungen where dauerauftrag_id = 'a2m-s3b'")).rows[0].n).toBe(0);
    await takt("now()");
    expect((await db.query("select count(*)::int n from public.smart_vorbereitungen where dauerauftrag_id = 'a2m-s3b'")).rows[0].n).toBe(0);
  });
  it("un renvoi identique d'un ordre actif ne touche pas letzte_vorbereitung (le « sichern » du client)", async () => {
    await setzen("eva", "a2m-s3c", TAEGLICH, "aktiv");
    await db.query("update public.smart_dauerauftraege set erstellt_am = now() - interval '30 days', letzte_vorbereitung = now() - interval '20 days' where id = 'a2m-s3c'");
    await setzen("eva", "a2m-s3c", TAEGLICH, "aktiv");
    expect(await takt("now()")).toBe(1);                       // l'échéance due reste due, comme avant
  });
});

describe("③ S4 — plafond de 20 sous verrou", () => {
  it("le corps prend un verrou consultatif par compte avant de compter", async () => {
    const src = (await db.query("select prosrc from pg_proc where proname = 'smart_dauerauftrag_setzen'")).rows[0].prosrc;
    expect(src).toMatch(/pg_advisory_xact_lock\(/);
    expect(src.indexOf("pg_advisory_xact_lock(")).toBeLessThan(src.indexOf("count(*)"));
  });
  it("le plafond tient : le 21e ordre en cours est refusé (22023)", async () => {
    for (let i = 0; i < 20; i++) await setzen("probe", `a2m-s4-${i}`, TAEGLICH, "aktiv");
    expect(await code(setzen("probe", "a2m-s4-x", TAEGLICH, "aktiv"))).toBe("22023");
  });
});

describe("④ droits", () => {
  it("grants inchangés ; anon → 42501", async () => {
    const g = (await db.query(`select p.proname n, has_function_privilege('anon', p.oid, 'execute') an,
      has_function_privilege('authenticated', p.oid, 'execute') au from pg_proc p
      where p.proname in ('smart_relais_lage', 'smart_dauerauftrag_setzen') order by 1`)).rows;
    expect(g).toEqual([{ n: "smart_dauerauftrag_setzen", an: false, au: true }, { n: "smart_relais_lage", an: false, au: true }]);
    expect(await code(als(db, null, () => db.query("select public.smart_relais_lage()")))).toBe("42501");
    expect(await code(setzen(null, "a2m-anon", TAEGLICH, "aktiv"))).toBe("42501");
  });
});
