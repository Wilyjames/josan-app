// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — 20261213060000_zwilling_soll, sur l'arbre ENTIER des migrations (PGlite).
//   ① additif (ni DELETE, ni DROP, ni ALTER d'une table existante), RLS sur les deux tables neuves ; l'inverse n'efface rien
//   ② clé AUS : 55000 ; aucun accès direct ; anonyme, Mitarbeiter, inactif, sans profil : refus
//   ③ clé AN : le bureau lit ; seuls Geschäftsführung et Administrator posent un Soll ; valeurs hors bornes : 22023
//   ④ « zuruecksetzen » : aktiv = false, la ligne reste ; chaque geste au journal
//   ⑤ inverse : portes fermées, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213060000_zwilling_soll.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:stundenkette_1213";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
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

// 23.12.2026 (20261223150300) : la base porte des valeurs de départ (« Empfehlung der App »). L'essai part d'une table vide ; qu'elles ne sont que des
// valeurs de départ (standard, sans personne) est vérifié d'abord.
let START = [];
beforeAll(async () => {
  W = await weltAufbauen(); START = (await W.query("select to_jsonb(s) z from public.zwilling_soll s")).rows.map((r) => r.z);
  await W.exec("set session_replication_role = replica; delete from public.zwilling_soll; delete from public.zwilling_soll_verlauf; set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy|column)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => /^public\.zwilling_soll/.test(t))).toBe(true);
    for (const t of ["zwilling_soll", "zwilling_soll_verlauf"]) expect(code).toContain(`alter table public.${t} enable row level security`);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② ③ ④ portes", () => {
  it("les valeurs de départ de la base : dites « Empfehlung der App », posées par personne", () => {
    expect(START.length).toBeGreaterThan(0);
    for (const z of START) expect([z.ziel, z.geaendert_von, z.abgeleitet.standard, z.abgeleitet.quelle]).toEqual([z.ziel, null, true, "Empfehlung der App"]);
  });
  it("clé AUS : 55000 ; aucun accès direct", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("chefin", "select public.zwilling_soll_lesen() r")).toBe("55000");
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("chefin", "select count(*) r from public.zwilling_soll")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_stundenkette_an() r")).toBe("42501");
  });
  it("clé AN : le bureau lit ; anonyme, Mitarbeiter, inactif, sans profil : refus", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    for (const p of ["chefin", "master", "lohn", "qm", "einsatzleiter"]) expect((await H.als(p, "select public.zwilling_soll_lesen() r")).soll, p).toEqual([]);
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await H.als(k, "select public.zwilling_soll_lesen() r"), k).toBe("42501");
  });
  it("seules la Geschäftsführung et l'Administrator posent ; bornes vérifiées ; journal ; retour = aktiv false", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("einsatzleiter", "select public.zwilling_soll_setzen('glied:5', 'ersetzen', 0.9, 'anteil') r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_soll_setzen('glied:5', 'ersetzen', 1.5, 'anteil') r")).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_soll_setzen('glied:9', 'ersetzen', 0.5, 'anteil') r")).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_soll_setzen('glied:5', 'kaputt', 0.5, 'anteil') r")).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_soll_setzen('glied:5', 'bestaetigen', 0.95, 'anteil', '{\"quelle\":\"start\"}'::jsonb) r")).toMatchObject({ ziel: "glied:5", geste: "bestaetigen" });
    expect(await H.als("master", "select public.zwilling_soll_setzen('glied:5', 'ersetzen', 0.9, 'anteil') r")).toMatchObject({ geste: "ersetzen" });
    const l = await H.als("lohn", "select public.zwilling_soll_lesen() r");
    expect(l.soll).toEqual([expect.objectContaining({ ziel: "glied:5", wert: 0.9, art: "ersetzt", einheit: "anteil" })]);
    expect(l.darf_regeln).toBe(false);
    expect((await H.als("chefin", "select public.zwilling_soll_lesen() r")).darf_regeln).toBe(true);
    expect(await H.als("chefin", "select public.zwilling_soll_setzen('glied:5', 'zuruecksetzen') r")).toMatchObject({ geste: "zuruecksetzen" });
    expect((await H.als("chefin", "select public.zwilling_soll_lesen() r")).soll).toEqual([]);
    expect((await H.q("select count(*)::int n from public.zwilling_soll where ziel = 'glied:5' and not aktiv"))[0].n).toBe(1);
    expect((await H.q("select von_profil from public.zwilling_soll_verlauf order by id")).map((r) => r.von_profil)).toEqual(["chefin", "master", "chefin"]);
  });
});

describe("⑤ inverse", () => {
  it("ferme les portes, garde les lignes ; la migration se rejoue", async () => {
    const H = helfer(W);
    await W.exec(MIG);
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_soll_lesen() r")).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_soll_verlauf"))[0].n).toBe(3);
  });
});
