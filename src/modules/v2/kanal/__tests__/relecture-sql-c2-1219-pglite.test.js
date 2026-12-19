// ============================================================
//  C2-RELECTURE-SQL-C2 (lot interne I35, compte 2, 19.12.2026) — RELECTURE ADVERSE du SQL livré par le compte 2.
//  Cible : 20261219503600_v2_chat_ereignis (+ inverse), la porte zwilling_ereignis_melden (20261213730700, C1) telle que
//  le front c2 l'appelle (v2/kanal/einmal.js, zweiTabs.js), et zwilling_buero_offen_lesen (20261218510000, C1) pour le
//  403 vu par C2-403-C2. Rapport : docs/plan-1217/audit/RELECTURE-SQL-C2.md. concept 12.1, concept 12.2.
//  Une seule base : l'arbre ENTIER sans 503600 (= l'état d'avant), puis migration → inverse → migration → inverse.
//  it.fails = défaut PROUVÉ et listé (le jour où il est corrigé, le banc rougit : le passer en it).
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DIR = path.join(process.cwd(), "supabase");
const NAME = "20261219503600_v2_chat_ereignis.sql";
const MIG = fs.readFileSync(path.join(DIR, "migrations", NAME), "utf8");
const INV = fs.readFileSync(path.join(DIR, "rollback/20261219503600_v2_chat_ereignis_inverse.sql"), "utf8");
const KANARI = "KANARI Rückenschmerzen Anna Arndt Leipzig";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    const claims = k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" };
    await q("select set_config('request.jwt.claims', $1, true)", [J(claims)]);
    await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const melden = (k, art, oa, ref, frist = null, titel = "x") =>
  als(k, "select public.zwilling_ereignis_melden($1, $2, $3, $4, $5::date) r", [art, oa, ref, titel, frist]);

