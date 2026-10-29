// =============================================================================
// scripts/schalter/f1e-pruefen.mjs — K3-SCHALTER-F1E (29.10.2026, #20 6498479432) :
// PRÜFUNG VOR DEM SCHALTEN von F1 (state:monatsabschluss) und E (state:lohnsaetze),
// NUR LESEND. Runbook: docs/schalter/f1e.md. Schaltet nichts, füllt keine Form.
// =============================================================================
//   node scripts/schalter/f1e-pruefen.mjs --staging
//   node scripts/schalter/f1e-pruefen.mjs --ref <prod> --nur-lesen-prod      (nur Deploy-Agent)
//
// · Die Abfragen sind die lesenden Gesten von scripts/w4/lese-schalter.mjs
//   (status, paritaet, spiegelparitaet); jede läuft in
//   `begin transaction read only; … ; rollback;` — die Datenbank verweigert jede Schreibung.
// · Prod nur mit --nur-lesen-prod; jede andere Ref, kein Ziel oder kein Token: EXIT 2.
// · Ausgabe: Domäne, Modus, Spiegel, Zähler der Parität. Kein Wert, keine Person.
// · EXIT 0 = beide bereit für den nächsten Schritt, 1 = mindestens eine nicht bereit.
// · Read-only-Pfad ohne EXECUTE (42501 auf Staging, 29.10.2026, #43 6499422185) : Spiegel per
//   select aus app_config.kv_spiegel (wie kv_spiegel_an) ; die Paritäten erst per
//   has_function_privilege gefragt — fehlt das Recht, „nur als postgres messbar“, kein Exit 1.
// =============================================================================
import process from "node:process";
import { sqlFuer } from "../w4/lese-schalter.mjs";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
/** Reihenfolge des Schaltens: F1 vor E (Lohn zuletzt). */
export const DOMAENEN = Object.freeze(["monatsabschluss", "lohnsaetze"]);

export function refWaehlen(argv) {
  if (argv.includes("--staging")) return { ref: STAGING };
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (ref === STAGING) return { ref };
  if (ref === PRODUKTION) {
    return argv.includes("--nur-lesen-prod") ? { ref } : { fehler: "Prod nur mit --nur-lesen-prod" };
  }
  return { fehler: "Ziel: --staging oder --ref <prod> --nur-lesen-prod" };
}

/** Nur ein einzelnes select/with ohne Schreibwort und ohne Form-Füllen. */
export function nurLesend(sql) {
  const s = String(sql).trim().replace(/;\s*$/, "");
  if (!/^(select|with)\b/i.test(s) || s.includes(";")) return false;
  if (/\b(insert|update|delete|drop|alter|create|truncate|grant|revoke)\b/i.test(s)) return false;
  if (/kv_lese_paritaet\(\s*'[a-z_]+'\s*,\s*true\s*\)/i.test(s)) return false;
  if (/_form_fuellen\s*\(|kv_spiegel_angleichen\([^)]*,\s*true\s*\)/i.test(s)) return false;
  return true;
}

export const NUR_POSTGRES = "nur als postgres messbar";
const RECHT_FEHLT_RE = /42501|permission denied for function/i;
/** Funktionen je Geste, die der Read-only-Pfad ausführen müsste (beide CASE-Zweige zählen :
 *  Postgres prüft EXECUTE schon beim Aufbau des Ausdrucks). */
export const FUNKTIONEN = Object.freeze({
  paritaet: ["public.kv_lese_paritaet(text, boolean)"],
  spiegelparitaet: ["public.kv4_paritaet(text, text, jsonb, text, boolean)", "public.kv_spiegel_angleichen(text, boolean)"],
});
export const rechtSql = (sigs) => `select ${sigs.map((f) => `has_function_privilege('${f}', 'EXECUTE')`).join(" and ")} as darf`;
const SPIEGEL_FN = "public.kv_spiegel_an(q.spiegel)";
const SPIEGEL_SELECT = "coalesce((select (c.value ->> q.spiegel) = 'an' from public.app_config c where c.key = 'kv_spiegel'), false)";

export function abfragen(dom) {
  if (!DOMAENEN.includes(dom)) throw new Error(`nicht F1/E : ${dom}`);
  const status = sqlFuer("status", dom);
  if (!status.includes(SPIEGEL_FN)) throw new Error("status-SQL ohne kv_spiegel_an — Ersatz prüfen");
  // kv_spiegel_an braucht EXECUTE, das der Read-only-Pfad nicht hat : derselbe Wert per select
  return { status: status.replace(SPIEGEL_FN, SPIEGEL_SELECT), paritaet: sqlFuer("paritaet", dom), spiegelparitaet: sqlFuer("spiegelparitaet", dom) };
}

