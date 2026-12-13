// ============================================================
//  T18 · SAUVEGARDES AUTOMATIQUES ET HORS DE LA BASE (A.t18, 12.11.2026)
//
//  Rouge sans 20261113432690 (ni cron, ni fonctions), vert avec.
//    ① le cron 'sicherung-taeglich' est posé, il n'appelle que la fonction ;
//    ② sicherung_taeglich : une photo 'taeglich' + ses tables ; le même jour
//      ne double rien ;
//    ③ rétention : 30 quotidiennes + 12 mensuelles ; on ARCHIVE, aucune ligne
//      ne disparaît ; la règle SQL = la règle JS (scripts/sicherung/aufbewahrung.mjs) ;
//    ④ aller-retour : base peuplée → paquet → chiffré → déchiffré → base VIDE
//      (mêmes migrations) → SQL de restauration → mêmes comptes et mêmes
//      empreintes sur TOUTES les tables exportées ;
//    ⑤ un paquet altéré (chiffré touché, mauvaise clé, empreinte fausse) est
//      refusé, et la restauration fausse est annulée en entier.
//    ⑥ la migration ne laisse en base aucune fonction T18 qui contienne
//      « delete from » ; l'outil de remplacement n'existe que dans le SQL de
//      restauration (pg_temp), et disparaît avec lui.
//    ⑦ (13:07Z) une photo archivée ne SORT de la base qu'APRÈS la preuve R2 :
//      refus sans archiviert_am, sans preuve, avec une autre somme ; refus pour
//      authenticated et anon ; photos manuelles jamais touchées ; la sortie est
//      un UPDATE (zeilen = [], anzahl = 0), aucune ligne ne disparaît.
//  ERFUNDENE DATEN : lignes de banc, aucun nom réel, aucune paie.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { verschluesseln, entschluesseln, schluesselAus } from "../../../scripts/sicherung/krypto.mjs";
import { buendelPruefen } from "../../../scripts/sicherung/exportieren.mjs";
import { wiederherstellungsSql } from "../../../scripts/sicherung/wiederherstellen.mjs";
import { aufbewahrung, DB_REGEL } from "../../../scripts/sicherung/aufbewahrung.mjs";

const DIR = "supabase/migrations";
const NEU = "20261113432690_t18_sicherung_taeglich_und_aussen.sql";

async function aufbauen() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(DIR)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  return db;
}
const q1 = async (db, sql, p) => (await db.query(sql, p)).rows[0];
const abdruecke = async (db) => Object.fromEntries((await db.query(
  "select t, public.sicherung_tabelle_fingerabdruck(t) f from public.sicherung_export_tabellen() t")).rows.map((r) => [r.t, r.f]));

// Peupler sans connaître chaque table : une ligne de banc dans chaque table
// dont toutes les colonnes obligatoires sans défaut sont de types simples.
async function bevoelkern(db) {
  const spalten = (await db.query(`
    select c.table_name t, c.column_name s, c.data_type d, c.udt_name u
      from information_schema.columns c
     where c.table_schema = 'public' and c.is_nullable = 'NO' and c.column_default is null and c.is_generated = 'NEVER'
       and c.table_name in (select public.sicherung_export_tabellen())`)).rows;
  const proTabelle = new Map();
  for (const r of spalten) (proTabelle.get(r.t) || proTabelle.set(r.t, []).get(r.t)).push(r);
  const wert = (r, i) => ({
    uuid: "gen_random_uuid()", text: `'banc-t18-${i}'`, "character varying": `'banc-t18-${i}'`, integer: String(i),
    bigint: String(i), smallint: String(i), numeric: `${i}.25`, boolean: "true", date: "'2026-11-02'",
    "timestamp with time zone": "'2026-11-02T08:00:00Z'", jsonb: `'{"banc":${i}}'`, json: "'{}'", "double precision": "1.5",
  })[r.d];
  const alle = (await db.query("select public.sicherung_export_tabellen() t")).rows.map((r) => r.t);
  await db.exec("set session_replication_role = replica");
  let gefuellt = 0;
  for (const t of alle) {
    const pflicht = proTabelle.get(t) || [];
    if (pflicht.some((r) => !wert(r, 1))) continue;
    for (const i of [1, 2, 3]) {
      const cols = pflicht.map((r) => `"${r.s}"`).join(", ");
      const vals = pflicht.map((r) => wert(r, i)).join(", ");
      try {
        await db.exec(`insert into public."${t}" ${cols ? `(${cols}) values (${vals})` : "default values"}`);
        if (i === 1) gefuellt++;
      } catch { break; }
    }
  }
  await db.exec("set session_replication_role = origin");
  return gefuellt;
}

