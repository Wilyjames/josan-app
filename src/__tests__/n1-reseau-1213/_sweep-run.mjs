// N1 (13.12.2026) — le balayage : chaque fonction réseau exécutable par `authenticated`, pour chaque compte du monde
// m2-s-droits (15 profils Büro, 2 Mitarbeiter, un compte désactivé, un compte sans profil, anon), avec quatre jeux
// d'entrées (tout nul ; vide ; hors bornes ; extrêmes). Chaque appel dans une transaction annulée. On garde le code
// SQLSTATE, le début du message et la durée. DONNÉES INVENTÉES.
import { KONTEN } from "../m2-s-droits/_welt.js";

export const NETZ_MUSTER = "^(netz_|glocke|waechter|relais|smart_relais|tagesbericht_|ablauf|benachrichtig|notif|zwilling_|josan_|kv_zeilen|app_state_eigen|push_)";   // smart_relais : le Relais (staffelstab)
export const KONTO_LISTE = [...Object.keys(KONTEN), "anon"];

const LEER = { text: "", jsonb: "{}", json: "{}", date: "2026-12-13", uuid: "00000000-0000-4000-8000-00000000abcd",
  integer: "0", bigint: "0", smallint: "0", numeric: "0", boolean: "false", "text[]": "{}", "uuid[]": "{}", "date[]": "{}",
  "timestamp with time zone": "2026-12-13T09:00:00Z", "integer[]": "{}", "jsonb[]": "{}" };
const GRENZE = { text: "x".repeat(3000), jsonb: "[[],null,{\"a\":1}]", json: "[]", date: "1900-01-01", uuid: "ffffffff-ffff-4fff-bfff-ffffffffffff",
  integer: "-2147483648", bigint: "-1", smallint: "-1", numeric: "-1e30", boolean: "true", "text[]": "{\"\",\"\"}", "uuid[]": "{}",
  "date[]": "{1900-01-01,2999-12-31}", "timestamp with time zone": "2999-12-31T23:59:59Z", "integer[]": "{-1,-1}", "jsonb[]": "{}" };
const ZUKUNFT = { date: "2999-12-31", integer: "2147483647", bigint: "9223372036854775807", jsonb: "[]", text: "x'; select 1; --",
  "timestamp with time zone": "1900-01-01T00:00:00Z", numeric: "1e30", "date[]": "{2999-12-31}" };
const WERTE = {
  null: () => null,
  leer: (t) => LEER[t] ?? null,
  grenze: (t) => GRENZE[t] ?? null,
  zukunft: (t) => ZUKUNFT[t] ?? LEER[t] ?? null,
};
export const VARIANTEN = Object.keys(WERTE);

export async function funktionen(db, muster = NETZ_MUSTER) {
  return (await db.query(`select p.oid::int oid, p.proname name, pg_get_function_identity_arguments(p.oid) sig,
      coalesce((select array_agg(format_type(t, null) order by i) from unnest(p.proargtypes) with ordinality u(t, i)), '{}') typen,
      p.pronargdefaults nd, p.provolatile vol
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f' and p.proname ~ $1 and pg_get_function_result(p.oid) <> 'trigger'
      and has_function_privilege('authenticated', p.oid, 'execute') order by 2, 3`, [muster])).rows;
}

async function rolle(db, konto) {
  if (konto === "anon") { await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]); await db.exec("set local role anon"); return; }
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[konto].sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
}

export async function aufruf(db, f, konto, variante, werteIn = null) {
  const werte = werteIn || f.typen.map((t) => WERTE[variante](t));
  const sql = `select public.${f.name}(${f.typen.map((t, i) => `$${i + 1}::${t}`).join(", ")}) r`;
  const t0 = performance.now();
  try { await db.exec("rollback"); } catch { /* aucune transaction ouverte */ }
  try { await db.exec("reset role"); } catch { /* */ }
  await db.exec("begin");
  try {
    await db.exec("set local statement_timeout = '8s'");
    await rolle(db, konto);
    const r = (await db.query(sql, werte)).rows[0]?.r;
    return { code: "ok", ms: Math.round(performance.now() - t0), leer: r == null, r };
  } catch (e) {
    return { code: e.code || "js", msg: String(e.message || e).slice(0, 200), ms: Math.round(performance.now() - t0) };
  } finally { try { await db.exec("rollback"); } catch { /* */ } }
}

/** Texte natif de Postgres (jamais écrit par l'app) : il ne doit jamais sortir d'une fonction réseau. */
export const NATIF = /(permission denied for (table|relation|schema|sequence|view)|relation .* does not exist|column .* does not exist|function .* does not exist|invalid input syntax|null value in column|duplicate key|violates (check|foreign key|not-null|unique)|value too long|operator does not exist|cannot cast|syntax error|more than one row|division by zero|out of range|cannot extract elements|cannot call|structure of query does not match|has no field|missing FROM-clause|could not|stack depth|canceling statement|unrecognized|cannot get array length|cannot deconstruct|malformed array|array subscript|invalid regular expression|numeric field overflow|subscript|is not a scalar|cannot be cast|must be type|requires|unterminated|token .* is invalid)/i;
/** Codes voulus : refus (42501, 28000), rejet d'entrée (22023, P0001…), conflit (PT409, 40001). */
const VOULU = new Set(["42501", "28000", "22023", "P0001", "PT409", "40001", "22004", "P0002", "55000", "02000"]);
export function urteil(r, konto) {
  if (r.code === "ok") return "ok";
  if (konto === "anon" && r.code === "42501") return "refus";
  if (VOULU.has(r.code) && !NATIF.test(r.msg || "")) return r.code === "42501" || r.code === "28000" ? "refus" : "rejet";
  return "roh";
}

// ---- Les clés : toutes celles que les migrations lisent (valeur lue dans leur test), ALLUMÉES, sauf les clés
//      interdites par la propriétaire (jamais allumées, même dans un banc). Calculé à chaque course, depuis l'arbre.
export const VERBOTEN = Object.freeze(["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen",
  "netz:testmodus_1201", "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor",
  "ui:responsive_gesamt", "netz:qe_saisie_1202", "gf:profil_v2", "auth:ma_sitzung_id", "zeit:zf_mineurs",
  "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"]);
export function alleSchalter(migrationsTexte) {
  const o = {};
  const text = migrationsTexte.join("\n");
  for (const m of text.matchAll(/->> *'([a-z_]+[:.][a-z0-9_:.]+)' *\)? *(?:=|in) *\(? *'([a-z_]+)'/g)) if (!(m[1] in o) && m[2] !== "aus") o[m[1]] = m[2];
  for (const m of text.matchAll(/'((?:netz|tagesbericht|zwilling|josan|glocke|waechter|push|ablauf|relais|kette|ketten|komm|bestaetigung|smart):[a-z0-9_]+)'/g)) if (!(m[1] in o)) o[m[1]] = "an";
  for (const m of text.matchAll(/(?:netz_motor_schalter|app_state_schalter_an|komm_schalter_an)\('([a-z_]+[:.][a-z0-9_:.]+)'/g)) if (!(m[1] in o)) o[m[1]] = "an";
  o["josan.gedaechtnis"] = "ein"; o["josan.lernen"] = "ein"; o["smart.staffelstab_lage"] = "ein";
  for (const k of VERBOTEN) delete o[k];
  return o;
}
