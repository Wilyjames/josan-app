// ============================================================
//  M2.S-CHANTIER · domaine « dateien » (11.11.2026) — LES TABLES × 16 RÔLES.
//  Un monde (toutes les migrations, droits de PRODUCTION, interrupteurs de prod), données INVENTÉES.
//
//  CE QUE LE BANC PROUVE
//   dat-01  public.dokumente_versionen (l'ARCHIVE des versions sorties de state:dokumente — la seule
//           copie après dokument_version_archivieren) : la policy `dokumente_versionen_schreiben`
//           (FOR ALL, dateien.write) laisse dix profils l'EFFACER, la RÉÉCRIRE et y POSER une fausse
//           version par REST direct ; aucune porte de l'app n'en a besoin (la seule écriture cliente,
//           dokument_version_archivieren, est SECURITY DEFINER). La fausse version est ensuite servie
//           à tous par dokument_kette_lesen.
//   dat-02  public.ausgangsdokumente (le miroir de state:dokumente) : même policy ; en lecture
//           `kvs:dokumente = tables`, dokument_lesen sert le miroir — un profil dateien.write réécrit
//           par REST un document GELÉ (« unterschrieben ») que la garde de state:dokumente lui refuse.
//   dat-03  Materialwirtschaft : dateien.write SANS schreiben.dateien. Le KV (state:baustellenfotos)
//           et l'app (roles.js « dateien », 9 profils) lui refusent l'écriture, les tables miroirs
//           (baustellen_fotos, datei_bearbeitung, dokument_archiv…) la lui donnent.
//  ET CE QUI EST JUSTE (tests ordinaires) : les tables RLS sans policy, les miroirs × rôles,
//  lohn_exporte, dokumente_kopf_stand.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const ALLE = [...DROLES, "ma"];
const SCHREIBER = ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"];
const APP_DATEIEN = ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"];   // roles.js:1338

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Joue fn dans la session de `wer`, dans une transaction ANNULÉE ; rend son résultat ou le SQLSTATE. */
async function probe(wer, fn) {
  return als(db, wer, async () => {
    await db.exec("begin");
    try { return await fn(); } catch (e) { return e.code || String(e.message); } finally { await db.exec("rollback"); }
  });
}
const jeRolle = async (rollen, fn) => { const aus = {}; for (const r of rollen) aus[r] = await probe(r, fn); return aus; };
const mit = (o, wert) => Object.keys(o).filter((k) => o[k] === wert).sort();
/** RETOURNÉS (M1.ba-02, 12.11, décision M1 sur le plan …pild) : dat-01/02/03 sont corrigés en prod par
 *  20261111421300_s_chantier_spiegel_schreiben_fest_schalter, derrière read_from["chantier:spiegel_fest"]
 *  = "an" (STANDARD AUS). Ce banc tourne avec les interrupteurs de prod (AUS) : les CONSTAT restent le
 *  monde d'aujourd'hui ; les trois it allument l'interrupteur le temps de leur mesure. Sans 421300 :
 *  ROUGES ; avec : VERTS. Vert d'après complet : spiegel-schreiben-fest-pglite. */
