// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-002 — LA GARDE DE COLONNES DES TABLES DU
//  PLAN (migration 20261104030000_audit_g6_plan_tabellen_spaltenwache.sql).
//
//  Preuve Staging (scratchpad/g6-tools/probe3.mjs) : kraftstoff, fuhrpark,
//  materialwirtschaft, ln_manager modifient schicht_zeilen.abgerechnet_name
//  par REST (rows = 1) ; kraftstoff supprime une wochen_bestaetigung.
//
//  Ce banc joue TOUTES les migrations, puis, pour CHACUN des 17 rôles v2
//  (enum public.rolle), en session authenticated réelle (claims sub +
//  user_role, comme le jeton du hook), chaque geste dans une transaction
//  annulée :
//   A  update schicht_zeilen.abgerechnet_name   (l'argent : à qui on paie)
//   B  update schicht_zeilen.mit_auto           (le geste « une colonne » de kraftstoff)
//   C  delete wochen_bestaetigungen (d'un autre)
//   D  update plan_bloecke.adresse
//   E  insert bestaetigung_erinnerungen
//   F  update schichten.datum                   (garde existante, inchangée)
//   G  le MA confirme SA semaine (wochen_bestaetigungen, propre nom)
//   H  une RPC SECURITY DEFINER (comme plan_woche_schreiben) écrit
//      schicht_zeilen pour kraftstoff : passe (la garde ne juge que le REST).
//  Résultat attendu : les quatre planificateurs (plan.anlegen) gardent tout ;
//  les quatre « une colonne » ne gardent que leur famille ; les autres
//  restent arrêtés par la RLS (0 ligne), comme avant. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ROLLEN = ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzplaner", "einsatzleiter", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "materialwirtschaft", "ln_manager", "mitarbeiter", "unterkunft",
  "fahrgemeinschaft", "projektmanager", "qualitaetsmanagement"];
const PLANER = ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter"];
const EINE_SPALTE = ["kraftstoff", "fuhrpark", "materialwirtschaft", "ln_manager"];
const uid = (i) => `00000000-0000-4000-8000-0000000a6${String(i).padStart(3, "0")}`;
let ZEILE, WB, BLOCK, SCHICHT, WOCHE;

