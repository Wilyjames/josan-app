// ============================================================
//  M2.S-CHANTIER · domaine « dateien » (11.11.2026) — COÛTS ET INDEX (banc de coût, joué en série).
//  Volumes inventés (generate_series). AUCUNE borne en ms : des rapports avant/après et des plans.
//
//   dat-05  LIRE N FICHIERS COÛTE N × (les gros blobs d'état). Le juge d'un `file:<id>`
//           (app_state_lesbar → app_state_datei_urteil / app_state_datei_gesundheit, et pour le
//           Mitarbeiter app_state_ma_lese_datei) relit POUR CHAQUE CLÉ state:lohn,
//           state:dokumentationen, state:antraege, state:personalakte (le Mitarbeiter les décode même
//           en jsonb). Les lectures groupées de l'app paient donc N fois ces blobs :
//           kv_dateien_stand (dateienAnbindung.js:21, 60 clés par requête), app_state_datei_meta_kopf
//           (supabase.js:963, jusqu'à 200 clés), sGetViele des `file:`.
//           L'index (kv_dateien_stand_pkey) est bien pris : le coût est dans la policy.
//   dat-06  public.dateien : même juge par ligne dans dateien_select — compter 5 000 lignes coûte
//           des centaines de fois la lecture nue (table de reprise, pas lue par l'app aujourd'hui).
//   dat-07  clés étrangères vers dateien(id) / baustellen(id) SANS index sur les tables du domaine.
//  ET LES PLANS JUSTES : chaque filtre des RPC du domaine prend son index.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
/** DAT_MESSUNG=<fichier> écrit les mesures (chiffres nus) ; sinon la console. */
const melden = (t) => { if (process.env.DAT_MESSUNG) fs.appendFileSync(process.env.DAT_MESSUNG, t + "\n"); else console.log(t); };
const q = async (sql, p) => (await db.query(sql, p)).rows;
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
/** Médiane de 5 (après 1 tour d'échauffement) d'une requête dans la session de `wer` (null = sans RLS). */
async function ms(wer, sql, p) {
  const lauf = async () => { const t = []; let n = 0;
    for (let i = 0; i < 6; i++) { const a = performance.now(); n = (await q(sql, p)).length; if (i) t.push(performance.now() - a); }
    return { ms: median(t), n }; };
  return wer ? als(db, wer, lauf) : lauf();
}
async function plan(wer, sql, p) {
  const f = async () => (await q("explain (analyze, costs off, buffers off, timing off) " + sql, p)).map((r) => r["QUERY PLAN"]).join("\n");
  return wer ? als(db, wer, f) : f();
}
const roh = async (sql) => { await db.exec("set session_replication_role = replica"); try { await db.exec(sql); } finally { await db.exec("set session_replication_role = origin"); } };
const KEYS60 = Array.from({ length: 60 }, (_, i) => "file:p" + (i + 1));
const KEYS200 = Array.from({ length: 200 }, (_, i) => "file:p" + (i + 1));

/** Les quatre blobs que le juge relit, à n entrées chacun (aucune ne cite un file:p*).
 *  12.11.2026 · M1.ba-02 (dat-05, 418600) : roh() écrit en replica, ce qui ÉTEINT
 *  trg_99_app_state_datei_vorkommen (421970) — le banc mesurait un monde SANS segments, que la prod n'a
 *  pas. Après l'écriture brute, une réécriture À L'IDENTIQUE hors replica passe par le chemin réel : le
 *  déclencheur AFTER tourne et pose les segments (comme toute écriture de la prod). */
const QUELLEN4 = ["state:lohn", "state:dokumentationen", "state:antraege", "state:personalakte"];
const bloecke = async (n) => { await bloeckeRoh(n); await db.query("update public.app_state set value = value where key = any($1)", [QUELLEN4]); };
/** Les buffers (shared hit) de la requête entière, dans la session de `wer`, au 2e appel : une mesure
 *  DÉTERMINISTE (pas d'horloge). Le nœud du haut compte ceux de ses enfants et des juges qu'il appelle. */
