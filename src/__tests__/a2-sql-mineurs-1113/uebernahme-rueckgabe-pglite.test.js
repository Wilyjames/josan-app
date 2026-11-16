// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-07 : les deux retours arrière de reprise sous
//  le verrou read_from["uebernahme:rueckgabe_gesperrt"] (AUS par défaut = aujourd'hui).
//  Migration 20261113432870_a2m_uebernahme_rueckgabe.sql. DONNÉES INVENTÉES, PGlite locale.
//  ① EIN : 42501 avant toute écriture, la quittance vivante reste ; ② AUS : comme aujourd'hui
//  (elle part) ; ③ grants inchangés ; ④ greffe rejouable, une seule marque ; ETAT-CIBLE la porte.
//  Rouge sans la migration : M_ROT=1.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432870_a2m_uebernahme_rueckgabe.sql";
const ROT = process.env.M_ROT === "1";
const KEY = "uebernahme:rueckgabe_gesperrt";
let db;
const schalter = (an) => db.query(an
  ? "update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, 'an') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [KEY]);
const quittungen = async () => (await db.query("select count(*)::int n from public.notification_quittungen")).rows[0].n;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ④ rejouable
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  const n = (await db.query("insert into public.notifications (empfaenger_id, typ, prioritaet, titel) values ($1, 'hinweis', 'info', 'erfunden') returning id", [KONTEN.tom.sub])).rows[0].id;
  await db.query("insert into public.notification_quittungen (notification_id, notif_source_id, leser) values ($1, 'n-a2m-07', 'ma:erfunden')", [n]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("07 — verrou des retours arrière de reprise", () => {
  it("① EIN : les deux fonctions refusent 42501 ; rien n'est effacé", async () => {
    await schalter(true);
    expect(await code(db.query("select public.uebernahme_zuruecknehmen()"))).toBe("42501");
    expect(await code(db.query("select public.uebernahme_ln_und_rechnungen_zuruecknehmen()"))).toBe("42501");
    expect(await quittungen()).toBe(1);
  });
  it("③ grants inchangés : ni anon ni authenticated", async () => {
    const g = (await db.query(`select p.proname n, has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('authenticated', p.oid, 'execute') au
      from pg_proc p where p.proname in ('uebernahme_zuruecknehmen', 'uebernahme_ln_und_rechnungen_zuruecknehmen') order by 1`)).rows;
    expect(g).toEqual([{ n: "uebernahme_ln_und_rechnungen_zuruecknehmen", an: false, au: false }, { n: "uebernahme_zuruecknehmen", an: false, au: false }]);
  });
  it("④ une seule marque par fonction ; ETAT-CIBLE porte la clé", async () => {
    for (const f of ["uebernahme_zuruecknehmen()", "uebernahme_ln_und_rechnungen_zuruecknehmen()"]) {
      const d = (await db.query("select pg_get_functiondef($1::regprocedure) d", [f])).rows[0].d;
      expect(d.split("20261113432490 FAUTE-A2-sql-07").length, f).toBe(2);
    }
    const c = JSON.parse(fs.readFileSync("docs/schalter/ETAT-CIBLE.json", "utf8")).eintraege.find((e) => e.cle === KEY);
    expect(c).toMatchObject({ quelle: "read_from", valeur_ein: "an", migration: MIG });
  });
  it("② AUS : comme aujourd'hui (la quittance part)", async () => {
    await schalter(false);
    expect(await code(db.query("select public.uebernahme_zuruecknehmen()"))).toBe("ok");
    expect(await quittungen()).toBe(0);
  });
});
