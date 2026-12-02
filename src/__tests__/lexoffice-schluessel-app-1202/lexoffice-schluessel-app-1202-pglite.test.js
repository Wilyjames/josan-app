// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — la clé API Lexoffice saisie DANS L'APP (migration 20261202000700, clé
//  lexoffice:schluessel_app_1202, AUS). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//  Le Vault du décor (scripts/lib/migrations-bootstrap.mjs : vault.secrets, decrypted_secrets, create_secret) reçoit ici
//  vault.update_secret et la colonne updated_at, avec la signature de Supabase (supabase_vault) — rien d'autre n'est simulé.
//   (1) clé AUS : setzen / status / loeschen → 55000 (même pour GF) ; le lecteur rend null ; aucun secret créé ;
//   (2) mauvais rôle → 42501 (Kraftstoff-Manager, Lohn, Teamleiter, Mitarbeiter, compte sans profil, GF désactivé),
//       anon → 42501 (aucun droit d'exécution) ;
//   (3) format : vide, blancs, trop court, espace, tabulation, non-ASCII, > 256 → 22023, sans écho de la valeur ;
//   (4) setzen (GF) → { gesetzt, endet_auf = 4 derniers, geaendert_am } et rien d'autre ; status (Admin) idem ;
//       entouré de blancs → rogné ; trace (qui, quand) dans la description du Vault, jamais la valeur ;
//   (5) setzen encore → mise à jour (UNE ligne au Vault), status suit ;
//   (6) la valeur n'est dans AUCUNE table hors du schéma vault ;
//   (7) le lecteur lexoffice_api_schluessel_lesen : service_role seul (authenticated, anon : 42501), definer + search_path '' ;
//   (8) loeschen → la valeur vide, la ligne du Vault reste, le lecteur rend null → le noyau passe en TROCKEN ;
//       le secret lexoffice_tankbeleg_schluessel (005100) jamais touché ;
//   (9) clé repassée AUS → le lecteur rend null, les gestes 55000 ;
//   (10) inverse : 55000 sous la clé ; puis retire les fonctions seules, le Vault intact.
//  CLÉS INVENTÉES (« test-schluessel-… »).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { modus, schluesselAufloesen } from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const INVERSE = (() => {
  const p = path.join(process.cwd(), "supabase", "rollback", "20261202000700_lexoffice_schluessel_app_inverse.sql");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
})();
const CLE = "lexoffice:schluessel_app_1202";
const K1 = "test-schluessel-0000";
const K2 = "test-schluessel-zwei-1234";
const DIENST = "test-dienst-schluessel-5555";   // la clé service_role inventée de 005100 (pg_net)

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else if (k === "service") await db.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const setzen = (k, v) => als(k, "select public.lexoffice_schluessel_setzen($1) r", [v]);
const status = (k) => als(k, "select public.lexoffice_schluessel_status() r");
const loeschen = (k) => als(k, "select public.lexoffice_schluessel_loeschen() r");
const lesen = (k = "service") => als(k, "select public.lexoffice_api_schluessel_lesen() r");
const tresor = () => q("select name, secret, description from vault.secrets where name like 'lexoffice%' order by name");