async function puffer(wer, sql, p) {
  const f = async () => { let h = 0;
    for (let i = 0; i < 2; i++) h = Number((await q("explain (analyze, costs off, buffers on, timing off) " + sql, p))
      .map((r) => r["QUERY PLAN"]).join("\n").match(/Buffers: shared hit=(\d+)/)[1]);
    return h; };
  return als(db, wer, f);
}
/** dat-05 · LE MONDE SANS 418600 (contrôle) : les trois fonctions de 421970 rejouées dans une transaction ANNULÉE. */
async function ohne418600(fn) {
  await db.exec("begin");
  try { await spielen(db, "20261111421970_s_chantier_datei_segmente.sql"); return await fn(); } finally { await db.exec("rollback"); }
}
const bloeckeRoh = (n) => roh(`
  delete from public.app_state where key in ('state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte');
  insert into public.app_state (key, value) values
   ('state:lohn', (select jsonb_agg(jsonb_build_object('id', 'l' || g, 'maId', 'm' || (g % 200), 'fileId', 'lf' || g, 'notiz', repeat('x', 120)))::text from generate_series(1, ${n}) g)),
   ('state:dokumentationen', (select jsonb_build_object('eintraege', jsonb_agg(jsonb_build_object('id', 'e' || g, 'dateiId', 'df' || g, 'abteilungId', 'lohn', 'text', repeat('y', 200))))::text from generate_series(1, ${n}) g)),
   ('state:antraege', (select jsonb_agg(jsonb_build_object('id', 'a' || g, 'maId', 'm' || (g % 200), 'fileId', 'af' || g, 'typ', 'krank', 'name', 'N' || g, 'text', repeat('z', 150)))::text from generate_series(1, ${n}) g)),
   ('state:personalakte', (select jsonb_build_object('dokumente', jsonb_object_agg('pd' || g, jsonb_build_object('dateiId', 'pf' || g, 'notiz', repeat('w', 150))))::text from generate_series(1, ${n}) g))`);

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421400_s_chantier_fk_indizes_dateien.sql"] })   // monde d'AVANT S-CHANTIER-07 (le vert d'après : fk-indizes-dateien-perf-pglite);
  // 400 pièces déposées par le Mitarbeiter du banc (anna-a) : il les lit toutes
  await roh(`
    insert into public.app_state (key, value) select 'file:p' || g, '{"name":"n' || g || '","type":"text/plain","data":"data:text/plain;base64,QUJD"}' from generate_series(1, 400) g;
    insert into public.kv_dateien_stand (key, version, sha256, bytes) select 'file:p' || g, 0, md5(g::text), 70 from generate_series(1, 400) g on conflict do nothing;
    insert into public.app_state_ma_dateiautor (key, profil) select 'file:p' || g, '00000000-0000-4000-8000-000006110640' from generate_series(1, 400) g on conflict do nothing`);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("dat-05 · le juge d'un file:<id> relit les blobs d'état à chaque clé", () => {
  const M = {};
  it("CONSTAT (contrôle, monde SANS 418600) : 60 empreintes (kv_dateien_stand) — l'index est pris, la policy coûte ; le coût suit la taille des blobs", async () => ohne418600(async () => {
    await bloecke(10);
    M.pufferOhne = { klein: await puffer("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]) };
    const gr = (await q("select sum(octet_length(value))::int o from public.app_state where key in ('state:lohn','state:dokumentationen','state:antraege','state:personalakte')"))[0].o;
    M.nackt = await ms(null, "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    M.klein = {};
    for (const w of ["teamleiter", "ma"]) M.klein[w] = await ms(w, "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    M.kleinMeta = await ms("teamleiter", "select * from public.app_state_datei_meta_kopf($1)", [KEYS200]);
    await bloecke(3000);
    const gg = (await q("select sum(octet_length(value))::int o from public.app_state where key in ('state:lohn','state:dokumentationen','state:antraege','state:personalakte')"))[0].o;
    M.gross = {};
    for (const w of ["teamleiter", "ma"]) M.gross[w] = await ms(w, "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    M.grossMeta = await ms("teamleiter", "select * from public.app_state_datei_meta_kopf($1)", [KEYS200]);
    M.pufferOhne.gross = await puffer("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    const p = await plan("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    melden(`dat-05 · blobs ${gr} o → ${gg} o · 60 empreintes : sans RLS ${M.nackt.ms.toFixed(1)} ms · Teamleiter ${M.klein.teamleiter.ms.toFixed(0)} → ${M.gross.teamleiter.ms.toFixed(0)} ms · `
      + `Mitarbeiter ${M.klein.ma.ms.toFixed(0)} → ${M.gross.ma.ms.toFixed(0)} ms · meta_kopf 200 clés (Teamleiter) ${M.kleinMeta.ms.toFixed(0)} → ${M.grossMeta.ms.toFixed(0)} ms`);
    expect(gg).toBeGreaterThan(2_000_000);
    expect(p).toMatch(/kv_dateien_stand_pkey/);
    expect(p).not.toMatch(/Seq Scan on kv_dateien_stand/);
    expect([M.klein.ma.n, M.gross.ma.n, M.klein.teamleiter.n, M.kleinMeta.n, M.grossMeta.n]).toEqual([60, 60, 60, 200, 200]);
    // la policy, pas l'index : la même lecture sans RLS est au moins 10 fois plus courte
    expect(M.klein.teamleiter.ms / M.nackt.ms).toBeGreaterThan(10);
    // le coût suit les blobs : quand ils passent de 9 Ko à 2,7 Mo, le Mitarbeiter lit plus de 1 000 buffers de
    // plus (le tableau segmente décompressé à chaque clé). Mesure déterministe (12.11.2026, dat-05 / 418600) :
    // le rapport en ms (« ≥ 3× ») tombait sous 3 selon la charge de la machine.
    melden(`dat-05 · contrôle sans 418600 · Mitarbeiter, buffers ${M.pufferOhne.klein} → ${M.pufferOhne.gross}`);
    // ANCIENNES ASSERTIONS (jusqu'au 12.11.2026), gardées ici ; retirées parce qu'INSTABLES (en ms, selon la
    // charge : 2,14 chez A.mig au lieu de > 3) et remplacées par le compte de buffers ci-dessous.
    // Valeur de banc changée, déclarée à M2 par M1.
    //   expect(M.gross.ma.ms / M.klein.ma.ms).toBeGreaterThan(3);
    //   expect(M.grossMeta.ms / M.kleinMeta.ms).toBeGreaterThan(2);
    expect(M.pufferOhne.gross - M.pufferOhne.klein).toBeGreaterThan(1000);
    expect(M.gross.ma.ms).toBeGreaterThan(M.klein.ma.ms);
    expect(M.grossMeta.ms).toBeGreaterThan(M.kleinMeta.ms);
  }), 300000);

  it("S-CHANTIER dat-05 (418600) : lire 60 empreintes ne coûte pas plus cher au Mitarbeiter quand les blobs d'état grossissent (rapport < 1,5)", async () => {
    await bloecke(10);
    const klein = await ms("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    const pk = await puffer("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    await bloecke(3000);
    const gross = await ms("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    const pg = await puffer("ma", "select key, version, sha256 from public.kv_dateien_stand where key = any($1)", [KEYS60]);
    melden(`dat-05 · avec 418600 · Mitarbeiter ${klein.ms.toFixed(0)} → ${gross.ms.toFixed(0)} ms · buffers ${pk} → ${pg}`);
    expect([klein.n, gross.n]).toEqual([60, 60]);
    expect(gross.ms / klein.ms).toBeLessThan(1.5);
    // déterministe : la croissance en buffers n'est plus qu'un niveau d'index par recherche (au plus 60 clés ×
    // 4 blobs = 240, la table enfant passant de 152 à 27 442 lignes), contre plus de 1 000 sans 418600
    expect(pg - pk).toBeLessThanOrEqual(60 * 4);
    expect(M.pufferOhne.gross - M.pufferOhne.klein).toBeGreaterThan(4 * (pg - pk));
    // BORNE M2 (12.11.2026, via M1) : la référence est la PROD NUE (corps de 421970, petits blobs) ; avec 418600 et
    // des blobs de 2,7 Mo, le Mitarbeiter lit au plus 1,2 × ses buffers d'aujourd'hui (mesuré : 2862 / 2407 = 1,19)
    expect(pg).toBeLessThanOrEqual(1.2 * M.pufferOhne.klein);
  }, 300000);
});

describe("dat-06 · public.dateien : dateien_select rejoue le juge du fichier à chaque ligne", () => {
  it("CONSTAT : compter 5 000 lignes — Teamleiter contre lecture nue ; Seq Scan + juge par ligne", async () => {
    await bloecke(10);
    await roh(`insert into public.dateien (bucket, pfad, name, inhalt, klassifikation, source_key)
               select 'kv', 'kv/file:x' || g, 'n' || g, repeat('A', 2000), 'datei', 'file:x' || g from generate_series(1, 5000) g;
               analyze public.dateien`);
    const nackt = await ms(null, "select id, name from public.dateien");
    const tl = await ms("teamleiter", "select id, name from public.dateien");
    const p = await plan("teamleiter", "select id, name from public.dateien");
    melden(`dat-06 · 5000 lignes : sans RLS ${nackt.ms.toFixed(1)} ms · Teamleiter ${tl.ms.toFixed(0)} ms (×${(tl.ms / nackt.ms).toFixed(0)})`);
    expect(tl.n).toBe(5000);
    expect(p).toMatch(/Seq Scan on dateien/);
    expect(p).toMatch(/dateien_register_lesbar/);
    expect(tl.ms / nackt.ms).toBeGreaterThan(20);
    // l'app ne lit pas cette table aujourd'hui (aucun from("dateien") dans src/) : gravité basse tant que read_from reste « kv »
  }, 300000);
});

describe("dat-07 · clés étrangères sans index sur les tables du domaine", () => {
  const FK = [
    ["baustellen_fotos", "datei_id"], ["baustellen_fotos", "baustelle_id"], ["datei_bearbeitung", "datei_id"],
    ["dokument_archiv", "datei_id"], ["profilbilder", "datei_id"], ["ln_dateien", "datei_id"],
  ];
  const ohneIndex = async () => (await q(
    `select c.conrelid::regclass::text t, a.attname c
       from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and cardinality(c.conkey) = 1
        and c.conrelid::regclass::text = any($1)
        and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1])
        and a.attname <> 'created_by'
      order by 1, 2`, [[...new Set(FK.map((f) => f[0]))]])).map((r) => [r.t, r.c]);

  it("CONSTAT : 6 colonnes de clé étrangère sans index ; 30 000 photos → Seq Scan sur datei_id et baustelle_id ; l'index le retourne", async () => {
    expect(await ohneIndex()).toEqual([...FK].sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1])));
    await roh(`insert into public.baustellen_fotos (source_id, baustelle_key, name, datei_source_id, aufgenommen_am)
               select 'f' || g, '2026-11-' || lpad((g % 28 + 1)::text, 2, '0') || '|' || (g % 40), 'a.jpg', 'file:x' || g, now() - g * interval '1 min' from generate_series(1, 30000) g;
               analyze public.baustellen_fotos`);
    const sql = "select id from public.baustellen_fotos where datei_id = '00000000-0000-4000-8000-000000000001'";
    const vor = await plan(null, sql);
    const tVor = await ms(null, sql);
    expect(vor).toMatch(/Seq Scan on baustellen_fotos/);
    await db.exec("begin");
    try {
      await db.exec("create index dat07_probe on public.baustellen_fotos (datei_id) where datei_id is not null; analyze public.baustellen_fotos");
      const nach = await plan(null, sql);
      const tNach = await ms(null, sql);
      melden(`dat-07 · baustellen_fotos.datei_id, 30000 lignes : ${tVor.ms.toFixed(2)} ms (Seq Scan) → ${tNach.ms.toFixed(2)} ms (index)`);
      expect(nach).toMatch(/dat07_probe/);
      expect(tVor.ms / tNach.ms).toBeGreaterThan(3);
    } finally { await db.exec("rollback"); }
  }, 300000);

  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné. Ce banc monte le monde SANS 20261111421400 (beforeAll,
  // `ohne`) : il y CONTRÔLE le défaut d'avant. Le vert d'après (AVEC la migration) : fk-indizes-dateien-perf-pglite.
  it("S-CHANTIER-07 (dat-07), contrôle du monde SANS 421400 : des clés étrangères du domaine vers dateien / baustellen n'y ont PAS d'index", async () => {
    expect(await ohneIndex()).not.toEqual([]);
  });
});

describe("JUSTE · les filtres des portes du domaine prennent leur index", () => {
  it("baustellen_fotos (Kasten, corbeille), dokumente_versionen (clé + racine), ausgangsdokumente (racine, chaîne), dateien (ref, source_key), datei_bearbeitung (stueck_id)", async () => {
    await roh(`insert into public.dokumente_versionen (key, id, wurzel, version, daten_text, kv_version, lauf)
               select 'state:dokumente', 'v' || g, 'w' || (g % 2000), 1 + g % 5, '{"id":"v' || g || '"}', 0, 'automatisch' from generate_series(1, 20000) g;
               insert into public.ausgangsdokumente (id, wurzel, version, vorlage, zustand, daten)
               select 'a' || g, 'w' || (g % 2000), 1 + g % 5, 'ln', 'Entwurf', jsonb_build_object('id', 'a' || g, 'wurzel', 'w' || (g % 2000)) from generate_series(1, 20000) g;
               insert into public.datei_bearbeitung (stueck_id, status, gesetzt_am) select 's' || g, 'neu', now() - g * interval '1 min' from generate_series(1, 20000) g;
               analyze public.dokumente_versionen; analyze public.ausgangsdokumente; analyze public.datei_bearbeitung`);
    const soll = [
      ["select * from public.baustellen_fotos where baustelle_key = '2026-11-05|4' and geloescht_am is null order by aufgenommen_am desc", /baustellen_fotos_kasten_idx|baustellen_fotos_baustelle_key_source_id_key/],
      ["select * from public.baustellen_fotos where geloescht_am is not null order by geloescht_am desc limit 50", /baustellen_fotos_korb_idx/],
      ["select daten_text from public.dokumente_versionen v where v.key = 'state:dokumente' and v.wurzel = 'w7'", /dokumente_versionen_wurzel_idx/],
      ["select daten from public.ausgangsdokumente d where (d.wurzel = 'w7' or d.id = 'w7') and d.daten is not null", /ausgangsdokumente_wurzel_idx/],
      ["select 1 from public.ausgangsdokumente d where public.ext28_dokument_kette_wurzel(d.id, d.daten) = 'w7'", /ausgangsdokumente_kette_idx/],
      ["select id from public.dateien where ref_tabelle = 't' and ref_id = '00000000-0000-4000-8000-000000000001'", /dateien_ref_idx/],
      ["select id from public.dateien where source_key = 'file:x77'", /dateien_source_key_unique/],
      ["select id from public.datei_bearbeitung where stueck_id = 's77'", /datei_bearbeitung_stueck_id_key/],
    ];
    for (const [sql, idx] of soll) {
      const p = await plan(null, sql);
      expect(p, sql).toMatch(idx);
      expect(p, sql).not.toMatch(/Seq Scan/);
    }
  }, 300000);
});
