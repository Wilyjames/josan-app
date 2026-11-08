#!/usr/bin/env node
// ============================================================
//  K4-NOTIF-KV-AUS · 29.10.2026 — WIE OFT WIRD DIE KV-KOPIE DER GLOCKE
//  GESCHRIEBEN ? (Koordinator #43 6494482651 ; Vorprüfung des Schalters
//  read_from["notifications:kv"] = "aus")
//
//  NUR LESEN, NUR ZAHLEN. Ausführen wird es der Deploy-Agent, einmal VOR und
//  einmal NACH dem Umlegen ; die Bank src/__tests__/k4/k4-notif-kv-messung-
//  pglite.test.js spielt es auf PGlite. NICHT von der Bank gestartet.
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/k4/notif-kv-messung.mjs --ref <ref> [--fenster 30] [--json]
//      <ref> : nur sbiwnyrmfroabvnbjslj (Staging) oder uvtruhrykxkvjutbzkup
//      (Produktion), beide NUR LESEND ; ersatzweise aus SUPABASE_PROJECT_REF.
//      --fenster : Minuten zwischen den zwei Lesungen (1–240, Standard 30).
//    Exit 2 : keine oder eine andere Ref (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler oder unlesbare Antwort — dann gibt es KEIN Urteil.
//    Exit 0 : gelesen ; das Ergebnis steht in der Zeile SUMME.
//
//  ABSICHERUNG (wie scripts/k4/duplikat-suche.mjs, K4-DUPLIKAT) : jede
//  Abfrage ist ein einzelnes SELECT (geprüft, `nurLesen`, Verbotsliste mit
//  commit/end/begin/; …) und läuft in `begin transaction read only; … ;
//  rollback;`. Kein RPC, kein Schreiben. Der Jeton wird nie ausgegeben.
//
//  WAS GEZÄHLT WIRD — zwei Lesungen im Abstand `--fenster`, die Differenz :
//   · kv_schreibungen   : app_state.version von state:notifv2 (die Kopie der
//     Glocke) und state:notifstatus (Lesestatus der Plan-Hinweise) — jede
//     Schreibung erhöht die Version um 1 ;
//   · kv_kollisionen    : kv_kollision_zaehler (Spur seit 31.10, Schalter
//     kollision_spur), Schlüssel der Glocke, heutiger Tag ;
//   · tabelle_neu       : neue Zeilen in `notifications` (die Glocke lebt —
//     ohne neue Zeilen beweist « 0 KV-Schreibungen » nichts) ;
//   · schalter          : read_from.notifications und read_from["notifications:kv"].
//  Erwartet NACH dem Umlegen : kv_schreibungen state:notifv2 = 0 bei
//  tabelle_neu > 0 ; VORHER : kv_schreibungen ≈ tabelle_neu-Gesten.
//  AUSGABE : nur Schlüssel, Zähler, Zeitstempel — keine Inhalte.
// ============================================================
import process from "node:process";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBT = [STAGING, PRODUKTION];
export const SCHLUESSEL = ["state:notifv2", "state:notifstatus"];

export const VERBOTEN = /\b(insert|update|delete|truncate|alter|drop|create|grant|revoke|copy|call|do|perform|set_config|nextval|setval|pg_advisory\w*|commit|end|begin|start|rollback|savepoint|release|prepare|listen|notify|lock|vacuum|analyze|refresh|security|set|reset|execute|into)\b/i;
export function nurLesen(q) {
  const s = String(q || "").trim();
  if (!/^select\b/i.test(s)) throw new Error("nur ein einzelnes SELECT erlaubt");
  if (/[;\\$]|--|\/\*/.test(s)) throw new Error("mehrere Anweisungen, Kommentar oder Dollar-Zitat — abgelehnt");
  if (VERBOTEN.test(s)) throw new Error("Schreib- oder Transaktionswort in der Abfrage — abgelehnt");
  return s;
}

const liste = SCHLUESSEL.map((k) => `'${k}'`).join(", ");
export function abfragen() {
  return {
    kv: `select key, coalesce(version, 0)::bigint as version, updated_at, coalesce(length(value), 0)::bigint as bytes from public.app_state where key in (${liste})`,
    kollisionen: "select schluessel_gefaltet as schluessel, n::bigint as n from public.kv_kollision_zaehler where tag = current_date and (schluessel_gefaltet like 'state:notif%' or schluessel_gefaltet like '%notif%')",
    tabelle: "select count(*)::bigint as n, max(created_at) as zuletzt, now() as jetzt from public.notifications",
    schalter: "select value -> 'notifications' as notifications, value -> 'notifications:kv' as kv from public.app_config where key = 'read_from'",
  };
}

