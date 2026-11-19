// ============================================================
//  A.mig · 19.11.2026 · train 45 · T45.3 P60 (b) — 20261119100100 : la part « ma » de state:buero.
//  Monde complet (droits de PRODUCTION, carte read_from complète comme le fil tendu de M3.ma-a).
//   ① MA : app_state_eigen_lesen rend SES jours CONFIRMÉS, { id, maId, datum, geprueft: true } seulement
//      (ni heures, ni projet, ni remarque, ni Prüfer ; ni jour non confirmé ; rien d'un collègue) ;
//   ② MA : la ligne entière reste fermée (table 0 ligne, lesbar false, porte des lignes sans donnée) ;
//   ③ Dispo : rien ne change (Lohn lit la ligne entière, eigen_lesen null ; sans droit Lohn : rien) ;
//   ④ fail-closed : une valeur qui n'est pas une liste → [] ; ligne absente → null ;
//   ⑤ un MA sans maId sur sa fiche ne reçoit rien ;
//   ⑥ écriture MA inchangée : 42501 ;
//   ⑦ rejeu : une seule greffe, fonctions fermées (ni anon ni authenticated).
//  ROUGE sans la migration : P60B_ROT=1 (monde sans 20261119100100) → ① échoue.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const F = "20261119100100_p60b_buero_ma_eigene_tage.sql";
const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", F), "utf8");
const ROT = process.env.P60B_ROT === "1";

const BUERO = [
  { id: "b1", maId: "anna-a", datum: "2026-11-10", geprueft: { von: "Lohnbüro", ts: "2026-11-11T08:00:00Z" }, stunden: 7.5, projekt: "P-1", bemerkung: "intern" },
  { id: "b2", maId: "anna-a", datum: "2026-11-12", geprueft: null, stunden: 8 },
  { id: "b3", maId: "bert-b", datum: "2026-11-11", geprueft: { von: "Lohnbüro", ts: "2026-11-11T08:00:00Z" }, stunden: 6 },
  { id: "b4", maId: " anna-a ", datum: "2026-11-14", geprueft: true },
  { id: "b5", maId: "anna-a", datum: "2026-11-15", geprueft: false },
  { id: "b6", name: "Anna Arndt", datum: "2026-11-16", geprueft: true },
  "kaputt",
];

let db;
const setzen = (wert) => db.query("insert into public.app_state (key, value, version, updated_at) values ('state:buero', $1, 1, now()) on conflict (key) do update set value = excluded.value",
  [wert == null ? null : JSON.stringify(wert)]);
const eigen = (wer) => als(db, wer, async () => (await db.query("select public.app_state_eigen_lesen('state:buero') v")).rows[0].v);
const teil = async (wer) => { const v = await eigen(wer); return v == null ? null : JSON.parse(v.value); };

