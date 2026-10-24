// ============================================================
//  T10 · LOHN-MIROIR + ORDRE-MIGRATION — LE BANC DU LOT.
//
//  DEUX DÉFAUTS MESURÉS, TROIS CLAUSES. Ils n'ont rien en commun sauf
//  d'avoir été trouvés par le même balayage, et de partager la même forme :
//  quelque chose que le dépôt AFFIRME préparer, et que rien ne consomme.
//
//  ① LE MIROIR ÉCRIT QUE PERSONNE NE LIT. `lohn/repository.js` poussait la
//     config de la paie dans `app_config` sous la clef `lohn_konfig`, derrière
//     `dualSchreiben()`, « en attendant que la bascule tables soit câblée ».
//     Elle ne l'a jamais été, et le lecteur n'a jamais été écrit : l'écriture
//     partait vers une ligne que personne n'a jamais relue. Cette clause ARME
//     le double-écrit — le cas où le miroir partait vraiment — et exige que
//     `konfigSetzen` ne touche PLUS `app_config`. Elle était ROUGE avant le
//     retrait (l'upsert partait), elle est verte après.
//
//  ② LA PREUVE, EXÉCUTABLE PLUTÔT QUE RACONTÉE. ① ne dit que « ça n'écrit
//     plus » ; ce qui a AUTORISÉ le retrait, c'est « personne ne lit ». Un
//     grep dans un rapport se périme le lendemain. Cette clause relève donc,
//     à chaque passage, TOUTES les lectures de `app_config` du dépôt — les
//     trois du JS, les quinze du SQL, celle de la fonction de bord — extrait
//     la clef que chacune filtre, et exige que `lohn_konfig` n'y soit pas.
//     Elle exige AUSSI qu'aucune lecture ne soit non filtrée : un
//     `select` sur `app_config` sans `where key = …` relirait la ligne du
//     miroir sans la nommer, et la preuve d'① tomberait sans que personne ne
//     le voie. Verte avant comme après : ce n'est pas un essai de régression,
//     c'est la MESURE qui a permis de couper, remise en jeu à chaque fois.
//
//  ③ L'ORDRE DES NOMS DE FICHIERS EST L'ORDRE D'APPLICATION, et le dépôt
//     l'oubliait. `20260912160000_ln_und_rechnungen_prozesstabellen.sql`
//     touche `public.tankbeleg_zuordnungen` de la ligne 644 à la ligne 1048
//     (une colonne dégarnie, six colonnes ajoutées, trois index, deux
//     déclencheurs, la RLS, deux policies, quatre listes de droits) — mais la
//     table est créée par `20260912180000`, qui porte un nom PLUS GRAND et
//     passe donc APRÈS. Sur base vierge, `supabase db reset` meurt à la 644.
//
//     POURQUOI PERSONNE NE LE VOYAIT : les bancs ne jouent pas l'ordre vrai.
//     `src/__tests__/bugs947/l15/_pglite-dekor.js:49` porte une table
//     `VORHER` qui, sans un mot d'explication, joue 180000 AVANT 160000 ; la
//     même ligne est recopiée dans plusieurs bancs. Le contournement rendait
//     la chaîne verte au banc et laissait le défaut entier sur une vraie base.
//     Cette clause joue donc l'ordre VRAI — `readdirSync().sort()`, rien
//     d'autre — et s'arrête juste après 160000. Elle était ROUGE avant le
//     correctif, avec le nom du fichier qui tombe et la ligne de Postgres.
//
//     ET ELLE NE S'ARRÊTE PAS À « ça passe » : elle relève ensuite ce que
//     160000 était censé poser (la colonne dégarnie, les six colonnes, la
//     RLS, les deux policies). Une chaîne qu'on rend muette en sautant le
//     bloc fautif « passerait » aussi, en laissant la table à moitié faite et
//     la RLS éteinte — c'est-à-dire pire que l'arrêt franc. Le correctif doit
//     rendre l'ÉTAT, pas seulement le silence.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const CIBLE = "20260912160000_ln_und_rechnungen_prozesstabellen.sql";
/** Ce fichier-ci : la clause ④ cite la forme qu'elle interdit, et ne peut
 *  donc pas se dénoncer elle-même. */
const p0 = "t10-lohn-miroir-und-migrationsordnung.test.js";

// ============================================================
//  ① — le miroir ne part plus, double-écrit ARMÉ.
// ============================================================
const MEM = new Map();
/** Tout ce que la façade Supabase a vu passer. Un seul mot compte ici : la
 *  table visée. Le miroir visait `app_config` et rien d'autre. */