/** Eine Lesung über `lesen(sql) → rows` (API oder PGlite, beide read only). */
export async function lesungNehmen(lesen, q = abfragen()) {
  for (const sql of Object.values(q)) nurLesen(sql);   // alle geprüft, BEVOR die erste läuft
  const aus = {};
  for (const [name, sql] of Object.entries(q)) {
    const rows = await lesen(nurLesen(sql));
    if (!Array.isArray(rows)) throw new Error(`Antwort unlesbar (${name})`);
    aus[name] = rows;
  }
  return aus;
}

const zahl = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const ohneAnf = (v) => (v == null ? null : String(typeof v === "string" ? v : JSON.stringify(v)).replace(/^"|"$/g, ""));

/** Die Differenz zweier Lesungen — rein, ohne Ein-/Ausgabe. */
export function vergleich(vorher, nachher) {
  const kv = {};
  for (const k of SCHLUESSEL) {
    const a = (vorher.kv || []).find((z) => z && z.key === k);
    const b = (nachher.kv || []).find((z) => z && z.key === k);
    kv[k] = { schreibungen: b && a ? Math.max(0, zahl(b.version) - zahl(a.version)) : b && !a ? zahl(b.version) : 0,
      version: b ? zahl(b.version) : null, bytes: b ? zahl(b.bytes) : null, geaendert: b ? String(b.updated_at) : null };
  }
  const kol = (l) => Object.fromEntries((l || []).map((z) => [String(z.schluessel), zahl(z.n)]));
  const ka = kol(vorher.kollisionen), kb = kol(nachher.kollisionen);
  const kollisionen = Object.fromEntries(Object.keys(kb).map((k) => [k, Math.max(0, kb[k] - (ka[k] || 0))]).filter(([, n]) => n > 0));
  const t0 = zahl(((vorher.tabelle || [])[0] || {}).n), t1 = zahl(((nachher.tabelle || [])[0] || {}).n);
  const s = (nachher.schalter || [])[0] || {};
  const summe = {
    schalter_notifications: ohneAnf(s.notifications), schalter_kv: ohneAnf(s.kv),
    kv_schreibungen_notifv2: kv["state:notifv2"].schreibungen,
    kv_schreibungen_notifstatus: kv["state:notifstatus"].schreibungen,
    kv_kollisionen: Object.values(kollisionen).reduce((a, b) => a + b, 0),
    tabelle_neu: Math.max(0, t1 - t0),
  };
  return { kv, kollisionen, summe };
}

export function zeilen(erg) {
  const out = [];
  for (const [k, v] of Object.entries(erg.kv)) out.push(`KV ${k} schreibungen=${v.schreibungen} version=${v.version} bytes=${v.bytes} geaendert=${v.geaendert}`);
  for (const [k, n] of Object.entries(erg.kollisionen)) out.push(`KOLLISION ${k} n=${n}`);
  out.push("SUMME " + Object.entries(erg.summe).map(([k, v]) => `${k}=${v}`).join(" "));
  return out;
}

/** Ref und Zugang — VOR jedem Netzaufruf. Rend { ref, token } oder { exit, grund }. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = String((i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF) || "").trim();
  if (!ERLAUBT.includes(ref)) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging sbiwnyrmfroabvnbjslj oder Produktion uvtruhrykxkvjutbzkup, nur lesend) — nichts gelesen." };
  if (!String(env.SUPABASE_ACCESS_TOKEN || "").trim()) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt — nichts gelesen." };
  return { ref, token: String(env.SUPABASE_ACCESS_TOKEN).trim() };
}

export function fensterMinuten(argv) {
  const i = argv.indexOf("--fenster");
  const n = i >= 0 ? Number(argv[i + 1]) : 30;
  return Math.max(1, Math.min(240, Number.isFinite(n) ? n : 30));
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
  const min = fensterMinuten(argv);
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend · Fenster:", min, "min");
  let vorher, nachher;
  try {
    vorher = await lesungNehmen((q) => apiLesen(z.ref, z.token, q));
    await new Promise((r) => setTimeout(r, min * 60_000));
    nachher = await lesungNehmen((q) => apiLesen(z.ref, z.token, q));
  } catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  const erg = vergleich(vorher, nachher);
  if (argv.includes("--json")) console.log(JSON.stringify(erg, null, 2));
  else for (const l of zeilen(erg)) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
