// ============================================================
//  RÉPARATION R4 (06.11.2026) — l'audit de suppression resté ouvert,
//  rapproché de kaskaden et du journal. LECTURE SEULE. L'outil ENTIER sur
//  PGlite (les requêtes tournent contre le vrai schéma). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R4_ABFRAGEN } from "../../scripts/reparatur/r4-loeschaudit.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r4Bericht } from "../lib/reparatur/r4Audit.js";

let db, dir;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const KID = "baustelle_geloescht:probe-ost";
const AUDIT = [
  { id: "bst-audit-1", baustelle: "Probe Ost", baustellen: ["Probe Ost"], wer: "Erfunden", kaskade: KID, tabellenOffen: false, wiederaufnahme: false, ts: "2026-10-26T10:00:00.000Z" },
  { id: "bst-audit-2", baustelle: "Probe Ost", baustellen: ["Probe Ost"], wer: "Erfunden", kaskade: KID, tabellenOffen: true, wiederaufnahme: true, wiederaufnahmeVersuche: 3, ts: "2026-10-27T08:10:00.000Z" },
];
const JOURNAL = [{ id: KID, art: "baustelle_geloescht", offen: false, versuche: 2, beendetAm: "2026-10-27T08:11:00.000Z" }];

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r4-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into public.app_state (key, value, version) values ('state:baustelle_delete_audit', $1, 4), ('state:kaskade_journal', $2, 9)", [JSON.stringify(AUDIT), JSON.stringify(JOURNAL)]);
  await roh(`insert into public.kaskaden (kaskade_id, art, offen, versuche, beendet_am, ziele) values
    ($1, 'baustelle_geloescht', false, 2, now(), '{probe ost}'),
    ('baustelle_geloescht:probe-alt', 'baustelle_geloescht', false, 1, now(), '{probe alt}'),
    ('baustelle_geloescht:probe-x', 'baustelle_geloescht', true, 1, null, '{probe x}')`, [KID]);
  await roh("insert into public.baustellen (name) values ('Probe West')");
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R4 · l'audit ouvert, lecture seule", { timeout: 600000 }, () => {
  it("le rapport pur : finie côté tables, ou non ; lignes kaskaden hors du journal", () => {
    const fertig = r4Bericht({ audit: AUDIT, journal: JOURNAL, kaskaden: [{ id: "k1", kaskade_id: KID, offen: false, versuche: 2 }], baustellen: [{ name: "Probe West", bloecke: 3 }] });
    expect(fertig.offen).toHaveLength(1);
    expect(fertig.offen[0]).toMatchObject({ id: "bst-audit-2", tabellenFertig: true, nochDa: [] });
    expect(fertig.offen[0].urteil).toMatch(/FINIE côté tables.*reprise de l'app après le hotfix/);
    const nicht = r4Bericht({ audit: AUDIT, journal: JOURNAL, kaskaden: [], baustellen: [{ name: "probe ost", bloecke: 2 }] });
    expect(nicht.offen[0]).toMatchObject({ tabellenFertig: false, nochDa: [{ name: "Probe Ost", bloecke: 2 }] });
    expect(nicht.offen[0].urteil).toMatch(/PAS finie.*Probe Ost \(2 bloc.*DÉCISION HUMAINE — re-supprimer à la main dans l'app, ou abandonner \(lot abandon\)/);
    expect(nicht.offen[0].urteil).not.toMatch(/la reprise la rejouera/);
    const leer = r4Bericht({ audit: AUDIT, journal: JOURNAL, kaskaden: [], baustellen: [{ name: "Probe Ost", bloecke: 0 }] });
    expect(leer.offen[0].urteil).toMatch(/0 bloc de plan.*aucun Kasten planifié : la reprise de l'app après le hotfix peut la finir/);
    const ohneName = r4Bericht({ audit: [{ id: "a", tabellenOffen: true, kaskade: KID }], journal: [], kaskaden: [], baustellen: [] });
    expect(ohneName.offen[0].tabellenFertig).toBe(false);
    expect(ohneName.offen[0].urteil).toMatch(/indécidable/);
  });

  it("--abfragen : lecture seule, et `wer` n'est jamais lu", async () => {
    const r = await jouer(["--abfragen"]);
    const f = JSON.parse(r.text.split("\n").slice(1).join("\n"));
    expect(Object.keys(f)).toEqual(Object.keys(R4_ABFRAGEN));
    for (const q of Object.values(f)) { expect(nurLesend(q), q).toBe(true); expect(q).not.toMatch(/\bwer\b/); }
  });

  it("sur la base : l'audit ouvert, le verdict, les 2 lignes kaskaden sans entrée au journal ; rien n'est écrit", async () => {
    const vorher = await roh("select key, version from public.app_state order by key");
    const journal = [];
    const r = await jouer(["--welt=staging"], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/AUDITS OUVERTS \(tabellenOffen\) : 1/);
    expect(r.text).toMatch(/bst-audit-2 · cascade baustelle_geloescht:probe-ost/);
    expect(r.text).toMatch(/⇒ la suppression est FINIE côté tables/);
    expect(r.text).toMatch(/SANS ENTRÉE AU JOURNAL \(state:kaskade_journal\) : 2/);
    expect(r.text).toMatch(/baustelle_geloescht:probe-alt ⇒ fermée en table, hors de la fenêtre/);
    expect(r.text).toMatch(/baustelle_geloescht:probe-x ⇒ OUVERTE en table et absente du journal/);
    expect(r.text).not.toMatch(/Erfunden/);
    expect(journal.every((q) => nurLesend(q))).toBe(true);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vorher);
    const noch = await (async () => { await db.exec("begin"); try { await roh("insert into public.baustellen (name) values ('Probe Ost')"); return await jouer(["--welt=staging"], { sqlTuer: sql }); } finally { await db.exec("rollback"); } })();
    expect(noch.text).toMatch(/⇒ la suppression n'est PAS finie côté tables : Probe Ost \(0 bloc/);
  });

  it("essai à blanc identique ; une requête absente est un refus ; --anwenden n'existe pas", async () => {
    const daten = {};
    for (const [k, q] of Object.entries(R4_ABFRAGEN)) daten[k] = await sql(null, q);
    const f = join(dir, "r4.json"); writeFileSync(f, JSON.stringify(daten));
    const a = await jouer(["--welt=staging", `--lesen-aus=${f}`]);
    const b = await jouer(["--welt=staging"], { sqlTuer: sql });
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(a.code).toBe(0);
    expect(plan(a.text)).toEqual(plan(b.text));
    const ohne = { ...daten }; delete ohne.journal;
    const g = join(dir, "r4-trou.json"); writeFileSync(g, JSON.stringify(ohne));
    expect((await jouer(["--welt=staging", `--lesen-aus=${g}`])).code).toBe(2);
    const w = await jouer(["--welt=staging", "--anwenden"], { sqlTuer: sql, freigabe: true });
    expect(w.code).toBe(2);
    expect(w.text).toMatch(/R4 ne fait que lire/);
  });
});
