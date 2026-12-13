// ============================================================
//  Z1 · Q2 ligne 80, reste « par qui, quand » (13.12.2026) — 20261213730200_q2_kette_woche_wer_wann, sur l'arbre ENTIER.
//   ① le fichier : une seule fonction remplacée (même signature), aucune table / colonne / RLS touchée, aucune paie ;
//      inverse : la lecture d'avant, sans effacement ;
//   ② la lecture rend, par ligne, geschrieben_am, le profil principal de l'auteur (jamais un nom, jamais un uuid) et ses
//      Vertretungen du jour ; mêmes gardes qu'hier (clé AUS 55000, hors bureau 42501) ;
//   ③ inverse : la lecture d'hier (sans ces champs), les lignes intactes.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213730200_q2_kette_woche_wer_wann.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LS = "zwilling:leitstand_voll_1213";
const MIT_650100 = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).some((f) => f.startsWith("20261213650100_"));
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
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const minus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("une fonction remplacée, rien d'autre ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_kette_woche_lesen"]);
    expect(code).not.toMatch(/\b(create|alter|drop)\s+table\b|\bpolicy\b|\bdelete\s+from\b|\btruncate\b|\binsert\b|\bupdate\s+public/i);
    expect(code).not.toMatch(/lohn|krank|gesundheit/i);
    expect(code).not.toMatch(/\bname\b|vorname|email/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    expect(INV).toContain("create or replace function public.zwilling_kette_woche_lesen()");
  });
});

describe("② la lecture : quand, quel profil, quelle Vertretung", () => {
  it("par ligne : geschrieben_am, profil principal de l'auteur, Vertretungen ; mêmes gardes", async () => {
    const H = helfer(W);
    await H.ohne(LS);
    expect(await H.als("chefin", "select public.zwilling_kette_woche_lesen() r")).toBe("55000");
    await H.schalter({ [LS]: "an" });
    for (const k of ["ma", "anon"]) expect(await H.als(k, "select public.zwilling_kette_woche_lesen() r"), k).toBe("42501");
    const mo = String((await H.q("select public.zwilling_montag_heute()::text m"))[0].m);
    const w = minus(mo, 14);
    // l'écriture : la Leitung (chefin). Depuis 20261213650100 (t6, décision Z1), l'Einsatzleiter ne l'écrit plus : 42501 —
    // dans un arbre qui porte 650100, le banc l'exige ; dans un arbre sans elle, la règle d'hier (il écrivait) reste.
    const einsatzleiter = await H.als("einsatzleiter", "select public.zwilling_kette_woche_schreiben($1::date, $2::jsonb) r", [minus(mo, 21), J({ 1: 10 })]);
    if (MIT_650100) expect(einsatzleiter).toBe("42501");
    else expect(einsatzleiter).toMatchObject({ neu: 1 });
    expect(await H.als("chefin", "select public.zwilling_kette_woche_schreiben($1::date, $2::jsonb) r", [w, J({ 1: 50, 2: 40 })])).toMatchObject({ neu: 2 });
    const l = await H.als("lohn", "select public.zwilling_kette_woche_lesen() r");
    const z = l.zeilen.filter((x) => x.montag === w);
    expect(z.length).toBe(2);
    for (const x of z) {
      expect(Date.parse(x.geschrieben_am)).toBeGreaterThan(Date.now() - 3600 * 1000);
      expect(x.durch_profil).toBe("chefin");
      expect(x.in_vertretung).toEqual([]);
      expect(Object.keys(x).sort()).toEqual(["durch_profil", "geschrieben_am", "glied", "in_vertretung", "montag", "stunden"]);
    }
    expect(J(l)).not.toContain(KONTEN.chefin.sub);
  });
});

describe("③ inverse", () => {
  it("la lecture d'hier, les lignes intactes ; puis de nouveau la migration", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an" });
    const n = Number((await H.q("select count(*) n from public.zwilling_kette_woche"))[0].n);
    await W.exec(INV);
    const l = await H.als("chefin", "select public.zwilling_kette_woche_lesen() r");
    expect(l.zeilen.length).toBeGreaterThan(0);
    expect(Object.keys(l.zeilen[0]).sort()).toEqual(["glied", "montag", "stunden"]);
    expect(Number((await H.q("select count(*) n from public.zwilling_kette_woche"))[0].n)).toBe(n);
    await W.exec(MIG);
    expect(Object.keys((await H.als("chefin", "select public.zwilling_kette_woche_lesen() r")).zeilen[0])).toContain("durch_profil");
  });
});
