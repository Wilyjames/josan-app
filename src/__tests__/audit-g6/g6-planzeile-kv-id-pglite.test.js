// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-003 (+ les rattrapages préparés de 001/003).
//
//  plan_woche_schreiben_kern résolvait la personne d'une ligne PAR SON NOM
//  SEUL (`limit 1`, sans aktiv, sans kv_id) : sur Staging 20 + 20 lignes
//  pointent vers la fiche SORTIE d'un homonyme. Ce banc joue toutes les
//  migrations puis écrit une vraie semaine par la RPC du serveur :
//   ① kv_id donnée → la fiche de la kv_id, même si un homonyme sorti existe ;
//   ② sans kv_id, un actif et un sorti du même nom → l'actif ;
//   ③ deux actifs du même nom, sans kv_id → NULL (pas un tirage) ;
//   ④ seul un sorti porte ce nom (semaine passée) → lui ;
//   ⑤ uebernahme_plan_woche porte la même règle ;
//   ⑥ rattrapage 003 : trocken compte, puis écrit, puis rejoué ne trouve rien ;
//   ⑦ rattrapage 001 : les fonctions vidées sans acteur reviennent depuis la
//     trace, une fiche re-soignée depuis n'est pas touchée ; rejouable.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ADMIN = "00000000-0000-4000-8000-00000000a603";
const M = {};

const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", "", ""];
/** Une semaine compacte : un Kasten, lundi, une ligne par personne [funktion, gemeldet, abgerechnet, auto, kv_g, kv_a]. */
const woche = (zeilen) => ({ monday: "2026-11-02", blocks: [{ t: ["G6 Gleis", "", "", "", "", "", ""], a: "", rn: "",
  d: [["07:00-15:00", "Kunde", "", "", "", "", "", "", "", "", "", "", "", ""], leer(), leer(), leer(), leer(), leer(), leer()],
  p: zeilen.map((z) => [z, [], [], [], [], [], []]), m: [] }] });
