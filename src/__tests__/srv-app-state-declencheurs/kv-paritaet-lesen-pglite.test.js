// ============================================================
//  SRV-APP-STATE-DECLENCHEURS · lot A.sante 222215Z §1 — 20261107100200 :
//  public.kv_paritaet_lesen(), la parité KV ↔ tables en comptes seulement,
//  pour la voie read-only. Schéma t23 (dcccbfb32).
//  07.11.2026 (A.sante « oeuy ») : v2 20261107100300 — bestaetigungen = la parité
//  de la TABLE RELUE (kv4_paritaet de sa lecture kv4) ; la parité de son miroir
//  sous « bestaetigungen_spiegel » ; tous les autres domaines comme en v1
//  (verdict C.rel-trig ajjs, M1, option b).
//  ROUGE : SRV_PARITAET_OHNE=1 joue la base sans les deux migrations ;
//          SRV_PARITAET_V1=1 ne pose que la v1 (100200) : (a) et (i) tombent.
//   (a) sous le rôle read-only (sans aucun autre droit), elle rend tous les
//       domaines du registre, plus bestaetigungen_spiegel ;
//   (b) chaque domaine = les 5 comptes de l'appel direct de SA source
//       (bestaetigungen : kv4_paritaet ; bestaetigungen_spiegel et tous les
//       autres : la fonction du registre) ;
//   (i) un écart injecté dans bestaetigung_kv_eintraege donne bestaetigungen.abweichend = 1 ;
//   (j) un écart injecté dans lohn_stundensaetze reste visible dans lohnsaetze
//       (= kvs_lohnsaetze_paritaet, la parité de son miroir) ;
//   (c) un écart injecté dans ist_zeiten donne ist.abweichend = 1 ;
//   (d) la sortie ne contient que des entiers (fehler : un sqlstate seulement) ;
//   (e) authenticated, anon et service_role reçoivent un refus ;
//   (f) une fonction de parité en erreur donne { fehler } sans casser les autres ;
//   (g) rejouable ; (h) mutants tués.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { baseAufbauen, setzen } from "../w4/_ma-schreiben.js";

const MIG = "20261107100200_kv_paritaet_lesen.sql";
const MIG2 = "20261107100300_kv_paritaet_lesen_lese_quellen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
const SQL1 = lies(MIG);
const SQL2 = lies(MIG2);
const V1 = process.env.SRV_PARITAET_V1 === "1";
const SQL = V1 ? SQL1 : SQL1 + "\n" + SQL2;
const OHNE = process.env.SRV_PARITAET_OHNE === "1";
const RO = "supabase_read_only_user";
const FUENF = ["kv", "tabelle", "fehlt", "ueberzaehlig", "abweichend"];

let VORL;
// une ligne de taux sans taux au KV (même source_key que le miroir) : ueberzaehlig + 1 au miroir
const INJ_LOHN = `insert into public.lohn_stundensaetze (mitarbeiter_ref, art, satz, gueltig_ab, source_key)
  values ('zz-injiziert', 'grundlohn', 12.5, date '1970-01-01', 'state:lohnsaetze|loehne|zz-injiziert|grundlohn')`;

