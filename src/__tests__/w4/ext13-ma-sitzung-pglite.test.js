// ============================================================
//  EXT-13 (28.10.2026) · LA SESSION MITARBEITER EN UN APPEL DES RÔLES.
//  Migration 20261030130300. Après r35 A4/A8, la part du MA par la porte
//  (state:material Ø 96 ms) payait trois fois app_state_ma_sitzung : son filtre
//  appelait aktuelle_rollen (STABLE) pour chaque ligne de role_permissions.
//  Coordination (PR #16, 28.10.2026, Annahme 1) : même signature, volatilité,
//  sécurité, search_path, propriétaire et droits ; aucun verdict ne change.
//   ① un appel de app_state_ma_sitzung → UN appel de aktuelle_rollen (avant :
//     un par ligne de role_permissions, 1810) — rouge sans 130300 ;
//   ② la même réponse que la fonction d'avant (son texte, lu dans
//     20261027035900), pour chaque compte ;
//   ③ la forme de la fonction : signature, volatilité, sécurité, search_path,
//     propriétaire, droits — inchangés (vert aussi sans 130300) ;
//   ④ la matrice des 16 rôles (W4) × les clés : sitzung, lesbar et la part —
//     l'ancienne fonction remise (transaction annulée), aucun verdict ne change.
//  EXT13_OHNE_FIX=1 : la base sans 130300 (① rouge : 1811 appels).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { weltVT2609, basisBauen, kvSchreiben, modusSetzen, KONTEN, SCHLUESSEL } from "./_ext13-welten.js";

const OHNE_FIX = process.env.EXT13_OHNE_FIX === "1";
const KEY = SCHLUESSEL.material;
// la fonction d'avant, mot pour mot (20261027035900)
const SITZUNG_ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql"), "utf8")
  .match(/create or replace function public\.app_state_ma_sitzung\(\)[\s\S]*?end \$function\$;/)[0];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];

/** Sous les claims d'un compte, SANS changer de rôle (les fonctions internes sont fermées aux rôles d'API). */
async function claims(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await basisBauen({ ohne: OHNE_FIX ? ["20261030130300"] : [] });
  await modusSetzen(db, "kv");
  await kvSchreiben(db, await weltVT2609());
  await modusSetzen(db, "tables");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-13 · ① ② un appel des rôles, la même réponse", () => {
  it("① un appel de app_state_ma_sitzung → un appel de aktuelle_rollen (pas un par ligne de role_permissions)", async () => {
    const zeilen = (await eins("select count(*)::int n from public.role_permissions")).n;
    expect(zeilen).toBeGreaterThan(100);
    for (const k of [KONTEN.ma, KONTEN.master]) {
      const n = await claims(k, async () => {
        await db.exec("begin");
        try {
          await db.exec("set local track_functions = 'all'");
          // les compteurs en attente s'additionnent d'une transaction à l'autre (PGlite ne les vide pas) : la différence
          const zaehler = "select coalesce(pg_stat_get_xact_function_calls('public.aktuelle_rollen()'::regprocedure), 0)::int n";
          const vor = (await eins(zaehler)).n;
          await q("select public.app_state_ma_sitzung()");
          return (await eins(zaehler)).n - vor;
        } finally { await db.exec("rollback"); }
      });
      expect(n, `${k.email} : appels de aktuelle_rollen (${zeilen} lignes dans role_permissions)`).toBe(1);
    }
  });

  it("② la même réponse que la fonction d'avant (20261027035900), pour chaque compte", async () => {
    expect(SITZUNG_ALT).toMatch(/any \(public\.aktuelle_rollen\(\)\)/);
    await db.exec(SITZUNG_ALT.replace("public.app_state_ma_sitzung()", "pg_temp.sitzung_alt()"));
    const faelle = [["ohne claims", ""], ["service_role", JSON.stringify({ role: "service_role" })],
      ...[KONTEN.master, KONTEN.lohn, KONTEN.ma].map((k) => [k.email, JSON.stringify({ sub: k.id, role: "authenticated" })])];
    const antworten = {};
    // 30.10.2026 · K3-SAKRA-LN-AENDERN (20261031120300) : la fonction d'avant jugeait aux LIGNES de droits —
    // une ligne de la rôle mitarbeiter (p. ex. ln.sakra_aendern) éteignait la garde de TOUS les MA ; la
    // nouvelle juge à la sorte du compte (aktuelle_rollen = {mitarbeiter}), « aucune ligne » en repli. On compare donc : la nouvelle, lignes Mitarbeiter présentes =
    // l'ancienne, ces lignes retirées (le monde qu'elle connaissait) ; et le trou est montré à part.
    const ohneMaRechte = async (sql) => {
      await db.exec("begin");
      try { await q("delete from public.role_permissions where rolle = 'mitarbeiter'"); return await eins(sql); }
      finally { await db.exec("rollback"); }
    };
    for (const [name, c] of faelle) {
      await q("select set_config('request.jwt.claims', $1, false)", [c]);
      const r = await eins("select public.app_state_ma_sitzung() neu");
      const a = await ohneMaRechte("select pg_temp.sitzung_alt() alt");
      await q("select set_config('request.jwt.claims', '', false)");
      expect(r.neu, name).toBe(a.alt);
      antworten[name] = r.neu;
    }
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.ma.id, role: "authenticated" })]);
    const loch = await eins("select public.app_state_ma_sitzung() neu, pg_temp.sitzung_alt() alt, exists (select 1 from public.role_permissions where rolle = 'mitarbeiter') zeile");
    await q("select set_config('request.jwt.claims', '', false)");
    expect(loch, "avec une ligne Mitarbeiter : l'ancienne fonction perdait le MA, la nouvelle le garde").toEqual({ neu: true, alt: false, zeile: true });
    expect(antworten).toMatchObject({ "ohne claims": false, service_role: false, [KONTEN.ma.email]: true, [KONTEN.master.email]: false });
  });
});

