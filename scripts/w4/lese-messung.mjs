// =============================================================================
// scripts/w4/lese-messung.mjs — W4 Lese-Umstellung (27.10.2026) : la valeur KV
// se recompose-t-elle depuis ses entités ? LECTURE SEULE, comptes seulement.
// =============================================================================
//   node scripts/w4/lese-messung.mjs [<domaine>|alle] [--staging]
//
// Pour chaque clé d'un domaine du registre (src/data/kvLeseQuellen.js) :
//   ohne_form_exakt  les entités seules redonnent la valeur KV ;
//   mit_form_exakt   avec la forme (kv_lese_form : ordre des listes, champs
//                    hors spécification) — doit valoir `schluessel` ;
//   mit_rest/rest_bytes, ganz : ce que la forme doit porter en plus de
//                    l'ordre (ganz = la valeur entière : le domaine ne gagne
//                    rien à lire ses tables) ;
//   unlesbar         la valeur ne se lit pas dans la forme du miroir.
// Les corps SQL de kvl_* sont relus DANS la migration
// 20261027060000 (entre leurs balises) et posés en ligne : rien n'est créé,
// la requête part dans une transaction read only, annulée. Par défaut Production (la décision du
// Inhaber : Supabase se mesure sur la Production) ; --staging sinon.
// Aucune valeur ne sort : des nombres. Le jeton ne s'imprime jamais.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KV_LESE_QUELLEN } from "../../src/data/kvLeseQuellen.js";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
const HIER = path.dirname(fileURLToPath(import.meta.url));
const MIGRATION = path.join(HIER, "../../supabase/migrations/20261027060000_w4_kv_lesen_tabellen.sql");

function koerper(sql, marke) {
  const m = sql.match(new RegExp(`-- ${marke}-ANFANG[\\s\\S]*?create or replace function public\\.\\w+\\(([^)]*)\\)[\\s\\S]*?as \\$\\$([\\s\\S]*?)\\$\\$;[\\s\\S]*?-- ${marke}-ENDE`));
  if (!m) throw new Error(`Balise ${marke} introuvable dans la migration`);
  return { params: m[1].split(",").map((x) => x.trim().split(/\s+/)[0]), body: m[2].trim() };
}

// Les arguments d'un appel, à partir de la parenthèse ouvrante (guillemets et
// parenthèses imbriquées respectés).
function argumente(s, start) {
  const args = []; let tiefe = 0; let akt = ""; let i = start + 1; let str = false;
  for (; i < s.length; i++) {
    const c = s[i];
    if (str) { akt += c; if (c === "'") str = false; continue; }
    if (c === "'") { str = true; akt += c; continue; }
    if (c === "(") tiefe++;
    if (c === ")") { if (tiefe === 0) break; tiefe--; }
    if (c === "," && tiefe === 0) { args.push(akt.trim()); akt = ""; continue; }
    akt += c;
  }
  args.push(akt.trim());
  return { args, ende: i };
}

function einsetzen(body, params, args) {
  let aus = body;
  params.forEach((p, n) => { aus = aus.replace(new RegExp(`\\b${p}\\b`, "g"), `(${args[n]})`); });
  return `(${aus})`;
}

/** Remplace chaque appel public.<fn>(…) des fonctions balisées par son corps. */
function aufloesen(expr, fns) {
  for (let runde = 0; runde < 6; runde++) {
    let geaendert = false;
    for (const [name, f] of Object.entries(fns)) {
      const marke = `public.${name}(`;
      let i;
      while ((i = expr.indexOf(marke)) >= 0) {
        const { args, ende } = argumente(expr, i + marke.length - 1);
        expr = expr.slice(0, i) + einsetzen(f.body, f.params, args) + expr.slice(ende + 1);
        geaendert = true;
      }
    }
    if (!geaendert) return expr;
  }
  throw new Error("aufloesen : imbrication trop profonde");
}

/** L'expression SQL de la forme d'une valeur, sans fonction créée. */
export function formAusdruck(migrationSql, specExpr, jExpr, zExpr) {
  const fns = Object.fromEntries([["kvl_teil", "KVL-TEIL"], ["kvl_zusammensetzen", "KVL-ZUSAMMEN"], ["kvl_ordnung", "KVL-ORDNUNG"]]
    .map(([n, m]) => [n, koerper(migrationSql, m)]));
  const form = koerper(migrationSql, "KVL-FORM");
  return aufloesen(einsetzen(form.body, form.params, [specExpr, jExpr, zExpr]), fns);
}

