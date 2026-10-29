#!/usr/bin/env node
// ============================================================
//  K4-SCHALTER-NOTIF · 29.10.2026 — PRÜF-SKRIPT zum Runbook docs/schalter/notif.md
//  NUR LESEN. Baut auf scripts/k4/notif-kv-messung.mjs (nurLesen, Verbotsliste,
//  read-only-Transaktion) auf und misst EINEN Stand (keine zwei Lesungen) :
//    · schalter : read_from.notifications, read_from["notifications:kv"],
//      app_config.kollision_spur ;
//    · paritaet : glocke_kv_paritaet() (KV state:notifv2 ↔ Tabelle, nur Zahlen) ;
//    · kv       : Version/Bytes von state:notifv2 / state:notifstatus ;
//    · tabelle  : Zeilen in notifications ; kollisionen : kv_kollision_zaehler heute.
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/schalter/notif-pruefen.mjs --ref <ref> [--nur-lesen-prod] [--json]
//    Exit 2 : Ref fehlt/fremd ODER Produktion ohne --nur-lesen-prod (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler — KEIN Urteil.
//    Exit 0 : gelesen ; Zeile STAND und Zeile PHASE.
//    Ohne EXECUTE auf glocke_kv_paritaet() im Lese-Pfad (42501, wie d9a7bedce, #43 6499422185) :
//    paritaet=nur als postgres messbar, bereit_fuer_aus=nur als postgres messbar — kein Exit 3.
// ============================================================
import process from "node:process";
import { nurLesen, zugangPruefen as zugangBasis, PRODUKTION, STAGING, SCHLUESSEL } from "../k4/notif-kv-messung.mjs";

export { PRODUKTION, STAGING };

export function abfragen() {
  const liste = SCHLUESSEL.map((k) => `'${k}'`).join(", ");
  return {
    schalter: "select (select value -> 'notifications' from public.app_config where key = 'read_from') as notifications, (select value -> 'notifications:kv' from public.app_config where key = 'read_from') as kv, (select value from public.app_config where key = 'kollision_spur') as spur",
    paritaet: "select public.glocke_kv_paritaet() as p",
    kv: `select key, coalesce(version, 0)::bigint as version, coalesce(length(value), 0)::bigint as bytes from public.app_state where key in (${liste})`,
    tabelle: "select count(*)::bigint as n, count(*) filter (where zurueckgezogen_am is null)::bigint as offen from public.notifications",
    kollisionen: "select coalesce(sum(n), 0)::bigint as n from public.kv_kollision_zaehler where tag = current_date",
  };
}

export const NUR_POSTGRES = "nur als postgres messbar";
/** Feste Rechte-Frage vor glocke_kv_paritaet() : Postgres prüft EXECUTE schon beim Aufbau des
 *  Ausdrucks. nurLesen sperrt das Wort « execute » — darum nur genau diese Konstante daran vorbei. */
export const RECHT_SQL = "select has_function_privilege('public.glocke_kv_paritaet()', 'EXECUTE') as darf";
const RECHT_FEHLT_RE = /42501|permission denied for function/i;
const lesbar = (sql) => (sql === RECHT_SQL ? sql : nurLesen(sql));

/** Ref + Zugang + Prod-Sperre — VOR jedem Netzaufruf. */
export function zugangPruefen(argv, env) {
  const z = zugangBasis(argv, env);
  if (z.exit === 2) return z;
  const i = argv.indexOf("--ref");
  const ref = String((i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF) || "").trim();
  if (ref === PRODUKTION && !argv.includes("--nur-lesen-prod")) return { exit: 2, grund: "Produktion nur mit --nur-lesen-prod — nichts gelesen." };
  return z;
}

export async function standLesen(lesen, q = abfragen()) {
  for (const sql of Object.values(q)) nurLesen(sql);
  const aus = {};
  for (const [name, sql] of Object.entries(q)) {
    if (name === "paritaet") {
      const [d] = await lesen(RECHT_SQL);
      if (!d || d.darf !== true) { aus.paritaet = []; aus.paritaet_nur_postgres = "EXECUTE fehlt im Lese-Pfad"; continue; }
      try { aus.paritaet = await lesen(nurLesen(sql)); } catch (e) {
        if (!RECHT_FEHLT_RE.test(String((e && e.message) || e))) throw e;
        aus.paritaet = []; aus.paritaet_nur_postgres = "42501 im Lese-Pfad";
      }
      if (!Array.isArray(aus.paritaet)) throw new Error("Antwort unlesbar (paritaet)");
      continue;
    }
    const rows = await lesen(nurLesen(sql));
    if (!Array.isArray(rows)) throw new Error(`Antwort unlesbar (${name})`);
    aus[name] = rows;
  }
  return aus;
}

const zahl = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const wert = (v) => (v == null ? null : String(typeof v === "string" ? v : JSON.stringify(v)).replace(/^"|"$/g, ""));
const objekt = (v) => (v && typeof v === "string" ? JSON.parse(v) : v || {});

/** Rein : Stand → Zahlen + Phase des Runbooks (0 = Tabellen fehlen … 3 = Spur an). */
export function bewerten(stand) {
  const s = (stand.schalter || [])[0] || {};
  const p = objekt(((stand.paritaet || [])[0] || {}).p);
  const t = (stand.tabelle || [])[0] || {};
  const kv = Object.fromEntries((stand.kv || []).map((z) => [z.key, zahl(z.version)]));
  const r = {
    notifications: wert(s.notifications), notifications_kv: wert(s.kv), kollision_spur: wert(s.spur),
    paritaet_kv: zahl(p.kv), paritaet_tabelle: zahl(p.tabelle), nur_kv: zahl(p.nur_kv), nur_tabelle: zahl(p.nur_tabelle), unlesbar: zahl(p.unlesbar),
    tabelle_zeilen: zahl(t.n), tabelle_offen: zahl(t.offen),
    kv_version_notifv2: kv["state:notifv2"] ?? null,
    kollisionen_heute: zahl(((stand.kollisionen || [])[0] || {}).n),
  };
  const nurPg = !!stand.paritaet_nur_postgres;
  if (nurPg) { r.paritaet = NUR_POSTGRES; for (const k of ["paritaet_kv", "paritaet_tabelle", "nur_kv", "nur_tabelle", "unlesbar"]) r[k] = null; }
  const tabellen = r.notifications === "tables";
  const aus = tabellen && r.notifications_kv === "aus";
  r.phase = !tabellen ? 0 : !aus ? 1 : r.kollision_spur !== "an" ? 2 : 3;
  // Vorbedingung für « aus » : alles, was der KV kennt, steht in der Tabelle. Ohne EXECUTE nicht
  // messbar — benannt, nicht geraten (wie d9a7bedce).
  r.bereit_fuer_aus = tabellen && nurPg ? NUR_POSTGRES : tabellen && r.nur_kv === 0 && r.unlesbar === 0;
  return r;
}

export function zeilen(r) {
  const { phase, bereit_fuer_aus, ...rest } = r;
  return ["STAND " + Object.entries(rest).map(([k, v]) => `${k}=${v}`).join(" "), `PHASE ${phase} bereit_fuer_aus=${bereit_fuer_aus}`];
}

async function apiLesen(ref, token, query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${lesbar(query)};\nrollback;` }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await res.text();
  if (!res.ok) throw new Error(`API ${res.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend");
  let r;
  try { r = bewerten(await standLesen((q) => apiLesen(z.ref, z.token, q))); } catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  if (argv.includes("--json")) console.log(JSON.stringify(r, null, 2)); else for (const l of zeilen(r)) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
