// I151b · C2-MIGRATIONS-ALLER-RETOUR (COORDINATION 2, 19.12.2026) — chaque migration du compte 2 a un inverse EXACT.
// Les migrations du compte 2 : 20261219503600 (v2_chat_ereignis, sur la tête), 20261218595000–595400 et 595600 (sql-correctifs
// 01-05 et 07 renumérotés par la pose, sur la tête), la plage 20261219506200–506206 (sql-correctifs)
// et la plage 20261219506300–506399 (rouges-n2-neufs, besoins-audit-final). Le banc prend celles qui sont dans
// supabase/migrations : sur une pose qui n'a pas encore un patch besoins, sa migration n'est pas là, et le banc ne la joue pas.
// Pour chacune, dans l'ordre de la chaîne (harnais de vertretung-pglite : migrationsListe, spielen, DECOR — non modifié) :
//   ① schéma juste avant (S0) → migration (S1) → inverse (S2) : S2 = S0 à l'octet
//      (tables, colonnes, fonctions et leur corps, policies, droits, déclencheurs, index, contraintes, vues, RLS,
//      lignes de role_permissions / rechte_katalog / app_config) ;
//   ② la migration rejouée après l'inverse passe, et donne S1 à l'octet (aller-retour répétable) ;
//   ③ S1 contre S0 : aucune policy existante modifiée ni retirée, aucun droit existant changé, aucune fonction de garde
//      existante redéfinie (fonction citée par une policy, ou nom de garde) — seulement des ajouts ;
//   ④ l'inverse existe dans supabase/rollback/ sous le même horodatage ;
// Après le contrôle, la migration reste posée et la chaîne continue (les suivantes la voient, comme en prod).
// Aucun réseau, aucune base réelle : PGlite seulement.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const ROLLBACK = path.join(process.cwd(), "supabase", "rollback");
// + les patchs sql-correctifs 01-05 et 07 du compte 2, renumérotés par la pose (m, n) en 20261218595000–595400 et 595600
export const C2 = /^(20261219(503600|50620\d|5063\d\d)|20261218595[0-6]00)_[a-z0-9_]+\.sql$/;
const inverseVon = (f) => f.replace(/\.sql$/, "_inverse.sql");

const ALLE = migrationsListe();
const C2_HIER = ALLE.filter((f) => C2.test(f));

// fonctions de garde : citées par une policy, ou nom d'une porte de droits
const GARDE_NAME = /(garde|recht|darf|berechtig|buero_profile|konto_profile|ist_admin|ist_buero|has_role|is_admin)/i;

