// ============================================================
//  V2 · F16 (compte 2, 19.12.2026) — 20261219503600_v2_chat_ereignis, arbre ENTIER (PGlite). concept 12.1, concept 12.2.
//   ① le fichier : additif ; la porte zwilling_ereignis_melden N'EST PAS redéfinie, aucune garde ; profile et titel =
//      le corps de 20261213170000 au caractère près + la seule clause `chat_problem` ; l'inverse = le corps de 170000
//   ② posée, clé AUS : `chat_problem` → 22023 comme avant ; les autres sortes inchangées ; la porte = celle de 730700
//   ③ clé AN : un fait `ereignis:chat_problem:baustelle:<hachage>` ; titre bâti par le serveur ; AUCUN texte de chat
//      dans la table d'événements (le p_titel envoyé n'est jamais écrit) ; destinataires einsatzleiter + projektmanager
//   ④ inverse : 22023 revient ; rien n'est effacé
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DIR = path.join(process.cwd(), "supabase");
const lies = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
const MIG = lies("migrations/20261219503600_v2_chat_ereignis.sql");
const INV = lies("rollback/20261219503600_v2_chat_ereignis_inverse.sql");
const M170 = lies("migrations/20261213170000_zwilling_concept_reste.sql");
const M595600 = "migrations/20261218595600_zwilling_ereignis_frist_vorwaerts.sql";   // C2-PATCHS-SQL (19.12, F44) : la porte la plus récente, si posée
const M730700 = lies(fs.existsSync(path.join(DIR, M595600)) ? M595600 : "migrations/20261213730700_n4_zwilling_ereignis_n3_material.sql");
const ZUSTAND = "zwilling:ein_zustand_1213";
const CLE = "zwilling:chat_ereignis_1219";
const KANARI = "KANARI Rückenschmerzen Lager 7";
let W;

const koerper = (sql, name) => { const i = sql.indexOf(`create or replace function public.${name}(`); return i < 0 ? "" : sql.slice(i, sql.indexOf("\n$$;", i) + 4); };
const ohneChat = (s) => s.split("\n").filter((l, i, a) => !/'chat_problem'/.test(l) && !(i > 0 && /'chat_problem'/.test(a[i - 1]) && /^\s+\|\| ' — Lage vor Ort klären'$/.test(l))).join("\n");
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
const EREIGNIS = (art, objekt, ref, titel = "x", frist = "null") => `select public.zwilling_ereignis_melden('${art}', '${objekt}', '${ref}', '${titel}', ${frist}) r`;
const prosrc = async (H, sig) => (await H.q(`select prosrc, proconfig, proacl::text acl from pg_proc where oid = '${sig}'::regprocedure`))[0];

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("concept 12.1 · ① le fichier", () => {
  it("additif : ni table, ni ligne écrite, ni effacement ; la porte et les gardes ne sont pas redéfinies", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|drop|truncate|alter)\s+table\b|\bdelete\s+from\b|\binsert\s+into\b|\bupdate\s+public\./i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]))
      .toEqual(["zwilling_chat_ereignis_an", "zwilling_ereignis_profile", "zwilling_ereignis_titel"]);
    expect(code).not.toMatch(/zwilling_ereignis_melden\s*\(|garde\s*\(\)\s*returns|grant\s+execute[^;]*\bto\s+[^;]*\b(anon|authenticated)\b/i);
    // C2-RELECTURE-SQL-C2 (19.12) : un seul drop permis, la fonction-clé de ce fichier (l'inverse ne laisse rien)
    expect(INV.replace(/--[^\n]*/g, "").replace("drop function if exists public.zwilling_chat_ereignis_an();", "")).not.toMatch(/\b(delete|truncate|drop)\b|\balter\s+table\b/i);
  });
  it("profile et titel = le corps de 170000 au caractère près + la seule clause chat_problem ; mêmes droits", () => {
    for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) {
      const k = koerper(MIG, f);
      expect(k).toContain("'chat_problem'");
      expect(ohneChat(k)).toBe(koerper(M170, f));
    }
    expect(MIG).toContain("revoke all on function public.zwilling_ereignis_profile(text) from public, anon, authenticated;\ngrant execute on function public.zwilling_ereignis_profile(text) to service_role;");
    expect(MIG).toContain("revoke all on function public.zwilling_ereignis_titel(text, date) from public, anon, authenticated;\ngrant execute on function public.zwilling_ereignis_titel(text, date) to service_role;");
    expect(MIG).toContain("revoke all on function public.zwilling_chat_ereignis_an() from public, anon, authenticated;");
  });
  it("aucune migration plus récente ne redéfinit profile/titel avant celle-ci (le corps copié est le dernier)", () => {
    const liste = fs.readdirSync(path.join(DIR, "migrations")).filter((n) => n > "20261213170000_zwilling_concept_reste.sql" && n < "20261219503600");
    for (const n of liste) {
      const s = lies(`migrations/${n}`);
      expect(koerper(s, "zwilling_ereignis_profile") + koerper(s, "zwilling_ereignis_titel"), n).toBe("");
    }
  });
  it("l'inverse rend les corps de 170000 tels quels", () => {
    for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) expect(koerper(INV, f)).toBe(koerper(M170, f));
  });
});