const SPIEGEL_FEST = "chantier:spiegel_fest";
async function mitSpiegelFest(fn) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                  on conflict (key) do update set value = public.app_config.value || excluded.value`, [SPIEGEL_FEST]);
  try { return await fn(); } finally { await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [SPIEGEL_FEST]); }
}
const VOLLZUGRIFF = ["chefin", "master"];   // sonder.vollzugriff (spiegel-schreiben-fest « AN : seuls master et chefin »)

const DOKS = [
  { id: "d1", wurzel: "d1", version: 2, vorlage: "ln", zustand: "Entwurf", felder: { text: "ECHT-2" } },
  { id: "d3", wurzel: "d3", version: 1, vorlage: "ln", zustand: "unterschrieben", felder: { betrag: "100" } },
];

beforeAll(async () => {
  db = await basisAufbauen();
  // le miroir de state:dokumente allumé (kv_spiegel.dokumente = an), comme en prod depuis EXT-28
  await db.exec(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                 on conflict (key) do update set value = public.app_config.value || '{"dokumente":"an"}'`);
  await db.query("insert into public.app_state (key, value) values ('state:dokumente', $1)", [JSON.stringify(DOKS)]);
  await db.exec(`insert into public.dokumente_versionen (key, id, wurzel, version, daten_text, kv_version, lauf)
                 values ('state:dokumente', 'd0', 'd1', 1, '{"id":"d0","wurzel":"d1","version":1,"zustand":"unterschrieben","felder":{"text":"ECHT-1"}}', 0, 'automatisch')`);
  await db.exec(`insert into public.baustellen_fotos (source_id, baustelle_key, name) values ('f1', '2026-11-09|0', 'a.jpg');
                 insert into public.datei_bearbeitung (stueck_id, status) values ('s1', 'neu');
                 insert into public.dokument_archiv (source_id, dok_id, name) values ('a1', 'k1', 'x');
                 insert into public.dokumentregister (wurzel, name) values ('w1', 'n')`);
  await db.exec(`insert into public.lohn_exporte (schluessel, kanal, monat, typ, dateiname, source_key)
                 values ('k', 'baustelle', '2026-10', 'CSV', 'd.csv', 'sk1')`);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("dat-01 · dokumente_versionen : l'archive des versions se détruit et se falsifie par REST", () => {
  it("CONSTAT : dix profils (dateien.write) effacent la ligne d'archive ; les six autres non", async () => {
    const del = await jeRolle(ALLE, async () => (await db.query("delete from public.dokumente_versionen where id = 'd0'")).affectedRows);
    expect(mit(del, 1)).toEqual([...SCHREIBER].sort());
    expect(mit(del, 0)).toEqual(["fahrgemeinschaft", "ma", "projektmanager", "qm", "statistiker", "unterkunft"]);
    const upd = await jeRolle(ALLE, async () => (await db.query(
      `update public.dokumente_versionen set daten_text = '{"id":"d0","wurzel":"d1","version":1,"felder":{"text":"GEFAELSCHT"}}' where id = 'd0'`)).affectedRows);
    expect(mit(upd, 1)).toEqual([...SCHREIBER].sort());
  });

  it("CONSTAT : Kraftstoff pose une fausse version ; dokument_kette_lesen la sert à la Geschäftsführung", async () => {
    await als(db, "kraftstoff", () => db.query(
      `insert into public.dokumente_versionen (key, id, wurzel, version, daten_text, kv_version, lauf)
       values ('state:dokumente', 'faux', 'd1', 1, '{"id":"faux","wurzel":"d1","version":1,"zustand":"unterschrieben","felder":{"text":"NIE GESCHRIEBEN"}}', 0, 'automatisch')`));
    const r = (await als(db, "chefin", () => q("select public.dokument_kette_lesen('d1') r")))[0].r;
    expect(r.kette.map((d) => d.id).sort()).toEqual(["d0", "d1", "faux"]);
    expect(r.im_archiv).toBe(2);
    await db.exec("delete from public.dokumente_versionen where id = 'faux'");
  });

  it("JUSTE : la seule écriture cliente de l'archive (dokument_version_archivieren) est SECURITY DEFINER — la policy d'écriture ne sert à aucune porte", async () => {
    const f = await q(`select p.proname, p.prosecdef, has_function_privilege('authenticated', p.oid, 'execute') as auth
                         from pg_proc p where p.pronamespace = 'public'::regnamespace
                          and p.proname in ('dokument_version_archivieren', 'dokumente_vorversionen_auslagern', 'dokumente_vorversionen_rueckweg') order by 1`);
    expect(f).toEqual([
      { proname: "dokument_version_archivieren", prosecdef: true, auth: true },
      { proname: "dokumente_vorversionen_auslagern", prosecdef: false, auth: false },
      { proname: "dokumente_vorversionen_rueckweg", prosecdef: false, auth: false },
    ]);
  });

  it("S-CHANTIER dat-01 : aucun profil sans sonder.vollzugriff n'efface ni ne réécrit une version archivée par REST (chantier:spiegel_fest = an, 421300)", async () => {
    const del = await mitSpiegelFest(() => jeRolle(SCHREIBER.filter((r) => r !== "master" && r !== "chefin"),
      async () => (await db.query("delete from public.dokumente_versionen where id = 'd0'")).affectedRows));
    expect(mit(del, 1)).toEqual([]);
  });
});

