// ============================================================
//  S0x (audit Welle 2, 26.10.2026) — LA CORRECTION DE DONNÉES, À BLANC.
//
//  supabase/nur-produktion/20261026_s0x_korrektur.mjs, joué sur PGlite :
//   ① le trockenlauf ne fait que lire, et nomme les protections ;
//   ② l'ensemble recalculé ≠ l'ensemble attendu → RIEN n'est écrit ;
//   ③ l'ensemble attendu → les lignes libres passent à aktiv = false, avec
//     sauvegarde et une ligne de journal chacune ; les protégées restent ;
//     la fiche et le taux prennent la valeur du KV, l'ancienne est gardée ;
//   ④ une seconde exécution s'arrête (la sauvegarde existe) ;
//   ⑤ le retour en arrière rend l'état d'avant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { trockenSql, anwendenSql, ROLLBACK_SQL, FICHE_START, LOHNSATZ, GRUND } from "../../../supabase/nur-produktion/20261026_s0x_korrektur.mjs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const aktiv = async (sk) => (await eins("select aktiv from public.mitarbeiter where source_key = $1", [sk])).aktiv;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const sd = { mitarbeiter: [{ id: FICHE_START, name: "Fiche Start", start: "Neue Straße 1" }],
    austritte: { "im-register": { name: "Weg", datum: "2026-01-31" } } };
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)", [JSON.stringify(sd)]);
  await q("insert into public.app_state (key, value, version) values ('state:lohnsaetze', $1, 1)",
    [JSON.stringify({ loehne: { [LOHNSATZ.ref]: { zusaetze: { [LOHNSATZ.code]: 1 } } } })]);
  await q("insert into public.app_state (key, value, version) values ('state:ln', $1, 1)", [JSON.stringify([{ id: "ln1", sakra: "c3" }])]);
  await db.exec(`
    insert into public.mitarbeiter (source_key, name, aktiv, start_adresse, quelle) values
      ('${FICHE_START}', 'Fiche Start', true, 'Alte Straße 9', 'test'),
      ('im-register', 'Weg', true, null, 'test'),
      ('c1', 'Ohne Fiche Eins', true, null, 'test'),
      ('c2', 'Ohne Fiche Zwei', true, null, 'test'),
      ('c3', 'Ohne Fiche Drei', true, null, 'test'),
      ('c4', 'Schon inaktiv', false, null, 'test');
    insert into public.presence (mitarbeiter_id, typ, status, von, bis, quelle)
      select id, 'urlaub', 'genehmigt', current_date + 3, current_date + 5, 'test' from public.mitarbeiter where source_key = 'c2';
    insert into public.lohn_stundensaetze (source_key, art, funktion, satz, gueltig_ab, mitarbeiter_ref)
      values ('${LOHNSATZ.source_key}', 'eigener_zusatz', '${LOHNSATZ.code}', 0, '1970-01-01', '${LOHNSATZ.ref}');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("S0x · la correction de données, jouée à blanc", () => {
  it("① le trockenlauf lit seulement, et nomme chaque protection", async () => {
    const z = await q(trockenSql());
    expect(z.map((x) => x.source_key)).toEqual(["c1", "c2", "c3"]);
    expect(z.find((x) => x.source_key === "c1").gruende).toEqual([]);
    expect(z.find((x) => x.source_key === "c2").gruende).toEqual(["abwesenheit_ab_heute"]);
    expect(z.find((x) => x.source_key === "c3").gruende).toEqual(["kv_ln_lohn_abwesenheit_erwaehnt"]);
    expect(z[0]).toMatchObject({ kv_start: "Neue Straße 1", tab_start: "Alte Straße 9", kv_satz: "1", tab_satz: "0.0000" });
    expect(await aktiv("c1")).toBe(true);
  });

  it("② un ensemble qui a changé : rien n'est écrit", async () => {
    const e = await fehler(db.exec(anwendenSql({ erwartet: ["c1", "c2"] })));
    expect(e).toMatch(/n'est plus celui d'aujourd'hui/);
    expect(await aktiv("c1")).toBe(true);
    expect((await eins("select to_regclass('s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026') r")).r).toBeNull();
  });

  it("③ l'ensemble attendu : libres désactivées, protégées gardées, valeurs du KV, tout sauvegardé et journalisé", async () => {
    await db.exec(anwendenSql({ erwartet: ["c3", "c1", "c2"] }));
    expect(await aktiv("c1")).toBe(false);
    expect(await aktiv("c2")).toBe(true);
    expect(await aktiv("c3")).toBe(true);
    expect(await aktiv("im-register")).toBe(true);
    expect((await q("select source_key, aktiv from s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026"))).toEqual([{ source_key: "c1", aktiv: true }]);
    const j = await q("select ref_text, grund, akteur_name from public.event_log where quelle_key = 's0x_korrektur'");
    expect(j).toEqual([{ ref_text: "c1", grund: GRUND, akteur_name: "Deploy-Agent (Release 2, S0x)" }]);
    expect((await eins("select start_adresse from public.mitarbeiter where source_key = $1", [FICHE_START])).start_adresse).toBe("Neue Straße 1");
    expect(Number((await eins("select satz from public.lohn_stundensaetze where source_key = $1", [LOHNSATZ.source_key])).satz)).toBe(1);
    expect(await q("select tabelle, alt, neu from s0x_sicherung._backup_werte_20261026 order by tabelle")).toEqual([
      { tabelle: "lohn_stundensaetze", alt: "0.0000", neu: "1" },
      { tabelle: "mitarbeiter", alt: "Alte Straße 9", neu: "Neue Straße 1" }]);
  });

  it("④ une seconde exécution s'arrête : rien n'est écrit deux fois", async () => {
    // c1 n'est plus actif : l'ensemble a changé, le bloc s'arrête dès ①
    expect(await fehler(db.exec(anwendenSql({ erwartet: ["c1", "c2", "c3"] })))).toMatch(/n'est plus celui/);
    expect(await fehler(db.exec(anwendenSql({ erwartet: ["c2", "c3"] })))).toMatch(/sauvegarde existe déjà/);
    expect(Number((await eins("select count(*) n from public.event_log where quelle_key = 's0x_korrektur'")).n)).toBe(1);
  });

  it("⑤ le retour en arrière rend l'état d'avant", async () => {
    await db.exec(ROLLBACK_SQL);
    expect(await aktiv("c1")).toBe(true);
    expect((await eins("select start_adresse from public.mitarbeiter where source_key = $1", [FICHE_START])).start_adresse).toBe("Alte Straße 9");
    expect(Number((await eins("select satz from public.lohn_stundensaetze where source_key = $1", [LOHNSATZ.source_key])).satz)).toBe(0);
    expect((await eins("select to_regclass('s0x_sicherung._backup_werte_20261026') r")).r).toBeNull();
  });
});
