#!/usr/bin/env node
// ============================================================
//  K3-DUPLIKATE · 29.10.2026 — DOPPELTE EINTRÄGE JE DOMÄNE
//  (Koordinator #36 6498374477, Teil C)
//
//  NUR LESEN, NUR ZAHLEN UND IDS. Ausführen wird es der Deploy-Agent ; die
//  Bank src/__tests__/k3/duplikate-suche-pglite.test.js spielt es auf PGlite.
//
//    SUPABASE_ACCESS_TOKEN=… node scripts/prod/duplikate-suche.mjs --ref <ref> [--nur-lesen-prod] [--json]
//      <ref> : Staging sbiwnyrmfroabvnbjslj ; Produktion uvtruhrykxkvjutbzkup
//      NUR mit --nur-lesen-prod. Ersatzweise aus SUPABASE_PROJECT_REF.
//    Exit 2 : keine, eine fremde Ref, oder Produktion ohne --nur-lesen-prod
//             (VOR jedem Netzaufruf).
//    Exit 1 : SUPABASE_ACCESS_TOKEN fehlt (VOR jedem Netzaufruf).
//    Exit 3 : Lesefehler — dann gibt es KEIN Urteil.
//    Exit 0 : gelesen ; das Urteil steht in der Zeile SUMME.
//
//  ABSICHERUNG. Jede Abfrage ist ein einzelnes SELECT (geprüft mit `nurLesen`
//  aus scripts/k4/duplikat-suche.mjs) und läuft in
//  `begin transaction read only; … ; rollback;`. Nichts wird gelöscht oder
//  zusammengeführt — darüber entscheidet der Inhaber. Der Jeton wird nie
//  ausgegeben.
//
//  WAS GESUCHT WIRD : Schlüssel, die die Bank NICHT schon per Unique-Index
//  erzwingt (normalisiert : trim, Groß/Klein, Trennzeichen) ; gelöschte
//  Zeilen (deleted_at) zählen nicht. Siehe DOMAENEN.
//
//  AUSGABE : Domäne, Zähler und die ids der Gruppe (älteste zuerst) — nie der
//  Schlüssel selbst, keine Namen, keine Werte.
// ============================================================
import process from "node:process";
import { nurLesen, PRODUKTION, STAGING } from "../k4/duplikat-suche.mjs";

export { PRODUKTION, STAGING };
export const SCHALTER_PROD = "--nur-lesen-prod";

const norm = (spalte) => `lower(btrim(${spalte}))`;
const gruppe = (tabelle, schluessel, wo = "true", zeit = "created_at") =>
  `select ${schluessel} as k, count(*)::int as n, string_agg(id::text, ',' order by ${zeit}, id) as ids from public.${tabelle} where ${wo} group by 1 having count(*) > 1`;

/** Domäne → ein SELECT, das je Duplikat-Gruppe { n, ids } liefert. */
export const DOMAENEN = {
  mitarbeiter_personalnr: gruppe("mitarbeiter", norm("personalnr"), "deleted_at is null and nullif(btrim(personalnr), '') is not null"),
  mitarbeiter_email: gruppe("mitarbeiter", norm("email"), "deleted_at is null and nullif(btrim(email), '') is not null"),
  mitarbeiter_name: gruppe("mitarbeiter", `regexp_replace(${norm("name")}, '[[:space:]]+', ' ', 'g')`, "deleted_at is null and nullif(btrim(name), '') is not null"),
  fahrzeuge_kennzeichen: gruppe("fahrzeuge", "regexp_replace(upper(kennzeichen), '[^A-Z0-9]', '', 'g')", "nullif(btrim(kennzeichen), '') is not null"),
  baustellen_name: gruppe("baustellen", `regexp_replace(${norm("name")}, '[[:space:]]+', ' ', 'g')`, "deleted_at is null and nullif(btrim(name), '') is not null"),
  baustellen_auftrag_nr: gruppe("baustellen", norm("auftrag_nr"), "deleted_at is null and nullif(btrim(auftrag_nr), '') is not null"),
  ansprechpartner_je_baustelle: gruppe("ansprechpartner", `baustelle_id::text || '|' || ${norm("name")}`, "baustelle_id is not null and nullif(btrim(name), '') is not null"),
  lohn_abrechnung_je_monat: gruppe("lohn_abrechnungen", "mitarbeiter_id::text || '|' || btrim(monat)", "mitarbeiter_id is not null and nullif(btrim(monat), '') is not null"),
  checkins_gleicher_zeitpunkt: gruppe("checkins", "mitarbeiter_id::text || '|' || am::text", "mitarbeiter_id is not null and am is not null", "am"),
};

/** Liest jede Domäne über `lesen(sql) → rows` (API oder PGlite). Den Schlüssel `k` wirft es sofort weg. */
export async function suche(lesen, domaenen = DOMAENEN) {
  const befunde = {};
  for (const [name, sql] of Object.entries(domaenen)) {
    const rows = await lesen(nurLesen(sql));
    befunde[name] = (rows || []).map((r) => ({ n: Number(r.n), ids: String(r.ids || "").split(",").filter(Boolean) }))
      .sort((a, b) => a.ids[0].localeCompare(b.ids[0]));
  }
  const summe = { domaenen: Object.keys(befunde).length, gruppen: 0, ueberzaehlig: 0 };
  for (const g of Object.values(befunde)) { summe.gruppen += g.length; summe.ueberzaehlig += g.reduce((a, x) => a + x.n - 1, 0); }
  return { befunde, summe };
}

/** Die Zeilen der Ausgabe — nur Domäne, Zähler, ids. */
export function zeilen(erg) {
  const out = [];
  for (const [name, gs] of Object.entries(erg.befunde)) {
    out.push(`DOMAENE ${name} gruppen=${gs.length} ueberzaehlig=${gs.reduce((a, x) => a + x.n - 1, 0)}`);
    for (const g of gs) out.push(`  GRUPPE ${name} n=${g.n} ids=${g.ids.join(",")}`);
  }
  out.push("SUMME " + Object.entries(erg.summe).map(([k, v]) => `${k}=${v}`).join(" "));
  return out;
}

const txt = (v) => String(v == null ? "" : v).trim();

/** Ref und Zugang — VOR jedem Netzaufruf. Rend { ref, token } oder { exit, grund }. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = txt(i >= 0 ? argv[i + 1] : env.SUPABASE_PROJECT_REF);
  if (ref === PRODUKTION && !argv.includes(SCHALTER_PROD)) return { exit: 2, grund: `Produktion nur mit ${SCHALTER_PROD} — nichts gelesen.` };
  if (ref !== PRODUKTION && ref !== STAGING) return { exit: 2, grund: "Ref nicht erlaubt (nur Staging, oder Produktion mit --nur-lesen-prod) — nichts gelesen." };
  if (!txt(env.SUPABASE_ACCESS_TOKEN)) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt — nichts gelesen." };
  return { ref, token: txt(env.SUPABASE_ACCESS_TOKEN) };
}

async function apiLesen(ref, token, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${nurLesen(query)};\nrollback;` }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion", "· nur lesend");
  let erg;
  try { erg = await suche((q) => apiLesen(z.ref, z.token, q)); }
  catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  if (argv.includes("--json")) console.log(JSON.stringify(erg, null, 2));
  else for (const l of zeilen(erg)) console.log(l);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
