// ============================================================
//  HOTFIX 433820 (A.mig, 15.11.2026) · UNE TABLE TROP GRANDE POUR UN jsonb
//  EST PHOTOGRAPHIÉE EN PARTS.
//
//  En prod (15.11 01:17Z) : sicherung-taeglich lève « total size of jsonb
//  array elements exceeds the maximum of 268435455 bytes » sur event_log.
//  La limite (256 Mo) ne se reproduit pas dans un banc : on la reproduit EN
//  PETIT, avec la borne réglable josan.sicherung_teil_bytes (2 000 octets).
//    ⓪ sans 433820 (A_MIG_433820_OHNE=1) : rouge (fonctions absentes) ;
//    ① sous la borne : EXACTEMENT la forme d'avant (une ligne, zeilen =
//      jsonb_agg de la table, teile NULL, aucune part) ;
//    ② au-delà : event_log en parts ; chaque part ≤ borne + une ligne ;
//      somme des anzahl = lignes de la table ; parts recollées = la table ;
//    ③ sicherung_taeglich (cron) passe aussi en parts, idempotente ;
//    ④ restauration d'une photo en parts : event_log rendu à l'état de la
//      photo, maillon « reprise » posé ;
//    ⑤ une photo dont une part manque est REFUSÉE (23514) AVANT de vider ;
//    ⑥ wiederherstellung_pruefen lit une table en parts (mois clos vu) ;
//    ⑦ sicherung_archiv_leeren vide aussi les parts (UPDATE, aucune ligne
//      ne disparaît) ;
//    ⑧ droits : parts et fonctions neuves fermées à anon et authenticated ;
//      l'export R2 ne prend pas la table des parts ;
//    ⑨ la migration n'ajoute aucun DELETE (le seul est celui de la restauration
//      de 432340, recopiée à l'identique), ni DROP, ni TRUNCATE.
//  ERFUNDENE DATEN : lignes de banc, aucun nom réel, aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113433820_sicherung_tabellen_in_teilen.sql";
const FIX = /_sicherung_tabellen_in_teilen\.sql$/;
const OHNE = process.env.A_MIG_433820_OHNE === "1";
const ADMIN = "00000000-0000-4000-8000-0000000c4381";
const BORNE = 2000;
let db, fotoKlein, fotoGross;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const n = (x) => Number(x);
async function alsAdmin(fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const fehlerCode = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const borne = (b) => q("select set_config('josan.sicherung_teil_bytes', $1, false)", [b == null ? "" : String(b)]);
const ereignisse = async (von, bis) => {
  for (let i = von; i <= bis; i++) {
    await q("insert into public.event_log (typ, tabelle, payload) values ('banc.433820', 'banc433820', $1::jsonb)",
      [JSON.stringify({ i, text: "x".repeat(120) })]);
  }
};
const foto = async (g) => {
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', $1, '{}'::jsonb) returning id", [g]);
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  return s[0].id;
};
const eventIds = async () => (await q("select id from public.event_log where tabelle = 'banc433820' order by id")).map((r) => String(r.id));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && FIX.test(f))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@banc433820.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@banc433820.test', 'dispo', 'master')", [ADMIN]);
  await ereignisse(1, 3);
  await borne(null);
  fotoKlein = await foto("433820 : sous la borne");
  await ereignisse(4, 40);
  await borne(BORNE);
  fotoGross = await foto("433820 : en parts");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("433820 · une photo de table en parts", () => {
  it("① sous la borne : la forme d'avant, à l'identique", async () => {
    const r = await q(`select st.anzahl, st.teile, jsonb_array_length(st.zeilen) laenge,
                              (select jsonb_agg(e order by (e ->> 'id')::bigint) from jsonb_array_elements(st.zeilen) e)
                                = (select jsonb_agg(to_jsonb(t) order by t.id) from public.event_log t
                                    where t.id <= (select max((e ->> 'id')::bigint) from jsonb_array_elements(st.zeilen) e)) gleich
                         from public.sicherung_tabellen st where st.sicherung_id = $1 and st.tabelle = 'event_log'`, [fotoKlein]);
    expect(r).toHaveLength(1);
    expect(r[0].teile).toBeNull();
    expect(r[0].laenge).toBe(r[0].anzahl);
    expect(r[0].gleich).toBe(true);
    expect(n((await q("select count(*) n from public.sicherung_tabellen_teile where sicherung_id = $1", [fotoKlein]))[0].n)).toBe(0);
    // toute table de la photo est en forme d'avant
    expect(n((await q("select count(*) n from public.sicherung_tabellen where sicherung_id = $1 and teile is not null", [fotoKlein]))[0].n)).toBe(0);
  });

  it("② au-delà de la borne : event_log en parts, chaque part bornée, rien de perdu", async () => {
    const mere = (await q("select anzahl, teile, zeilen from public.sicherung_tabellen where sicherung_id = $1 and tabelle = 'event_log'", [fotoGross]))[0];
    const total = n((await q("select count(*) n from public.event_log"))[0].n);
    expect(mere.teile).toBeGreaterThan(1);
    expect(mere.zeilen).toEqual([]);
    expect(mere.anzahl).toBe(total);
    const teile = await q(`select teil, anzahl, (select coalesce(sum(pg_column_size(e)), 0) from jsonb_array_elements(zeilen) e) bytes,
                                  (select coalesce(max(pg_column_size(e)), 0) from jsonb_array_elements(zeilen) e) groesste
                             from public.sicherung_tabellen_teile where sicherung_id = $1 and tabelle = 'event_log' order by teil`, [fotoGross]);
    expect(teile.map((t) => t.teil)).toEqual([...Array(mere.teile).keys()]);
    expect(teile.reduce((s, t) => s + t.anzahl, 0)).toBe(total);
    for (const t of teile) expect(n(t.bytes)).toBeLessThanOrEqual(BORNE + n(t.groesste));
    const gleich = (await q(`select (select jsonb_agg(e order by (e ->> 'id')::bigint) from jsonb_array_elements(public.sicherung_tabelle_zeilen($1, 'event_log')) e)
                                  = (select jsonb_agg(to_jsonb(t) order by t.id) from public.event_log t) g`, [fotoGross]))[0].g;
    expect(gleich).toBe(true);
  });

  it("③ sicherung_taeglich (cron) : photo en parts, le même jour ne double rien", async () => {
    // ACTE N5 13.12.2026 (20261213500100, ordre de Z1) : la quotidienne ne prend plus event_log (le journal, cause de
    //   l'arrêt du job). Avec N5, les parts de la quotidienne se prouvent sur une AUTRE table de saisie au-delà de la
    //   borne (erinnerungen, remplie ici) et event_log est nommé dans sicherungen.ausgelassen ; sans N5 : comme avant.
    const mitN5 = n((await q("select count(*) n from information_schema.columns where table_name = 'sicherungen' and column_name = 'ausgelassen'"))[0].n) === 1;
    const tab = mitN5 ? "erinnerungen" : "event_log";
    if (mitN5) for (let i = 0; i < 40; i++)
      await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'banc433820', gen_random_uuid(), now(), 1, 'teamleiter')");
    const r1 = (await q("select public.sicherung_taeglich('2026-11-15'::date) r"))[0].r;
    expect(r1.tabellen).toBeGreaterThan(0);
    const id = (await q("select id from public.sicherungen where source_key = 'taeglich|2026-11-15'"))[0].id;
    expect((await q("select teile from public.sicherung_tabellen where sicherung_id = $1 and tabelle = $2", [id, tab]))[0].teile).toBeGreaterThan(1);
    if (mitN5) {
      expect((await q("select ausgelassen from public.sicherungen where id = $1", [id]))[0].ausgelassen).toEqual(["event_log"]);
      expect(n((await q("select count(*) n from public.sicherung_tabellen where sicherung_id = $1 and tabelle = 'event_log'", [id]))[0].n)).toBe(0);
    }
    const r2 = (await q("select public.sicherung_taeglich('2026-11-15'::date) r"))[0].r;
    expect(r2.uebersprungen).toBe("schon_vorhanden");
  });

  it("⑤ une part manque : refus 23514 AVANT de vider (rien ne bouge)", async () => {
    const vorher = await eventIds();
    await q("update public.sicherung_tabellen set teile = teile + 1 where sicherung_id = $1 and tabelle = 'event_log'", [fotoGross]);
    expect(await fehlerCode(alsAdmin(() => q("select public.wiederherstellung_tabellen($1)", [fotoGross])))).toBe("23514");
    expect(await eventIds()).toEqual(vorher);
    await q("update public.sicherung_tabellen set teile = teile - 1 where sicherung_id = $1 and tabelle = 'event_log'", [fotoGross]);
  });

  it("④ restauration d'une photo en parts : event_log rendu à l'état de la photo", async () => {
    const imFoto = await eventIds();
    await ereignisse(41, 45);
    expect((await eventIds()).length).toBe(imFoto.length + 5);
    const r = (await alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [fotoGross])))[0].r;
    expect(r.tabellen).toBeGreaterThan(0);
    expect(await eventIds()).toEqual(imFoto);
    const letzte = (await q("select art, sicherung_id from public.audit_kette order by seq desc limit 1"))[0];
    if (letzte) expect(letzte).toMatchObject({ art: "reprise", sicherung_id: fotoGross });
  });

  it("⑥ wiederherstellung_pruefen lit une table en parts", async () => {
    const s = (await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', '433820 ⑥', '{}'::jsonb) returning id"))[0].id;
    // photo de buero_monatsabschluss en parts : un mois OFFEN dans la photo
    const zeilen = [{ monat: "2026-09", status: "offen" }, { monat: "2026-08", status: "offen" }];
    await q("insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl, teile) values ($1, 'buero_monatsabschluss', '[]'::jsonb, 2, 2)", [s]);
    await q("insert into public.sicherung_tabellen_teile (sicherung_id, tabelle, teil, zeilen, anzahl) values ($1, 'buero_monatsabschluss', 0, $2::jsonb, 1), ($1, 'buero_monatsabschluss', 1, $3::jsonb, 1)",
      [s, JSON.stringify([zeilen[0]]), JSON.stringify([zeilen[1]])]);
    expect((await q("select public.sicherung_tabelle_zeilen($1, 'buero_monatsabschluss') z", [s]))[0].z).toEqual(zeilen);
    const klasse = (await q("select klasse from public.tabellen_klassen where tabelle = 'buero_monatsabschluss'"))[0]?.klasse;
    const p = (await alsAdmin(() => q("select public.wiederherstellung_pruefen($1) p", [s])))[0].p;
    expect(p.sicherung_id).toBe(s);
    if (["betrieb", "gemischt"].includes(klasse)) {
      // la photo porte 2026-09 « offen » : si 2026-09 est clos aujourd'hui, il serait rouvert → vu
      const heute = await q("select monat from public.buero_monatsabschluss where status = 'geschlossen' and monat in ('2026-08', '2026-09')");
      expect(p.monate_geoeffnet.map((m) => m.monat).sort()).toEqual(heute.map((h) => h.monat).sort());
      expect(p.monate_geoeffnet.every((m) => m.foto === "offen")).toBe(true);
    }
  });

  it("⑦ sicherung_archiv_leeren vide aussi les parts, par UPDATE", async () => {
    const id = (await q("select id from public.sicherungen where source_key = 'taeglich|2026-11-15'"))[0].id;
    const summe = "a".repeat(64);
    await q("update public.sicherungen set archiviert_am = now() where id = $1", [id]);
    await q("select public.sicherung_r2_bestaetigen('2026-11-15'::date, $1)", [summe]);
    const teileVorher = n((await q("select count(*) n from public.sicherung_tabellen_teile where sicherung_id = $1", [id]))[0].n);
    expect(teileVorher).toBeGreaterThan(1);
    expect((await q("select public.sicherung_archiv_leeren($1, $2) n", [id, summe]))[0].n).toBeGreaterThan(0);
    const t = (await q("select count(*) n, sum(anzahl) a, bool_and(zeilen = '[]'::jsonb) leer from public.sicherung_tabellen_teile where sicherung_id = $1", [id]))[0];
    expect(n(t.n)).toBe(teileVorher);
    expect(n(t.a)).toBe(0);
    expect(t.leer).toBe(true);
  });

  it("⑧ droits : fermé à anon et authenticated ; l'export ne prend pas les parts", async () => {
    // la table : RLS sans policy (le décor du banc donne SELECT de table à authenticated, comme
    // pour sicherung_tabellen) → 0 ligne ; anon : 42501
    const lesen = async (rolle) => {
      await db.exec("begin");
      try {
        await db.exec(`set local role ${rolle}`);
        return await db.query("select count(*)::int n from public.sicherung_tabellen_teile").then((r) => r.rows[0].n, (e) => String(e.code));
      } finally { await db.exec("rollback"); }
    };
    expect(n((await q("select count(*) n from public.sicherung_tabellen_teile"))[0].n)).toBeGreaterThan(0);
    expect(await lesen("authenticated")).toBe(0);
    expect(await lesen("anon")).toBe("42501");
    for (const rolle of ["anon", "authenticated"]) {
      for (const sql of [`select public.sicherung_tabelle_ablegen('${fotoGross}'::uuid, 'event_log')`,
        `select public.sicherung_tabelle_zeilen('${fotoGross}'::uuid, 'event_log')`]) {
        await db.exec("begin");
        try {
          await db.exec(`set local role ${rolle}`);
          expect(await fehlerCode(db.query(sql)), `${rolle} : ${sql}`).toBe("42501");
        } finally { await db.exec("rollback"); }
      }
    }
    const t = (await q("select public.sicherung_export_tabellen() t")).map((r) => r.t);
    expect(t).not.toContain("sicherung_tabellen_teile");
    expect(t).not.toContain("sicherung_tabellen");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'sicherung_tabellen_teile'"))[0].klasse).toBe("system");
  });

  it("⑨ la migration : aucun DELETE ajouté (le seul est celui de 432340, à l'identique), ni DROP, ni TRUNCATE", () => {
    const code = (f) => fs.readFileSync(path.join("supabase/migrations", f), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("--"));
    const sql = code(DATEI);
    const deletes = sql.filter((l) => /\bdelete\s+from\b/i.test(l));
    expect(deletes).toHaveLength(1);
    expect(code("20261113432340_t38r16_klassen_system_und_reprise.sql").filter((l) => /\bdelete\s+from\b/i.test(l))).toEqual(deletes);
    expect(sql.join("\n")).not.toMatch(/\bdrop\s+(table|function|column|trigger|policy|index|view|schema)\b/i);
    expect(sql.join("\n")).not.toMatch(/\btruncate\b/i);
  });
});
