// ============================================================
//  RELEASE 2 · DEUX CORRECTIONS DE DONNÉES (décisions du Inhaber, 27.10.2026),
//  jouées à blanc sur PGlite.
//
//  A — supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs
//   ① le trockenlauf lit seulement ; ② sans S0x passé, rien ; ③ une fiche du
//   même nom arrête tout ; ④ les 3 fiches (la Dublette rbz4cl6 : rien) = ficheAusZeile du client, ajoutées
//   par CAS (version + 1), bloc sauvegardé, 4 lignes de journal ; ⑤ une
//   seconde exécution s'arrête ; ⑥ le retour retire les 4, garde le reste.
//  B — supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs
//   ⑦ les marques sont celles de backup.js ; ⑧ export, relecture, effacement,
//   marques gardées, journal ; ⑨ un instantané changé après l'export arrête
//   l'effacement ; ⑩ un dépôt relu faux arrête avant d'effacer ; ⑪ le retour
//   réinsère depuis l'export sans écraser.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as A from "../../../supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs";
import * as B from "../../../supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs";
import { MA_SPALTEN, ficheAusZeile } from "../../data/repositories/stammdatenTabellen.js";
import { WIEDERHERSTELLUNG_ABBRUCH_KEY, RUECKWEG_VERLOREN_KEY } from "../../lib/backup.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const block = async () => { const r = await eins("select value, version from public.app_state where key = 'app:stammdaten'"); return { v: JSON.parse(r.value), version: Number(r.version) }; };
const tag = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
const abfrage = async (sql) => { const r = await db.exec(sql); return r.length ? r[r.length - 1].rows : []; };

