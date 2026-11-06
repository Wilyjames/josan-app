// ============================================================
//  HYGIÈNE BASE · LE KIT DE POSE (scripts/v10/hygiene-base/pose/pose-hygiene.mjs),
//  2e version (relecture 33fc49d93), joué contre un monde PGlite qui ressemble
//  au staging : la chaîne SANS les cinq fichiers, les droits par défaut de la
//  plateforme (SUPABASE_STANDARDRECHTE), 030100 hors du registre, un bout de
//  storage, des clés file: et journal.
//   ④ / k11  fichier retouché (sha256) ou nom interdit : refus avant tout appel ;
//   ③        production refusée : sans registre du staging, s'il manque une version,
//            sans la marque --zweimal de CE manifeste, ou avec --zweimal ;
//   ① K1/k7  staging --zweimal SOUS TRAFIC (une présence, une pièce et un objet
//            neufs après chaque requête) : posées et inscrites en UNE requête
//            chacune, chaque fichier rejoué exactement une fois, la marque posée ;
//   ②        rejoué après les gestes 2 et 3 (copie, marquage) : tout est sauté, et
//            archiv non vide n'est pas un écart ;
//   ⑥        production après le staging : rien à poser, 030100 jamais inscrite ;
//   K4       la première pose de 150310 trouve une copie déjà remplie : écart ;
//   k5       une migration qui toucherait une clé file: existante : « VERSIONS POSÉES »
//            et le registre relu ;
//   k8       une variante qui ouvrirait speicher_befund_markieren à authenticated : arrêtée ;
//   k4       une variante qui inscrirait 030100 : arrêtée ;
//   k10      une inscription perdue : « absentes après la pose » ;
//   k12      un fichier qui ne fait pas la même chose au second passage : « diffère ».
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
import { MANIFEST, dateienLesen, poser, manifestHash, ZWEIMAL_PRAEFIX, STAGING_ZEUGE_SQL } from "../../../scripts/v10/hygiene-base/pose/pose-hygiene.mjs";