const TISCHE = [];
vi.mock("../../lib/storage.js", () => ({
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  sSeriell: async (_k, fn) => fn(),
  seriellesRepository: (_key, roh) => roh,
  // ARMÉ, à l'inverse des bancs voisins qui le coupent : on veut mesurer le
  // chemin où le miroir partait VRAIMENT. Avec `() => false`, la clause
  // serait verte même si l'upsert était toujours là — elle ne mesurerait rien.
  dualSchreiben: () => true,
}));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from(tisch) {
      TISCHE.push(tisch);
      const rien = () => ({ error: null, data: null });
      return { upsert: rien, insert: rien, update: rien, delete: rien,
        select: () => ({ eq: () => ({ maybeSingle: rien }) }) };
    },
  },
}));

const { lohnRepository } = await import("../../modules/lohn/repository.js");

describe("T10 ① le miroir app_config de la config Lohn n'existe plus", () => {
  it("konfigSetzen, double-écrit ARMÉ, ne touche aucune table Supabase", async () => {
    MEM.clear(); TISCHE.length = 0;
    const neu = await lohnRepository.konfigSetzen({ zielStundenWoche: 42 });
    expect(neu.zielStundenWoche, "le réglage est bien passé au magasin KV").toBe(42);
    expect(TISCHE, "aucune table Supabase touchée — le miroir app_config est retiré")
      .toEqual([]);
  });

  it("le dépôt de la paie ne nomme plus app_config du tout", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "src", "modules", "lohn", "repository.js"), "utf8");
    const lignes = src.split("\n")
      .map((l, i) => [i + 1, l])
      .filter(([, l]) => /\bapp_config\b/.test(l) && !/^\s*\/\//.test(l));
    expect(lignes, "plus une seule ligne de CODE ne nomme app_config").toEqual([]);
    expect(/\bdualSchreiben\b/.test(src),
      "et l'import de dualSchreiben est parti avec son seul appelant").toBe(false);
  });
});

// ============================================================
//  ② — la preuve : relevé de TOUTES les lectures de app_config.
// ============================================================
/** Les fichiers de SOURCE du dépôt — jamais les bancs (un banc a le droit de
 *  simuler une lecture), jamais les artefacts fabriqués (`*.json`). */
function sourcesDuDepot() {
  const out = [];
  const marche = (dir, garde) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === "__tests__" || e.name === "node_modules") continue;
        marche(p, garde);
      } else if (garde(e.name)) out.push(p);
    }
  };
  marche(path.join(ROOT, "src"), (n) => /\.(js|jsx|ts)$/.test(n) && !/\.test\.js$/.test(n));
  marche(path.join(ROOT, "supabase"), (n) => /\.(sql|ts)$/.test(n));
  return out;
}

