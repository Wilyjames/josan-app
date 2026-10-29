// ============================================================
//  K3-DOMAENEN (29.10.2026) — scripts/domaenen/retest-e.mjs TROCKEN :
//  derselbe Ablauf wie auf Staging, gegen PGlite (alle Migrationen,
//  16 echte Konten), damit der Deploy-Agent ein geprüftes Skript fährt.
//   ① dual → tables → Rückweg kv : 16/16 grün, Parität 0, EXIT-Logik grün ;
//   ② Mutationsprobe : eine verfälschte Tabellenzeile macht tables ROT
//     (Rollen mit Leserecht) und die Parität ROT — sonst prüfte es nichts ;
//   ③ der Retest schreibt nichts (app_state, Tabellen, app_config gleich) ;
//   ④ Ausgabe ohne Wert und ohne Wochen-Schlüssel ;
//   ⑤ Erlaubnisliste : Prod und fremde Refs → EXIT 2, ohne Netz.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { retest, refErlaubt, ROLLEN, E_DOMAENEN, STAGING } from "../../../scripts/domaenen/retest-e.mjs";
import { E_WERTE } from "./_e-werte.js";

const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000006${String(i + 1).padStart(5, "0")}`]));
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
// die Welt einer Rolle : dieselben Aufrufe wie weltSupabase, unter der RLS der Rolle
const weltFuer = async (rolle) => ({
  kvLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select key, value, version from public.app_state where key = any($1::text[])", [keys]))).map((z) => [z.key, z])),
  tuerLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select * from public.kv_tabellen_lesen($1::text[])", [keys]))).map((z) => [z.key, z])),
  eigenLesen: async (key) => (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r,
  schluesselMitPraefix: async (p) => (await als(rolle, () => q("select key from public.app_state where key like $1 || '%'", [p]))).map((z) => z.key),
});
const abdruck = async () => ({
  kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
  t: await q(`select (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.lohnsatz_kv_eintraege t) l,
                     (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.dossiers t) d,
                     (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.plan_praesenz t) p`),
  cfg: await q("select key, value from public.app_config order by key"),
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'e-rt')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@ert.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'e-rt', 'Rolle Probe')", [SUB[r], r + "@ert.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@ert.test", r]);
  }
  await setze("kv_spiegel", { dossiers: "an", praesenz: "an", lohnsaetze: "an" });
  let v = 100;
  // je Domäne der Stand nach „ändern“ ; praesenz : beide Wochen (die erste am Ende leer)
  for (const d of E_DOMAENEN) for (const { key, wert } of (d === "praesenz" ? E_WERTE[d] : E_WERTE[d].slice(0, 2))) {
    v += 1;
    await q(`insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]);
  }
  for (const d of E_DOMAENEN) await q("select public.kv_lese_paritaet($1, true)", [d]);   // lese-schalter form
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const alle = (m) => setze("read_from", m === "kv" ? {} : Object.fromEntries(E_DOMAENEN.map((d) => ["kvs:" + d, m])));

describe("K3-DOMAENEN · retest-e.mjs trocken (PGlite, 16 Rollen)", () => {
  it("① ③ ④ dual → tables → Rückweg kv : grün, Parität 0, nichts geschrieben, nichts ausgegeben", async () => {
    const logs = [];
    for (const m of ["dual", "tables", "kv"]) {
      await alle(m);
      const vorher = await abdruck();
      const aus = await retest({ weltFuer, modus: m, lesenSql, log: (t) => logs.push(t) });
      expect(aus.befunde, m).toBeUndefined();
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.zusammenfassung, m).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0, paritaetGruen: true });
      expect(aus.gruen, m).toBe(true);
      // jede Rolle hat jede Domäne gesehen ; lohnsaetze : verweigert für Rollen ohne Leserecht
      const lohn = aus.rollen.find((r) => r.rolle === "lohn").domaenen.lohnsaetze;
      const ma = aus.rollen.find((r) => r.rolle === "mitarbeiter").domaenen.lohnsaetze;
      expect(lohn).toMatchObject({ schluessel: 1, gleich: 1 });
      expect(ma.gleich).toBe(0);
      expect(aus.rollen.find((r) => r.rolle === "master").domaenen.praesenz).toMatchObject({ schluessel: 2, gleich: 2 });
      expect(await abdruck(), `${m} : der Retest schreibt nichts`).toEqual(vorher);
    }
    const text = logs.join("\n");
    for (const verboten of ["26.10-01.11", "02.11-08.11", "Bärbel", "Baustelle Süd", "15.1234", "@ert.test"]) expect(text, verboten).not.toContain(verboten);
  });

  it("② Mutationsprobe : eine verfälschte Zeile → tables ROT, Parität ROT ; repariert → grün", async () => {
    await alle("tables");
    await q(`update public.lohnsatz_kv_eintraege set daten = jsonb_set(daten, '{std}', '99') where teil = 'loehne' and eintrag_id = 'm1'`);
    const rot = await retest({ weltFuer, modus: "tables", lesenSql });
    expect(rot.gruen).toBe(false);
    const roteRollen = rot.rollen.filter((r) => !r.gruen).map((r) => r.rolle).sort();
    expect(roteRollen).toEqual(["chefin", "lohn", "master"]);   // genau die Rollen, die state:lohnsaetze lesen
    expect(rot.paritaet.find((p) => p.dom === "lohnsaetze").gruen).toBe(false);
    // heilen wie im Betrieb : kvs_lohnsaetze_form_fuellen (nur service_role) bzw. die nächste Schreibung
    await q("select public.kvs_lohnsaetze_form_fuellen()");
    const gruen = await retest({ weltFuer, modus: "tables", lesenSql });
    expect(gruen.gruen).toBe(true);
  });

  it("⑤ Erlaubnisliste : nur Staging ; Prod und fremde Refs → EXIT 2 ohne Netz", () => {
    expect(refErlaubt(STAGING)).toBe(true);
    for (const ref of ["uvtruhrykxkvjutbzkup", "", "irgendwas"]) {
      expect(refErlaubt(ref), ref).toBe(false);
      const r = spawnSync(process.execPath, ["scripts/domaenen/retest-e.mjs", "--ref", ref || "x", "--modus", "kv"], { encoding: "utf8", env: { PATH: process.env.PATH } });
      expect(r.status, ref).toBe(2);
    }
    const ohneModus = spawnSync(process.execPath, ["scripts/domaenen/retest-e.mjs", "--ref", STAGING], { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(ohneModus.status).toBe(2);
    const src = fs.readFileSync("scripts/domaenen/retest-e.mjs", "utf8");
    expect(src).not.toContain("uvtruhrykxkvjutbzkup");
    expect(src).not.toMatch(/\.from\("[a-z_]+"\)[^;]*\.(insert|update|upsert|delete)\(/);   // kein Schreiben über REST
    expect(src).not.toMatch(/rpc\("[a-z_]*(setzen|schreiben|schalten|angleichen|fuellen)/);
  });
});