// 24.12 (A5) : la place d'une colonne = son RANG parmi les colonnes vivantes. PostgreSQL ne redonne jamais le numéro interne d'une colonne
// retirée (ordinal_position garde le trou) : aucun inverse ne peut le rendre sans recréer la table. Une colonne déplacée se voit toujours.
const SNAP = {
  spalten: `select table_schema||'.'||table_name||'.'||column_name k, data_type||'|'||is_nullable||'|'||coalesce(column_default,'')||'|'||row_number() over (partition by table_schema, table_name order by ordinal_position) v
              from information_schema.columns where table_schema not in ('pg_catalog','information_schema') and table_schema not like 'pg_%'`,
  funktionen: `select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' k,
                      pg_get_functiondef(p.oid)||'|acl='||coalesce(p.proacl::text,'') v
                 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where p.prokind in ('f','p') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  policies: `select schemaname||'.'||tablename||'.'||policyname k,
                    permissive||'|'||array_to_string(roles,',')||'|'||cmd||'|'||coalesce(qual,'')||'|'||coalesce(with_check,'') v from pg_policies`,
  relationen: `select n.nspname||'.'||c.relname k, c.relkind::text||'|rls='||c.relrowsecurity||'/'||c.relforcerowsecurity||'|acl='||coalesce(c.relacl::text,'') v
                 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                where c.relkind in ('r','v','m','S','p','f') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  spaltenrechte: `select n.nspname||'.'||c.relname||'.'||a.attname k, a.attacl::text v from pg_attribute a join pg_class c on c.oid = a.attrelid
                    join pg_namespace n on n.oid = c.relnamespace where a.attacl is not null and n.nspname not in ('pg_catalog','information_schema')`,
  schemata: `select nspname k, coalesce(nspacl::text,'') v from pg_namespace where nspname not like 'pg_%' and nspname <> 'information_schema'`,
  trigger: `select n.nspname||'.'||c.relname||'.'||t.tgname k, pg_get_triggerdef(t.oid)||'|'||t.tgenabled::text v from pg_trigger t
              join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where not t.tgisinternal`,
  indexe: `select schemaname||'.'||indexname k, indexdef v from pg_indexes where schemaname not in ('pg_catalog','information_schema')`,
  constraints: `select n.nspname||'.'||c.relname||'.'||k.conname k, pg_get_constraintdef(k.oid) v from pg_constraint k
                  join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  views: `select schemaname||'.'||viewname k, definition v from pg_views where schemaname not in ('pg_catalog','information_schema')`,
  typen: `select n.nspname||'.'||t.typname k, coalesce((select string_agg(e.enumlabel, ',' order by e.enumsortorder) from pg_enum e where e.enumtypid = t.oid), t.typtype::text) v
            from pg_type t join pg_namespace n on n.oid = t.typnamespace
           where t.typtype in ('e','d','c') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'
             and not exists (select 1 from pg_class c where c.oid = t.typrelid and c.relkind <> 'c')`,
};
// les lignes qui portent des droits ou des clés : comparées aussi (une table absente = rien)
const ZEILEN = ["role_permissions", "rechte_katalog", "app_config"];

async function schnappschuss(db) {
  const s = {};
  for (const [teil, sql] of Object.entries(SNAP)) {
    const r = await db.query(sql);
    s[teil] = Object.fromEntries(r.rows.map((x) => [x.k, x.v]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  }
  for (const t of ZEILEN) {
    const da = (await db.query("select to_regclass($1) is not null as da", [`public.${t}`])).rows[0].da;
    s[`zeilen:${t}`] = da ? (await db.query(`select row_to_json(x)::text j from public.${t} x`)).rows.map((x) => x.j).sort() : [];
  }
  return s;
}

/** Les écarts entre deux instantanés : « teil · clé : vorher → nachher ». */
export function unterschiede(a, b) {
  const out = [];
  for (const teil of Object.keys(a)) {
    if (Array.isArray(a[teil])) {
      const A = new Set(a[teil]), B = new Set(b[teil]);
      for (const x of A) if (!B.has(x)) out.push(`${teil} · weg : ${x.slice(0, 160)}`);
      for (const x of B) if (!A.has(x)) out.push(`${teil} · neu : ${x.slice(0, 160)}`);
      continue;
    }
    for (const k of new Set([...Object.keys(a[teil]), ...Object.keys(b[teil])])) {
      if (!(k in b[teil])) out.push(`${teil} · weg : ${k}`);
      else if (!(k in a[teil])) out.push(`${teil} · neu : ${k}`);
      else if (a[teil][k] !== b[teil][k]) out.push(`${teil} · geändert : ${k}`);
    }
  }
  return out;
}

/** ③ : ce que la migration change à une porte de droits EXISTANTE (les ajouts sont permis). */
export function tuerenGeaendert(s0, s1) {
  const out = [];
  for (const [k, v] of Object.entries(s0.policies)) if (s1.policies[k] !== v) out.push(`policy ${k in s1.policies ? "geändert" : "weg"} : ${k}`);
  const inPolicy = Object.values(s0.policies).join(" ");
  for (const [k, v] of Object.entries(s0.funktionen)) {
    const name = k.slice(k.indexOf(".") + 1, k.indexOf("("));
    const garde = GARDE_NAME.test(name) || new RegExp(`\\b${name}\\s*\\(`).test(inPolicy);
    if (!(k in s1.funktionen)) { if (garde) out.push(`Garde-Funktion weg : ${k}`); continue; }
    const acl = (x) => x.slice(x.lastIndexOf("|acl="));
    if (acl(s1.funktionen[k]) !== acl(v)) out.push(`Funktionsrecht geändert : ${k}`);
    else if (garde && s1.funktionen[k] !== v) out.push(`Garde-Funktion neu definiert : ${k}`);
  }
  for (const teil of ["relationen", "spaltenrechte", "schemata"])
    for (const [k, v] of Object.entries(s0[teil])) if (k in s1[teil] && s1[teil][k] !== v) out.push(`${teil} geändert : ${k}`);
  for (const t of ZEILEN.filter((x) => x !== "app_config")) {
    const B = new Set(s1[`zeilen:${t}`]);
    for (const x of s0[`zeilen:${t}`]) if (!B.has(x)) out.push(`${t} · Zeile weg : ${x.slice(0, 160)}`);
  }
  return out;
}

/** Les fonctions existantes que la migration redéfinit (hors gardes) : inventaire, pas une faute. */
const neuDefiniert = (s0, s1) => Object.keys(s0.funktionen).filter((k) => k in s1.funktionen && s1.funktionen[k] !== s0.funktionen[k]);

const lesen = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(ROLLBACK, f), "utf8"));
const versuch = async (fn) => { try { await fn(); return "ok"; } catch (e) { return String(e.message || e).split("\n")[0]; } };

const ERG = {};
const GEGEN = {};

// CONTRE-ÉPREUVE (I151b, décision COORDINATION 2) : les patchs ABANDONNÉS sur n (sqln-01…05, sqln-07, sql-06), figés dans
// gegenprobe/ (copie de leurs fichiers SQL, jamais dans supabase/migrations). Joués avec leur inverse sur la chaîne de la tête,
// ils doivent faire rougir le contrôle ① : leur inverse défait le correctif déjà posé (595xxx, 570000). Après chaque essai, la
// migration de la tête qui porte le correctif est rejouée : le schéma revient à celui de la tête (vérifié).
const GEGENPROBE = path.join(process.cwd(), "src", "__tests__", "c2-migrations-aller-retour-1219", "gegenprobe");
export const ABANDONNE = Object.freeze({
  "20261219506200_v2_dossier_grund.sql": "20261218595000_v2_dossier_grund.sql",
  "20261219506201_v2_r10_schicht_offen_schliessen.sql": "20261218595100_v2_r10_schicht_offen_schliessen.sql",
  "20261219506202_v2_l2_konflikt_gedeckt.sql": "20261218595200_v2_l2_konflikt_gedeckt.sql",
  "20261219506203_v2_ueberwachung_puls_gruppen.sql": "20261218595300_v2_ueberwachung_puls_gruppen.sql",
  "20261219506204_v2_signal_marken_serverzeit.sql": "20261218595400_v2_signal_marken_serverzeit.sql",
  "20261219506205_v2_dossier_zweiter_nicht_entscheider.sql": "20261218570000_v2_dossier_zweiter_entscheider.sql",
  "20261219506206_zwilling_ereignis_frist_vorwaerts.sql": "20261218595600_zwilling_ereignis_frist_vorwaerts.sql",
});
const gegen = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(GEGENPROBE, f), "utf8"));

// LA GARDE 570000 : « zweite Person » ≠ celui qui a stocké ET ≠ celui qui a décidé (zwilling_entscheidung_zweiter_setzen).
export const GARDE_570000 = /p_zweiter\s*=\s*e\.erstellt_von\s+or\s+p_zweiter\s+is\s+not\s+distinct\s+from\s+e\.entschieden_von/;
async function garde570000(d) {
  const r = await d.query("select pg_get_functiondef('public.zwilling_entscheidung_zweiter_setzen(text,uuid)'::regprocedure) d");
  return GARDE_570000.test(r.rows[0].d);
}
/** Les migrations qui redéfinissent une fonction de `f` après elle, et ainsi de suite pour chacune d'elles (leurs gardes comparent les corps en place). */
const spaeterDefiniert = (f) => {
  const namen = (x) => new Set([...fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", x), "utf8").matchAll(/create or replace function public\.(\w+)\s*\(/gi)].map((m) => m[1]));
  const raus = new Set([f]);
  for (const x of raus) { const meine = namen(x); for (const y of ALLE) if (y > x && !raus.has(y) && [...namen(y)].some((n) => meine.has(n))) raus.add(y); }
  raus.delete(f); return [...raus].sort();
};
let db;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of ALLE) {
    if (!C2.test(f)) { await spielen(db, f); continue; }
    const e = (ERG[f] = { inverse: fs.existsSync(path.join(ROLLBACK, inverseVon(f))) });
    const s0 = await schnappschuss(db);
    await spielen(db, f);
    const s1 = await schnappschuss(db);
    e.wirkung = unterschiede(s0, s1);
    e.tueren = tuerenGeaendert(s0, s1);
    e.neuDefiniert = neuDefiniert(s0, s1);
    if (!e.inverse) continue;
    e.inverseLauf = await versuch(() => db.exec(lesen(inverseVon(f))));
    e.nachInverse = unterschiede(s0, await schnappschuss(db));
    e.nochmal = await versuch(() => spielen(db, f));
    e.nachNochmal = unterschiede(s1, await schnappschuss(db));
  }
  GEGEN.gardeKette = await garde570000(db);
  for (const [f, korrektur] of Object.entries(ABANDONNE)) {
    const g = (GEGEN[f] = {});
    const kopf = await schnappschuss(db);
    // 26.12.2026 : la tête a grandi (24.12 : 005500, 005800, 007600 redéfinissent les mêmes fonctions). L'essai se fait sous elles : leurs inverses d'abord,
    // du plus récent au plus ancien ; puis elles sont rejouées, et c'est la tête ENTIÈRE qui doit revenir à l'octet.
    g.spaeter = spaeterDefiniert(korrektur);
    for (const x of [...g.spaeter].reverse()) await db.exec(lesen(inverseVon(x)));
    const s = await schnappschuss(db);
    g.aller = await versuch(() => db.exec(gegen(f)));
    g.retour = await versuch(() => db.exec(gegen(inverseVon(f))));
    g.nachInverse = unterschiede(s, await schnappschuss(db));
    g.garde = await garde570000(db);
    await spielen(db, korrektur);
    for (const x of g.spaeter) await spielen(db, x);
    g.wiederhergestellt = unterschiede(kopf, await schnappschuss(db));
    g.gardeDanach = await garde570000(db);
  }
  // l'inventaire, lisible dans la sortie du banc
  for (const [f, e] of Object.entries(ERG))
    console.log(`[c2-aller-retour] ${f} : ${e.wirkung.length} écarts posés ; inverse ${e.inverseLauf} ; reste après inverse ${e.nachInverse?.length} ; ` +
      `rejeu ${e.nochmal} ; fonctions existantes redéfinies : ${e.neuDefiniert.join(", ") || "aucune"}`);
  // C2_AR_JSON=<fichier> : l'inventaire complet écrit pour le rapport (rien sans la variable)
  if (process.env.C2_AR_JSON) fs.writeFileSync(process.env.C2_AR_JSON, JSON.stringify({ ERG, GEGEN }, null, 1));
}, 900000);

afterAll(async () => { if (db) await db.close(); });

describe("C2 · migrations du compte 2 : aller-retour exact (I151b)", () => {
  it("la chaîne de la tête porte au moins la migration c2 503600, et rien d'autre ne tombe dans la plage sans être listé", () => {
    expect(C2_HIER).toContain("20261219503600_v2_chat_ereignis.sql");
    for (const f of fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).filter((x) => /^(20261219(5036|5062|5063)|20261218595)/.test(x)))
      expect(C2.test(f), f).toBe(true);
  });

  for (const f of C2_HIER) {
    describe(f, () => {
      it("④ l'inverse existe dans supabase/rollback/", () => {
        expect(ERG[f].inverse, inverseVon(f)).toBe(true);
      });
      it("la migration change quelque chose (le banc voit son effet)", () => {
        expect(ERG[f].wirkung.length).toBeGreaterThan(0);
      });
      it("① migration puis inverse : le schéma d'avant, à l'octet", () => {
        expect(ERG[f].inverseLauf).toBe("ok");
        expect(ERG[f].nachInverse).toEqual([]);
      });
      it("② rejouée après l'inverse : elle passe et donne le même schéma", () => {
        expect(ERG[f].nochmal).toBe("ok");
        expect(ERG[f].nachNochmal).toEqual([]);
      });
      it("③ aucune porte de droits existante n'est modifiée : seulement des ajouts", () => {
        expect(ERG[f].tueren).toEqual([]);
      });
    });
  }
});

describe("C2 · garde 570000 et contre-épreuve des patchs ABANDONNÉS sur n (I151b)", () => {
  it("la garde 570000 est en place au bout de la chaîne de la tête (zweite Person ≠ erstellt_von ET ≠ entschieden_von)", () => {
    expect(GEGEN.gardeKette).toBe(true);
  });
  for (const [f, korrektur] of Object.entries(ABANDONNE)) {
    describe(`${f} (abandonné, remplacé par ${korrektur})`, () => {
      it("aller puis inverse sur la tête : ils passent sans erreur, et le schéma n'est PLUS celui de la tête (① rougit)", () => {
        expect(GEGEN[f].aller).toBe("ok");
        expect(GEGEN[f].retour).toBe("ok");
        expect(GEGEN[f].nachInverse.length).toBeGreaterThan(0);
      });
      it(f.includes("506205")
        ? "l'inverse de 506205 RETIRE la garde 570000 ; la rejouer la rend"
        : "la garde 570000 n'est pas touchée par cet essai", () => {
        expect(GEGEN[f].garde).toBe(!f.includes("506205"));
        expect(GEGEN[f].gardeDanach).toBe(true);
      });
      it(`rejouer ${korrektur} rend le schéma de la tête, à l'octet`, () => {
        expect(GEGEN[f].wiederhergestellt).toEqual([]);
      });
    });
  }
});
