// ============================================================
//  Q7b · CONTRE-AUDIT des migrations d'une liste : ce que chacune crée, jugé sur le catalogue d'une base où
//  TOUTES les migrations sont jouées (la définition qui gagne). Pour chaque fonction nommée par une migration :
//  security definer ? search_path ? qui peut l'exécuter (anon / authenticated / public) ? le corps vérifie-t-il
//  l'appelant (auth.uid, une garde, authorize, 42501) ? lit-il une table de paie individuelle ou de santé ?
//  Pour chaque table créée : RLS, policies, droits. Pour chaque inverse : aucune instruction qui efface.
//  Aucune dépendance à vitest (sert aussi aux scripts).
// ============================================================
import fs from "node:fs";
import path from "node:path";

export const MIG = path.join(process.cwd(), "supabase", "migrations");
export const RB = path.join(process.cwd(), "supabase", "rollback");

// Z1 fusion (13.12) : déplacée de q7c-branches-1213-pglite.test.js, à l'identique — UNE liste pour Q7b et Q7c (accord Z1).
/** Lecture de santé motivée : le Verbandbuch, pour qui le tient. */
export const SANTE_MOTIVEE = Object.freeze({
  "20261213630310_zwilling_messung_unfall_verwaltung.sql": "Verwaltung, qui tient le Verbandbuch ; nombre et date seulement",
  "20261213630300_zwilling_messung_schaden.sql": "corps remplacé par 20261213650200 (part Arbeitsunfall sous lesen.verbandbuch) — ③ l'exécute",
  "20261213650200_q7c_messung_haerten.sql": "la part Arbeitsunfall sous hat_recht_fuer(…, 'lesen.verbandbuch') — ③ l'exécute",
  "20261213631100_zwilling_messung_stand.sql": "corps remplacé par 20261213720200 (date du Verbandbuch sous lesen.verbandbuch pour « schaden ») — ③ l'exécute",
  "20261213720200_q7d_messung_stand_verbandbuch.sql": "« unfall » (Verwaltung) ; « schaden » sous hat_recht_fuer(…, 'lesen.verbandbuch') — ③ l'exécute",
});

const ohneKommentar = (t) => t.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Les fonctions et tables qu'un fichier de migration crée (ou redéfinit). */
export function objekteDerMigration(datei) {
  const t = ohneKommentar(fs.readFileSync(path.join(MIG, datei), "utf8"));
  const funktionen = [...new Set([...t.matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?"?(\w+)"?\s*\(/gi)].map((m) => m[1]))];
  const tabellen = [...new Set([...t.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?(\w+)"?/gi)].map((m) => m[1]))];
  return { funktionen, tabellen };
}

/** L'inverse d'une migration : son fichier, et les instructions qui effaceraient des données. */
export function inverseDerMigration(datei) {
  const f = path.join(RB, datei.replace(/\.sql$/, "_inverse.sql"));
  if (!fs.existsSync(f)) return { da: false, loescht: [] };
  const t = ohneKommentar(fs.readFileSync(f, "utf8"));
  const loescht = [...t.matchAll(/\b(delete\s+from\s+[\w."]+|truncate\s+[\w."]+|drop\s+table\s+[\w."]+|drop\s+schema\s+[\w."]+)/gi)].map((m) => m[1]);
  return { da: true, loescht };
}

/** Les tables de paie individuelle et de santé (lecture interdite hors des profils prévus). */
export const PAIE_SANTE = /\b(lohn_abrechnungen|lohn_abrechnungsstand|lohn_exporte|lohn_freigaben|lohn_klaerungsfaelle|lohn_nachweis_azk|lohn_stundensaetze|lohnsatz_kv_eintraege|lohn_kv_eintraege|lohnkosten_kv_perioden|medizinisch_zugriffe|personalakte_dokumente|personalakte_kv_dokumente|arbeitsunfaelle|krankmeldungen?|ma_dokumente)\b/i;

/** Le jugement d'une fonction sur le catalogue. `db` : PGlite où toutes les migrations sont jouées. */
export async function funktionUrteil(db, name) {
  const r = (await db.query(`select p.oid::regprocedure::text sig, p.prosecdef sd, coalesce(array_to_string(p.proconfig, ';'), '') cfg,
      has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') auth,
      exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') oeffentlich,
      pg_get_functiondef(p.oid) def, p.prorettype = 'trigger'::regtype trig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`, [name])).rows;
  return r.map((f) => {
    const body = f.def.slice(f.def.indexOf("AS $"));
    const sp = (f.cfg.match(/search_path=([^;]*)/) || [])[1];
    return {
      sig: f.sig, sd: f.sd, trig: f.trig, searchPath: sp === undefined ? null : sp,
      anon: f.anon, auth: f.auth, oeffentlich: f.oeffentlich,
      // netz_frist_mindest_gf() : garde de la Geschäftsführung (20261208021000) — 42501 à tout autre compte, exécutée par Q7k pour F2b 700000.
      prueftAufrufer: /auth\.uid\(\)|_garde\(|authorize\(|hat_recht\(|42501|zwilling_konto_profile|konto_gueltig|_leitung\(|darf_|ist_dispo|app_state_lesbar|eigene_mitarbeiter_id|netz_frist_mindest_gf\(/i.test(body),
      paieSante: (body.match(PAIE_SANTE) || [])[0] || null,
    };
  });
}

export async function tabelleUrteil(db, name) {
  const r = (await db.query(`select c.relrowsecurity rls, (select count(*)::int from pg_policy p where p.polrelid = c.oid) pol,
      has_table_privilege('anon', c.oid, 'select') anon_sel,
      has_table_privilege('authenticated', c.oid, 'select') auth_sel,
      has_table_privilege('authenticated', c.oid, 'insert') or has_table_privilege('authenticated', c.oid, 'update')
        or has_table_privilege('authenticated', c.oid, 'delete') auth_schreib,
      (select coalesce(json_agg(json_build_object('n', polname, 'cmd', polcmd, 'q', pg_get_expr(polqual, polrelid), 'c', pg_get_expr(polwithcheck, polrelid))), '[]') from pg_policy p where p.polrelid = c.oid) pols
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [name])).rows;
  return r[0] || null;
}
