// =============================================================================
// scripts/schalter/f2-pruefen.mjs — Schalter F2 VORBEREITEN (nur lesen, nichts umlegen).
// Runbook : docs/schalter/f2.md. Prüft je F2-Domäne, ob der Weg steht
// (Lesequelle im Client-Register, Spiegel an, Lese-Parität, Schalterstand).
//
//   node scripts/schalter/f2-pruefen.mjs plan                         # offline, ohne Netz
//   node scripts/schalter/f2-pruefen.mjs --staging [--gruppe <g>]     # Staging, nur lesend
//   node scripts/schalter/f2-pruefen.mjs --ref <prod> --nur-lesen-prod [--gruppe <g>]
//
// Exit : 0 = alles bereit · 3 = mindestens eine Domäne nicht bereit · 2 = Aufruf/Ziel
// abgelehnt (Prod ohne --nur-lesen-prod, unbekannte Referenz, unbekannte Gruppe) · 1 = Fehler.
// Jede Abfrage läuft in `begin transaction read only … rollback`. Ausgabe nur Zähler und
// Domänennamen, kein Wert. SUPABASE_ACCESS_TOKEN nur aus der Umgebung, wird nie ausgegeben.
// =============================================================================
import { KV_LESE_QUELLEN } from "../../src/data/kvLeseQuellen.js";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";

/** Reihenfolge = Umlege-Reihenfolge. Lohn/Büro zuletzt. Zweig = wo die Lesequelle gebaut ist. */
export const F2_GRUPPEN = [
  { gruppe: "unterkunft", zweig: "ext/f2-unterkunft", domaenen: ["unterkunft", "unterkunft_regeln", "unterkunft_entscheidung_regeln", "unterkunft_vertraege", "unterkunft_zahlungen", "unterkunft_zuordnungen", "unterkunft_elmarke"] },
  { gruppe: "fahrgemeinschaft", zweig: "ext/f2-unterkunft", domaenen: ["fahrgemeinschaft", "fahrgemeinschaft_papierkorb", "fahrgemeinschaft_probleme", "fahrgemeinschaft_regeln", "fahrgemeinschaft_vorschlaege", "fahrgemeinschaften"] },
  { gruppe: "statistik_qm", zweig: "ext/f2-statistik", domaenen: ["statistik", "statistik_befunde", "statistik_entscheidungen", "statistik_wirtschaftregeln", "projekte", "nachtraege", "kundenkataloge", "nichtkonformitaeten", "qm_freigaben", "auditmappen", "nachfassen"] },
  { gruppe: "planung", zweig: "ext/f2-planung", domaenen: ["ketten", "planungsfaelle", "steuerfaelle", "lehren", "finanzen", "distanzmatrix", "aufgabenerinnerung", "aufgabenerinnerung_zurueck"] },
  { gruppe: "kanaele", zweig: "ext/f2-planung", domaenen: ["chatindex", "sakrakanal", "lnklaerung", "smart_bilanz"] },
  { gruppe: "dateien", zweig: "ext/f2-dateien", domaenen: ["dateien_archiv", "dateien_status", "datencenter", "dokumentkatalog", "dokumentation_regeln", "baustellenfotos", "baustellenfotos_papierkorb", "ln_postfach", "fileindex"] },
  { gruppe: "legacy", zweig: "ext/f2-legacy", domaenen: ["anwesen", "durchfuehrung", "brett", "brettack", "anschlaege", "anschlag_lesungen"] },
  { gruppe: "lohn_buero", zweig: "ext/f2-lohn", domaenen: ["lohn", "lohnexporte", "lohnfreigabe", "lohnkonditionen", "lohnsonderfall", "nachweis", "azkkorrektur", "buero", "bueroabschluss", "buerokonfig"] },
];

/** Ziel aus den Argumenten. Prod nur mit --nur-lesen-prod. Gibt { ref } oder { exit, grund }. */
export function zielAus(argv) {
  const i = argv.indexOf("--ref");
  const ref = argv.includes("--staging") ? STAGING : i >= 0 ? argv[i + 1] : null;
  if (!ref) return { exit: 2, grund: "Ziel fehlt : plan, --staging oder --ref <ref> --nur-lesen-prod" };
  if (![PRODUKTION, STAGING].includes(ref)) return { exit: 2, grund: "unbekannte Referenz" };
  if (ref === PRODUKTION && !argv.includes("--nur-lesen-prod")) return { exit: 2, grund: "Prod nur mit --nur-lesen-prod" };
  return { ref };
}