describe("dat-02 · ausgangsdokumente : le miroir se réécrit par REST, et la lecture « tables » le sert", () => {
  it("CONSTAT : la garde de state:dokumente refuse à Kraftstoff le contenu d'un document gelé (42501)…", async () => {
    const v = (await q("select version from public.app_state where key = 'state:dokumente'"))[0].version;
    const r = await probe("kraftstoff", async () => (await q("select public.dokument_setzen('state:dokumente', $1, $2) r",
      [JSON.stringify({ ...DOKS[1], felder: { betrag: "999" } }), v]))[0].r);
    expect(r).toBe("42501");
  });

  it("CONSTAT : … mais le miroir se réécrit (1 ligne), et dokument_lesen en lecture « tables » rend 999 à la Geschäftsführung", async () => {
    expect((await q("select count(*)::int n from public.ausgangsdokumente where id = 'd3' and daten is not null"))[0].n).toBe(1);
    const upd = await jeRolle(ALLE, async () => (await db.query(
      "update public.ausgangsdokumente set daten = jsonb_set(daten, '{felder,betrag}', '\"999\"') where id = 'd3'")).affectedRows);
    expect(mit(upd, 1)).toEqual([...SCHREIBER].sort());
    // la lecture servie, dans la même transaction annulée
    await db.exec(`update public.app_config set value = value || '{"kvs:dokumente":"tables"}' where key = 'read_from'`);
    try {
      await db.exec("begin");
      await als(db, "kraftstoff", () => db.query("update public.ausgangsdokumente set daten = jsonb_set(daten, '{felder,betrag}', '\"999\"') where id = 'd3'"));
      const r = (await als(db, "chefin", () => q("select public.dokument_lesen('d3') r")))[0].r;
      expect(r.quelle).toBe("spiegel");
      expect(r.dokument.felder.betrag).toBe("999");
    } finally {
      await db.exec("rollback");
      await db.exec(`update public.app_config set value = value - 'kvs:dokumente' where key = 'read_from'`);
    }
  });

  it("S-CHANTIER dat-02 : le miroir ausgangsdokumente ne s'écrit que par son déclencheur — aucun profil ordinaire ne le réécrit par REST (chantier:spiegel_fest = an, 421300)", async () => {
    const upd = await mitSpiegelFest(() => jeRolle(SCHREIBER.filter((r) => r !== "master" && r !== "chefin"), async () => (await db.query(
      "update public.ausgangsdokumente set daten = jsonb_set(daten, '{felder,betrag}', '\"999\"') where id = 'd3'")).affectedRows));
    expect(mit(upd, 1)).toEqual([]);
  });
});

describe("dat-03 · Materialwirtschaft écrit les tables miroirs que le KV et l'app lui refusent", () => {
  it("CONSTAT : state:baustellenfotos s'écrit pour 9 profils (ceux de roles.js « dateien ») ; la table baustellen_fotos pour 10 (Material en plus)", async () => {
    const kv = await jeRolle(ALLE, async () => (await q("select public.app_state_schreibbar('state:baustellenfotos') s"))[0].s);
    expect(mit(kv, true)).toEqual([...APP_DATEIEN].sort());
    for (const t of ["baustellen_fotos", "datei_bearbeitung", "dokument_archiv", "dokumentregister"]) {
      const del = await jeRolle(ALLE, async () => (await db.query(`delete from public.${t}`)).affectedRows);
      expect(mit(del, 1), t).toEqual([...SCHREIBER].sort());
    }
    expect(kv.material).toBe(false);
  });

  // dat-03, ATTENDU ALIGNÉ sur la règle relue de 421300 (décision M1, option (a)) : l'it.fails
  // voulait « qui efface = qui écrit state:baustellenfotos » (9 profils). 421300 sous EIN est PLUS
  // STRICT : seul sonder.vollzugriff écrit encore les miroirs en direct (aucune porte n'en a besoin,
  // les miroirs s'écrivent par kvs_*, SECURITY DEFINER). L'it affirme donc : qui n'écrit pas le KV
  // n'efface pas la table (aucun effaceur hors du KV), et seuls les porteurs de sonder.vollzugriff effacent.
  it("S-CHANTIER dat-03 : qui n'écrit pas state:baustellenfotos n'efface pas non plus une ligne de baustellen_fotos (chantier:spiegel_fest = an, 421300 : sonder.vollzugriff seul)", async () => {
    const kv = await jeRolle(ALLE, async () => (await q("select public.app_state_schreibbar('state:baustellenfotos') s"))[0].s);
    const del = await mitSpiegelFest(() => jeRolle(ALLE, async () => (await db.query("delete from public.baustellen_fotos")).affectedRows));
    expect(mit(del, 1).filter((r) => kv[r] !== true)).toEqual([]);
    expect(mit(del, 1)).toEqual(VOLLZUGRIFF);
  });
});