describe("T18 · sauvegarde quotidienne, copie chiffrée, restauration", () => {
  let quelle, schluessel;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(DIR, NEU)), "la migration T18 existe").toBe(true);
    quelle = await aufbauen();
    schluessel = schluesselAus(randomBytes(32).toString("base64"));
  }, 600000);

  it("① le cron quotidien est posé et ne porte que l'appel", async () => {
    const j = await q1(quelle, "select schedule, command from cron.job where jobname = 'sicherung-taeglich'");
    expect(j).toEqual({ schedule: "17 1 * * *", command: "select public.sicherung_taeglich()" });   // 02:17 Berlin (hiver), UTC fixe
  });

  it("② une photo par jour, avec ses tables, sans doublon", async () => {
    const r1 = (await q1(quelle, "select public.sicherung_taeglich('2026-11-12') r")).r;
    expect(r1.sicherung_id).toBeTruthy();
    const r2 = (await q1(quelle, "select public.sicherung_taeglich('2026-11-12') r")).r;
    expect(r2.uebersprungen).toBe("schon_vorhanden");
    const s = await q1(quelle, "select count(*)::int n, min(art::text) art from public.sicherungen where source_key = 'taeglich|2026-11-12'");
    expect(s).toEqual({ n: 1, art: "taeglich" });
    // la photo porte chaque table betrieb/gemischt NON VIDE, avec ses lignes du moment
    const soll = (await quelle.query(`select k.tabelle t, (public.sicherung_tabelle_fingerabdruck(k.tabelle)->>'anzahl')::int n
      from public.tabellen_klassen k where k.klasse in ('betrieb','gemischt') and to_regclass('public.' || k.tabelle) is not null`)).rows
      .filter((r) => r.n > 0).map((r) => `${r.t}:${r.n}`).sort();
    const ist = (await quelle.query("select tabelle || ':' || anzahl x from public.sicherung_tabellen where sicherung_id = $1", [r1.sicherung_id])).rows.map((r) => r.x).sort();
    // ACTE N5 13.12.2026 (20261213500100, ordre de Z1 : la quotidienne revient SANS le journal event_log, > 256 Mo en
    //   jsonb en prod, cause de l'arrêt du job). Avec N5, la photo nomme ce qu'elle n'a pas pris (sicherungen.ausgelassen)
    //   et ce doit être event_log seul ; toute AUTRE table non vide reste exigée, ligne pour ligne. Sans N5 (colonne
    //   absente) : exactement comme avant. Aucune assertion retirée.
    const mitN5 = (await q1(quelle, "select count(*)::int n from information_schema.columns where table_name = 'sicherungen' and column_name = 'ausgelassen'")).n === 1;
    const aus = mitN5 ? ((await q1(quelle, "select ausgelassen from public.sicherungen where id = $1", [r1.sicherung_id])).ausgelassen || []) : [];
    if (mitN5) expect(aus).toEqual(["event_log"]);
    const sollN5 = soll.filter((x) => !aus.includes(x.split(":")[0]));
    expect(ist).toEqual(sollN5);
    expect(r1.tabellen).toBe(sollN5.length);
    // sans jeton (le cron) : l'ancienne fonction refuse, la photo du jour passe quand même
    await expect(quelle.query("select public.sicherung_tabellen_schreiben($1)", [r1.sicherung_id])).rejects.toThrow(/Rolle/);
  });

  it("③ rétention 30 + 12 : on archive, rien ne disparaît, SQL = JS", async () => {
    const tage = [];
    for (let d = Date.parse("2025-06-01T00:00:00Z"); d <= Date.parse("2026-11-12T00:00:00Z"); d += 86400000) tage.push(new Date(d).toISOString().slice(0, 10));
    await quelle.exec("delete from public.sicherungen where art::text = 'taeglich'");   // banc : base jetable
    await quelle.query(`insert into public.sicherungen (art, welt, quelle, inhalt, source_key)
      select 'taeglich', 'real', 'cron', '{}'::jsonb, 'taeglich|' || x from unnest($1::text[]) x`, [tage]);
    const vorher = (await q1(quelle, "select count(*)::int n from public.sicherungen")).n;
    const n = (await q1(quelle, "select public.sicherung_aufbewahrung_markieren('2026-11-12') n")).n;
    expect((await q1(quelle, "select count(*)::int n from public.sicherungen")).n).toBe(vorher);
    const aktiv = (await quelle.query("select split_part(source_key,'|',2) t from public.sicherungen where art::text='taeglich' and archiviert_am is null order by 1")).rows.map((r) => r.t);
    // ACTE A.mig 15.11.2026 (hotfix 20261113433830, décision M4 255g 01:53Z) : la BASE garde 7 + 12 depuis
    //   433830 (la règle JS de la base = aufbewahrung(…, DB_REGEL)) ; sans 433830, 30 + 12 comme avant.
    //   Aucune assertion retirée : le cas 30 + 12 reste vérifié tel quel quand 433830 n'est pas dans le monde.
    const MIT_433830 = fs.existsSync(path.join(DIR, "20261113433830_sicherung_aufbewahrung_7_12.sql"));
    const js = aufbewahrung(tage, "2026-11-12", MIT_433830 ? DB_REGEL : undefined);
    expect(aktiv).toEqual(js.behalten);
    expect(n).toBe(js.archivieren.length);
    if (!MIT_433830) {
      // 30 jours (2026-10-14 … 2026-11-12) + le 1er de chaque mois de 2025-12 à 2026-10 (11) ; 2026-11-01 est déjà dans les 30.
      expect(js.behalten.length).toBe(41);
      expect(js.behalten).toContain("2025-12-01");
      expect(js.behalten).not.toContain("2025-11-01");
    } else {
      // 7 jours (2026-11-06 … 2026-11-12) + le 1er de chaque mois de 2025-12 à 2026-11 (12).
      expect(js.behalten.length).toBe(19);
      expect(js.behalten).toContain("2025-12-01");
      expect(js.behalten).toContain("2026-11-01");
      expect(js.behalten).not.toContain("2025-11-01");
      expect(js.behalten).not.toContain("2026-11-05");
    }
    // la règle du compartiment R2 (défaut) reste 30 + 12, quelle que soit la base
    expect(aufbewahrung(tage, "2026-11-12").behalten.length).toBe(41);
    // une seconde passe n'archive rien de plus
    expect((await q1(quelle, "select public.sicherung_aufbewahrung_markieren('2026-11-12') n")).n).toBe(0);
  });

  it("④ aller-retour chiffré vers une base vide : mêmes comptes, mêmes empreintes", async () => {
    const gefuellt = await bevoelkern(quelle);
    expect(gefuellt).toBeGreaterThan(20);
    const soll = await abdruecke(quelle);
    const text = JSON.stringify((await q1(quelle, "select public.sicherung_export_buendel() b")).b);
    const datei = verschluesseln(text, schluessel);
    expect(datei.includes(Buffer.from("banc-t18-1"))).toBe(false);   // rien en clair
    const b = buendelPruefen(entschluesseln(datei, schluessel));
    const ziel = await aufbauen();
    const leer = await abdruecke(ziel);
    expect(leer).not.toEqual(soll);
    await ziel.exec(wiederherstellungsSql(b));
    const ist = await abdruecke(ziel);
    expect(Object.keys(ist).sort()).toEqual(Object.keys(soll).sort());
    for (const t of Object.keys(soll)) expect(ist[t], t).toEqual(soll[t]);
    expect(Object.values(ist).reduce((s, v) => s + Number(v.anzahl), 0)).toBeGreaterThan(60);
  }, 600000);

  it("⑤ paquet altéré, mauvaise clé, empreinte fausse : refusés, rien d'écrit", async () => {
    const text = JSON.stringify((await q1(quelle, "select public.sicherung_export_buendel() b")).b);
    const datei = verschluesseln(text, schluessel);
    const kaputt = Buffer.from(datei); kaputt[kaputt.length - 5] ^= 1;
    expect(() => entschluesseln(kaputt, schluessel)).toThrow();
    expect(() => entschluesseln(datei, schluesselAus(randomBytes(32).toString("base64")))).toThrow();
    expect(() => schluesselAus("")).toThrow(/SICHERUNG_SCHLUESSEL/);
    const b = buendelPruefen(text);
    const t = Object.keys(b.tabellen).find((k) => b.tabellen[k].anzahl > 0);
    b.tabellen[t].md5 = "0".repeat(32);
    const ziel = await aufbauen();
    const vorher = await abdruecke(ziel);
    await expect(ziel.exec(wiederherstellungsSql(b))).rejects.toThrow(/Abdr/);
    await ziel.exec("rollback").catch(() => {});
    expect(await abdruecke(ziel)).toEqual(vorher);
  }, 600000);

  it("⑥ aucune fonction posée par la migration ne contient « delete from »", async () => {
    const neu = fs.readFileSync(path.join(DIR, NEU), "utf8");
    const namen = [...neu.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]);
    expect(namen.length).toBeGreaterThan(4);
    const r = (await quelle.query(
      "select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1)",
      [[...namen, "sicherung_tabelle_einspielen"]])).rows;
    expect(r.map((x) => x.proname).sort()).toEqual([...new Set(namen)].sort());
    for (const x of r) expect(x.prosrc, x.proname).not.toMatch(/delete\s+from/i);
    expect(neu).not.toMatch(/delete\s+from/i);
    // et le SQL de restauration retire son outil avant le commit
    const sql = wiederherstellungsSql({ erstellt_am: "x", schema: "x", tabellen: {} });
    expect(sql).toMatch(/create function pg_temp\.t18_einspielen/);
    expect(sql).toMatch(/drop function pg_temp\.t18_einspielen\(text, jsonb\);\ncommit;/);
  });

  it("⑦ sortie d'une photo archivée : seulement après la preuve R2, par UPDATE, jamais les manuelles", async () => {
    const SUMME = "a".repeat(64), ANDERE = "b".repeat(64);
    const zaehlen = async () => q1(quelle, "select (select count(*)::int from public.sicherungen) s, (select count(*)::int from public.sicherung_tabellen) t");
    // une photo quotidienne AVEC ses tables, hors des 12 mois → archivée par la rétention
    const alt = (await q1(quelle, "select public.sicherung_taeglich('2024-01-05') r")).r.sicherung_id;
    expect(alt).toBeTruthy();
    await q1(quelle, "select public.sicherung_aufbewahrung_markieren('2026-11-12')");
    expect((await q1(quelle, "select archiviert_am is not null a from public.sicherungen where id = $1", [alt])).a).toBe(true);
    const tabAlt = (await q1(quelle, "select count(*)::int n, sum(anzahl)::int z from public.sicherung_tabellen where sicherung_id = $1", [alt]));
    expect(tabAlt.n).toBeGreaterThan(0);
    const vorher = await zaehlen();
    // pas de preuve R2 → refus, rien ne bouge
    await expect(quelle.query("select public.sicherung_archiv_leeren($1, $2)", [alt, SUMME])).rejects.toThrow(/Keine Bestätigung von R2/);
    // somme mal formée → refus
    await expect(quelle.query("select public.sicherung_r2_bestaetigen('2024-01-05', 'pas-une-somme')")).rejects.toThrow(/Prüfsumme ungültig/);
    // la preuve : une fois seulement
    expect((await q1(quelle, "select public.sicherung_r2_bestaetigen('2024-01-05', $1) n", [SUMME])).n).toBe(1);
    expect((await q1(quelle, "select public.sicherung_r2_bestaetigen('2024-01-05', $1) n", [ANDERE])).n).toBe(0);
    // une autre somme → refus
    await expect(quelle.query("select public.sicherung_archiv_leeren($1, $2)", [alt, ANDERE])).rejects.toThrow(/Keine Bestätigung von R2/);
    expect((await q1(quelle, "select sum(anzahl)::int z from public.sicherung_tabellen where sicherung_id = $1", [alt])).z).toBe(tabAlt.z);
    // authenticated et anon : aucun droit sur les deux portes
    for (const rolle of ["authenticated", "anon"]) {
      await quelle.exec(`set role ${rolle}`);
      try {
        await expect(quelle.query("select public.sicherung_archiv_leeren($1, $2)", [alt, SUMME])).rejects.toThrow(/permission denied/);
        await expect(quelle.query("select public.sicherung_r2_bestaetigen('2024-01-05', $1)", [SUMME])).rejects.toThrow(/permission denied/);
      } finally { await quelle.exec("reset role"); }
    }
    // une photo quotidienne PROUVÉE mais pas archivée → reste
    const jung = (await q1(quelle, "select id from public.sicherungen where source_key = 'taeglich|2026-11-12'")).id;
    expect((await q1(quelle, "select public.sicherung_r2_bestaetigen('2026-11-12', $1) n", [SUMME])).n).toBe(1);
    await expect(quelle.query("select public.sicherung_archiv_leeren($1, $2)", [jung, SUMME])).rejects.toThrow(/nicht archiviert/);
    // une photo MANUELLE, même marquée archivée et « prouvée » à la main → jamais touchée
    const hand = (await q1(quelle, `insert into public.sicherungen (art, welt, quelle, inhalt, source_key, archiviert_am, r2_pruefsumme, r2_geprueft_am)
      values ('manuell', 'real', 'banc', '{}'::jsonb, 'banc-t18-hand', now(), $1, now()) returning id`, [SUMME])).id;
    await expect(quelle.query("select public.sicherung_archiv_leeren($1, $2)", [hand, SUMME])).rejects.toThrow(/Nur tägliche/);
    // la sortie, comme le workflow la lance : seulement les archivées prouvées
    const n = (await q1(quelle, `select count(public.sicherung_archiv_leeren(id, r2_pruefsumme))::int n from public.sicherungen
      where art::text = 'taeglich' and archiviert_am is not null and r2_geprueft_am is not null and geleert_am is null`)).n;
    expect(n).toBe(1);
    const nach = await q1(quelle, "select count(*)::int n, coalesce(sum(anzahl), 0)::int z, bool_and(zeilen = '[]'::jsonb) leer from public.sicherung_tabellen where sicherung_id = $1", [alt]);
    expect(nach).toEqual({ n: tabAlt.n, z: 0, leer: true });                    // UPDATE : les lignes restent, vides
    expect((await q1(quelle, "select geleert_am is not null g from public.sicherungen where id = $1", [alt])).g).toBe(true);
    const danach = await zaehlen();
    expect(danach).toEqual({ s: vorher.s + 1, t: vorher.t });                  // +1 = la photo manuelle du banc ; rien n'a disparu
    // rejouer : rien de plus
    expect((await q1(quelle, "select public.sicherung_archiv_leeren($1, $2) n", [alt, SUMME])).n).toBe(0);
  });
});