/** Ein Geste als Rolle, in einer annullierten Transaktion : "ok" | "0" | "rls" | "42501" | Text. */
async function geste(rolle, sql) {
  const i = ROLLEN.indexOf(rolle);
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: uid(i), role: "authenticated", user_role: rolle })]);
    await db.exec("set local role authenticated");
    const r = await db.query(sql);
    return r.affectedRows > 0 ? "ok" : "0";
  } catch (e) {
    // la RLS lève aussi 42501 : on la nomme à part, pour distinguer « la RLS » de « la garde »
    if (/row-level security/.test(String(e.message))) return "rls";
    return e.code === "42501" ? "42501" : String(e.message).split("\n")[0];
  } finally { await db.exec("rollback"); }
}
const erwartet = (fn) => Object.fromEntries(ROLLEN.map((r) => [r, fn(r)]));
async function ergebnis(sql) {
  const aus = {};
  for (const r of ROLLEN) aus[r] = await geste(r, sql);
  return aus;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}@g6.test`]);
    if (r === "mitarbeiter") {
      await q(`insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', 'g6-ma', true)`, [uid(i), `${r}@g6.test`]);
    } else {
      await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, $2, 'disposition', $3::public.rolle, true)`, [uid(i), `${r}@g6.test`, r]);
    }
  }
  const ma = (await q(`insert into public.mitarbeiter (source_key, name) values ('g6-ma', 'Probe Eigen') returning id`))[0].id;
  await q(`update public.profiles set mitarbeiter_uuid = $1 where mitarbeiter_id = 'g6-ma'`, [ma]);
  const bst = (await q(`insert into public.baustellen (source_key, name) values ('bst:g6', 'G6 Gleis') returning id`))[0].id;
  WOCHE = (await q(`insert into public.plan_wochen (tag, monday, source_key) values ('g6kw', '2026-11-02', 'plan:week:g6kw') returning id`))[0].id;
  BLOCK = (await q(`insert into public.plan_bloecke (woche_id, block_index, baustelle_id, source_key) values ($1, 0, $2, 'plan:g6kw:b0') returning id`, [WOCHE, bst]))[0].id;
  SCHICHT = (await q(`insert into public.schichten (source_key, baustelle_id, datum, status) values ('plan:g6kw:b0:t0', $1, '2026-11-02', 'geplant') returning id`, [bst]))[0].id;
  ZEILE = (await q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, abgerechnet_name, mit_auto)
                    values ($1, 0, 'SIPO', 'Probe Anna', 'Probe Anna', false) returning id`, [SCHICHT]))[0].id;
  WB = (await q(`insert into public.wochen_bestaetigungen (woche_id, woche_tag, namens_schluessel, name)
                 values ($1, 'g6kw', 'probe anna', 'Probe Anna') returning id`, [WOCHE]))[0].id;
  // H : une RPC SECURITY DEFINER, comme celles de l'app.
  await q(`create function public.g6_probe_rpc(p uuid) returns int language sql security definer set search_path = public as
           $$ with u as (update public.schicht_zeilen set abgerechnet_name = 'Per RPC' where id = p returning 1) select count(*)::int from u $$`);
  await q(`grant execute on function public.g6_probe_rpc(uuid) to authenticated`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-002 · 17 rôles × les gestes du plan", () => {
  it("A abgerechnet_name : planificateurs oui ; les quatre « une colonne » 42501 ; les autres 0 (RLS)", async () => {
    expect(await ergebnis(`update public.schicht_zeilen set abgerechnet_name = 'Fremd' where id = '${ZEILE}'`))
      .toEqual(erwartet((r) => (PLANER.includes(r) ? "ok" : EINE_SPALTE.includes(r) ? "42501" : "0")));
  });
  it("B mit_auto : kraftstoff garde son geste (famille mit_auto) ; fuhrpark/material/ln 42501", async () => {
    expect(await ergebnis(`update public.schicht_zeilen set mit_auto = true where id = '${ZEILE}'`))
      .toEqual(erwartet((r) => (PLANER.includes(r) || r === "kraftstoff" ? "ok" : EINE_SPALTE.includes(r) ? "42501" : "0")));
  });
  it("C supprimer la Wochenbestätigung d'un autre : planificateurs oui ; « une colonne » 42501", async () => {
    expect(await ergebnis(`delete from public.wochen_bestaetigungen where id = '${WB}'`))
      .toEqual(erwartet((r) => (PLANER.includes(r) ? "ok" : EINE_SPALTE.includes(r) ? "42501" : "0")));
  });
  it("D plan_bloecke.adresse : planificateurs oui ; « une colonne » 42501", async () => {
    expect(await ergebnis(`update public.plan_bloecke set adresse = 'Neu' where id = '${BLOCK}'`))
      .toEqual(erwartet((r) => (PLANER.includes(r) ? "ok" : EINE_SPALTE.includes(r) ? "42501" : "0")));
  });
  it("E insert bestaetigung_erinnerungen : planificateurs oui ; « une colonne » 42501 ; autres RLS", async () => {
    const r = await ergebnis(`insert into public.bestaetigung_erinnerungen (woche_id, woche_tag, namens_schluessel, name, erinnert_am)
      values ('${WOCHE}', 'g6kw', 'probe anna', 'Probe Anna', now())`);
    for (const x of PLANER) expect(r[x], x).toBe("ok");
    for (const x of EINE_SPALTE) expect(r[x], x).toBe("42501");
    for (const x of ROLLEN.filter((y) => !PLANER.includes(y) && !EINE_SPALTE.includes(y))) expect(r[x], x).toBe("rls");
  });
  it("F schichten.datum : la garde existante ne change pas (planificateurs oui, « une colonne » 42501)", async () => {
    const r = await ergebnis(`update public.schichten set datum = '2026-11-03' where id = '${SCHICHT}'`);
    for (const x of PLANER) expect(r[x], x).toBe("ok");
    for (const x of EINE_SPALTE) expect(r[x], x).toBe("42501");
  });
  it("G le Mitarbeiter confirme SA semaine (propre nom) : toujours oui", async () => {
    expect(await geste("mitarbeiter", `insert into public.wochen_bestaetigungen (woche_id, woche_tag, namens_schluessel, name)
      values ('${WOCHE}', 'g6kw', public.namens_schluessel('Probe Eigen'), 'Probe Eigen')`)).toBe("ok");
  });
  it("H une RPC SECURITY DEFINER (chemin de l'app) écrit pour kraftstoff : passe", async () => {
    // la RPC rend le nombre de lignes écrites ; `insert … select` le porte en affectedRows
    await q("create temp table g6_h (n int)");
    await q("grant all on g6_h to authenticated");
    expect(await geste("kraftstoff", `insert into g6_h select n from (select public.g6_probe_rpc('${ZEILE}') n) x where n = 1`)).toBe("ok");
  });
  it("les huit tables portent trg_00_spalten_check", async () => {
    const t = await q(`select c.relname from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where t.tgname = 'trg_00_spalten_check' order by 1`);
    expect(t.map((x) => x.relname)).toEqual(expect.arrayContaining(["baustellen_hinweise", "bestaetigung_erinnerungen",
      "plan_bloecke", "plan_wochen", "schicht_bestaetigungen", "schicht_zeilen", "whatsapp_rueckmeldungen", "wochen_bestaetigungen"]));
  });
});