beforeAll(async () => {
  db = await basisAufbauen(ROT ? { ohne: [F] } : {});
  await db.exec("set session_replication_role = replica");
  await setzen(BUERO);
  await db.exec("set session_replication_role = origin");
  const cles = (await db.query("select coalesce(jsonb_object_agg(m.muster, 'an'), '{}'::jsonb) v from public.app_state_lese_rest m")).rows[0].v;
  await db.query("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ ...cles, "app_state.lesbar_ohne_else": "ein", "ma:buerotage_anzeige": "an" })]);
}, 600000);

describe("T45.3 · P60 (b) · 20261119100100 · la part « ma » de state:buero", () => {
  it("① MA : ses jours confirmés, date seulement — rien d'autre", async () => {
    expect(await teil("ma")).toEqual([
      { id: "b1", maId: "anna-a", datum: "2026-11-10", geprueft: true },
      { id: "b4", maId: " anna-a ", datum: "2026-11-14", geprueft: true },
    ]);
  });

  it("② MA : la ligne entière reste fermée à toutes les autres portes", async () => {
    const r = await als(db, "ma", async () => ({
      tabelle: (await db.query("select value from public.app_state where key = 'state:buero'")).rows.length,
      lesbar: (await db.query("select public.app_state_lesbar('state:buero') v")).rows[0].v,
      zeilen: String((await db.query("select public.kv_zeilen_lesen(array['state:buero']) v")).rows[0].v),
    }));
    expect(r.tabelle).toBe(0);
    expect(r.lesbar).toBe(false);
    expect(r.zeilen).not.toContain("bert-b");
    expect(r.zeilen).not.toContain("Lohnbüro");
    expect(r.zeilen).not.toContain("intern");
  });

  it("③ Dispo : Lohn lit la ligne entière comme avant ; la part « ma » ne le concerne pas ; sans droit Lohn, rien", async () => {
    const lohn = await als(db, "lohn", async () => ({
      tabelle: (await db.query("select value from public.app_state where key = 'state:buero'")).rows.length,
      eigen: (await db.query("select public.app_state_eigen_lesen('state:buero') v")).rows[0].v,
    }));
    expect(lohn).toEqual({ tabelle: 1, eigen: null });
    const fuhrpark = await als(db, "fuhrpark", async () => ({
      tabelle: (await db.query("select value from public.app_state where key = 'state:buero'")).rows.length,
      eigen: (await db.query("select public.app_state_eigen_lesen('state:buero') v")).rows[0].v,
    }));
    expect(fuhrpark).toEqual({ tabelle: 0, eigen: null });
  });

  it("④ fail-closed : un objet donne [] ; une ligne absente donne null", async () => {
    await db.exec("set session_replication_role = replica");
    try {
      await setzen({ b1: BUERO[0] });
      expect(await teil("ma")).toEqual([]);
      await db.query("delete from public.app_state where key = 'state:buero'");   // monde du banc seulement
      expect(await eigen("ma")).toBeNull();
    } finally {
      await setzen(BUERO);
      await db.exec("set session_replication_role = origin");
    }
  });

  it("⑤ un MA sans maId sur sa fiche ne reçoit rien (pas de repli par le nom)", async () => {
    await db.query("update public.profiles set mitarbeiter_id = null where id = $1", [KONTEN.ma.sub]);
    try {
      expect(await teil("ma")).toEqual([]);
    } finally {
      await db.query("update public.profiles set mitarbeiter_id = $2 where id = $1", [KONTEN.ma.sub, KONTEN.ma.maId]);
    }
  });

  it("⑥ écriture MA inchangée : la ligne entière lui reste refusée (42501)", async () => {
    let code = null;
    await als(db, "ma", async () => {
      try { await db.query("update public.app_state set value = '[]' where key = 'state:buero'"); const n = (await db.query("select count(*)::int n from public.app_state where key = 'state:buero' and value = '[]'")).rows[0].n; code = n === 0 ? "rien" : "ecrit"; }
      catch (e) { code = e.code; }
    });
    expect(["42501", "rien"]).toContain(code);
    const r = await db.query("select value from public.app_state where key = 'state:buero'");
    expect(JSON.parse(r.rows[0].value)).toHaveLength(BUERO.length);
  });

  it("⑦ rejeu : une seule greffe ; fonctions fermées ; spec d'une seule part « ma »", async () => {
    await db.exec(MIG);
    const d = (await db.query("select pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure) d")).rows[0].d;
    expect(d.split("20261119100100 P60b").length - 1).toBe(1);
    const x = (await db.query(`select f, r, has_function_privilege(r, f, 'EXECUTE') e
      from unnest(array['public.app_state_ma_buero_sicht(jsonb, text[])', 'public.app_state_ma_projektion(text, text, jsonb)']) f,
           unnest(array['anon', 'authenticated']) r order by 1, 2`)).rows.map((z) => z.e);
    expect(x).toEqual([false, false, false, false]);
    const s = (await db.query("select spec from public.app_state_eigen_spec where grundschluessel = 'state:buero'")).rows[0].spec;
    expect(s).toEqual({ ma: { projektor: "buero" } });
    expect(await teil("ma")).toHaveLength(2);
  });
});
