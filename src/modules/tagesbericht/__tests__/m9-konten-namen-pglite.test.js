// ============================================================
//  TAGESBERICHT · M9 point 6 — tagesbericht_konten_namen() (20261126200000) sous un vrai Postgres (PGlite, toutes les
//  migrations ; la nôtre jouée APRÈS les droits de table de Supabase, comme en prod). Comptes et noms INVENTÉS, neutres.
//   ⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue
//   ① la leitung (GF, Administration) reçoit [{ profil_id, name }] : les SEULS comptes Büro actifs au nom rempli, le nom
//     coupé de ses blancs, aucun autre champ ; ni compte inactif, ni Mitarbeiter, ni nom vide
//   ② un compte Büro → 42501 ; un Mitarbeiter, un compte inactif, anon → 42501
//   ③ module éteint (tagesbericht:modul absent ou « aus ») → 42501, même pour la leitung
//   ④ forme : SECURITY DEFINER, search_path '', STABLE ; EXECUTE authenticated et service_role, jamais anon ni PUBLIC ;
//     role_permissions intact
//   ⑤ texte : aucun DELETE, aucun DROP, aucun droit du catalogue, aucune table de paie
//   ⑥ inverse : la fonction part (42883), rien d'autre ; la migration se rejoue
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261126200000_tagesbericht_konten_namen.sql";
const MIG_TEXT = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261126200000_tagesbericht_konten_namen_inverse.sql");

const uid = (i) => `00000000-0000-4000-8000-0000112620${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:     { sub: uid(1), email: "konto.eins@m9.test",  role: "disposition", drole: "chefin",     name: "Leitung Eins", aktiv: true },
  admin:  { sub: uid(2), email: "konto.zwei@m9.test",  role: "admin",       drole: "master",     name: "Admin Zwei",   aktiv: true },
  buero:  { sub: uid(3), email: "konto.drei@m9.test",  role: "disposition", drole: "verwaltung", name: "  Büro Drei  ", aktiv: true },
  leer:   { sub: uid(4), email: "konto.vier@m9.test",  role: "disposition", drole: "verwaltung", name: "   ",          aktiv: true },
  weg:    { sub: uid(5), email: "konto.fuenf@m9.test", role: "disposition", drole: "verwaltung", name: "Büro Fünf",    aktiv: false },
  ma:     { sub: uid(6), email: "konto.sechs@m9.test", role: "mitarbeiter", drole: null,         name: "Mitarbeit Sechs", aktiv: true, maId: "m9-ma-6" },
});
const MEINE = new Set(Object.values(K).map((k) => k.sub));

let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const namen = (wer) => als(wer, () => q("select public.tagesbericht_konten_namen() r")).then((r) => r[0].r);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul') || excluded.value`,
  [JSON.stringify(werte)]);
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql"] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await schalter({ "tagesbericht:modul": "an" });
  rechteVorher = await q(RECHTE);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("M9 · point 6 · tagesbericht_konten_namen() (serveur)", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue", async () => {
    expect((await eins("select to_regprocedure('public.tagesbericht_konten_namen()')::text p")).p).toBeNull();
    expect(await code(namen("gf"))).toBe("42883");
    await spielen(db, MIG);
    expect((await eins("select to_regprocedure('public.tagesbericht_konten_namen()')::text p")).p).not.toBeNull();
  });

  it("① la leitung (GF, Administration) : les seuls comptes Büro actifs au nom rempli, [{ profil_id, name }]", async () => {
    for (const wer of ["gf", "admin"]) {
      const r = await namen(wer);
      expect(Array.isArray(r), wer).toBe(true);
      for (const x of r) expect(Object.keys(x).sort(), wer).toEqual(["name", "profil_id"]);
      const meine = r.filter((x) => MEINE.has(x.profil_id));
      expect(meine, wer).toEqual([
        { profil_id: K.buero.sub, name: "Büro Drei" },
        { profil_id: K.gf.sub, name: "Leitung Eins" },
      ]);
      // tout ce qui est rendu est un compte Büro actif au nom rempli (le monde commun compris)
      const ids = r.map((x) => x.profil_id);
      const echt = await q("select id from public.profiles where role = 'disposition' and coalesce(aktiv, false) and btrim(coalesce(name, '')) <> '' order by id");
      expect([...ids].sort(), wer).toEqual(echt.map((x) => x.id));
      expect(JSON.stringify(r)).not.toMatch(/@|verwaltung|chefin|master/);
    }
  });

  it("② un compte Büro → 42501 ; Mitarbeiter, compte inactif, anon → 42501", async () => {
    expect(await code(namen("buero"))).toBe("42501");
    for (const wer of ["ma", "weg", null]) expect(await code(namen(wer)), String(wer)).toBe("42501");
  });

  it("③ module éteint : 42501, même pour la leitung", async () => {
    for (const werte of [{}, { "tagesbericht:modul": "aus" }]) {
      await schalter(werte);
      expect(await code(namen("gf")), JSON.stringify(werte)).toBe("42501");
    }
    await schalter({ "tagesbericht:modul": "an" });
    expect((await namen("gf")).length).toBeGreaterThan(0);
  });

  it("④ forme : SECURITY DEFINER, search_path '', STABLE ; EXECUTE authenticated + service_role, jamais anon ni PUBLIC", async () => {
    const f = await eins(`select p.prosecdef d, p.provolatile v, p.proconfig c,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') srv,
        exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) pub
      from pg_proc p where p.oid = 'public.tagesbericht_konten_namen()'::regprocedure`);
    expect(f).toMatchObject({ d: true, v: "s", anon: false, auth: true, srv: true, pub: false });
    expect(f.c).toEqual(['search_path=""']);
    expect(await q(RECHTE)).toEqual(rechteVorher);
  });

  it("⑤ texte : aucun DELETE, aucun DROP, aucun droit du catalogue, aucune table de paie", () => {
    const sql = MIG_TEXT.replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b|role_permissions|\binsert\b|\bupdate\b/i);
    expect(sql).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(sql).toMatch(/security definer/);
    expect(sql).toMatch(/set search_path = ''/);
  });

  it("⑥ inverse : la fonction part (42883), rien d'autre ; la migration se rejoue", async () => {
    const tabellen = await q("select count(*)::int n from pg_tables where schemaname = 'public'");
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await code(namen("gf"))).toBe("42883");
    expect(await q("select count(*)::int n from pg_tables where schemaname = 'public'")).toEqual(tabellen);
    expect(await q(RECHTE)).toEqual(rechteVorher);
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    expect((await namen("gf")).some((x) => x.profil_id === K.gf.sub)).toBe(true);
  });
});