describe("EXT-13 · ③ ④ la forme de la fonction, la matrice des 16 rôles", () => {
  it("③ app_state_ma_sitzung : même signature, volatilité, sécurité, search_path, propriétaire, droits", async () => {
    const f = await eins(`select pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype::text ret, p.provolatile v,
        p.prosecdef def, p.proconfig cfg, pg_get_userbyid(p.proowner) owner, l.lanname lang,
        pg_get_userbyid((select proowner from pg_proc where oid = 'public.app_state_lesbar(text)'::regprocedure)) owner_lesbar
      from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = 'public.app_state_ma_sitzung()'::regprocedure`);
    expect(f).toEqual({ args: "", ret: "boolean", v: "s", def: true, cfg: ["search_path=public, pg_temp"],
      owner: f.owner_lesbar, lang: "plpgsql", owner_lesbar: f.owner_lesbar });
    for (const rolle of ["public", "anon", "authenticated", "service_role"]) {
      const darf = rolle === "public"
        ? (await eins("select coalesce(bool_or(a.grantee = 0), false) b from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where p.oid = 'public.app_state_ma_sitzung()'::regprocedure")).b
        : (await eins("select has_function_privilege($1, 'public.app_state_ma_sitzung()', 'execute') b", [rolle])).b;
      expect(darf, rolle).toBe(false);
    }
  });

  it("④ 16 rôles × les clés : sitzung, lesbar et la part — avec l'ancienne fonction remise, aucun verdict ne change", async () => {
    const ROLLEN = ROLLEN_16.map(([r]) => r);
    expect(ROLLEN).toHaveLength(16);
    const konto = (i) => `00000000-0000-4000-8000-0000e13016${String(i).padStart(2, "0")}`;
    for (const [i, r] of ROLLEN.entries()) {
      const ma = r === "mitarbeiter";
      await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [konto(i), `${r}@ext13r16.test`]);
      await q(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)
        on conflict (id) do nothing`, [konto(i), `${r}@ext13r16.test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r],
        ma ? "m03" : null, ma ? KONTEN.ma.name : null]);
    }
    // les clés à part de D (20261029180600) en plus de celles du monde
    const extra = {
      "state:msgs": [{ id: "x1", maId: "m03", text: "eigen" }, { id: "x2", maId: "m09", text: "fremd" }],
      "state:fahrgemeinschaften": { fahrgemeinschaften: [{ id: "f1", datum: "2026-10-28", fahrer: { maId: "m09", name: "Fremd" }, mitfahrer: [], plaetze: 3 }] },
      "state:anwesen": {},
    };
    for (const [k, v] of Object.entries(extra)) {
      await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [k, JSON.stringify(v)]);
    }
    const schluessel = (await q("select key from public.app_state order by key")).map((r) => r.key);
    expect(schluessel.length).toBeGreaterThan(8);
    const matrix = async () => {
      const aus = {};
      for (const [i, r] of ROLLEN.entries()) {
        await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto(i), role: "authenticated" })]);
        try {
          aus[`${r} · sitzung`] = (await eins("select public.app_state_ma_sitzung() s")).s;
          for (const z of await q(`select k.key, public.app_state_lesbar(k.key) l, md5(public.app_state_eigen_lesen(k.key)::text) e
                                     from public.app_state k order by k.key`)) aus[`${r} · ${z.key}`] = `${z.l}/${z.e}`;
        } finally { await q("select set_config('request.jwt.claims', '', false)"); }
      }
      return aus;
    };
    const neu = await matrix();
    await db.exec("begin");
    let alt;
    // 30.10.2026 · K3-SAKRA-LN-AENDERN : l'ancienne fonction dans SON monde — sans les lignes de droits
    // Mitarbeiter (20261031120300), qu'elle comptait à tort comme un profil de Disposition (voir ②).
    try { await q("delete from public.role_permissions where rolle = 'mitarbeiter'"); await db.exec(SITZUNG_ALT); alt = await matrix(); } finally { await db.exec("rollback"); }
    expect(Object.keys(neu)).toHaveLength(16 * (schluessel.length + 1));
    expect(neu).toEqual(alt);
    // la matrice dit quelque chose : le MA a des parts et des refus, la Dispo lit
    expect(neu["mitarbeiter · sitzung"]).toBe(true);
    expect(neu["administrator · sitzung"]).toBe(false);
    expect(neu[`mitarbeiter · ${KEY}`]).toMatch(/^false\/[0-9a-f]{32}$/);
    expect(neu[`administrator · ${KEY}`]).toMatch(/^true\//);
  }, 300000);
});
