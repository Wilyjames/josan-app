// =============================================================================
// scripts/domaenen/retest-e.mjs — K3-DOMAENEN (29.10.2026, #20 6491415913) :
// RETEST DES PAKETS E AUF STAGING, 16 ROLLEN, NUR LESEND.
// Domänen : dossiers (state:dossiers), praesenz (plan:praesenz:<Woche>),
// lohnsaetze (state:lohnsaetze). Jamais contre la production.
// =============================================================================
//   node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --modus tables   (nach `lese-schalter schalten --modus tables`)
//   node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --modus dual
//   node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --modus kv       (RÜCKWEG : Schalter weg)
//   options : --dom dossiers,praesenz,lohnsaetze (Standard : alle drei ; ein F-Domäne geht auch,
//             wenn sie in kvLeseQuellen.js offen ist), --rollen a,b, --konten <datei>
//             (Standard .env.staging.users), --json
//
// · JE ROLLE, JE SCHLÜSSEL (angemeldet als die Rolle, anon-Schlüssel + Konto) :
//     1. KV lesen (app_state, wie die Anwendung) und Tür lesen (rpc kv_tabellen_lesen) ;
//     2. KV sichtbar → Tür : gleicher Wert (sha256), gleiche Version, Quelle wie der Modus
//        (kv/dual → `kv`, tables → `tabellen`) ; ein Rückfall (`abweichung` gross/form/
//        spiegel_aus/spiegel_fehler) im Modus tables ist ein BEFUND ;
//     3. KV verweigert → Tür : die Part (`eigen`, gleich app_state_eigen_lesen) oder
//        `verweigert` ohne Wert. Nie ein Wert, den der KV verweigert ;
//     4. Client-Weg : leseModusFuer / tabellenSchluessel (src/data/kvTabellenLesen.js)
//        mit dem Modus des Laufs — im Rückweg kv geht kein E-Schlüssel wegen des
//        Schalters über die Tür (state:dossiers bleibt in IMMER_UEBER_TUER, Quelle kv).
// · PARITÄT (optional, wenn SUPABASE_ACCESS_TOKEN da ist ; nur lesend, `begin transaction
//   read only … rollback`) : kv_lese_paritaet(<d>, false) und die exakte Spiegel-Parität
//   (lese-schalter.mjs `spiegelparitaet`, kv4_paritaet bei lohnsaetze). Grün : gleich =
//   schluessel, abweichend = form_fehlt = unlesbar = 0, fehlt = ueberzaehlig = 0.
// · Es wird NICHTS geschrieben : kein app_state, kein Schalter, keine Tabelle.
// · Ausgabe : Rollen, Zähler, ja/nein, kurze Hashes. Kein Wert, keine E-Mail, kein
//   Passwort, kein Schlüssel, keine Woche (Präsenz-Schlüssel nur gezählt).
// · ERLAUBNISLISTE : nur die Staging-Ref ; jede andere Ref, die Produktion
//   eingeschlossen, beendet das Skript mit EXIT 2.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { leseModusFuer, tabellenSchluessel } from "../../src/data/kvTabellenLesen.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../src/data/kvLeseQuellen.js";

export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBTE_REFS = Object.freeze([STAGING]);
export const refErlaubt = (ref) => ERLAUBTE_REFS.includes(ref);
export const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
export const E_DOMAENEN = ["dossiers", "praesenz", "lohnsaetze"];
export const MODI = ["kv", "dual", "tables"];
const RUECKFALL = new Set(["gross", "form", "spiegel_aus", "spiegel_fehler"]);

export const sha256 = (s) => createHash("sha256").update(String(s), "utf8").digest("hex");
const kurz = (s) => (s == null ? null : sha256(s).slice(0, 12));
// JSON gleich, unabhängig von der Schlüsselreihenfolge (jsonb ordnet um) — verglichen wird der Wert
const stabil = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
const wertGleich = (a, b) => { try { return stabil(JSON.parse(a)) === stabil(JSON.parse(b)); } catch { return a === b; } };