/** Tout ce qu'une migration peut laisser : fonctions (corps, droits, config), policies, tables, types, droits de table. */
const bild = async () => J({
  f: await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) src, p.proacl::text acl, p.proconfig::text cfg, p.prosecdef sd, p.provolatile v
                from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`),
  pol: await q("select tablename, policyname, cmd, roles::text, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2"),
  t: await q("select c.relname, c.relkind, c.relrowsecurity, c.relacl::text acl from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' order by 1"),
  ty: await q("select t.typname from pg_type t join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' order by 1"),
});
let VORHER;

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [NAME] });
  VORHER = await bild();
  await W.exec(MIG);
  await schalter({ "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("concept 12.2 · (a) droits — clé AN, chaque compte qui n'est pas du bureau reçoit le refus", () => {
  it("anon, Mitarbeiter (2), compte sans profil, compte Dispo désactivé : 42501 ; aucune ligne écrite", async () => {
    const n0 = (await q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    for (const k of ["anon", "ma", "ma2", "ohne", "inaktiv"]) expect(await melden(k, "chat_problem", "baustelle", "a1b2c3d4", "2026-12-14"), k).toBe("42501");
    expect((await q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(n0);
  });
  it("la fonction-clé, profile et titel : security definer, search_path vide, exécutables par service_role SEUL", async () => {
    for (const sig of ["public.zwilling_chat_ereignis_an()", "public.zwilling_ereignis_profile(text)", "public.zwilling_ereignis_titel(text,date)"]) {
      const [p] = await q(`select prosecdef sd, proconfig, proacl::text acl from pg_proc where oid = '${sig}'::regprocedure`);
      expect(p.sd, sig).toBe(true);
      expect(p.proconfig, sig).toEqual(['search_path=""']);
      expect(p.acl, sig).not.toMatch(/(^|[{,])(anon|authenticated)?=X/);
      for (const k of ["anon", "ma", "einsatzleiter"]) expect(await als(k, `select ${sig.replace("(text)", "('chat_problem')").replace("(text,date)", "('chat_problem', null)")} r`), `${sig} ${k}`).toBe("42501");
    }
  });
  it("bureau : un fait, titre du serveur ; ni texte de chat, ni nom, ni ville, ni motif nulle part (faits, lecteur du bureau)", async () => {
    const r = await melden("einsatzleiter", "chat_problem", "baustelle", "a1b2c3d4", "2026-12-14", KANARI);
    expect(r).toEqual({ id: "ereignis:chat_problem:baustelle:a1b2c3d4", profile: ["einsatzleiter", "projektmanager"] });
    expect((await q("select count(*)::int n from public.zwilling_fakten f where f::text ~* '(KANARI|Rücken|Arndt|Leipzig)'"))[0].n).toBe(0);
    await schalter({ "concept:v2_zwilling_echt_1218": "an", "zwilling:katalog_verteilung_1213": "an" });
    const b = await als("chefin", "select public.zwilling_buero_offen_lesen() r");
    expect(J(b)).toContain("ereignis:chat_problem:baustelle:a1b2c3d4");
    expect(J(b)).not.toMatch(/KANARI|Rücken|Leipzig/);
  });
});

describe("concept 12.2 · (d) robustesse — entrées nulles, dates impossibles, casse, idempotence", () => {
  it("date impossible : 22008 avant la porte ; rien d'écrit", async () => {
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "datum01", "2026-02-30")).toBe("22008");
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "datum01", "30.12.2026x")).toBe("22007");
    expect((await q("select count(*)::int n from public.zwilling_fakten where id like '%datum01%'"))[0].n).toBe(0);
  });
  it("art nul, inconnu ou en majuscules : 22023 ; référence nulle, vide ou hors alphabet : 22023", async () => {
    for (const art of [null, "", "CHAT_PROBLEM", "chat_problem "]) expect(await melden("einsatzleiter", art, "baustelle", "a1")).toBe("22023");
    for (const ref of [null, "", "a b", "x".repeat(121), "a'b"]) expect(await melden("einsatzleiter", "chat_problem", "baustelle", ref)).toBe("22023");
  });
  it.fails("PORTE C1 · objekt_art NUL → 22023 attendu ; obtenu 23502 (l'id devient NULL, la contrainte primaire refuse) — besoins/porte-objekt-art-null.patch", async () => {
    expect(await melden("einsatzleiter", "chat_problem", null, "a1b2c3d4")).toBe("22023");
  });
  it("constat (même porte) : objekt_art NUL → 23502, rien d'écrit (refus quand même ; seul le code est faux)", async () => {
    expect(await melden("einsatzleiter", "chat_problem", null, "a1b2c3d4")).toBe("23502");
  });
  it("le patch proposé (besoins/porte-objekt-art-null.patch) donne 22023 et ne change rien d'autre ; la porte d'origine est remise après", async () => {
    // la porte en vigueur = la DERNIÈRE migration qui la définit (pose n : 20261218595600 frist_vorwaerts, après 730700)
    const KOPF = "create or replace function public.zwilling_ereignis_melden(";
    const LETZTE = fs.readdirSync(path.join(DIR, "migrations")).filter((f) => f.endsWith(".sql")).sort()
      .filter((f) => fs.readFileSync(path.join(DIR, "migrations", f), "utf8").includes(KOPF)).pop();
    const MTOR = fs.readFileSync(path.join(DIR, "migrations", LETZTE), "utf8");
    const a = MTOR.indexOf(KOPF);
    const orig = MTOR.slice(a, MTOR.indexOf("\n$$;", a) + 4);
    const patch = orig.replace("or (p_objekt_art not in (", () => "or (coalesce(p_objekt_art, '') not in (")
      .replace("if v_id !~ '^[a-z0-9_:.#|-]{3,200}$'", () => "if v_id is null or v_id !~ '^[a-z0-9_:.#|-]{3,200}$'");   // fonction : « $' » est un motif de replace
    expect(patch).not.toBe(orig);
    await W.exec(patch);
    try {
      expect(await melden("einsatzleiter", "chat_problem", null, "a1b2c3d4")).toBe("22023");
      expect(await melden("einsatzleiter", "chat_problem", "baustelle", "patch01", "2026-12-14")).toMatchObject({ id: "ereignis:chat_problem:baustelle:patch01" });
      expect(await melden("einsatzleiter", "chat_problem", "kein_objekt", "patch01")).toBe("22023");
    } finally { await W.exec(orig); }
    expect(await melden("einsatzleiter", "chat_problem", null, "a1b2c3d4")).toBe("23502");
  });
  it("sans frist : titre sans date ; frist 'infinity' : refus 22023 propre (titre nul), rien d'écrit", async () => {
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "ohnefrist")).toMatchObject({ id: "ereignis:chat_problem:baustelle:ohnefrist" });
    expect((await q("select titel from public.zwilling_fakten where id = 'ereignis:chat_problem:baustelle:ohnefrist'"))[0].titel).toBe("Problem im Baustellen-Chat — Lage vor Ort klären");
    const inf = await melden("einsatzleiter", "chat_problem", "baustelle", "unendlich", "infinity");
    expect(["22023", "22008"]).toContain(typeof inf === "string" ? inf : "ok");
    expect((await q("select count(*)::int n from public.zwilling_fakten where id like '%unendlich%'"))[0].n).toBe(0);
  });
  it("idempotence : le même appel deux fois = une ligne, même contenu ; casse de la référence → même fait", async () => {
    await melden("einsatzleiter", "chat_problem", "baustelle", "Idem01", "2026-12-14");
    await melden("projektmanager", "chat_problem", "baustelle", "idem01", "2026-12-14");
    const z = await q("select id, frist::text frist, offen, cardinality(melder) m from public.zwilling_fakten where id = 'ereignis:chat_problem:baustelle:idem01'");
    expect(z).toEqual([{ id: "ereignis:chat_problem:baustelle:idem01", frist: "2026-12-14", offen: true, m: 1 }]);
  });
  it("concurrence : deux appels lancés ensemble → une ligne (upsert sur la clé primaire, pas de doublon)", async () => {
    await Promise.all([
      melden("einsatzleiter", "chat_problem", "baustelle", "parallel1", "2026-12-14"),
      melden("projektmanager", "chat_problem", "baustelle", "parallel1", "2026-12-14"),
    ]);
    expect((await q("select count(*)::int n from public.zwilling_fakten where id = 'ereignis:chat_problem:baustelle:parallel1'"))[0].n).toBe(1);
    const [pk] = await q(`select count(*)::int n from pg_index i where i.indrelid = 'public.zwilling_fakten'::regclass and i.indisprimary
                            and (select array_agg(a.attname::text) from pg_attribute a where a.attrelid = i.indrelid and a.attnum = any (i.indkey)) = array['id']`);
    expect(pk.n).toBe(1);
  });
  it("n3 (démarrage d'Ablauf) allumé : chat_problem n'a pas d'Ablauf → aucun refus, aucun démarrage", async () => {
    await schalter({ "n3:q2_reste_1213": "an" });
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "n3probe", "2026-12-14")).toMatchObject({ id: "ereignis:chat_problem:baustelle:n3probe" });
    expect((await q("select public.n3_ereignis_start_ziel('chat_problem') z"))[0].z).toBeNull();
    await q("update public.app_config set value = value - 'n3:q2_reste_1213' where key = 'read_from'");
  });
});

describe("concept 12.2 · (e) zwilling_buero_offen_lesen (C1, 510000) — refus serveur pour MA et sans profil", () => {
  it("MA, sans profil, désactivé : 42501 (PostgREST → 403) ; anon : 42501 ; clé AUS : 55000 avant toute garde", async () => {
    for (const k of ["ma", "ohne", "inaktiv", "anon"]) expect(await als(k, "select public.zwilling_buero_offen_lesen() r"), k).toBe("42501");
    await q("update public.app_config set value = value - 'concept:v2_zwilling_echt_1218' where key = 'read_from'");
    expect(await als("ma", "select public.zwilling_buero_offen_lesen() r")).toBe("55000");
  });
});

describe("concept 12.2 · (b) l'inverse — aller, retour, aller, retour", () => {
  it("l'inverse ne laisse RIEN : retour = l'état d'avant la migration (fonctions, droits, policies, tables, types) ; chat_problem → 22023 ; faits gardés", async () => {
    // défaut prouvé à la relecture (19.12) : l'inverse d'origine laissait zwilling_chat_ereignis_an ; corrigé dans le rollback
    await W.exec(INV);
    expect(await bild()).toBe(VORHER);
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "nachinv", "2026-12-14")).toBe("22023");
    expect((await q("select count(*)::int n from public.zwilling_fakten where id = 'ereignis:chat_problem:baustelle:a1b2c3d4'"))[0].n).toBe(1);
  });
  it("la migration se rejoue après l'inverse, puis l'inverse encore : même état à chaque passage", async () => {
    await W.exec(MIG);
    const an1 = await bild();
    expect(await melden("einsatzleiter", "chat_problem", "baustelle", "wieder01", "2026-12-14")).toMatchObject({ id: "ereignis:chat_problem:baustelle:wieder01" });
    await W.exec(INV); expect(await bild()).toBe(VORHER);
    await W.exec(MIG); expect(await bild()).toBe(an1);
    await W.exec(INV); expect(await bild()).toBe(VORHER);
  });
});
