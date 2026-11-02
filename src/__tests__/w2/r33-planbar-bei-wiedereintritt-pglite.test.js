// ============================================================
//  r33 · Etappe 3 — Befund aus der Produktion (Koordination) : nach der
//  Zusammenführung der Dublette rbz4cl6 stand die Ziel-Fiche (vorher
//  ausgetreten : aktiv = false, planbar = false) wieder auf aktiv = true —
//  planbar blieb false, obwohl kein Dokument sperrte.
//  Migration 20261029130100 : der Übergang aktiv false → true rechnet planbar
//  mit mitarbeiter_planbar_setzen neu — für den Merge UND jeden anderen Weg.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as Z from "../../../supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const setKv = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 7)
                           on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(v)]);
const ma = (sk) => eins("select id, aktiv, planbar from public.mitarbeiter where source_key = $1", [sk]);
const ZIEL = "probe-ziel-slug";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("alter table auth.users add column if not exists last_sign_in_at timestamptz");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("planbar folgt dem Wiedereintritt", () => {
  it("Merge der Dublette : die ausgetretene Ziel-Fiche wird aktiv UND planbar (kein Dokument sperrt)", async () => {
    await q(`insert into public.mitarbeiter (name, source_key, aktiv, planbar, funktionen) values
             ('Probe Doppel', $1, false, false, '{"250 BAE"}'), ('Probe  doppel', 'rbz4cl6', true, true, '{"200 HELFER","250 BAE"}')`, [ZIEL]);
    await setKv("app:stammdaten", { mitarbeiter: [{ id: ZIEL, name: "Probe Doppel", funktionen: ["250 BAE"] }], austritte: {} });
    const l = (await eins(Z.trockenSql())).lage;
    await db.exec(Z.anwendenSql({ erwartet: l.kv_schluessel }));
    expect(await ma(ZIEL)).toMatchObject({ aktiv: true, planbar: true });
  });

  it("mit einem sperrenden Dokument bleibt planbar = false", async () => {
    await q(`insert into public.mitarbeiter (name, source_key, aktiv, planbar, funktionen) values
             ('Probe Gesperrt', 'probe-gesperrt', false, false, '{"250 BAE"}')`);
    const t = await eins(`insert into public.dokument_typen (name, kategorie, pflicht, aktiv)
                          values ('Probe Pflicht', 'schein', true, true) returning id`);
    const m = await ma("probe-gesperrt");
    await q(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, status)
             values ($1, $2, current_date - 10, 'abgelaufen')`, [m.id, t.id]);
    await q("update public.mitarbeiter set aktiv = true where id = $1", [m.id]);
    expect(await ma("probe-gesperrt")).toMatchObject({ aktiv: true, planbar: false });
  });

  it("jeder Wiedereintritt (nicht nur der Merge) — und ein Austritt bleibt wie er war", async () => {
    await q(`insert into public.mitarbeiter (name, source_key, aktiv, planbar, funktionen) values
             ('Probe Zurueck', 'probe-zurueck', false, false, '{}')`);
    const m = await ma("probe-zurueck");
    await q("update public.mitarbeiter set aktiv = true where id = $1", [m.id]);
    expect(await ma("probe-zurueck")).toMatchObject({ aktiv: true, planbar: true });
    await q("update public.mitarbeiter set aktiv = false where id = $1", [m.id]);
    expect(await ma("probe-zurueck"), "ein Austritt rechnet hier nichts — das tut sd_austritt_ablegen")
      .toMatchObject({ aktiv: false, planbar: true });
  });

  it("der Trigger ist intern : kein authenticated darf die Funktion rufen", async () => {
    const r = await eins(`select has_function_privilege('authenticated', 'public.mitarbeiter_planbar_bei_wiedereintritt()', 'execute') as darf`);
    expect(r.darf).toBe(false);
  });
});