/** Même chose pour la recomposition (banc : la mesure = la fonction). */
export function zusammenAusdruck(migrationSql, specExpr, zExpr, daExpr, formExpr) {
  const fns = Object.fromEntries([["kvl_teil", "KVL-TEIL"]].map(([n, m]) => [n, koerper(migrationSql, m)]));
  const z = koerper(migrationSql, "KVL-ZUSAMMEN");
  return aufloesen(einsetzen(z.body, z.params, [specExpr, zExpr, daExpr, formExpr]), fns);
}

export function messSql(migrationSql, domaene) {
  const q = KV_LESE_QUELLEN[domaene];
  if (!q || !q.zeilen) throw new Error(`domaine sans lecture tables : ${domaene}`);
  const spec = `'${JSON.stringify(q.spec).replace(/'/g, "''")}'::jsonb`;
  const schl = `'${q.schluessel.replace(/'/g, "''")}'`;
  const filter = q.praefix ? `left(a.key, length(${schl})) = ${schl} and length(a.key) > length(${schl})` : `a.key = ${schl}`;
  const zeilen = domaene === "notifstatus"
    ? `(select coalesce(jsonb_agg(jsonb_build_object('t', '', 'i', e.leser || '|' || e.notif_id, 'd', e.daten)), '[]'::jsonb) from public.kvs_notifstatus_eintraege(l.value) e)`
    : `(select coalesce(jsonb_agg(jsonb_build_object('t', e.teil, 'i', e.eintrag_id, 'd', e.daten)), '[]'::jsonb) from public.kv4_teile(l.value, ${spec}) e)`;
  const lesbar = domaene === "notifstatus" ? "true" : `public.kv4_lesbar(a.value, ${spec})`;
  return `with a as (select a.key, a.value from public.app_state a where ${filter} and a.value is not null),
  l as (select a.key, a.value, ${lesbar} as ok from a),
  z as (select l.key, l.ok, l.value::jsonb as kv, case when l.ok then ${zeilen} end as zz from l),
  f as (select z.*, case when z.ok then ${formAusdruck(migrationSql, spec, "z.kv", "z.zz")} end as form from z),
  r as (select f.*, case when f.ok then ${zusammenAusdruck(migrationSql, spec, "f.zz", "true", "f.form")} end as rek,
               case when f.ok then ${zusammenAusdruck(migrationSql, spec, "f.zz", "true", "null::jsonb")} end as roh from f)
  select count(*)::int as schluessel,
         count(*) filter (where not ok)::int as unlesbar,
         count(*) filter (where ok and roh = kv)::int as ohne_form_exakt,
         count(*) filter (where ok and rek = kv)::int as mit_form_exakt,
         count(*) filter (where ok and form ? 'r')::int as mit_rest,
         coalesce(sum(octet_length((form -> 'r')::text)) filter (where form ? 'r'), 0)::bigint as rest_bytes,
         count(*) filter (where ok and form ? 'w')::int as ganz,
         coalesce(sum(octet_length((form -> 'o')::text)), 0)::bigint as ordnung_bytes,
         coalesce(sum(octet_length(kv::text)), 0)::bigint as kv_bytes
    from r`;
}

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    // La rôle read_only de l'API n'exécute pas kv4_teile : la transaction est
    // posée EN LECTURE SEULE par la requête elle-même, puis annulée.
    body: JSON.stringify({ query: `begin transaction read only;\n${query};\nrollback;` }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const ziel = argv.find((a) => !a.startsWith("--")) || "alle";
  const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
  const mig = fs.readFileSync(MIGRATION, "utf8");
  const liste = ziel === "alle" ? Object.keys(KV_LESE_QUELLEN).filter((d) => KV_LESE_QUELLEN[d].zeilen) : [ziel];
  console.log("Umgebung:", ref === STAGING ? "Staging" : "Produktion");
  for (const d of liste) {
    try {
      const [z] = await sql(ref, messSql(mig, d));
      console.log(d.padEnd(26), JSON.stringify(z));
    } catch (e) {
      console.log(d.padEnd(26), "nicht messbar :", String(e.message).slice(0, 160));
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
}