/** Die Schlüssel einer Domäne, wie die Rolle sie sieht (Präfix : die lesbaren Wochen). */
export async function schluesselFuer(dom, welt) {
  const q = KV_LESE_QUELLEN[dom];
  if (!q) throw new Error(`Domäne unbekannt : ${dom}`);
  return q.praefix ? (await welt.schluesselMitPraefix(q.schluessel)).sort() : [q.schluessel];
}

/** Eine Rolle : alle Domänen, alle Schlüssel. welt = { kvLesen(keys), tuerLesen(keys), eigenLesen(key), schluesselMitPraefix(p) } */
export async function retestRolle(rolle, welt, { modus = "tables", domaenen = E_DOMAENEN, log = () => {} } = {}) {
  const r = { rolle, modus, domaenen: {}, befunde: [] };
  const befund = (t) => { r.befunde.push(t); log(`  ✗ ${rolle} : ${t}`); };
  for (const dom of domaenen) {
    const z = { schluessel: 0, gleich: 0, eigen: 0, verweigert: 0, abweichend: 0, rueckfall: 0, clientTuer: 0 };
    r.domaenen[dom] = z;
    if (!leseOffen(dom)) { befund(`${dom} : im Client gesperrt`); continue; }
    const keys = await schluesselFuer(dom, welt);
    z.schluessel = keys.length;
    if (!keys.length) continue;
    const kvZeilen = await welt.kvLesen(keys);
    const tuer = await welt.tuerLesen(keys);
    for (const key of keys) {
      const k = kvZeilen[key];
      const t = tuer[key];
      const ctx = `${dom}/${kurz(key)}`;
      if (!t) { z.abweichend += 1; befund(`${ctx} : Tür liefert keine Zeile`); continue; }
      if (k) {
        const quelleSoll = modus === "tables" ? "tabellen" : "kv";
        if (modus === "tables" && t.quelle === "kv" && RUECKFALL.has(t.abweichung)) { z.rueckfall += 1; befund(`${ctx} : Rückfall auf den KV (${t.abweichung})`); }
        else if (t.quelle !== quelleSoll) { z.abweichend += 1; befund(`${ctx} : Quelle ${t.quelle}, erwartet ${quelleSoll}`); continue; }
        if (!wertGleich(t.value, k.value) || Number(t.version) !== Number(k.version)) {
          z.abweichend += 1; befund(`${ctx} : Tür ${kurz(t.value)} v${t.version} ≠ KV ${kurz(k.value)} v${k.version}`); continue;
        }
        if (modus === "dual" && t.abweichung && t.abweichung !== "keine" && t.abweichung !== "form") {
          z.abweichend += 1; befund(`${ctx} : dual misst Abweichung ${t.abweichung}`); continue;
        }
        z.gleich += 1;
      } else if (t.quelle === "eigen") {
        const e = await welt.eigenLesen(key);
        if (!e || !wertGleich(t.value, e.value) || Number(t.version) !== Number(e.version)) { z.abweichend += 1; befund(`${ctx} : Part ≠ app_state_eigen_lesen`); continue; }
        z.eigen += 1;
      } else if (t.quelle === "verweigert" && t.value == null) {
        z.verweigert += 1;
      } else if (t.da === false && t.value == null) {
        z.verweigert += 1;   // Schlüssel (noch) nicht da : beide Wege leer
      } else {
        z.abweichend += 1; befund(`${ctx} : KV verweigert, Tür liefert ${t.quelle}`);
      }
    }
    // Client-Weg mit dem Modus des Laufs
    const modusVon = (d) => (d === "kvs:" + dom && modus !== "kv" ? modus : undefined);
    z.clientTuer = tabellenSchluessel(keys, modusVon).length;
    const ueberSchalter = keys.filter((k) => leseModusFuer(k, modusVon) !== "kv").length;
    if (modus !== "kv" && ueberSchalter !== keys.length) befund(`${dom} : Client schickt ${ueberSchalter}/${keys.length} Schlüssel über die Tür`);
    if (modus === "kv" && ueberSchalter !== 0) befund(`${dom} : Rückweg kv, Client liest trotzdem über den Schalter`);
  }
  r.gruen = r.befunde.length === 0;
  return r;
}

