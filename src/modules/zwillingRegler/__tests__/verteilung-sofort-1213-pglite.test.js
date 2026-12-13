// ============================================================
//  Z1-HF4 (13.12.2026) — 20261213691000_zwilling_verteilung_sofort, clé zwilling:verteilung_sofort_1213, sur l'arbre ENTIER
//  des migrations (PGlite). Contre-audit Mission Z1, ligne 185 : un réglage agit tout de suite sur TOUS les postes.
//   ① clé AUS : le tampon est null (le navigateur garde la relecture de 5 min d'hier)
//   ② clé AN : même tampon pour tous les comptes du bureau ; il change après un réglage d'une ligne, d'une Vertretung, d'un
//      Träger — et pas sans réglage
//   ③ le tampon ne dit rien : 16 hex, ni profil, ni compte ; hors bureau : refus
//   ④ garde HF2 sur le SQL neuf ; inverse : les deux fonctions disparaissent
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261213691000_zwilling_verteilung_sofort.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261213691000_zwilling_verteilung_sofort_inverse.sql", "utf8");
const KAT = "zwilling:katalog_verteilung_1213";
const CLE = "zwilling:verteilung_sofort_1213";
const ST = "select public.zwilling_verteilung_stempel() r";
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

describe("zwilling:verteilung_sofort_1213 — le tampon de la distribution", () => {
  it("① clé AUS : null", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an" }); await H.ohne(CLE);
    expect(await H.als("chefin", ST)).toBeNull();
    expect(await H.als("verwaltung", ST)).toBeNull();
  });
  it("② ③ clé AN : même tampon partout, change à chaque réglage, pas sans", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    const s0 = await H.als("chefin", ST);
    expect(s0).toMatch(/^[0-9a-f]{16}$/);
    for (const k of ["verwaltung", "teamleiter", "fuhrpark"].filter((x) => KONTEN[x])) expect(await H.als(k, ST), k).toBe(s0);
    expect(await H.als("verwaltung", ST)).toBe(s0);   // aucun réglage : inchangé
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen('75626bf8d8', array['einsatzleiter','lohn'], 'Banc') r")).toMatchObject({ v: ["einsatzleiter", "lohn"] });
    const s1 = await H.als("verwaltung", ST);
    expect(s1).not.toBe(s0);
    expect(await H.als("chefin", "select public.zwilling_vertretung_setzen('lohn', 'chefin') r")).toMatchObject({ vertretung: "chefin" });
    const s2 = await H.als("fuhrpark", ST);
    expect(s2).not.toBe(s1);
    expect(typeof await H.als("chefin", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[$1]::uuid[]) r", [KONTEN.verwaltung.sub])).toBe("object");
    const s3 = await H.als("teamleiter", ST);
    expect(s3).not.toBe(s2);
    await H.als("chefin", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[]::uuid[]) r");
    for (const fremd of ["anon", "ma"]) expect(await H.als(fremd, ST), `${fremd} : refus (SQLSTATE), jamais un tampon`).toMatch(/^[0-9A-Z]{5}$/);
  });
  it("④ garde HF2 ; inverse", async () => {
    const corps = MIG.replace(/^--.*$/gm, "");
    expect(corps).not.toMatch(/\bdroles\b|\.drole\s*=|zwilling_hp_hauptprofil|zwilling_konto_profile/);
    const H = helfer(W);
    await W.exec(INV);
    expect((await H.q("select count(*)::int n from pg_proc where proname in ('zwilling_verteilung_stempel', 'zwilling_verteilung_sofort_an')"))[0].n).toBe(0);
    await W.exec(MIG);
    expect((await H.q("select count(*)::int n from pg_proc where proname in ('zwilling_verteilung_stempel', 'zwilling_verteilung_sofort_an')"))[0].n).toBe(2);
  });
});