async function welt(sql = OHNE ? null : SQL) {
  const db = await VORL.clone();
  await db.exec(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${RO}') then create role ${RO} nologin; end if; end $$;
                 grant usage on schema public to ${RO};
                 -- la plateforme Supabase donne execute à service_role (et anon/authenticated) sur toute
                 -- fonction neuve du schéma : le décor le refait, pour que le revoke de la migration compte.
                 alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  if (sql) await db.exec(sql);
  return db;
}
async function alsRolle(db, rolle, fn) {
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const lesen = async (db) => (await db.query("select public.kv_paritaet_lesen() j")).rows[0].j;
const lesenAls = (db, rolle) => alsRolle(db, rolle, () => lesen(db));
const fehler = async (p) => { try { await p; return null; } catch (e) { return e.code || String(e.message); } };

function nurZahlen(j) {
  const schlecht = [];
  for (const [d, v] of Object.entries(j)) {
    if (!v || typeof v !== "object" || Array.isArray(v)) { schlecht.push(`${d}: pas un objet`); continue; }
    for (const [k, w] of Object.entries(v)) {
      if (k === "fehler") { if (!/^[0-9A-Z]{5}$/.test(w)) schlecht.push(`${d}.fehler=${w}`); continue; }
      if (!FUENF.includes(k)) schlecht.push(`${d}.${k} (clé hors des 5)`);
      else if (!Number.isInteger(w)) schlecht.push(`${d}.${k}=${JSON.stringify(w)}`);
    }
  }
  return schlecht;
}

beforeAll(async () => {
  VORL = await baseAufbauen({ ohne: [MIG, MIG2] });
  // des données dans un domaine de paie miroité, pour (b) et (c)
  await VORL.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist": "an", "bestaetigungen": "an"}'::jsonb)
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ist": "an", "bestaetigungen": "an"}'::jsonb`);
  await setzen(VORL, "state:conf2", { "KW45_anna arndt": { ts: 1, schichten: { "b0:t1:p0": { st: "ok" } } }, "KW45_bert brandt": { ts: 1, schichten: {} } });
  await setzen(VORL, "state:ist", { "2026-W45_0_1_0": { maId: "anna-a", st: "offen", von: "07:00", bis: "15:00" }, "2026-W45_0_1_1": { maId: "bert-b", st: "ok", von: "06:00", bis: "14:00" } });
}, 240000);

describe("20261107100200 · kv_paritaet_lesen : la parité en comptes, pour la voie read-only", () => {
  it("(a) sous le rôle read-only, tous les domaines du registre (+ bestaetigungen_spiegel)", async () => {
    const db = await welt();
    const n1 = Number((await db.query("select count(*) n from public.kv_spiegel_quellen")).rows[0].n);
    const lese = Number((await db.query("select count(*) n from public.kv_lese_quellen where domaene = 'bestaetigungen' and zeilen = 'kv4'")).rows[0].n);
    const j = await lesenAls(db, RO);
    await db.close();
    expect(n1).toBe(122);   // ACTE 15.11 (A.mig, B9, OUI M6 22hq / M4 xjbn) : 121 → 122, le domaine azkeinstellungen (20261113433305, P26, train 41 : miroir de state:azkeinstellungen dans lohn_kv_eintraege) ; nommé ci-dessous
    expect(lese).toBe(1);
    expect(Object.keys(j).length).toBe(n1 + 1);
    expect(Object.keys(j)).toEqual(expect.arrayContaining(["bestaetigungen", "bestaetigungen_spiegel", "lohnsaetze", "azkeinstellungen"]));   // ACTE 15.11 : + azkeinstellungen (433305), nommé et pas seulement compté
    expect(Object.keys(j)).not.toContain("bestaetigungen_v1");
  });

  it("(b) chaque domaine = les 5 comptes de l'appel direct de sa fonction", async () => {
    const db = await welt();
    const j = await lesen(db);
    const quellen = (await db.query(`select domaene, paritaet, false lese from public.kv_spiegel_quellen where domaene <> 'bestaetigungen'
        union all select 'bestaetigungen_spiegel', paritaet, false from public.kv_spiegel_quellen where domaene = 'bestaetigungen'
        union all select 'bestaetigungen', null, true order by 1`)).rows;
    const ab = [];
    for (const q of quellen) {
      const x = q.lese
        ? (await db.query("select public.kv4_paritaet(spiegel, tabelle, spec, schluessel, praefix) j from public.kv_lese_quellen where domaene = $1 and zeilen = 'kv4'", [q.domaene])).rows[0].j
        : (await db.query(`select public.${q.paritaet}() j`)).rows[0].j;
      const soll = Object.fromEntries(FUENF.filter((k) => typeof x[k] === "number").map((k) => [k, Math.trunc(x[k])]));
      const sortiert = (o) => JSON.stringify(Object.fromEntries(Object.entries(o || {}).sort()));
      if (sortiert(j[q.domaene]) !== sortiert(soll)) ab.push(`${q.domaene}: ${JSON.stringify(j[q.domaene])} ≠ ${JSON.stringify(soll)}`);
    }
    await db.close();
    expect(ab).toEqual([]);
  });

  it("(c) un écart injecté dans ist_zeiten donne ist.abweichend = 1", async () => {
    const db = await welt();
    const vor = (await lesen(db)).ist;
    const r = await db.query("update public.ist_zeiten set daten = daten || '{\"injiziert\": 1}'::jsonb where source_key = (select min(source_key) from public.ist_zeiten where source_key like 'state:ist|%')");
    const nach = (await lesenAls(db, RO)).ist;
    await db.close();
    expect(r.affectedRows).toBe(1);
    expect(vor.abweichend).toBe(0);
    expect(nach.abweichend).toBe(1);
    expect(nach.kv).toBe(vor.kv);
  });

  it("(i) un écart injecté dans bestaetigung_kv_eintraege donne bestaetigungen.abweichend = 1", async () => {
    const db = await welt();
    const vor = (await lesen(db)).bestaetigungen;
    const r = await db.query(`update public.bestaetigung_kv_eintraege set daten = daten || '{"injiziert": 1}'::jsonb
      where (quelle, teil, eintrag_id) = (select quelle, teil, min(eintrag_id) from public.bestaetigung_kv_eintraege where quelle = 'state:conf2' group by 1, 2 limit 1)`);
    const nach = (await lesenAls(db, RO)).bestaetigungen;
    await db.close();
    expect(r.affectedRows).toBe(1);
    expect(vor.kv).toBe(2);
    expect(vor.abweichend).toBe(0);
    expect(nach.abweichend).toBe(1);
    expect(nach.kv).toBe(vor.kv);
  });

  it("(j) un écart injecté dans lohn_stundensaetze reste visible dans lohnsaetze (parité de son miroir)", async () => {
    const db = await welt();
    const vor = (await lesen(db)).lohnsaetze;
    await db.query(INJ_LOHN);
    const nach = (await lesenAls(db, RO)).lohnsaetze;
    const direkt = (await db.query("select public.kvs_lohnsaetze_paritaet() j")).rows[0].j;
    await db.close();
    expect(nach.ueberzaehlig).toBe(vor.ueberzaehlig + 1);
    expect(nach.tabelle).toBe(vor.tabelle + 1);
    expect(nach.ueberzaehlig).toBe(direkt.ueberzaehlig);
  });

  it("(d) la sortie ne contient que des entiers (et un sqlstate pour une erreur)", async () => {
    const db = await welt();
    const j = await lesenAls(db, RO);
    await db.close();
    expect(nurZahlen(j)).toEqual([]);
    expect(JSON.stringify(j)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  it("(e) authenticated, anon et service_role : refus", async () => {
    const db = await welt();
    const codes = [];
    for (const r of ["authenticated", "anon", "service_role"]) codes.push([r, await fehler(alsRolle(db, r, () => lesen(db)))]);
    await db.close();
    expect(codes).toEqual([["authenticated", "42501"], ["anon", "42501"], ["service_role", "42501"]]);
  });

  it("(f) une fonction de parité absente ou en erreur : { fehler }, les autres intactes", async () => {
    const db = await welt();
    const vorher = await lesen(db);
    await db.exec(`create or replace function public.kvs_zz_kaputt_paritaet() returns jsonb language plpgsql as $f$ begin return (1 / 0)::text::jsonb; end $f$;
                   insert into public.kv_spiegel_quellen (domaene, schluessel, funktion, paritaet) values
                     ('zz_kaputt', 'state:zz_kaputt', 'kvs_zz_kaputt', 'kvs_zz_kaputt_paritaet'),
                     ('zz_fehlt', 'state:zz_fehlt', 'kvs_zz_fehlt', 'kvs_zz_fehlt_paritaet');`);
    const j = await lesenAls(db, RO);
    await db.close();
    expect(j.zz_kaputt).toEqual({ fehler: "22012" });
    expect(j.zz_fehlt).toEqual({ fehler: "42883" });
    const { zz_kaputt, zz_fehlt, ...rest } = j;
    expect([zz_kaputt, zz_fehlt].length).toBe(2);
    expect(rest).toEqual(vorher);
  });

  it("(g) rejouable : deux fois = une fois (sortie et droits)", async () => {
    const a = await welt(); const b = await welt(OHNE ? null : SQL + "\n" + SQL);
    const acl = async (db) => (await db.query("select proacl::text a from pg_proc where proname = 'kv_paritaet_lesen'")).rows.map((r) => r.a);
    const r = [await lesen(a), await acl(a), await lesen(b), await acl(b)];
    await a.close(); await b.close();
    expect(r[2]).toEqual(r[0]);
    expect(r[3]).toEqual(r[1]);
  });

  it("(g2) la v2 tient seule : elle seule = v1 puis v2 (sortie et droits)", async () => {
    if (V1 || OHNE) return;
    const a = await welt(SQL1 + "\n" + SQL2); const b = await welt(SQL2);
    const acl = async (db) => (await db.query("select proacl::text a from pg_proc where proname = 'kv_paritaet_lesen'")).rows.map((r) => r.a);
    const r = [await lesen(a), await acl(a), await lesen(b), await acl(b)];
    await a.close(); await b.close();
    expect(r[2]).toEqual(r[0]);
    expect(r[3]).toEqual(r[1]);
  });

  it("(h) chaque mutant est tué par (a)–(f)", async () => {
    const MUT = [
      ["security invoker", "security definer\nset search_path", "security invoker\nset search_path"],
      ["grant à authenticated aussi", "grant execute on function public.kv_paritaet_lesen() to %I', v_rolle);", "grant execute on function public.kv_paritaet_lesen() to %I, authenticated', v_rolle);"],
      ["revoke sans public", "from public, anon, authenticated, service_role;", "from anon, authenticated, service_role;"],
      ["revoke sans service_role", "from public, anon, authenticated, service_role;", "from public, anon, authenticated;"],
      V1 ? ["toute la sortie de la fonction", "    aus := aus || jsonb_build_object(q.domaene, ein);", "    aus := aus || jsonb_build_object(q.domaene, coalesce(x, ein));"]
         : ["toute la sortie de la fonction", " else q.domaene end, ein);", " else q.domaene end, coalesce(x, ein));"],
      ["sans bloc d'erreur", V1 ? "    exception when others then\n      ein := jsonb_build_object('fehler', sqlstate);\n"
                                : "      exception when others then\n        ein := jsonb_build_object('fehler', sqlstate);\n", ""],
      ["message au lieu du sqlstate", "jsonb_build_object('fehler', sqlstate)", "jsonb_build_object('fehler', sqlerrm)"],
      ["abweichend oublié", "'ueberzaehlig', 'abweichend']", "'ueberzaehlig']"],
      ["mauvais rôle", "v_rolle constant text := 'supabase_read_only_user';", "v_rolle constant text := 'authenticator';"],
      ...(V1 ? [] : [
        ["v2 : lecture kv4 ignorée", "        if m = 'lese' then", "        if false then"],
        ["v2 : registre remplacé (toutes les lectures kv4)", "\n                                        and s.domaene = 'bestaetigungen'", ""],
        ["v2 : registre remplacé (même nom)", "then q.domaene || '_spiegel' else", "then q.domaene else"],
        ["v2 : spiegel oublié", "array['lese', 'spiegel']", "array['lese']"],
      ]),
    ];
    const LETZTE = V1 ? SQL1 : SQL2;   // la définition qui fait foi
    const N = V1 ? 122 : 123;   // v2 : 122 domaines du registre + bestaetigungen_spiegel (ACTE 15.11 : 121/122 → 122/123, azkeinstellungen 433305 ; sans lui, le mutant « spiegel oublié » tombait sur l'ancien N et survivait)
    const ueberlebt = [];
    for (const [name, von, nach] of MUT) {
      expect([name, LETZTE.includes(von)]).toEqual([name, true]);
      // la migration qui fait foi est jugée SEULE : posée après la v1, create or replace garderait
      // les droits de la v1 et ses mutants de droits ne changeraient rien (voir (g2)).
      const db = await welt(LETZTE.replace(von, nach));
      let tot = false;
      try {
        const ro = await lesenAls(db, RO);
        const su = await lesen(db);
        if (Object.keys(ro).length !== N || nurZahlen(ro).length) tot = true;
        if (!tot && !V1) {
          await db.query(`update public.bestaetigung_kv_eintraege set daten = daten || '{"injiziert": 1}'::jsonb
            where (quelle, teil, eintrag_id) = (select quelle, teil, min(eintrag_id) from public.bestaetigung_kv_eintraege where quelle = 'state:conf2' group by 1, 2 limit 1)`);
          if ((await lesenAls(db, RO)).bestaetigungen?.abweichend !== 1) tot = true;
        }
        if (!tot && (su.ist?.abweichend === undefined)) tot = true;
        if (!tot) {
          const vor = (await lesenAls(db, RO)).lohnsaetze;
          await db.query(INJ_LOHN);
          const nach = (await lesenAls(db, RO)).lohnsaetze;
          if (!(nach?.ueberzaehlig === vor?.ueberzaehlig + 1)) tot = true;
        }
        for (const r of ["authenticated", "anon", "service_role"]) if (!tot && (await fehler(alsRolle(db, r, () => lesen(db)))) !== "42501") tot = true;
        if (!tot) {
          await db.exec(`create or replace function public.kvs_zz_kaputt_paritaet() returns jsonb language plpgsql as $f$ begin return (1 / 0)::text::jsonb; end $f$;
                         insert into public.kv_spiegel_quellen (domaene, schluessel, funktion, paritaet) values
                           ('zz_kaputt', 'state:zz_kaputt', 'kvs_zz_kaputt', 'kvs_zz_kaputt_paritaet'),
                           ('zz_fehlt', 'state:zz_fehlt', 'kvs_zz_fehlt', 'kvs_zz_fehlt_paritaet');`);
          const f = await lesenAls(db, RO);
          if (JSON.stringify(f.zz_kaputt) !== '{"fehler":"22012"}' || JSON.stringify(f.zz_fehlt) !== '{"fehler":"42883"}') tot = true;
        }
      } catch { tot = true; }
      await db.close();
      if (!tot) ueberlebt.push(name);
    }
    expect(ueberlebt).toEqual([]);
  }, 300000);
});