const [K1, K2, K3] = A.ERWARTET;
const K4 = A.DUBLETTE;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 5)",
    [JSON.stringify({ mitarbeiter: [{ id: "f1", name: "Andere Person", tel: "1" }, { id: "fiche-der-dublette", name: "Vierte Zeile" }],
      austritte: {}, extra: { bleibt: true } })]);
  await db.exec(`
    insert into public.mitarbeiter (source_key, name, aktiv, tel, email, start_adresse, geburtstag, funktionen, getragene_felder, weitere, quelle) values
      ('${K1}', 'Erste Zeile', true, '0151', 'e@probe.test', 'Weg 1', null, '{}', null, null, 'test'),
      ('${K2}', 'Zweite Zeile', true, '0152', null, 'Weg 2', '1990-05-04', '{SAKRA,BUS}', array['name','tel','start','geburtstag','funktionen','sprache'], '{"sprache":"x","id":"falsch","setupOk":true}'::jsonb, 'test'),
      ('${K3}', 'Dritte Zeile', true, null, null, null, null, '{}', array['name'], null, 'test'),
      ('${K4}', 'Vierte Zeile', true, '0154', null, null, null, '{}', null, null, 'test');`);
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text, public boolean);`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("A · les fiches des lignes protégées, sans la Dublette", () => {
  it("la copie de MA_SPALTEN est celle du client", () => {
    expect(A.MA_SPALTEN).toEqual(MA_SPALTEN);
  });

  it("① le trockenlauf lit seulement", async () => {
    const z = await q(A.trockenSql());
    expect(z.map((x) => x.sk)).toEqual([...A.ERWARTET].sort());
    expect(z.every((x) => x.zeile_da && x.aktiv && !x.fiche_gleiche_id && !x.fiche_gleicher_name)).toBe(true);
    expect(z[0]).toMatchObject({ s0x_gelaufen: false, schon_gelaufen: false, block_version: 5 });
    expect((await block()).v.mitarbeiter).toHaveLength(2);
  });

  it("② sans S0x passé, rien n'est écrit", async () => {
    expect(await fehler(db.exec(A.anwendenSql()))).toMatch(/S0x n'est pas passé/);
    expect((await block()).version).toBe(5);
  });

  it("③ une fiche du même nom arrête tout", async () => {
    await db.exec(`create schema if not exists s0x_sicherung; create table ${A.S0X_SICHERUNG} (x int);`);
    const b = await block();
    b.v.mitarbeiter.push({ id: "doppel", name: "  zweite ZEILE " });
    await q("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(b.v)]);
    expect(await fehler(db.exec(A.anwendenSql()))).toMatch(/2 ligne\(s\) sur 3/);
    b.v.mitarbeiter.pop();
    await q("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(b.v)]);
    expect(await eins(`select to_regclass('${A.SICHERUNG}') r`)).toEqual({ r: null });
  });

  it("④ les 3 fiches = ficheAusZeile, ajoutées par CAS, bloc sauvegardé, journal", async () => {
    await db.exec(A.anwendenSql());
    const b = await block();
    expect(b.version).toBe(6);
    expect(b.v.extra).toEqual({ bleibt: true });
    expect(b.v.mitarbeiter.map((f) => f.id)).toEqual(["f1", "fiche-der-dublette", ...[...A.ERWARTET].sort()]);
    expect(b.v.mitarbeiter.some((f) => f.id === K4)).toBe(false);
    expect(await eins("select aktiv from public.mitarbeiter where source_key = $1", [K4])).toEqual({ aktiv: true });
    for (const sk of A.ERWARTET) {
      const row = await eins("select * from public.mitarbeiter where source_key = $1", [sk]);
      for (const k of ["eintritt", "austritt", "geburtstag"]) row[k] = tag(row[k]);
      if (row.urlaub_tage != null) row.urlaub_tage = String(row.urlaub_tage);
      expect(b.v.mitarbeiter.find((f) => f.id === sk), sk).toEqual(ficheAusZeile(row));
    }
    expect(b.v.mitarbeiter.find((f) => f.id === K2)).toMatchObject({ sprache: "x", setupOk: true, geburtstag: "1990-05-04" });
    expect(b.v.mitarbeiter.find((f) => f.id === K3)).toEqual({ id: K3, name: "Dritte Zeile" });
    expect(Number((await eins(`select version from ${A.SICHERUNG}`)).version)).toBe(5);
    const j = await q("select ref_text, grund from public.event_log where quelle_key = 's04_fichen_aus_zeilen' order by ref_text");
    expect(j).toEqual([...A.ERWARTET].sort().map((sk) => ({ ref_text: sk, grund: A.GRUND })));
  });

  it("⑤ une seconde exécution s'arrête", async () => {
    expect(await fehler(db.exec(A.anwendenSql()))).toMatch(/sauvegarde existe déjà/);
    expect((await block()).version).toBe(6);
  });

  it("⑥ le retour retire les 3 fiches et garde le reste", async () => {
    const b = await block();
    b.v.mitarbeiter.push({ id: "spaeter", name: "Seither angelegt" });
    await q("update public.app_state set value = $1, version = 7 where key = 'app:stammdaten'", [JSON.stringify(b.v)]);
    await db.exec(A.ROLLBACK_SQL);
    const n = await block();
    expect(n.version).toBe(8);
    expect(n.v.mitarbeiter.map((f) => f.id)).toEqual(["f1", "fiche-der-dublette", "spaeter"]);
    expect(await eins(`select to_regclass('${A.SICHERUNG}') r`)).toEqual({ r: null });
  });
});

describe("B · les backup:* du KV", () => {
  const speicher = () => {
    const ablage = new Map();
    return { ablage, async hochladen(p, b) { ablage.set(p, Buffer.from(b)); }, async lesen(p) { return ablage.get(p); } };
  };
  const setze = async (key, value) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value`, [key, value]);

  it("⑦ les marques sont celles de backup.js", () => {
    expect([...B.MARKEN].sort()).toEqual([WIEDERHERSTELLUNG_ABBRUCH_KEY, RUECKWEG_VERLOREN_KEY].sort());
  });

  it("⑧ export, relecture, effacement ; marques gardées ; journal", async () => {
    await setze("backup:woche-ersetzen:KW1:1", JSON.stringify({ w: "é", n: 1 }));
    await setze("backup:vor_wiederherstellung:t:state:x", "{\"a\":[1,2]}");
    await setze("backup:vor_wiederherstellung:latest", "{\"index\":[\"state:x\"]}");
    await setze(B.MARKEN[0], "true");
    const trocken = await q(B.trockenSql());
    expect(trocken.find((g) => g.praefix === "backup:vor_wiederherstellung").n).toBe(2);
    expect(trocken.find((g) => g.praefix === "backup:wiederherstellung_abbruch").ist_marke).toBe(true);

    const s = speicher();
    const r = await B.exportierenUndLoeschen({ ref: "banc", abfrage, speicher: s, am: "2026-10-27T10:00:00.000Z" });
    expect(r.anzahl).toBe(3);
    expect((await q("select key from public.app_state where key like 'backup:%' order by key")).map((z) => z.key)).toEqual([B.MARKEN[0]]);
    const inhalt = JSON.parse(gunzipSync(s.ablage.get(r.pfad)).toString("utf8"));
    expect(inhalt.zeilen.map((z) => z.key)).toEqual(["backup:vor_wiederherstellung:latest", "backup:vor_wiederherstellung:t:state:x", "backup:woche-ersetzen:KW1:1"]);
    expect(inhalt.zeilen[2].value).toBe(JSON.stringify({ w: "é", n: 1 }));
    expect(await eins("select id, public from storage.buckets")).toEqual({ id: B.BUCKET, public: false });
    const j = await eins("select payload from public.event_log where quelle_key = 'backup_schluessel_loeschen'");
    expect(j.payload).toMatchObject({ anzahl: 3, pfad: r.pfad, sha256: r.sha256, bucket: B.BUCKET });
    globalThis.__bk = { s, r };
  });

  it("⑨ un instantané changé après l'export : rien n'est effacé", async () => {
    await setze("backup:kw41-loeschen:1", "alt");
    const zeilen = await abfrage(B.exportSql());
    await setze("backup:kw41-loeschen:1", "neu, entre-temps");
    expect(await fehler(db.exec(B.loeschenSql(zeilen, { pfad: "p", sha: "x" })))).toMatch(/n'est plus l'export/);
    expect(await eins("select value from public.app_state where key = 'backup:kw41-loeschen:1'")).toEqual({ value: "neu, entre-temps" });
  });

  it("⑩ un dépôt relu faux : arrêt avant l'effacement", async () => {
    const s = speicher();
    s.lesen = async () => Buffer.from("faux");
    expect(await fehler(B.exportierenUndLoeschen({ ref: "banc", abfrage, speicher: s }))).toMatch(/sha256 relu/);
    expect(await eins("select count(*)::int n from public.app_state where key = 'backup:kw41-loeschen:1'")).toEqual({ n: 1 });
  });

  it("⑪ le retour réinsère depuis l'export, sans écraser une clé recréée", async () => {
    const { s, r } = globalThis.__bk;
    await setze("backup:woche-ersetzen:KW1:1", "recréée depuis");
    const inhalt = B.exportPruefen(s.ablage.get(r.pfad), r.sha256,
      JSON.parse(gunzipSync(s.ablage.get(r.pfad)).toString("utf8")).zeilen);
    await db.exec(B.rueckwegSql(inhalt, { pfad: r.pfad }));
    const z = await q("select key, value from public.app_state where key like 'backup:vor_wiederherstellung%' or key = 'backup:woche-ersetzen:KW1:1' order by key");
    expect(z).toEqual([
      { key: "backup:vor_wiederherstellung:latest", value: "{\"index\":[\"state:x\"]}" },
      { key: "backup:vor_wiederherstellung:t:state:x", value: "{\"a\":[1,2]}" },
      { key: "backup:woche-ersetzen:KW1:1", value: "recréée depuis" }]);
  });
});
