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

export function abfragen(dom) {
  if (!DOMAENEN.includes(dom)) throw new Error(`nicht F1/E : ${dom}`);
  return { status: sqlFuer("status", dom), paritaet: sqlFuer("paritaet", dom), spiegelparitaet: sqlFuer("spiegelparitaet", dom) };
}

/** Bereit für Form/dual: Spiegel an, Spiegel-Parität 0, Lese-Parität voll, 0 Abweichungen in 24 h. */
export function urteil(dom, { status, paritaet, spiegelparitaet }) {
  const gruende = [];
  if (!status || !status.spiegel_an) gruende.push(`${dom}: Spiegel aus`);
  const sp = (spiegelparitaet && spiegelparitaet.paritaet) || {};
  for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (Number(sp[f] || 0) > 0) gruende.push(`${dom}: Spiegel-Parität ${f} = ${sp[f]}`);
  const p = paritaet || {};
  if (Number(p.schluessel || 0) !== Number(p.gleich || 0)) gruende.push(`${dom}: Lese-Parität ${p.gleich || 0}/${p.schluessel || 0}`);
  for (const f of ["abweichend", "form_fehlt", "unlesbar"]) if (Number(p[f] || 0) > 0) gruende.push(`${dom}: Lese-Parität ${f} = ${p[f]}`);
  if (status && Number(status.abweichungen_24h || 0) > 0) gruende.push(`${dom}: ${status.abweichungen_24h} Abweichung(en) 24h`);
  return { bereit: gruende.length === 0, gruende };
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
    const q = abfragen(dom);
    const [status] = await lesen(z.ref, q.status);
    const [{ r: paritaet }] = await lesen(z.ref, q.paritaet);
    const [{ r: spiegelparitaet }] = await lesen(z.ref, q.spiegelparitaet);
    const u = urteil(dom, { status, paritaet, spiegelparitaet });
    alle = alle && u.bereit;
    console.log(dom.padEnd(16), `modus=${status ? status.modus : "?"}`, `spiegel=${status && status.spiegel_an ? "an" : "aus"}`,
      `formen=${status ? status.formen : "?"}`, `lese=${JSON.stringify(paritaet)}`, `spiegelpar=${JSON.stringify(spiegelparitaet)}`,
      u.bereit ? "BEREIT" : `NICHT BEREIT: ${u.gruende.join(" · ")}`);
  }
  return alle ? 0 : 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(String(e.message || e)); process.exitCode = 1; });
}
