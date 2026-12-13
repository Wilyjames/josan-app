// ============================================================
//  Z1 / F5b (13.12.2026) — 20261213740200_zwilling_band_eine_hand, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (aucun DELETE/DROP TABLE/TRUNCATE/UPDATE, aucune table neuve) ; l'inverse n'efface rien
//   ② la ligne art='band' : une seule, vers une ligne « aktion » qui n'est pas un choix de la propriétaire
//   ③ la seule main rend 'band' avec le niveau de la ligne (le même que zwilling_eine_hand_stufe) ; garde et droits d'hier
//   ④ l'inverse : le corps d'hier (sans 'band'), la ligne gardée ; rejouable
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213740200_zwilling_band_eine_hand.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:alle_sinne_1213";
const LESEN = "select public.zwilling_eine_hand_lesen() r";
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif ; l'inverse n'efface rien", () => {
    const code = ohneKommentar(MIG);
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+table|drop\s+function|truncate|update\s+public)\b/i);
    expect(code).not.toMatch(/create\s+table/i);
    // la seule modification de table : le contrôle de art, élargi (aucune ligne touchée)
    expect((code.match(/alter\s+table/gi) || []).length).toBe(2);
    expect(code).toMatch(/drop constraint if exists zwilling_anker_art_check/);
    expect(code).toMatch(/'regel', 'signal', 'modell', 'kette', 'glocke', 'ereignis', 'band'/);
    expect(code).toMatch(/set search_path = ''/);
    expect(code).not.toMatch(/lohn|abwesen|gesund|krank/i);
    const inv = ohneKommentar(INV);
    expect(inv).not.toMatch(/\b(delete|drop|truncate|update)\b/i);
  });
});

describe("② la ligne de bande", () => {
  it("une seule, vers ebf8ef5cfe (aktion, pas un choix de la propriétaire)", async () => {
    const H = helfer(W);
    const r = await H.q(`select a.element, a.katalog_id, a.sicher, k.art, k.herkunft from public.zwilling_anker a
      join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'band' order by a.element`);
    expect(r).toEqual([{ element: "ln_unterschrift_fehlt", katalog_id: "ebf8ef5cfe", sicher: true, art: "aktion", herkunft: r[0].herkunft }]);
    expect(r[0].herkunft).not.toBe("inhaberin");
  });
  it("les autres sortes de rattachement restent permises (aucune ligne d'hier refusée)", async () => {
    const H = helfer(W);
    const r = await H.q("select count(*)::int n from public.zwilling_anker where art in ('regel','signal','modell','kette','glocke','ereignis')");
    expect(r[0].n).toBeGreaterThan(0);
  });
});

describe("③ la seule main rend 'band'", () => {
  it("clé AUS : 55000 ; hors bureau : 42501", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("chefin", LESEN)).toBe("55000");
    await H.schalter({ [CLE]: "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await H.als(k, LESEN), k).toBe("42501");
  });
  it("le niveau de la ligne, le même que zwilling_eine_hand_stufe ; Regler allumé + niveau 3 réglé → 3", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.ohne("zwilling:regler_1213");
    const r = await H.als("einsatzleiter", LESEN);
    expect(r.band).toEqual({ ln_unterschrift_fehlt: expect.objectContaining({ katalog_id: "ebf8ef5cfe", stufe: 1 }) });
    expect(r).toHaveProperty("kette");
    expect(r).toHaveProperty("modell");
    expect(r.noetig).toEqual({ sammel: 3, allein: 4 });
    await H.schalter({ "zwilling:regler_1213": "an" });
    await H.q("insert into public.zwilling_autonomie (katalog_id, stufe) values ('ebf8ef5cfe', 3) on conflict (katalog_id) do update set stufe = 3");
    const soll = (await H.q("select public.zwilling_eine_hand_stufe('ebf8ef5cfe') s"))[0].s;
    const r2 = await H.als("einsatzleiter", LESEN);
    expect(r2.band.ln_unterschrift_fehlt.stufe).toBe(soll);
    expect(soll).toBeLessThanOrEqual(3);
    await H.ohne("zwilling:regler_1213");
  });
});

describe("④ l'inverse", () => {
  it("le corps d'hier (sans 'band'), la ligne gardée ; rejouable", async () => {
    const H = helfer(W);
    await W.exec(INV);
    await W.exec(INV);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("einsatzleiter", LESEN);
    expect(r).not.toHaveProperty("band");
    expect(r).toHaveProperty("kette");
    const n = await H.q("select count(*)::int n from public.zwilling_anker where art = 'band'");
    expect(n[0].n).toBe(1);
    expect(await H.als("ma", LESEN)).toBe("42501");
  });
});