/** Parität je Domäne (nur lesend) : lesenSql(sql) → rows. */
export async function paritaet(lesenSql, dom) {
  const { sqlFuer } = await import("../w4/lese-schalter.mjs");
  const lese = (await lesenSql(sqlFuer("paritaet", dom)))[0];
  const spiegel = (await lesenSql(sqlFuer("spiegelparitaet", dom)))[0];
  const p = (lese && lese.r) || {};
  const s = (spiegel && spiegel.r && (spiegel.r.paritaet || spiegel.r)) || {};
  const befunde = [];
  if (Number(p.schluessel || 0) !== Number(p.gleich || 0)) befunde.push(`Lese-Parität ${p.gleich || 0}/${p.schluessel || 0}`);
  for (const f of ["abweichend", "form_fehlt", "unlesbar"]) if (Number(p[f] || 0) > 0) befunde.push(`Lese-Parität ${f} = ${p[f]}`);
  for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (Number(s[f] || 0) > 0) befunde.push(`Spiegel-Parität ${f} = ${s[f]}`);
  return { dom, lese: p, spiegel: s, befunde, gruen: befunde.length === 0 };
}

export async function retest({ rollen = ROLLEN, weltFuer, modus = "tables", domaenen = E_DOMAENEN, lesenSql = null, log = () => {} }) {
  if (!MODI.includes(modus)) throw new Error("--modus muss kv|dual|tables sein");
  const aus = { modus, domaenen, rollen: [], paritaet: [], zusammenfassung: {} };
  for (const rolle of rollen) {
    const welt = await weltFuer(rolle);
    if (!welt) { aus.rollen.push({ rolle, gruen: false, befunde: ["kein Konto"] }); log(`  ✗ ${rolle} : kein Konto`); continue; }
    try { aus.rollen.push(await retestRolle(rolle, welt, { modus, domaenen, log })); }
    finally { if (welt.schliessen) await welt.schliessen(); }
    const r = aus.rollen[aus.rollen.length - 1];
    log(`  ${r.gruen ? "✓" : "✗"} ${rolle.padEnd(16)} ` + domaenen.map((d) => {
      const z = r.domaenen[d] || {};
      return `${d} ${z.schluessel}: =${z.gleich} eigen ${z.eigen} nein ${z.verweigert} ≠${z.abweichend}`;
    }).join(" · "));
  }
  if (lesenSql) for (const d of domaenen) {
    try { aus.paritaet.push(await paritaet(lesenSql, d)); } catch (e) { aus.paritaet.push({ dom: d, gruen: false, befunde: ["Parität : " + String(e.message || e).slice(0, 160)] }); }
  }
  const z = aus.zusammenfassung;
  z.rollen = aus.rollen.length;
  z.gruen = aus.rollen.filter((r) => r.gruen).length;
  z.abweichend = aus.rollen.reduce((n, r) => n + Object.values(r.domaenen || {}).reduce((m, x) => m + x.abweichend + x.rueckfall, 0), 0);
  z.paritaetGruen = aus.paritaet.every((p) => p.gruen);
  aus.gruen = z.rollen > 0 && z.gruen === z.rollen && z.paritaetGruen;
  return aus;
}