export function gruppenAus(argv) {
  const i = argv.indexOf("--gruppe");
  if (i < 0) return F2_GRUPPEN;
  const g = F2_GRUPPEN.filter((x) => x.gruppe === argv[i + 1]);
  return g.length ? g : null;
}

/** Offline : steht die Lesequelle im Client-Register dieses Stands? */
export function planZeilen(gruppen = F2_GRUPPEN, register = KV_LESE_QUELLEN) {
  return gruppen.flatMap((g) => g.domaenen.map((d) => ({ gruppe: g.gruppe, domaene: d, zweig: g.zweig, quelle: Object.prototype.hasOwnProperty.call(register, d) })));
}

const DOM_RE = /^[a-z][a-z0-9_]{0,39}$/;
/** Nur lesendes SQL je Domäne. Kein update/insert/delete. */
export function sqlLesen(dom) {
  if (!DOM_RE.test(dom)) throw new Error("Domäne ungültig");
  return `select q.domaene, public.kv_spiegel_an(q.spiegel) as spiegel_an,
      coalesce((select c.value ->> ('kvs:' || q.domaene) from public.app_config c where c.key = 'read_from'), 'kv') as modus,
      (select count(*) from public.kv_lese_abweichungen a where a.domaene = q.domaene and a.am > now() - interval '24 hours')::int as abweichungen_24h,
      public.kv_lese_paritaet(q.domaene, false) as paritaet
    from public.kv_lese_quellen q where q.domaene = '${dom}'`;
}

export function hinein(query) { return `begin transaction read only;\n${query};\nrollback;`; }

/** Urteil je Domäne aus der Server-Zeile (oder keiner). */
export function urteil(z) {
  if (!z) return { bereit: false, grund: "Lesequelle fehlt auf dem Server (Migration nicht eingespielt)" };
  const p = z.paritaet || {};
  const nein = [];
  if (!z.spiegel_an) nein.push("Spiegel aus");
  if (Number(p.schluessel || 0) !== Number(p.gleich || 0)) nein.push(`Parität ${p.gleich || 0}/${p.schluessel || 0}`);
  for (const f of ["abweichend", "form_fehlt", "unlesbar"]) if (Number(p[f] || 0) > 0) nein.push(`${f}=${p[f]}`);
  if (Number(z.abweichungen_24h || 0) > 0) nein.push(`${z.abweichungen_24h} Abweichung(en) 24h`);
  return { bereit: nein.length === 0, grund: nein.join(" · "), modus: z.modus };
}

async function sql(ref, query) {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!token) throw new Error("SUPABASE_ACCESS_TOKEN fehlt in der Umgebung");
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: hinein(query), read_only: true }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function main(argv = process.argv.slice(2), { abfrage = sql, log = console.log } = {}) {
  const gruppen = gruppenAus(argv);
  if (!gruppen) { log("unbekannte Gruppe"); return 2; }
  if (argv[0] === "plan") {
    let fehlt = 0;
    for (const z of planZeilen(gruppen)) { if (!z.quelle) fehlt++; log(`${z.gruppe}\t${z.domaene}\t${z.quelle ? "Quelle da" : "Quelle fehlt → " + z.zweig}`); }
    log(`F2 plan : ${fehlt} von ${planZeilen(gruppen).length} ohne Lesequelle in diesem Stand`);
    return fehlt ? 3 : 0;
  }
  const ziel = zielAus(argv);
  if (ziel.exit) { log(ziel.grund); return ziel.exit; }
  log("Umgebung:", ziel.ref === STAGING ? "Staging" : "Produktion (nur lesen)");
  let offen = 0;
  for (const g of gruppen) for (const d of g.domaenen) {
    const [z] = await abfrage(ziel.ref, sqlLesen(d));
    const u = urteil(z);
    if (!u.bereit) offen++;
    log(`${g.gruppe}\t${d}\t${u.modus || "-"}\t${u.bereit ? "bereit" : "NICHT bereit: " + u.grund}`);
  }
  log(`F2 : ${offen} Domäne(n) nicht bereit`);
  return offen ? 3 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((c) => { process.exitCode = c; }, (e) => { console.error(String(e.message || e)); process.exitCode = 1; });
}
