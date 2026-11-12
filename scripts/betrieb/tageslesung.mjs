// =============================================================================
// scripts/betrieb/tageslesung.mjs — G4 / G42 (décision de le propriétaire 09.11.2026,
// audit Business K4 question 3, réponse a) : « l'agent de déploiement lit chaque
// jour des COMPTES seulement ».
// =============================================================================
//   SUPABASE_ACCESS_TOKEN=… node scripts/betrieb/tageslesung.mjs --ref <ref> [--json]
//
// CE QU'IL LIT (G4 : l'état de prod n'était lu par personne ; G42 : aucune
// lecture régulière de la qualité des données) :
//   · les interrupteurs : app_config.read_from (chaque domaine), les leviers de la
//     matrice (app_state_matrix_schalter, app_state_ma_schalter) et les portes C15
//     (app_state_c15_schalter) — des RÉGLAGES, aucune donnée de personne ;
//   · des COMPTES : app_state (clés, octets, clés > 1 Mo), notifications
//     (total, 24 h), event_log (24 h), kv_spiegel_fehler (total, 24 h, 7 j, par
//     domaine sur 7 j), kv_kollision_zaehler (aujourd'hui).
// JAMAIS : une valeur d'app_state, un nom, une adresse, un identifiant de personne.
//
// AUCUNE CIBLE PAR DÉFAUT : --ref est exigé (ni variable d'environnement, ni
// repli). Seuls Staging et Produktion sont acceptés. Chaque requête est un SELECT
// seul (nurLesen, scripts/k4/notif-kv-messung.mjs), exécuté dans
// `begin transaction read only; … ; rollback;`.
// Exit : 0 lu · 1 jeton absent · 2 ref absente ou refusée · 3 lecture tombée (aucun verdict).
// =============================================================================
import process from "node:process";
import { nurLesen, STAGING, PRODUKTION } from "../k4/notif-kv-messung.mjs";

export const ERLAUBT = Object.freeze([STAGING, PRODUKTION]);

export function abfragen() {
  return {
    read_from: "select e.k as domaene, e.v as wert from public.app_config c, jsonb_each_text(c.value) e(k, v) where c.key = 'read_from' order by e.k",
    matrix: "select to_jsonb(s) as z from public.app_state_matrix_schalter s",
    ma: "select to_jsonb(s) as z from public.app_state_ma_schalter s",
    c15: "select s.tuer, s.scharf from public.app_state_c15_schalter s order by s.tuer",
    app_state: "select count(*)::bigint as schluessel, coalesce(sum(octet_length(value)), 0)::bigint as bytes, count(*) filter (where octet_length(value) > 1048576)::bigint as ueber_1mb from public.app_state",
    notifications: "select count(*)::bigint as n, count(*) filter (where created_at > now() - interval '24 hours')::bigint as n_24h from public.notifications",
    event_log: "select count(*) filter (where am > now() - interval '24 hours')::bigint as n_24h from public.event_log",
    spiegel: "select count(*)::bigint as n, count(*) filter (where am > now() - interval '24 hours')::bigint as n_24h, count(*) filter (where am > now() - interval '7 days')::bigint as n_7d from public.kv_spiegel_fehler",
    spiegel_domaene: "select domaene, count(*)::bigint as n from public.kv_spiegel_fehler where am > now() - interval '7 days' group by domaene order by n desc, domaene",
    kollisionen: "select coalesce(sum(n), 0)::bigint as n from public.kv_kollision_zaehler where tag = current_date",
  };
}

/** Une lecture par `lesen(sql) → rows` (API ou PGlite, toujours en lecture seule). */
export async function lesungNehmen(lesen, q = abfragen()) {
  for (const sql of Object.values(q)) nurLesen(sql);   // toutes vérifiées AVANT la première
  const aus = {};
  for (const [name, sql] of Object.entries(q)) {
    const rows = await lesen(nurLesen(sql));
    if (!Array.isArray(rows)) throw new Error(`réponse illisible (${name})`);
    aus[name] = rows;
  }
  return aus;
}

const zahl = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const erste = (l) => (Array.isArray(l) && l[0]) || {};

/** Le relevé : réglages et comptes, rien d'autre. */
export function bericht(l) {
  return {
    read_from: Object.fromEntries((l.read_from || []).map((z) => [String(z.domaene), String(z.wert)])),
    schalter: { matrix: erste(l.matrix).z || null, ma: erste(l.ma).z || null,
      c15: Object.fromEntries((l.c15 || []).map((z) => [String(z.tuer), z.scharf === true])) },
    zaehler: {
      app_state_schluessel: zahl(erste(l.app_state).schluessel), app_state_bytes: zahl(erste(l.app_state).bytes),
      app_state_ueber_1mb: zahl(erste(l.app_state).ueber_1mb),
      notifications: zahl(erste(l.notifications).n), notifications_24h: zahl(erste(l.notifications).n_24h),
      event_log_24h: zahl(erste(l.event_log).n_24h),
      kv_spiegel_fehler: zahl(erste(l.spiegel).n), kv_spiegel_fehler_24h: zahl(erste(l.spiegel).n_24h),
      kv_spiegel_fehler_7d: zahl(erste(l.spiegel).n_7d),
      kv_kollisionen_heute: zahl(erste(l.kollisionen).n),
    },
    kv_spiegel_fehler_7d_je_domaene: Object.fromEntries((l.spiegel_domaene || []).map((z) => [String(z.domaene), zahl(z.n)])),
  };
}

/** Ref et jeton — AVANT tout appel réseau. Aucune cible par défaut. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = String(i >= 0 ? argv[i + 1] || "" : "").trim();
  if (!ref) return { exit: 2, grund: "--ref fehlt — keine Standard-Umgebung ; nichts gelesen." };
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging oder Produktion, nur lesend) — nichts gelesen." };
  if (!String(env.SUPABASE_ACCESS_TOKEN || "").trim()) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt — nichts gelesen." };
  return { ref, token: String(env.SUPABASE_ACCESS_TOKEN).trim() };
}

async function apiLesen(ref, token, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${nurLesen(query)};\nrollback;` }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  let l;
  try { l = await lesungNehmen((q) => apiLesen(z.ref, z.token, q)); }
  catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  const b = { umgebung: z.ref === STAGING ? "Staging" : "Produktion", am: new Date().toISOString(), ...bericht(l) };
  if (argv.includes("--json")) console.log(JSON.stringify(b, null, 2));
  else {
    console.log(`Tageslesung · ${b.umgebung} · nur lesend · ${b.am}`);
    for (const [k, v] of Object.entries(b.read_from)) console.log(`read_from ${k} = ${v}`);
    console.log("schalter", JSON.stringify(b.schalter));
    for (const [k, v] of Object.entries(b.zaehler)) console.log(`${k} = ${v}`);
    for (const [k, v] of Object.entries(b.kv_spiegel_fehler_7d_je_domaene)) console.log(`kv_spiegel_fehler 7d ${k} = ${v}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
