// ============================================================
//  AUDIT 05.11.2026 · LOT E4 — G6-036 et G6-022, décidés OUI par le
//  propriétaire (05.11.2026), migrations actives :
//   G6-036 (20261105030300) : app_config, liste blanche pour les sessions
//     non Dispo — le MA et un compte sans profil ne lisent plus que les
//     quatre clés que backendFlag.js demande ; la Dispo lit tout ; la lecture
//     du client (mêmes quatre clés) rend la même chose qu'avant ;
//   G6-022 (20261105030400) : la publication garde exactement les tables que
//     le client écoute ; tabellen_rt n'est plus importé par aucun fichier client.
//  Les anciens fichiers de supabase/vorschlaege/ restent comme renvoi. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const MIGD = path.join(process.cwd(), "supabase", "migrations");
const G036 = "20261105030300_audit_e4_g6_036_app_config_weissliste.sql";
const G022 = "20261105030400_audit_e4_g6_022_realtime_publikation.sql";
const U = { dispo: "00000000-0000-4000-8000-0000000e4201", ma: "00000000-0000-4000-8000-0000000e4202", ohne: "00000000-0000-4000-8000-0000000e4203" };
const VIER = ["kollision_spur", "kv_spiegel", "read_from", "schreib_quittung"];
async function als(sub, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return await fn();
  } finally { await db.exec("rollback"); }
}
const schluessel = (sub) => als(sub, async () => (await q("select key from public.app_config order by key")).map((r) => r.key));
const clientLesung = (sub) => als(sub, async () => q("select key, value from public.app_config where key = any($1) order by key", [VIER]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [w, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, w + "@e4v.test"]);
    if (w === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Probe Anna')", [id, w + "@e4v.test"]);
    else if (w === "dispo") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, w + "@e4v.test"]);
  }
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e22_14'");
  for (const [k, v] of [["marge_ziel", "25"], ["zuschlaege", '[{"art":"nacht","prozent":25}]'], ["kollision_spur", '"ein"'], ["schreib_quittung", '"ein"']]) {
    await q("insert into public.app_config (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [k, v]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

async function ohnePolicy(fn) {
  // l'état d'AVANT (la policy retirée dans une transaction annulée) : la référence du constat
  await db.exec("begin");
  try {
    await db.exec("drop policy audit_e4_app_config_weissliste on public.app_config");
    const r = {};
    for (const [w, id] of Object.entries(U)) {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      r[w] = (await q("select key from public.app_config order by key")).map((x) => x.key);
      r[w + "_lesung"] = await q("select key, value from public.app_config where key = any($1) order by key", [VIER]);
      await db.exec("reset role");
    }
    return fn(r);
  } finally { await db.exec("rollback"); }
}

describe("LOT E4 · G6-036 et G6-022 (actives)", () => {
  it("les deux migrations sont actives ; les vorschlaege renvoient vers elles", () => {
    const mig = fs.readdirSync(MIGD);
    expect(mig).toContain(G036);
    expect(mig).toContain(G022);
    const v = path.join(process.cwd(), "supabase", "vorschlaege");
    expect(fs.readFileSync(path.join(v, G036), "utf8")).toContain("supabase/migrations/" + G036);
    expect(fs.readFileSync(path.join(v, "20261104030500_audit_g6_realtime_ohne_tabellen_rt.sql"), "utf8")).toContain("supabase/migrations/" + G022);
  });

  it("G6-036 · app_config : MA et sans profil n'ont plus que les quatre, Dispo tout, lecture client identique", async () => {
    const vorher = await ohnePolicy((r) => r);
    expect(vorher.ma).toContain("marge_ziel");   // le constat : avant, le MA lisait tout
    const nachher = { dispo: await schluessel(U.dispo), ma: await schluessel(U.ma), ohne: await schluessel(U.ohne) };
    expect(nachher.dispo).toEqual(vorher.dispo);
    for (const w of ["ma", "ohne"]) {
      expect(nachher[w], w).toEqual(vorher[w].filter((k) => VIER.includes(k)));
      expect(nachher[w], w).not.toContain("marge_ziel");
      expect(nachher[w], w).not.toContain("zuschlaege");
    }
    const verloren = vorher.ma.filter((k) => !nachher.ma.includes(k));
    process.stdout.write(`G6-036 : MA verliert ${verloren.length} Schlüssel (${verloren.join(", ")})\n`);
    // backendFlag.js:62 — les mêmes quatre lignes qu'avant, pour le MA et la Dispo
    expect(await clientLesung(U.ma)).toEqual(vorher.ma_lesung);
    expect(await clientLesung(U.dispo)).toEqual(vorher.dispo_lesung);
    // la Dispo écrit toujours (Fuhrpark/Lohn : upsert)
    await als(U.dispo, () => q("insert into public.app_config (key, value) values ('lohn_konfig', '{}'::jsonb) on conflict (key) do update set value = excluded.value"));
    // rejouable
    await spielen(db, G036);
    expect(await schluessel(U.ma)).toEqual(nachher.ma);
  });

  it("G6-022 · publication : seulement ce que le client écoute ; tabellen_rt n'est plus importé", async () => {
    const src = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); } else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) dateien.push(p);
    } };
    lauf(src);
    const abos = new Set();
    let importiert = 0;
    for (const f of dateien) {
      const t = fs.readFileSync(f, "utf8");
      for (const m of t.matchAll(/postgres_changes"\s*,\s*\{[^}]*table:\s*"([a-z_]+)"/g)) abos.add(m[1]);
      if (!/realtimeTabellen\.js$/.test(f) && /realtimeTabellen\.js["']/.test(t.replace(/\/\/[^\n]*/g, ""))) importiert++;
    }
    expect([...abos].sort()).toEqual(["app_state_signal", "role_permissions"]);
    expect(importiert).toBe(0);
    const KARTE = ["notifications", "konversationen", "konversation_teilnehmer", "nachrichten", "schichten", "zuweisungen",
      "kraftstoff_anfragen", "kraftstoff_transaktionen", "tankbelege", "fahrzeuge", "fahrzeug_zuordnungen"];
    const hat = (await q("select count(*)::int n from pg_publication where pubname = 'supabase_realtime'"))[0].n;
    expect(hat).toBe(1);
    // l'état de Prod (les 13) rejoué, puis la migration : il reste les deux écoutées
    for (const t of ["app_state_signal", "role_permissions", ...KARTE]) {
      const drin = (await q("select count(*)::int n from pg_publication_tables where pubname = 'supabase_realtime' and tablename = $1", [t]))[0].n;
      if (!drin && (await q("select to_regclass($1) r", ["public." + t]))[0].r) await db.exec(`alter publication supabase_realtime add table public.${t}`);
    }
    await spielen(db, G022);
    const rest = (await q("select tablename from pg_publication_tables where pubname = 'supabase_realtime' order by 1")).map((r) => r.tablename);
    expect(rest).toEqual(["app_state_signal", "role_permissions"]);
    await spielen(db, G022);   // rejouable
    expect((await q("select count(*)::int n from pg_publication_tables where pubname = 'supabase_realtime'"))[0].n).toBe(2);
  });
});
