// ============================================================
//  F1 (29.10.2026, K3-KOLLISION-SPUR) — der Staging-Retest für
//  monatsabschluss TROCKEN : scripts/domaenen/retest-e.mjs (K3-DOMAENEN,
//  unverändert) mit `--dom monatsabschluss`, gegen PGlite (alle Migrationen,
//  16 echte Konten), damit der Deploy-Agent ein geprüftes Kommando fährt.
//   ① dual → tables → Rückweg kv : 16/16 grün, Parität 0, nichts geschrieben ;
//     wer nur die Part liest, bekommt sie (eigen), ohne Beträge je Person ;
//     die Ausgabe trägt keine Namen und keine Beträge ;
//   ② Mutationsprobe : eine verfälschte Zeile → tables ROT genau für master,
//     chefin, lohn, Parität ROT ; form_fuellen heilt → grün.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { retest, ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { F1_KEY, F1_WERTE, BETRAG_MARKEN } from "./_f1-werte.js";

const DOM = "monatsabschluss";
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000000f2${String(i + 1).padStart(3, "0")}`]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const lesenSql = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const weltFuer = async (rolle) => ({
  kvLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select key, value, version from public.app_state where key = any($1::text[])", [keys]))).map((z) => [z.key, z])),
  tuerLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select * from public.kv_tabellen_lesen($1::text[])", [keys]))).map((z) => [z.key, z])),
  eigenLesen: async (key) => (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r,
  schluesselMitPraefix: async (p) => (await als(rolle, () => q("select key from public.app_state where key like $1 || '%'", [p]))).map((z) => z.key),
});
const abdruck = async () => ({
  kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
  t: await q(`select (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.monatsabschluss_kv_eintraege t) f,
                     (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.monatsabschluesse t) m`),
  cfg: await q("select key, value from public.app_config order by key"),
});
const modus = (m) => setze("read_from", m === "kv" ? {} : { ["kvs:" + DOM]: m });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f1-rt')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f1rt.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f1-rt', 'Rolle Probe')", [SUB[r], r + "@f1rt.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f1rt.test", r]);
  }
  await setze("kv_spiegel", { [DOM]: "an" });
  await q("insert into public.app_state (key, value, version) values ($1, $2, 501)", [F1_KEY, JSON.stringify(F1_WERTE[1])]);
  await q("select public.kv_lese_paritaet($1, true)", [DOM]);   // lese-schalter form
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("F1 · retest-e.mjs --dom monatsabschluss trocken (PGlite, 16 Rollen)", () => {
  it("① dual → tables → Rückweg kv : grün, Parität 0, nichts geschrieben, nichts ausgegeben", async () => {
    const logs = [];
    for (const m of ["dual", "tables", "kv"]) {
      await modus(m);
      const vorher = await abdruck();
      const aus = await retest({ weltFuer, modus: m, domaenen: [DOM], lesenSql, log: (t) => logs.push(t) });
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.zusammenfassung, m).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0, paritaetGruen: true });
      const z = (r) => aus.rollen.find((x) => x.rolle === r).domaenen[DOM];
      for (const r of ["master", "chefin", "lohn"]) expect(z(r), `${m}/${r}`).toMatchObject({ schluessel: 1, gleich: 1 });
      expect(z("teamleiter"), `${m}/teamleiter Part`).toMatchObject({ gleich: 0, eigen: 1 });
      expect(await abdruck(), `${m} : der Retest schreibt nichts`).toEqual(vorher);
    }
    const text = logs.join("\n");
    for (const verboten of ["Bärbel", "Çelik", "Jürgen", ...BETRAG_MARKEN, "@f1rt.test"]) expect(text, verboten).not.toContain(verboten);
  });

  it("② Mutationsprobe : verfälschte Zeile → genau master, chefin, lohn rot, Parität rot ; form_fuellen heilt", async () => {
    await modus("tables");
    await q(`update public.monatsabschluss_kv_eintraege set daten = jsonb_set(daten, '{status}', '"offen"') where eintrag_id = '2026-10'`);
    const rot = await retest({ weltFuer, modus: "tables", domaenen: [DOM], lesenSql });
    expect(rot.gruen).toBe(false);
    expect(rot.rollen.filter((r) => !r.gruen).map((r) => r.rolle).sort()).toEqual(["chefin", "lohn", "master"]);
    expect(rot.paritaet.find((p) => p.dom === DOM).gruen).toBe(false);
    await q("select public.kvs_monatsabschluss_form_fuellen()");
    expect((await retest({ weltFuer, modus: "tables", domaenen: [DOM], lesenSql })).gruen).toBe(true);
    await modus("kv");
  });
});
