// ============================================================
//  N4 · 13.12.2026 — 20261213730700_n4_zwilling_ereignis_n3_material (correctif de 730000, audit t6), arbre ENTIER (PGlite).
//   ① le fichier : additif ; zwilling_ereignis_melden = le corps de N3 661000 au caractère près + la seule clause
//      « material » ; la ligne `perform public.n3_ereignis_start(v_id);` est là ; l'inverse = le corps de 730000
//   ② posée : la ligne N3 et la clause « material » sont dans la fonction en vigueur ; search_path vide ; mêmes droits
//   ③ AN : « material » passe ET l'événement appelle n3_ereignis_start (doublure qui trace, si 661000 manque à l'arbre) ;
//      AUS : 22023 ; santé : 42501 (garde inchangée)
//   ④ inverse : le corps de 730000, rien d'effacé
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DIR = path.join(process.cwd(), "supabase");
const lies = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
const MIG = lies("migrations/20261213730700_n4_zwilling_ereignis_n3_material.sql");
const INV = lies("rollback/20261213730700_n4_zwilling_ereignis_n3_material_inverse.sql");
const M730 = lies("migrations/20261213730000_n4_zwilling_objekt_material.sql");
const ALT_EM = lies("migrations/20261213110500_zwilling_ausfall.sql");
const N3_DATEI = "migrations/20261213661000_n3_ereignis_start.sql";
const N3_ZEILE = "  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)\n";
const ZUSTAND = "zwilling:ein_zustand_1213";
const CLE = "zwilling:material_objekt_1213";
let W, DOUBLURE = false;

const koerper = (sql, name) => { const i = sql.indexOf(`create or replace function public.${name}(`); return sql.slice(i, sql.indexOf("\n$$;", i) + 4); };
const ohneMaterial = (s) => s.replace(/or \(p_objekt_art not in (\([^)]*\))\n\s+and not \(p_objekt_art = 'material' and public\.zwilling_material_objekt_an\(\)\)\) then/, "or p_objekt_art not in $1 then");
const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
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
const EREIGNIS = (art, objekt, ref) => `select public.zwilling_ereignis_melden('${art}', '${objekt}', '${ref}', 'x', null) r`;
const prosrc = async (H) => (await H.q("select prosrc, proconfig, proacl::text acl from pg_proc where oid = 'public.zwilling_ereignis_melden(text,text,text,text,date)'::regprocedure"))[0];

beforeAll(async () => {
  W = await weltAufbauen();
  if (!(await W.query("select to_regprocedure('public.n3_ereignis_start(text)') is not null as da")).rows[0].da) {
    DOUBLURE = true;
    await W.exec(`create table public.n4_bank_n3_spur (fakt_id text);
      create function public.n3_ereignis_start(p_fakt_id text) returns jsonb language sql security definer set search_path = '' as $$
        insert into public.n4_bank_n3_spur values (p_fakt_id) returning null::jsonb $$;`);
  }
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : ni table, ni ligne écrite, ni effacement ; une seule fonction redéfinie", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|drop|truncate|alter)\s+table\b|\bdelete\s+from\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_ereignis_melden"]);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\b(delete|truncate|drop)\b|\balter\s+table\b/i);
  });
  it("le corps de N3 661000 au caractère près + la seule clause « material » ; la ligne N3 est là", () => {
    const k = koerper(MIG, "zwilling_ereignis_melden");
    expect(k).toContain(N3_ZEILE);
    // 661000 = 110500 + la ligne N3 (dit par N3 dans son en-tête) : on le vérifie sans 661000…
    expect(ohneMaterial(k).replace(N3_ZEILE, "")).toBe(koerper(ALT_EM, "zwilling_ereignis_melden"));
    // … et contre 661000 lui-même quand l'arbre l'a (fusion)
    if (fs.existsSync(path.join(DIR, N3_DATEI))) expect(ohneMaterial(k)).toBe(koerper(lies(N3_DATEI), "zwilling_ereignis_melden"));
    // la clause « material » est celle de 730000, à l'octet
    expect(ohneMaterial(k)).not.toBe(k);
    expect(ohneMaterial(koerper(M730, "zwilling_ereignis_melden"))).toBe(koerper(ALT_EM, "zwilling_ereignis_melden"));
    // mêmes droits que 661000 / 730000
    expect(MIG).toContain("revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;");
    expect(MIG).toContain("grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;");
  });
  it("l'inverse rend le corps de 730000 tel qu'il est", () => {
    expect(koerper(INV, "zwilling_ereignis_melden")).toBe(koerper(M730, "zwilling_ereignis_melden"));
  });
});

describe("② ③ posée sur l'arbre entier", () => {
  it("la fonction en vigueur porte la ligne N3 et la clause « material » ; search_path vide ; anon sans droit", async () => {
    const H = helfer(W);
    const p = await prosrc(H);
    expect(p.prosrc).toContain("perform public.n3_ereignis_start(v_id);");
    expect(p.prosrc).toContain("p_objekt_art = 'material' and public.zwilling_material_objekt_an()");
    expect(p.proconfig).toEqual(['search_path=""']);
    expect(p.acl).toMatch(/authenticated=X/);
    expect(p.acl).not.toMatch(/(^|[{,])anon=X|(^|[{,])=X/);
  });
  it("AN : « material » passe et l'événement appelle n3_ereignis_start ; AUS : 22023 ; santé : 42501", async () => {
    const H = helfer(W);
    await H.schalter({ [ZUSTAND]: "an", [CLE]: "an" });
    const r = await H.als("einsatzleiter", EREIGNIS("planaenderung", "material", "f1f2f3"));
    expect(r.id).toBe("ereignis:planaenderung:material:f1f2f3");
    if (DOUBLURE) expect((await H.q("select fakt_id from public.n4_bank_n3_spur")).map((x) => x.fakt_id)).toContain(r.id);
    expect(await H.als("einsatzleiter", EREIGNIS("planaenderung", "baustelle", "b1b1b1"))).toMatchObject({ id: "ereignis:planaenderung:baustelle:b1b1b1" });
    expect(await H.als("einsatzleiter", EREIGNIS("krankmeldung", "person", "p1p1p1"))).toBe("42501");
    await H.ohne(CLE);
    expect(await H.als("einsatzleiter", EREIGNIS("planaenderung", "material", "a9a9a9"))).toBe("22023");
  });
});

describe("④ l'inverse", () => {
  it("le corps de 730000 revient ; rien n'est effacé", async () => {
    const H = helfer(W);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
    const p = await prosrc(H);
    expect(p.prosrc).not.toContain("n3_ereignis_start");
    expect(p.prosrc).toContain("p_objekt_art = 'material' and public.zwilling_material_objekt_an()");
  });
});
