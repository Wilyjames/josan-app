// ============================================================
//  HYGIÈNE BASE · LE KIT DE POSE (scripts/v10/hygiene-base/pose/pose-hygiene.mjs)
//  joué contre un monde PGlite qui ressemble au staging : la chaîne SANS les
//  quatre fichiers, les droits par défaut de la plateforme
//  (SUPABASE_STANDARDRECHTE), un bout de storage, des clés file: et journal.
//   ① staging --zweimal : quatre posées, inscrites ; contrôles verts ; second passage identique ;
//   ② rejoué : tout est sauté ;
//   ③ production refusée sans le registre du staging, ou s'il en manque une ;
//   ④ un fichier modifié (sha256) : rien n'est posé ;
//   ⑤ une migration qui toucherait app_state est ARRÊTÉE par les empreintes ;
//   ⑥ 20261105030100 n'apparaît jamais au registre par ce kit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_STANDARDRECHTE } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST, dateienLesen, poser } from "../../../scripts/v10/hygiene-base/pose/pose-hygiene.mjs";

let db;
const sql = async (q) => { const r = await db.exec(q); return r.length ? r[r.length - 1].rows : []; };
const register = async () => (await db.query("select version from supabase_migrations.schema_migrations")).rows.map((r) => r.version);
const EIGENE = MANIFEST.map(([f]) => f);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of migrationsListe().filter((x) => !EIGENE.includes(x))) {
    await spielen(db, f);
    await db.query("insert into supabase_migrations.schema_migrations (version, name) values ($1, $2) on conflict do nothing", [f.slice(0, 14), f.slice(15)]);
  }
  await db.query("delete from supabase_migrations.schema_migrations where version = '20261105030100'");   // comme la prod : tenue hors registre
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (bucket_id text, name text, metadata jsonb, created_at timestamptz default now());
    insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', 'file:k1', '{"size":"4"}');
    insert into public.app_state (key, value) values ('state:eventlog_archiv_tag_2026-10-20', '[1]'), ('file:k1', 'AAAA'), ('file:k2', 'AAAA')
      on conflict (key) do update set value = excluded.value;`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("kit de pose · hygiène base", () => {
  it("④ un fichier modifié : refus avant tout appel", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hyg-"));
    for (const f of EIGENE) fs.copyFileSync(path.join("supabase/migrations", f), path.join(tmp, f));
    fs.appendFileSync(path.join(tmp, EIGENE[2]), "\n-- retouche\n");
    expect(() => dateienLesen(tmp)).toThrow(/sha256/);
    expect(dateienLesen().map((d) => d.version)).toEqual(["20260912155000", "20261106150300", "20261106150310", "20261106150320"]);
  });

  it("③ production refusée sans le témoin du staging", async () => {
    const dateien = dateienLesen();
    await expect(poser({ sql, monde: "produktion", dateien })).rejects.toThrow(/staging non lu/);
    await expect(poser({ sql, monde: "produktion", dateien, stagingRegister: new Set(["20260912155000"]) })).rejects.toThrow(/ne porte pas/);
    await expect(poser({ sql, monde: "produktion", dateien, zweimal: true, stagingRegister: new Set() })).rejects.toThrow(/staging seulement/);
    expect(await register()).not.toContain("20261106150300");
  });

  it("① staging --zweimal : posées, inscrites, contrôles verts, second passage identique", async () => {
    const journal = [];
    const b = await poser({ sql, monde: "staging", dateien: dateienLesen(), zweimal: true, log: (m) => journal.push(m) });
    expect(b.gesetzt).toEqual(["20260912155000", "20261106150300", "20261106150310", "20261106150320"]);
    expect(b.erste.trocken.journal).toMatchObject({ angewendet: false, kv_schluessel: 1, kopiert: 0 });
    expect(b.erste.trocken.speicher.motive).toMatchObject({ doublon: { anzahl: 1 } });
    expect(b.zweite.nachher).toEqual(b.erste.nachher);
    expect(await register()).toEqual(expect.arrayContaining(b.gesetzt));
    expect(journal.join("\n")).not.toMatch(/sbp_|Bearer/);
  });

  it("② rejoué : tout est sauté", async () => {
    const b = await poser({ sql, monde: "staging", dateien: dateienLesen() });
    expect(b.gesetzt).toEqual([]);
    expect(b.uebersprungen).toHaveLength(4);
  });

  it("⑥ production après le staging : rien à poser ici (même monde), 030100 jamais inscrite", async () => {
    const b = await poser({ sql, monde: "produktion", dateien: dateienLesen(), stagingRegister: new Set(await register()) });
    expect(b.gesetzt).toEqual([]);
    expect(await register()).not.toContain("20261105030100");
  });

  it("⑤ une migration qui toucherait app_state est arrêtée", async () => {
    const echt = dateienLesen();
    const faux = echt.map((d, i) => ({ ...d, version: d.version.slice(0, 12) + "9" + i, name: "faux",
      text: (i === 1 ? "update public.app_state set value = 'BBBB' where key = 'file:k2';\n" : "") + d.text }));
    try {
      await expect(poser({ sql, monde: "staging", dateien: faux })).rejects.toThrow(/a BOUGÉ/);
    } finally {
      await db.exec("update public.app_state set value = 'AAAA' where key = 'file:k2'; delete from supabase_migrations.schema_migrations where name = 'faux';");
    }
  });
});