beforeAll(async () => {
  db = await weltAufbauen();
  // vault.update_secret et updated_at, comme supabase_vault (le décor commun ne pose que create_secret)
  await db.exec(`
    alter table vault.secrets add column if not exists updated_at timestamptz not null default now();
    create or replace view vault.decrypted_secrets as
      select id, name, description, secret as decrypted_secret, created_at, updated_at from vault.secrets;
    create or replace function vault.update_secret(secret_id uuid, new_secret text default null, new_name text default null,
      new_description text default null, new_key_id uuid default null) returns void language sql as $$
      update vault.secrets set secret = coalesce(new_secret, secret), name = coalesce(new_name, name),
        description = coalesce(new_description, description), updated_at = now() where id = secret_id $$;
  `);
  await q("select vault.create_secret($1, 'lexoffice_tankbeleg_schluessel', 'service_role pour pg_net (banc)')", [DIENST]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("lexoffice-schluessel · (1) clé AUS", () => {
  it("55000 pour chaque geste, même la GF ; le lecteur rend null ; rien au Vault", async () => {
    for (const k of ["chefin", "master"]) {
      expect(await setzen(k, K1)).toMatch(/^55000 /);
      expect(await status(k)).toMatch(/^55000 /);
      expect(await loeschen(k)).toMatch(/^55000 /);
    }
    await schalter({ [CLE]: "aus" });
    expect(await setzen("chefin", K1)).toMatch(/^55000 /);
    expect(await lesen()).toBe(null);
    expect((await tresor()).map((t) => t.name)).toEqual(["lexoffice_tankbeleg_schluessel"]);
  });
});

describe("lexoffice-schluessel · clé AN", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });

  it("(2) mauvais rôle → 42501 ; anon → 42501 ; rien n'est écrit", async () => {
    for (const k of ["kraftstoff", "lohn", "teamleiter", "verwaltung", "ma", "ohne", "inaktiv"]) {
      expect(await setzen(k, K1), k).toMatch(/^42501 /);
      expect(await status(k), k).toMatch(/^42501 /);
      expect(await loeschen(k), k).toMatch(/^42501 /);
    }
    expect(await setzen("anon", K1)).toMatch(/^42501 /);
    expect(await status("anon")).toMatch(/^42501 /);
    expect(await loeschen("anon")).toMatch(/^42501 /);
    expect((await tresor()).map((t) => t.name)).toEqual(["lexoffice_tankbeleg_schluessel"]);
  });

  it("status sans clé : gesetzt=false ; loeschen sans clé ne crée rien", async () => {
    expect(await status("chefin")).toEqual({ gesetzt: false, endet_auf: null, geaendert_am: null });
    expect(await loeschen("master")).toEqual({ gesetzt: false, endet_auf: null, geaendert_am: null });
    expect((await tresor()).map((t) => t.name)).toEqual(["lexoffice_tankbeleg_schluessel"]);
    expect(await lesen()).toBe(null);
  });

  it("(3) format → 22023, la valeur jamais dans le message", async () => {
    const falsch = ["", "   ", null, "kurz-123", "test schluessel 0000", "test-schluessel\t0000", "test-schlüssel-00000", "x".repeat(257), "test-schluessel-00\n00"];
    for (const v of falsch) {
      const r = await setzen("chefin", v);
      expect(r, JSON.stringify(v)).toMatch(/^22023 /);
      if (v && v.trim()) expect(r).not.toContain(v.trim());
    }
    expect((await tresor()).map((t) => t.name)).toEqual(["lexoffice_tankbeleg_schluessel"]);
  });

  it("(4) setzen (GF) → trois champs, les 4 derniers caractères ; status (Admin) idem ; trace sans la valeur", async () => {
    const r = await setzen("chefin", K1);
    expect(Object.keys(r).sort()).toEqual(["endet_auf", "geaendert_am", "gesetzt"]);
    expect(r).toMatchObject({ gesetzt: true, endet_auf: "0000" });
    expect(Number.isNaN(Date.parse(r.geaendert_am))).toBe(false);
    expect(JSON.stringify(r)).not.toContain("test-schluessel");
    const s = await status("master");
    expect(Object.keys(s).sort()).toEqual(["endet_auf", "geaendert_am", "gesetzt"]);
    expect(s).toMatchObject({ gesetzt: true, endet_auf: "0000" });
    expect(Date.parse(s.geaendert_am)).toBe(Date.parse(r.geaendert_am));
    expect(JSON.stringify(s)).not.toContain("test-schluessel");
    const t = (await tresor()).find((x) => x.name === "lexoffice_api_schluessel");
    expect(t.secret).toBe(K1);
    const spur = JSON.parse(t.description);
    expect(spur).toMatchObject({ quelle: "app", aktion: "gesetzt", von: KONTEN.chefin.sub });
    expect(Object.keys(spur).sort()).toEqual(["aktion", "am", "quelle", "von"]);   // qui, quand, quoi — jamais la valeur ni ses 4 derniers
    expect(t.description).not.toContain("test-schluessel");
    expect(await lesen()).toBe(K1);
  });

  it("(4) entourée de blancs → rognée", async () => {
    expect(await setzen("master", "  \t" + K1 + " \n")).toMatchObject({ gesetzt: true, endet_auf: "0000" });
    expect(await lesen()).toBe(K1);
  });

  it("(5) setzen encore → mise à jour, une seule ligne au Vault, status suit", async () => {
    const r = await setzen("master", K2);
    expect(r).toMatchObject({ gesetzt: true, endet_auf: "1234" });
    expect(await status("chefin")).toMatchObject({ gesetzt: true, endet_auf: "1234" });
    const t = (await tresor()).filter((x) => x.name === "lexoffice_api_schluessel");
    expect(t).toHaveLength(1);
    expect(t[0].secret).toBe(K2);
    expect(JSON.parse(t[0].description)).toMatchObject({ aktion: "gesetzt", von: KONTEN.master.sub });
    expect(await lesen()).toBe(K2);
  });

  it("(6) la valeur n'est dans AUCUNE table hors du schéma vault", async () => {
    const tabellen = await q(`select format('%I.%I', table_schema, table_name) t from information_schema.tables
      where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema', 'vault')`);
    expect(tabellen.length).toBeGreaterThan(100);
    const treffer = [];
    for (const { t } of tabellen) {
      const n = (await eins(`select count(*)::int n from ${t} x where x::text like '%test-schluessel%'`)).n;
      if (n) treffer.push(t);
    }
    expect(treffer).toEqual([]);
    // ni dans un corps de fonction
    expect((await eins("select count(*)::int n from pg_proc where prosrc like '%test-schluessel%'")).n).toBe(0);
  });

  it("(7) le lecteur : service_role seul ; definer + search_path '' partout", async () => {
    expect(await lesen("chefin")).toMatch(/^42501 /);
    expect(await lesen("master")).toMatch(/^42501 /);
    expect(await lesen("anon")).toMatch(/^42501 /);
    expect(await lesen("service")).toBe(K2);
    const rechte = await eins(`select has_function_privilege('authenticated', 'public.lexoffice_api_schluessel_lesen()', 'execute') a,
      has_function_privilege('anon', 'public.lexoffice_api_schluessel_lesen()', 'execute') n,
      has_function_privilege('service_role', 'public.lexoffice_api_schluessel_lesen()', 'execute') s,
      exists (select 1 from pg_proc p, aclexplode(p.proacl) x where p.oid = 'public.lexoffice_api_schluessel_lesen()'::regprocedure
        and x.grantee = 0) p`);
    expect(rechte).toEqual({ a: false, n: false, s: true, p: false });
    // les trois gestes : authenticated seul ; les aides : personne
    for (const f of ["lexoffice_schluessel_setzen(text)", "lexoffice_schluessel_status()", "lexoffice_schluessel_loeschen()"]) {
      const r = await eins(`select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n,
        has_function_privilege('service_role', $1, 'execute') s`, ["public." + f]);
      expect(r, f).toEqual({ a: true, n: false, s: false });
    }
    for (const f of ["lexoffice_schluessel_app_an()", "lexoffice_schluessel_tor()", "lexoffice_schluessel_zustand()"]) {
      const r = await eins(`select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n,
        has_function_privilege('service_role', $1, 'execute') s`, ["public." + f]);
      expect(r, f).toEqual({ a: false, n: false, s: false });
    }
    const def = await q(`select proname, prosecdef, proconfig from pg_proc where proname like 'lexoffice%schluessel%' order by proname`);
    expect(def.map((d) => d.proname)).toEqual(["lexoffice_api_schluessel_lesen", "lexoffice_schluessel_app_an", "lexoffice_schluessel_loeschen",
      "lexoffice_schluessel_setzen", "lexoffice_schluessel_status", "lexoffice_schluessel_tor", "lexoffice_schluessel_zustand"]);
    for (const d of def) { expect(d.prosecdef, d.proname).toBe(true); expect(d.proconfig, d.proname).toEqual(['search_path=""']); }
  });

  it("(8) loeschen → vide, la ligne reste, le lecteur rend null → TROCKEN ; le secret de 005100 intact", async () => {
    const vorher = await lesen();
    const envAn = await schluesselAufloesen({ LEXOFFICE_API_KEY: "" }, async () => vorher);
    expect(modus(envAn)).toBe("echt");
    const r = await loeschen("chefin");
    expect(r).toMatchObject({ gesetzt: false, endet_auf: null });
    expect(Number.isNaN(Date.parse(r.geaendert_am))).toBe(false);
    expect(await status("master")).toMatchObject({ gesetzt: false, endet_auf: null });
    const t = await tresor();
    expect(t.map((x) => x.name)).toEqual(["lexoffice_api_schluessel", "lexoffice_tankbeleg_schluessel"]);
    expect(t[0].secret).toBe("");
    expect(JSON.parse(t[0].description)).toMatchObject({ aktion: "entfernt", von: KONTEN.chefin.sub });
    expect(t[1].secret).toBe(DIENST);
    expect(await lesen()).toBe(null);
    const env = await schluesselAufloesen({ LEXOFFICE_API_KEY: "" }, async () => lesen());
    expect(modus(env)).toBe("trocken");
    // l'env de l'Edge garde la priorité
    expect(modus(await schluesselAufloesen({ LEXOFFICE_API_KEY: "test-schluessel-env-1" }, async () => lesen()))).toBe("echt");
    // et la clé se repose
    expect(await setzen("chefin", K1)).toMatchObject({ gesetzt: true, endet_auf: "0000" });
    expect((await tresor()).filter((x) => x.name === "lexoffice_api_schluessel")).toHaveLength(1);
  });

  it("(9) clé repassée AUS → le lecteur rend null (env / trocken), les gestes 55000 ; la valeur reste au Vault", async () => {
    await schalter({ [CLE]: "aus" });
    expect(await lesen()).toBe(null);
    expect(await status("chefin")).toMatch(/^55000 /);
    expect((await tresor()).find((x) => x.name === "lexoffice_api_schluessel").secret).toBe(K1);
    await schalter({ [CLE]: "an" });
    expect(await lesen()).toBe(K1);
  });
});

describe("lexoffice-schluessel · (10) inverse", () => {
  it("55000 sous la clé ; ensuite les fonctions seules partent, le Vault reste", async () => {
    expect(INVERSE).toMatch(/55000/);
    const sql = INVERSE.replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/vault\.|delete\s+from|truncate|drop\s+table/i);   // ni le Vault, ni une donnée
    expect(sql.match(/drop function if exists public\.lexoffice_[a-z_]+\(/g)).toHaveLength(7);
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INVERSE)).rejects.toMatchObject({ code: "55000" });
    expect((await q("select 1 from pg_proc where proname = 'lexoffice_schluessel_setzen'")).length).toBe(1);
    await schalter({ [CLE]: "aus" });
    await db.exec(INVERSE);
    expect((await q("select proname from pg_proc where proname like 'lexoffice%schluessel%'")).length).toBe(0);
    expect((await tresor()).map((x) => [x.name, x.secret])).toEqual([["lexoffice_api_schluessel", K1], ["lexoffice_tankbeleg_schluessel", DIENST]]);
    // la fonction de 005100 reste
    expect((await q("select 1 from pg_proc where proname = 'kraftstoff_lexoffice_ticken'")).length).toBe(1);
  });
});