let db;
const roh = async (q) => { const r = await db.exec(q); return r.length ? r[r.length - 1].rows : []; };
const register = async () => (await db.query("select version from supabase_migrations.schema_migrations")).rows.map((r) => r.version);
const EIGENE = MANIFEST.map(([f]) => f);
const VERSIONEN = EIGENE.map((f) => f.slice(0, 14));
const zeuge = async () => ({ register: new Set(await register()), marke: (await db.query(STAGING_ZEUGE_SQL)).rows[0].marke });
let verkehr = 0;
const unterVerkehr = async (q) => {
  const r = await roh(q);
  if (/insert into supabase_migrations\.schema_migrations/.test(q) || /^select .*from public\.app_state/.test(q)) {
    verkehr += 1;
    await db.query("insert into public.app_state (key, value) values ($1, '{}'), ($2, 'NEU') on conflict do nothing", [`plan:praesenz:k1-${verkehr}`, `file:k1-${verkehr}`]);
    await db.query("insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', $1, '{\"size\":\"3\"}')", [`file:k1-${verkehr}`]);
  }
  return r;
};
const fake = (d, version, text) => ({ ...d, version, name: "faux", datei: version + "_faux.sql", text });
const aufraeumen = (sql) => db.exec(sql + "; delete from supabase_migrations.schema_migrations where name = 'faux';");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of migrationsListe().filter((x) => !EIGENE.includes(x))) {
    await spielen(db, f);
    await db.query("insert into supabase_migrations.schema_migrations (version, name) values ($1, $2) on conflict do nothing", [f.slice(0, 14), f.slice(15)]);
  }
  await db.query("delete from supabase_migrations.schema_migrations where version = '20261105030100'");   // comme la prod
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.objects (bucket_id text, name text, metadata jsonb, created_at timestamptz default now());
    insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', 'file:k1', '{"size":"4"}');
    insert into public.app_state (key, value) values ('state:eventlog_archiv_tag_2026-10-20', '[1]'), ('file:k1', 'AAAA'), ('file:k2', 'AAAA')
      on conflict (key) do update set value = excluded.value;`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("kit de pose · hygiène base (2e version)", () => {
  it("④ / k11 : fichier retouché ou nom interdit : refus avant tout appel", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hyg-"));
    for (const f of EIGENE) fs.copyFileSync(path.join("supabase/migrations", f), path.join(tmp, f));
    fs.appendFileSync(path.join(tmp, EIGENE[2]), "\n-- retouche\n");
    expect(() => dateienLesen(tmp)).toThrow(/sha256/);
    expect(() => dateienLesen(tmp, [["20261105030100_audit_e4_verlauf_am_begrenzt.sql", "0"]])).toThrow(/interdit/);
    expect(dateienLesen().map((d) => d.version)).toEqual(VERSIONEN);
  });

  it("③ production refusée sans témoin complet du staging", async () => {
    const dateien = dateienLesen();
    const alle = new Set(VERSIONEN);
    await expect(poser({ sql: roh, monde: "produktion", dateien })).rejects.toThrow(/staging non lu/);
    await expect(poser({ sql: roh, monde: "produktion", dateien, staging: { register: new Set(["20260912155000"]), marke: null } })).rejects.toThrow(/ne porte pas/);
    await expect(poser({ sql: roh, monde: "produktion", dateien, staging: { register: alle, marke: null } })).rejects.toThrow(/marque --zweimal/);
    await expect(poser({ sql: roh, monde: "produktion", dateien, staging: { register: alle, marke: ZWEIMAL_PRAEFIX + "autre-manifeste" } })).rejects.toThrow(/marque --zweimal/);
    await expect(poser({ sql: roh, monde: "produktion", dateien, zweimal: true, staging: { register: alle, marke: ZWEIMAL_PRAEFIX + manifestHash() } })).rejects.toThrow(/staging seulement/);
    expect(await register()).not.toContain("20261106150300");
  });

  it("① K1 + k7 : staging --zweimal SOUS TRAFIC — posées, inscrites en une requête, rejouées une fois, marque posée", async () => {
    const dateien = dateienLesen();
    const gesendet = [];
    const spion = async (q) => { gesendet.push(q); return unterVerkehr(q); };
    const b = await poser({ sql: spion, monde: "staging", dateien, zweimal: true });
    expect(b.gesetzt).toEqual(VERSIONEN);
    expect(verkehr).toBeGreaterThan(5);   // le trafic a bien eu lieu pendant la pose
    for (const d of dateien) {
      const mitRegister = gesendet.filter((q) => q.startsWith(d.text) && q.includes(`values ('${d.version}'`));
      expect(mitRegister, `${d.version} : fichier + inscription en UNE requête`).toHaveLength(1);
      expect(gesendet.filter((q) => q === d.text), `${d.version} : rejoué une fois`).toHaveLength(1);
    }
    expect(b.zweimalGespielt).toBe(dateien.length);
    expect(b.zweite.nachher).toEqual(b.erste.nachher);
    expect((await zeuge()).marke).toMatch(new RegExp("^" + ZWEIMAL_PRAEFIX + manifestHash()));
    expect(await register()).toEqual(expect.arrayContaining(VERSIONEN));
  });

  it("② rejoué après les gestes 2 et 3 : tout est sauté, archiv non vide n'est pas un écart", async () => {
    await roh("select public.eventlog_kv_tage_archivieren(true); select public.speicher_befund_markieren(true);");
    const b = await poser({ sql: roh, monde: "staging", dateien: dateienLesen() });
    expect(b.gesetzt).toEqual([]);
    expect(b.uebersprungen).toHaveLength(5);
    expect(b.erste.nachher.archiv_journal_n).toBeGreaterThan(0);
  });

  it("⑥ production après le staging : rien à poser, 030100 jamais inscrite", async () => {
    const b = await poser({ sql: roh, monde: "produktion", dateien: dateienLesen(), staging: await zeuge() });
    expect(b.gesetzt).toEqual([]);
    expect(await register()).not.toContain("20261105030100");
  });

  it("K4 : la première pose de 150310 exige une copie vide ; une copie déjà remplie est un écart", async () => {
    await db.query("delete from supabase_migrations.schema_migrations where version = '20261106150310'");
    const d = dateienLesen().filter((x) => x.version === "20261106150310");
    await expect(poser({ sql: roh, monde: "staging", dateien: d })).rejects.toThrow(/^VERSIONS POSÉES : 20261106150310 .*archiv_journal_n=1 \(attendu 0\)/);
    expect(await register()).toContain("20261106150310");
  });

  it("k5 : une migration qui toucherait une clé file: déjà là : « VERSIONS POSÉES », registre relu", async () => {
    const d = dateienLesen()[1];
    const f = fake(d, "20261106150395", "update public.app_state set value = 'BBBB' where key = 'file:k2';\n" + d.text);
    try {
      await expect(poser({ sql: roh, monde: "staging", dateien: [f] })).rejects.toThrow(/^VERSIONS POSÉES : 20261106150395 — registre relu — .*file:\/foto: présentes AVANT/);
      expect(await register()).toContain("20261106150395");
    } finally { await aufraeumen("update public.app_state set value = 'AAAA' where key = 'file:k2'"); }
  });

  it("k8 : une variante qui ouvrirait speicher_befund_markieren à authenticated est arrêtée", async () => {
    const d = dateienLesen()[3];
    const f = fake(d, "20261106150396", d.text + "\ngrant execute on function public.speicher_befund_markieren(boolean) to authenticated;");
    try {
      await expect(poser({ sql: roh, monde: "staging", dateien: [f] })).rejects.toThrow(/auth_speicher=true/);
    } finally { await aufraeumen("revoke execute on function public.speicher_befund_markieren(boolean) from authenticated"); }
  });

  it("k4 : une variante qui inscrirait 030100 est arrêtée", async () => {
    const d = dateienLesen()[1];
    const f = fake(d, "20261106150397", d.text + "\ninsert into supabase_migrations.schema_migrations (version, name) values ('20261105030100', 'faux');");
    try {
      await expect(poser({ sql: roh, monde: "staging", dateien: [f] })).rejects.toThrow(/version interdite/);
    } finally { await aufraeumen("select 1"); }
  });

  it("k10 : une inscription perdue en route : « absentes après la pose »", async () => {
    const d = dateienLesen()[1];
    const f = fake(d, "20261106150398", "select 1;");
    const verliert = (q) => roh(q.replace(/insert into supabase_migrations\.schema_migrations[^;]*;/, "select 1;"));
    try {
      await expect(poser({ sql: verliert, monde: "staging", dateien: [f] })).rejects.toThrow(/20261106150398 absentes après la pose/);
    } finally { await aufraeumen("select 1"); }
  });

  it("k12 : un fichier qui ne fait pas la même chose au second passage : « diffère »", async () => {
    const d = dateienLesen()[1];
    const text = `do $k12$ begin
      if to_regclass('public.hyg_k12') is null then create table public.hyg_k12 (x int);
      else create trigger hyg_k12_trg after update on public.app_state for each statement execute function public.eventlog_stand_nach_markierung();
      end if; end $k12$;`;
    const f = fake(d, "20261106150399", text);
    try {
      await expect(poser({ sql: roh, monde: "staging", dateien: [f], zweimal: true })).rejects.toThrow(/diffère après le second passage/);
    } finally { await aufraeumen("drop trigger if exists hyg_k12_trg on public.app_state; drop table if exists public.hyg_k12"); }
  });
});