// ----------------------------------------------------------------------------- Supabase (Staging)
/** `.env.staging.users` (scripts/staging-konten.mjs ; von git ignoriert) : E-Mail, Etikett, Passwort je Zeile. */
export function kontenLesen(text) {
  const aus = {};
  for (const zeile of String(text || "").split("\n")) {
    const t = zeile.trim();
    if (!t || t.startsWith("#")) continue;
    const [email, etikett, passwort] = t.split(/\s+/);
    if (!email || !etikett || !passwort) continue;
    const teile = etikett.toLowerCase().split("/");
    const rolle = teile[1] || teile[0];
    if (ROLLEN.includes(rolle) && !aus[rolle]) aus[rolle] = { email, passwort };
  }
  return aus;
}
async function weltSupabase({ url, anonKey, konto }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await sb.auth.signInWithPassword({ email: konto.email, password: konto.passwort });
  if (error) throw new Error("Anmeldung verweigert");
  const pruefe = (error) => { if (error) throw new Error(error.code || error.message || "Fehler"); };
  return {
    async kvLesen(keys) {
      const { data, error } = await sb.from("app_state").select("key,value,version").in("key", keys); pruefe(error);
      return Object.fromEntries((data || []).map((z) => [z.key, z]));
    },
    async tuerLesen(keys) {
      const { data, error } = await sb.rpc("kv_tabellen_lesen", { p_keys: keys }); pruefe(error);
      return Object.fromEntries((data || []).map((z) => [z.key, z]));
    },
    async eigenLesen(key) {
      const { data, error } = await sb.rpc("app_state_eigen_lesen", { p_key: key }); pruefe(error);
      return data || null;
    },
    async schluesselMitPraefix(p) {
      const { data, error } = await sb.from("app_state").select("key").like("key", p.replace(/[%_]/g, "\\$&") + "%").limit(200); pruefe(error);
      return (data || []).map((z) => z.key);
    },
    schliessen: async () => { try { await sb.auth.signOut(); } catch { /* egal */ } },
  };
}
async function lesenManagement(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${sql}; rollback;` }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d = null) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref", STAGING);
  if (!refErlaubt(ref)) { console.error("retest-e : nur gegen Staging (Erlaubnisliste) ; diese Ref ist nicht zugelassen."); process.exit(2); }
  const modus = opt("--modus");
  if (!MODI.includes(modus)) { console.error("--modus kv|dual|tables (der Schalter, den der Deploy-Agent gesetzt hat)"); process.exit(2); }
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!anonKey) { console.error("SUPABASE_ANON_KEY fehlt (der anon-Schlüssel des Staging-Projekts)."); process.exit(2); }
  const kontenDatei = opt("--konten", ".env.staging.users");
  if (!fs.existsSync(kontenDatei)) { console.error(`Kontendatei fehlt : ${kontenDatei} (scripts/staging-konten.mjs)`); process.exit(2); }
  const konten = kontenLesen(fs.readFileSync(kontenDatei, "utf8"));
  const domaenen = opt("--dom") ? opt("--dom").split(",").map((s) => s.trim()).filter(Boolean) : E_DOMAENEN;
  for (const d of domaenen) if (!KV_LESE_QUELLEN[d]) { console.error(`Domäne unbekannt : ${d}`); process.exit(2); }
  const rollen = opt("--rollen") ? opt("--rollen").split(",").map((s) => s.trim()).filter(Boolean) : ROLLEN;
  const json = argv.includes("--json");
  const log = json ? () => {} : (t) => console.log(t);
  const url = `https://${ref}.supabase.co`;
  log(`retest-e · Staging · Modus ${modus} · ${domaenen.join(", ")} · ${rollen.length} Rollen`);
  const aus = await retest({
    rollen, modus, domaenen, log,
    weltFuer: async (rolle) => (konten[rolle] ? weltSupabase({ url, anonKey, konto: konten[rolle] }) : null),
    lesenSql: process.env.SUPABASE_ACCESS_TOKEN ? (sql) => lesenManagement(ref, sql) : null,
  });
  if (json) console.log(JSON.stringify(aus, null, 2));
  else {
    for (const p of aus.paritaet) log(`  Parität ${p.dom} : ${p.gruen ? "0 Abweichungen" : p.befunde.join(" ; ")}`);
    if (!aus.paritaet.length) log("  Parität : übersprungen (kein SUPABASE_ACCESS_TOKEN) — lese-schalter.mjs status/paritaet nutzen");
    log(`${aus.gruen ? "GRÜN" : "ROT"} : ${aus.zusammenfassung.gruen}/${aus.zusammenfassung.rollen} Rollen, ${aus.zusammenfassung.abweichend} Abweichungen`);
  }
  process.exit(aus.gruen ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