describe("concept 12.2 · ② ③ posée sur l'arbre entier", () => {
  it("la porte en vigueur est celle de 730700 (inchangée) ; search_path vide ; anon sans droit", async () => {
    const H = helfer(W);
    const p = await prosrc(H, "public.zwilling_ereignis_melden(text,text,text,text,date)");
    const k = koerper(M730700, "zwilling_ereignis_melden");
    expect(k.slice(k.indexOf("$$") + 2, k.lastIndexOf("$$"))).toBe(p.prosrc);
    expect(p.proconfig).toEqual(['search_path=""']);
    expect(p.acl).not.toMatch(/(^|[{,])anon=X|(^|[{,])=X/);
    const a = await prosrc(H, "public.zwilling_chat_ereignis_an()");
    expect(a.acl).not.toMatch(/authenticated=X|anon=X|(^|[{,])=X/);
  });
  it("clé AUS : chat_problem → 22023 (comme avant) ; les autres sortes passent comme avant", async () => {
    const H = helfer(W);
    await H.schalter({ [ZUSTAND]: "an" });
    await H.ohne(CLE);
    expect(await H.als("einsatzleiter", EREIGNIS("chat_problem", "baustelle", "a1b2c3d4e5f60718", KANARI, "'2026-12-14'::date"))).toBe("22023");
    expect(await H.als("einsatzleiter", EREIGNIS("planaenderung", "baustelle", "b1b1b1"))).toMatchObject({ id: "ereignis:planaenderung:baustelle:b1b1b1" });
    expect(await H.als("einsatzleiter", EREIGNIS("krankmeldung", "person", "p1p1p1"))).toBe("42501");
  });
  it("clé AN : un fait par Baustelle, titre du serveur, aucun texte de chat dans la table d'événements", async () => {
    const H = helfer(W);
    await H.schalter({ [ZUSTAND]: "an", [CLE]: "an" });
    const r = await H.als("einsatzleiter", EREIGNIS("chat_problem", "baustelle", "a1b2c3d4e5f60718", KANARI, "'2026-12-14'::date"));
    expect(r.id).toBe("ereignis:chat_problem:baustelle:a1b2c3d4e5f60718");
    const [z] = await H.q("select titel, quelle, herkunft, objekt_art, frist::text frist, inhaber from public.zwilling_fakten where id = $1", [r.id]);
    expect(z).toMatchObject({ titel: "Problem im Baustellen-Chat · 14.12.2026 — Lage vor Ort klären", quelle: "ereignis", herkunft: "chat_problem", objekt_art: "baustelle", frist: "2026-12-14" });
    expect(z.inhaber).toEqual(expect.arrayContaining(["einsatzleiter"]));
    // C2-MUTATION-BANCS (I44) : la liste EXACTE (projektmanager remplacé par lohn restait vert) — aucun profil de paie
    expect([...z.inhaber].sort()).toEqual(["einsatzleiter", "projektmanager"]);
    const n = (await H.q("select count(*)::int n from public.zwilling_fakten f where f::text ilike '%KANARI%' or f::text ilike '%Rücken%'"))[0].n;
    expect(n).toBe(0);
    // un second message de la même Baustelle (autre jour) → le même fait, rouvert à la nouvelle frist
    const r2 = await H.als("einsatzleiter", EREIGNIS("chat_problem", "baustelle", "a1b2c3d4e5f60718", KANARI, "'2026-12-15'::date"));
    expect(r2.id).toBe(r.id);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where id like 'ereignis:chat_problem:%'"))[0].n).toBe(1);
    // un Mitarbeiter ne passe pas la porte (garde inchangée)
    if (KONTEN.ma) expect(await H.als("ma", EREIGNIS("chat_problem", "baustelle", "a1b2c3d4e5f60718"))).toBe("42501");
  });
});

describe("④ l'inverse", () => {
  it("22023 revient pour chat_problem ; rien n'est effacé", async () => {
    const H = helfer(W);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
    expect(await H.als("einsatzleiter", EREIGNIS("chat_problem", "baustelle", "c1c1c1"))).toBe("22023");
    expect(await H.als("einsatzleiter", EREIGNIS("planaenderung", "baustelle", "b2b2b2"))).toMatchObject({ id: "ereignis:planaenderung:baustelle:b2b2b2" });
  });
});