/** Eine Domäne über `lesenFn(sql) → rows`. Paritäten nur mit EXECUTE ; fehlt es (Vorabfrage oder
 *  42501), steht die Geste in `nurPostgres`. Jeder andere Fehler bleibt einer. */
export async function messen(lesenFn, dom) {
  const q = abfragen(dom);
  const [status] = await lesenFn(q.status);
  const nurPostgres = [];
  const mitRecht = async (geste) => {
    const [d] = await lesenFn(rechtSql(FUNKTIONEN[geste]));
    if (!d || d.darf !== true) { nurPostgres.push(geste); return null; }
    try { return (await lesenFn(q[geste]))[0].r; } catch (e) {
      if (RECHT_FEHLT_RE.test(String((e && e.message) || e))) { nurPostgres.push(geste); return null; }
      throw e;
    }
  };
  const paritaet = await mitRecht("paritaet");
  const spiegelparitaet = await mitRecht("spiegelparitaet");
  return { status, paritaet, spiegelparitaet, nurPostgres };
}

/** Bereit für Form/dual: Spiegel an, Spiegel-Parität 0, Lese-Parität voll, 0 Abweichungen in 24 h. */
// Eine Parität „nur als postgres messbar“ wird übersprungen und benannt (wie d9a7bedce), nicht rot.
export function urteil(dom, { status, paritaet, spiegelparitaet, nurPostgres = [] }) {
  const gruende = [];
  const hinweise = [];
  if (!status || !status.spiegel_an) gruende.push(`${dom}: Spiegel aus`);
  if (nurPostgres.includes("spiegelparitaet")) hinweise.push(`${dom}: Spiegel-Parität ${NUR_POSTGRES}`);
  else {
    const sp = (spiegelparitaet && spiegelparitaet.paritaet) || {};
    for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (Number(sp[f] || 0) > 0) gruende.push(`${dom}: Spiegel-Parität ${f} = ${sp[f]}`);
  }
  if (nurPostgres.includes("paritaet")) hinweise.push(`${dom}: Lese-Parität ${NUR_POSTGRES}`);
  else {
    const p = paritaet || {};
    if (Number(p.schluessel || 0) !== Number(p.gleich || 0)) gruende.push(`${dom}: Lese-Parität ${p.gleich || 0}/${p.schluessel || 0}`);
    for (const f of ["abweichend", "form_fehlt", "unlesbar"]) if (Number(p[f] || 0) > 0) gruende.push(`${dom}: Lese-Parität ${f} = ${p[f]}`);
  }
  if (status && Number(status.abweichungen_24h || 0) > 0) gruende.push(`${dom}: ${status.abweichungen_24h} Abweichung(en) 24h`);
  return hinweise.length ? { bereit: gruende.length === 0, gruende, hinweise } : { bereit: gruende.length === 0, gruende };
}

async function lesen(ref, query) {
  if (!nurLesend(query)) throw new Error("Abfrage nicht lesend — abgebrochen");
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${query};\nrollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status}`);
  return JSON.parse(t);
}

async function main(argv) {
  const z = refWaehlen(argv);
  if (z.fehler) { console.error(z.fehler); return 2; }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt (Umgebung)"); return 2; }
  console.log("Umgebung:", z.ref === STAGING ? "Staging" : "Produktion (nur lesen)");
  let alle = true;
  for (const dom of DOMAENEN) {
    const m = await messen((sql) => lesen(z.ref, sql), dom);
    const { status, paritaet, spiegelparitaet, nurPostgres } = m;
    const u = urteil(dom, m);
    alle = alle && u.bereit;
    const zeig = (geste, v) => (nurPostgres.includes(geste) ? NUR_POSTGRES : JSON.stringify(v));
    console.log(dom.padEnd(16), `modus=${status ? status.modus : "?"}`, `spiegel=${status && status.spiegel_an ? "an" : "aus"}`,
      `formen=${status ? status.formen : "?"}`, `lese=${zeig("paritaet", paritaet)}`, `spiegelpar=${zeig("spiegelparitaet", spiegelparitaet)}`,
      u.bereit ? "BEREIT" : `NICHT BEREIT: ${u.gruende.join(" · ")}`, ...(u.hinweise ? [`· ${u.hinweise.join(" · ")}`] : []));
  }
  return alle ? 0 : 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(String(e.message || e)); process.exitCode = 1; });
}