/** Les clefs que le dépôt LIT dans app_config, et les lectures non filtrées. */
function lecturesDeAppConfig() {
  const clefs = new Set();
  const nues = [];
  for (const f of sourcesDuDepot()) {
    const txt = fs.readFileSync(f, "utf8");
    // Côté client/bord : .from("app_config") … .eq("key", "<clef>")
    const js = /\.from\(\s*["']app_config["']\s*\)([\s\S]{0,400}?)(?=;|\n\n)/g;
    for (let m; (m = js.exec(txt)); ) {
      const queue = m[1];
      if (!/\.select\(/.test(queue)) continue;              // upsert/insert : une ÉCRITURE
      const eq = /\.eq\(\s*["']key["']\s*,\s*["']([^"']+)["']\s*\)/.exec(queue);
      if (eq) clefs.add(eq[1]);
      else nues.push(`${path.relative(ROOT, f)} (JS)`);
    }
    // Côté SQL : from [public.]app_config where key = '<clef>'
    const sql = /\bfrom\s+(?:public\.)?app_config\b([\s\S]{0,200}?);/gi;
    for (let m; (m = sql.exec(txt)); ) {
      const eq = /\bkey\s*=\s*'([^']*)'/.exec(m[1]);
      if (eq) clefs.add(eq[1]);
      else if (/\bkey\s*=\s*'/.test(m[1]) === false && !/\|\|/.test(m[1]))
        nues.push(`${path.relative(ROOT, f)} (SQL)`);
    }
  }
  return { clefs: [...clefs].sort(), nues };
}

describe("T10 ② personne ne lit le miroir — la mesure qui a permis de couper", () => {
  it("aucune lecture de app_config ne porte la clef lohn_konfig", () => {
    const { clefs } = lecturesDeAppConfig();
    expect(clefs.length, "le relevé a bien trouvé des lectures (sinon il ne mesure rien)")
      .toBeGreaterThan(5);
    expect(clefs, "la clef du miroir Lohn n'est lue nulle part")
      .not.toContain("lohn_konfig");
  });

  it("aucune lecture de app_config n'est non filtrée", () => {
    // Une lecture sans `where key = …` relirait la ligne du miroir sans la
    // nommer : la clause précédente serait verte et fausse.
    expect(lecturesDeAppConfig().nues).toEqual([]);
  });
});

// ============================================================
//  ③ — la chaîne, jouée dans l'ordre VRAI des noms de fichiers.
// ============================================================
const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");

/** L'ORDRE VRAI, celui que `supabase db reset` applique : le tri des noms, et
 *  RIEN de plus. Aucun `VORHER`, aucun réarrangement : c'est tout l'objet. */
function ordreVrai() {
  const tout = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
  return tout.slice(0, tout.indexOf(CIBLE) + 1);
}

let db;
let tombee = null;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of ordreVrai()) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { tombee = `${f} : ${String(e.message || e).split("\n")[0]}`; break; }
  }
}, 600000);

afterAll(async () => { if (db) await db.close(); });

describe("T10 ④ plus un seul banc ne réordonne la chaîne", () => {
  // 24.10.2026 — RETRAIT DEMANDÉ PAR LA COORDINATION, après le rendu : le
  // contournement n'a plus d'objet, et c'est la raison de cette clause. Ce
  // qu'elle garde n'est pas « VORHER est parti » — un nom se change — mais la
  // PROPRIÉTÉ : aucun banc ne rejoue la chaîne dans un ordre de son cru. Un
  // banc qui réordonne mesure une base que `supabase db reset` ne produira
  // jamais, et le prochain défaut d'ordre repartira invisible comme celui-ci.
  // Elle était ROUGE sur 22 fichiers (le décor partagé et 21 bancs).
  it("aucune source du dépôt ne porte de table de réordonnancement", () => {
    const porteurs = [];
    const marche = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const q = path.join(dir, e.name);
        if (e.isDirectory()) { if (e.name !== "node_modules") marche(q); continue; }
        if (!/\.(js|jsx)$/.test(e.name)) continue;
        if (q === path.join(ROOT, "src", "__tests__", "lauf4", path.basename(p0))) continue;
        const txt = fs.readFileSync(q, "utf8");
        // Une table { "<migration>.sql": "<migration>.sql" } : un fichier de
        // migration qui s'en fait précéder d'un autre, quel que soit le nom
        // de la variable qui la porte.
        if (/\{\s*"\d{14}_[^"]+\.sql"\s*:\s*"\d{14}_[^"]+\.sql"\s*\}/.test(txt))
          porteurs.push(path.relative(ROOT, q));
      }
    };
    marche(path.join(ROOT, "src"));
    expect(porteurs.sort(), "la chaîne se joue dans l'ordre de ses noms, partout")
      .toEqual([]);
  });
});

describe("T10 ③ la chaîne tient dans l'ordre vrai des noms de fichiers", () => {
  it("l'ordre joué est bien le tri des noms, sans réarrangement", () => {
    const l = ordreVrai();
    expect(l.at(-1), "on s'arrête juste après la migration en cause").toBe(CIBLE);
    expect([...l].sort(), "aucun fichier n'est joué hors de son rang").toEqual(l);
    expect(l, "le voisin qui crée la table passe APRÈS : c'est tout le défaut")
      .not.toContain("20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql");
  });

  it("aucune migration ne tombe jusqu'à 20260912160000 incluse", () => {
    expect(tombee, "nom du fichier qui tombe et mot de Postgres").toBe(null);
  });

  it("et 160000 a bien POSÉ son couloir 7, pas seulement survécu", async () => {
    expect(tombee).toBe(null);
    const cols = (await q(`select column_name, is_nullable from information_schema.columns
                            where table_schema = 'public' and table_name = 'tankbeleg_zuordnungen'`))
      .reduce((o, r) => ({ ...o, [r.column_name]: r.is_nullable }), {});
    for (const c of ["tankbeleg_id", "beleg_key", "kasten_key", "week_tag",
      "block_index", "zugeordnet_am"])
      expect(cols, `la colonne ${c} que 160000 ajoute`).toHaveProperty(c);
    expect(cols.beleg_id, "beleg_id est dégarnie (160000:644) : l'uuid se remplira plus tard")
      .toBe("YES");
    const [t] = await q(`select relrowsecurity as rls from pg_class c
                          join pg_namespace n on n.oid = c.relnamespace
                         where n.nspname = 'public' and c.relname = 'tankbeleg_zuordnungen'`);
    expect(t.rls, "la RLS est allumée : une chaîne rendue muette l'aurait laissée éteinte")
      .toBe(true);
    const pol = (await q(`select policyname from pg_policies
                           where schemaname = 'public' and tablename = 'tankbeleg_zuordnungen'
                           order by policyname`)).map((r) => r.policyname);
    expect(pol).toEqual(["tankbeleg_zuordnungen_schreiben", "tankbeleg_zuordnungen_select"]);
  });
});