async function schreiben(tag, zeilen) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated", user_role: "administrator" })]);
  try {
    const r = (await q("select public.plan_woche_schreiben_kern($1, $2::jsonb, null) r", [tag, JSON.stringify(woche(zeilen))]))[0].r;
    expect(r.ok, JSON.stringify(r).slice(0, 300)).toBe(true);
  } finally { await q("select set_config('request.jwt.claims', '', false)"); }
  return q(`select z.zeilen_index i, z.gemeldet_mitarbeiter_id g, z.abgerechnet_mitarbeiter_id a from public.schicht_zeilen z
              join public.schichten s on s.id = z.schicht_id where s.source_key = $1 order by 1`, [`plan:${tag}:b0:t0`]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@g6.test')", [ADMIN]);
  await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, 'admin@g6.test', 'disposition', 'administrator', true)`, [ADMIN]);
  // l'homonyme SORTI est inséré d'abord : `limit 1` sans ordre le rendait.
  const ma = async (sk, name, aktiv) => (M[sk] = (await q(`insert into public.mitarbeiter (source_key, name, aktiv) values ($1, $2, $3) returning id`, [sk, name, aktiv]))[0].id);
  await ma("g6-alt", "Probe Doppel", false);
  await ma("g6-neu", "Probe Doppel", true);
  await ma("g6-zwilling-1", "Probe Zwilling", true);
  await ma("g6-zwilling-2", "Probe Zwilling", true);
  await ma("g6-weg", "Probe Ehemalig", false);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-003 · la ligne trouve la bonne fiche", () => {
  it("① kv_id d'abord ; ② l'actif ; ③ ambigu → NULL ; ④ seul le sorti → lui", async () => {
    const r = await schreiben("g6kw1", [
      ["SIPO", "Probe Doppel", "Probe Doppel", "", "g6-neu", "g6-neu"],
      ["SIPO", "Probe Doppel", "Probe Doppel", "", "", ""],
      ["SIPO", "Probe Zwilling", "", "", "", ""],
      ["SIPO", "Probe Ehemalig", "", "", "", ""],
      ["SIPO", "Probe Doppel", "", "", "g6-alt", ""],
    ]);
    expect(r).toEqual([
      { i: 0, g: M["g6-neu"], a: M["g6-neu"] },
      { i: 1, g: M["g6-neu"], a: M["g6-neu"] },
      { i: 2, g: null, a: null },
      { i: 3, g: M["g6-weg"], a: null },
      { i: 4, g: M["g6-alt"], a: null },   // la kv_id prime : c'est elle qui a travaillé
    ]);
  });
  it("⑤ uebernahme_plan_woche et le noyau portent la même règle (marque aud_g6_003)", async () => {
    for (const f of ["plan_woche_schreiben_kern(text,jsonb,jsonb)", "uebernahme_plan_woche(text)"]) {
      const d = (await q(`select pg_get_functiondef($1::regprocedure) d`, [f]))[0].d;
      expect(d, f).toContain("plan_zeile_ma_aufloesen(v_pz ->> 4, v_pz ->> 1)");
      expect(d, f).toContain("plan_zeile_ma_aufloesen(v_pz ->> 5, v_pz ->> 2)");
      expect(d, f).not.toMatch(/namens_schluessel\(m\.name\) = public\.namens_schluessel\(v_pz ->> [12]\)/);
    }
    expect((await q(`select has_function_privilege('authenticated', 'public.plan_zeile_ma_aufloesen(text,text)', 'EXECUTE') x`))[0].x).toBe(false);
  });
});

describe("rattrapages préparés (non exécutés par la migration)", () => {
  it("⑥ 003 : trocken compte, écrit, rejoué ne trouve rien", async () => {
    const s = (await q(`select z.id from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id
                         where s.source_key = 'plan:g6kw1:b0:t0' and z.zeilen_index = 0`))[0].id;
    // l'état de Staging : la ligne pointe vers l'homonyme sorti malgré sa kv_id
    await q(`select set_config('josan.intern', 'on', false)`);
    await q(`update public.schicht_zeilen set gemeldet_mitarbeiter_id = $1, abgerechnet_mitarbeiter_id = null where id = $2`, [M["g6-alt"], s]);
    await q(`select set_config('josan.intern', '', false)`);
    expect((await q(`select public.audit_g6_planzeilen_ma_nachziehen(true) r`))[0].r).toEqual({ gemeldet: 1, abgerechnet: 1, trocken: true });
    expect((await q(`select gemeldet_mitarbeiter_id g from public.schicht_zeilen where id = $1`, [s]))[0].g).toBe(M["g6-alt"]);
    expect((await q(`select public.audit_g6_planzeilen_ma_nachziehen(false, date '2026-10-26') r`))[0].r).toEqual({ gemeldet: 1, abgerechnet: 1, trocken: false });
    expect((await q(`select gemeldet_mitarbeiter_id g, abgerechnet_mitarbeiter_id a from public.schicht_zeilen where id = $1`, [s]))[0])
      .toEqual({ g: M["g6-neu"], a: M["g6-neu"] });
    expect((await q(`select public.audit_g6_planzeilen_ma_nachziehen(false) r`))[0].r).toEqual({ gemeldet: 0, abgerechnet: 0, trocken: false });
  });
  it("⑦ 001 : les fonctions vidées sans acteur reviennent ; une fiche re-soignée n'est pas touchée ; rejouable", async () => {
    const a = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('g6-fn-a', 'Probe Fn A', '{Elektriker,SIPO}') returning id`))[0].id;
    const b = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('g6-fn-b', 'Probe Fn B', '{SAKRA}') returning id`))[0].id;
    await q(`update public.mitarbeiter set funktionen = '{}' where id = any($1::uuid[])`, [[a, b]]);   // le backfill (sans acteur)
    await q(`update public.mitarbeiter set funktionen = '{Bahnerder}' where id = $1`, [b]);           // b re-soignée depuis
    const fenster = `, timestamptz '2000-01-01', timestamptz '2100-01-01'`;
    expect((await q(`select public.audit_g6_funktionen_aus_spur(true${fenster}) r`))[0].r)
      .toEqual({ kandidaten: 2, zurueck: 1, uebersprungen_seither_geaendert: 1, trocken: true });
    expect((await q(`select funktionen from public.mitarbeiter where id = $1`, [a]))[0].funktionen).toEqual([]);
    expect((await q(`select public.audit_g6_funktionen_aus_spur(false${fenster}) r`))[0].r.zurueck).toBe(1);
    expect((await q(`select funktionen from public.mitarbeiter where id = $1`, [a]))[0].funktionen).toEqual(["Elektriker", "SIPO"]);
    expect((await q(`select funktionen from public.mitarbeiter where id = $1`, [b]))[0].funktionen).toEqual(["Bahnerder"]);
    expect((await q(`select public.audit_g6_funktionen_aus_spur(false${fenster}) r`))[0].r.zurueck).toBe(0);
  });
});