describe("JUSTE · ce qui tient × 16 rôles", () => {
  it("les tables RLS SANS policy sont fermées à tous (lecture et écriture) : seules les portes SECURITY DEFINER y passent", async () => {
    await db.exec(`insert into public.dokumente_blob_stand (key, veraltet) values ('state:dokumente', false) on conflict do nothing;
                   insert into public.app_state_ma_dateiautor (key, profil) values ('file:x', null) on conflict do nothing;
                   insert into public.dokumente_auslagerung_laeufe (lauf, key) values ('l1', 'state:dokumente') on conflict do nothing`).catch(() => {});
    for (const t of ["dokumente_kopf_zeile", "dokumente_kopf_weg", "dokumente_blob_stand", "dokumente_zeilen_stand",
      "dokumente_auslagerung_laeufe", "app_state_datei_kopf", "app_state_ma_dateiautor", "kv_zeilen"]) {
      const sel = await jeRolle(ALLE, async () => (await q(`select count(*)::int n from public.${t}`))[0].n);
      expect(mit(sel, 0), t).toEqual([...ALLE].sort());
      const del = await jeRolle(ALLE, async () => (await db.query(`delete from public.${t}`)).affectedRows);
      expect(mit(del, 0), t).toEqual([...ALLE].sort());
      expect((await q(`select count(*)::int n from pg_policies where schemaname = 'public' and tablename = $1`, [t]))[0].n, t).toBe(0);
    }
    expect((await q("select count(*)::int n from public.dokumente_kopf_zeile"))[0].n).toBeGreaterThan(0);
  });

  it("les miroirs se LISENT avec dateien.select (15 profils Dispo), jamais par le Mitarbeiter", async () => {
    for (const t of ["dokumente_versionen", "ausgangsdokumente", "baustellen_fotos", "datei_bearbeitung", "dokument_archiv", "dokumentregister"]) {
      const sel = await jeRolle(ALLE, async () => (await q(`select count(*)::int n from public.${t}`))[0].n);
      expect(sel.ma, t).toBe(0);
      expect(mit(sel, 0), t).toEqual(["ma"]);
    }
  });

  it("dokumente_kopf_stand suit app_state : avec l'interrupteur e16_01 le Mitarbeiter n'en voit plus la ligne ; personne ne l'écrit", async () => {
    const vor = await jeRolle(ALLE, async () => (await q("select count(*)::int n from public.dokumente_kopf_stand"))[0].n);
    expect(mit(vor, 1)).toEqual([...ALLE].sort());
    const upd = await jeRolle(ALLE, async () => (await db.query("update public.dokumente_kopf_stand set n = 99")).affectedRows);
    expect(mit(upd, 0)).toEqual([...ALLE].sort());
    await db.exec("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
    try {
      const nach = await jeRolle(ALLE, async () => (await q("select count(*)::int n from public.dokumente_kopf_stand"))[0].n);
      expect(mit(nach, 0)).toEqual(["ma"]);
    } finally { await db.exec("update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01'"); }
  });

  // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) : [einsatzleiter, lohn.select] fait partie des
  // 4 retraits (G40 posée en prod) — les lecteurs passent de 4 profils (03.11) à 3.
  it("lohn_exporte et state:lohnexporte : lus par lohn.select (3 profils), écrits par lohn.write (3), jamais effacés", async () => {
    const kvL = await jeRolle(ALLE, async () => (await q("select public.app_state_lesbar('state:lohnexporte') s"))[0].s);
    const kvS = await jeRolle(ALLE, async () => (await q("select public.app_state_schreibbar('state:lohnexporte') s"))[0].s);
    expect(mit(kvL, true)).toEqual(["chefin", "lohn", "master"]);
    expect(mit(kvS, true)).toEqual(["chefin", "lohn", "master"]);
    const n = (await q("select count(*)::int n from public.lohn_exporte"))[0].n;
    const sel = await jeRolle(ALLE, async () => (await q("select count(*)::int n from public.lohn_exporte"))[0].n);
    expect(mit(sel, n)).toEqual(n ? ["chefin", "lohn", "master"] : [...ALLE].sort());
    const del = await jeRolle(ALLE, async () => (await db.query("delete from public.lohn_exporte")).affectedRows);
    expect(mit(del, 0)).toEqual([...ALLE].sort());
  });

  it("dateien (registre) : une ligne « au » sans source ne se lit qu'avec personal.gesundheit_lesen ; pas d'UPDATE ni de DELETE ; le Mitarbeiter ne voit que les siennes", async () => {
    await db.exec(`insert into public.dateien (bucket, pfad, name, inhalt, klassifikation) values
                     ('kv', 'p1', 'n1', 'INHALT-1', 'datei'), ('kv', 'p2', 'n2', 'INHALT-AU', 'au')`);
    const sel = await jeRolle(ALLE, async () => (await q("select count(*)::int n from public.dateien where pfad in ('p1','p2')"))[0].n);
    expect(mit(sel, 2)).toEqual(["chefin", "einsatzleiter", "master", "teamleiter", "verwaltung"]);
    expect(mit(sel, 0)).toEqual(["ma"]);
    const del = await jeRolle(ALLE, async () => (await db.query("delete from public.dateien where pfad in ('p1','p2')")).affectedRows);
    expect(mit(del, 0)).toEqual([...ALLE].sort());
    const upd = await jeRolle(ALLE, async () => (await db.query("update public.dateien set name = 'x' where pfad in ('p1','p2')")).affectedRows);
    expect(mit(upd, 0)).toEqual([...ALLE].sort());
  });
});
