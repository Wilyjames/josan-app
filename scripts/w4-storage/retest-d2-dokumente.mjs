// =============================================================================
// scripts/w4-storage/retest-d2-dokumente.mjs — EXT-28 / D2 (29.10.2026, K3-D2,
// #20 6491415913) : LE RETEST DE read_from["kvs:dokumente"] SUR STAGING, AVEC
// LES 16 RÔLES. NE LIT QUE. Jamais contre la production.
// =============================================================================
//   node scripts/w4-storage/retest-d2-dokumente.mjs --ref sbiwnyrmfroabvnbjslj --modus tables
//   node scripts/w4-storage/retest-d2-dokumente.mjs --ref <staging> --modus dual
//   node scripts/w4-storage/retest-d2-dokumente.mjs --ref <staging> --modus kv        (le Rückweg seul)
//   options : --konten <fichier> (défaut .env.staging.users), --rollen a,b,c,
//             --stichprobe N (fiches par rôle, défaut 25), --paritaet (exige
//             KEY_STAGING, la clé service_role de Staging, dans l'environnement),
//             --json (sortie JSON seule)
//
// · PAR RÔLE, PAR LE VRAI CHEMIN DE L'APPLICATION (lib/dokument/einDokument.js,
//   einDokumentAnbinden, branché sur les portes dokument_lesen /
//   dokument_kette_lesen de ce compte) :
//     1. « heute » : ce que ce compte lit aujourd'hui — la ligne app_state
//        state:dokumente sous sa RLS, sinon sa part (app_state_eigen_lesen) ;
//     2. un échantillon de fiches (+ un id inconnu) et de racines : la porte
//        dans le mode demandé doit rendre EXACTEMENT la fiche / la chaîne de
//        « heute » (fiches normalisées, comme l'écran) ; la version = celle du KV ;
//     3. le Rückweg : la même lecture, module en `kv` : même résultat, ZÉRO
//        appel serveur ;
//     4. le mode du serveur (app_config.read_from, lisible par tout compte)
//        est rapporté ; demander `tables`/`dual` quand le serveur dit autre
//        chose est un befund (l'interrupteur n'est pas posé).
//   --paritaet (service_role, lecture seule) : kvs_dokumente_paritaet() —
//   fehlt / ueberzaehlig / abweichend / unlesbar = 0 — et le nombre de notes
//   kv_lese_abweichungen du domaine dokumente.
// · Le script n'écrit RIEN (le serveur, en dual, note lui-même ses écarts).
// · Sortie : rôles, compteurs, oui/non, empreintes courtes d'ids. Aucune
//   valeur de fiche, aucun e-mail, aucun mot de passe, aucune clé.
// · ERLAUBNISLISTE : seule la ref de Staging ; toute autre ref, la production
//   comprise, arrête le script (EXIT 2).
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { einDokumentAnbinden, gleich } from "../../src/lib/dokument/einDokument.js";
import { normDokument, versionsKette } from "../../src/lib/dokument/objekt.js";
import { STAGING, ERLAUBTE_REFS, refErlaubt, ROLLEN, kontenLesen } from "./retest-dual.mjs";

export { STAGING, ERLAUBTE_REFS, refErlaubt, ROLLEN };
const kurz = (s) => (s ? createHash("sha256").update(String(s), "utf8").digest("hex").slice(0, 10) : null);
export const UNBEKANNT = "dok-retest-d2-gibts-nicht";

/** L'échantillon : les n premières fiches et racines de la lecture du compte, plus un id inconnu. */
export function stichprobe(liste, n = 25) {
  const norm = (Array.isArray(liste) ? liste : []).map(normDokument).filter(Boolean);
  const ids = [...new Set(norm.map((d) => d.id))].slice(0, n);
  const wurzeln = [...new Set(norm.map((d) => d.wurzel || d.id))].slice(0, Math.max(1, Math.ceil(n / 2)));
  return { ids: [...ids, UNBEKANNT], wurzeln: [...wurzeln, UNBEKANNT], norm };
}

/** Un rôle, sur sa « welt » : { heute(), lesenRpc(id), ketteRpc(w), serverModus() }. */
export async function retestRolle(rolle, welt, { modus = "tables", n = 25, log = () => {} } = {}) {
  const r = { rolle, modus, serverModus: null, quellen: {}, fiches: 0, ketten: 0, abweichend: 0, rueckweg: {}, befunde: [] };
  const befund = (t) => { r.befunde.push(t); log(`  ✗ ${rolle} : ${t}`); };
  const h = await welt.heute();
  r.heute = h.liste == null ? "nichts" : (h.quelle || "kv");
  const { ids, wurzeln, norm } = stichprobe(h.liste, n);
  r.serverModus = await welt.serverModus();
  if (modus !== "kv" && r.serverModus !== modus) befund(`Server-Modus ${r.serverModus}, erwartet ${modus}`);

  const aufrufe = { server: 0 };
  const anbinden = (m) => einDokumentAnbinden({
    modus: () => m,
    katalog: async () => norm,
    lesenRpc: async (id) => { aufrufe.server += 1; const x = await welt.lesenRpc(id); r.quellen[x && x.quelle] = (r.quellen[x && x.quelle] || 0) + 1; return x; },
    ketteRpc: async (w) => { aufrufe.server += 1; const x = await welt.ketteRpc(w); r.quellen[x && x.quelle] = (r.quellen[x && x.quelle] || 0) + 1; return x; },
  });

  const e = anbinden(modus);
  for (const id of ids) {
    const soll = norm.find((d) => d.id === id) || null;
    const ist = await e.lesen(id);
    r.fiches += 1;
    if (ist.quelle === "katalog" && modus === "tables") befund(`${kurz(id)} : Rückfall auf den Katalog (Server-Fehler)`);
    if (!!ist.da !== !!soll || !gleich(ist.dokument || null, soll)) { r.abweichend += 1; befund(`${kurz(id)} : Fiche ≠ heute`); }
    if (modus === "tables" && soll && ist.version != null && h.version != null && ist.version !== h.version) befund(`${kurz(id)} : Version ${ist.version} ≠ ${h.version}`);
  }
  for (const w of wurzeln) {
    const soll = versionsKette(norm, w);
    const ist = await e.kette(w);
    r.ketten += 1;
    if (!gleich(ist.kette, soll)) { r.abweichend += 1; befund(`Kette ${kurz(w)} ≠ heute`); }
  }
  if (modus === "dual") {
    const s = await e.status();
    if (s.abweichend || s.rueckfall) { r.abweichend += s.abweichend; befund(`dual : ${s.abweichend} Abweichung(en), ${s.rueckfall} Server-Fehler`); }
  }

  // Rückweg : kv, zéro appel serveur, même résultat.
  const vor = aufrufe.server;
  const kv = anbinden("kv");
  let rueckGleich = true;
  for (const id of ids) {
    const soll = norm.find((d) => d.id === id) || null;
    if (!gleich((await kv.lesen(id)).dokument || null, soll)) rueckGleich = false;
  }
  for (const w of wurzeln) if (!gleich((await kv.kette(w)).kette, versionsKette(norm, w))) rueckGleich = false;
  r.rueckweg = { gleich: rueckGleich, serverAufrufe: aufrufe.server - vor };
  if (!rueckGleich) befund("Rückweg kv : abweichend");
  if (r.rueckweg.serverAufrufe !== 0) befund(`Rückweg kv : ${r.rueckweg.serverAufrufe} Server-Aufrufe`);
  r.gruen = r.befunde.length === 0;
  return r;
}

/** Tous les rôles ; `weltFuer(rolle)` → welt ou null (compte absent = rouge). */
export async function retest({ rollen = ROLLEN, weltFuer, modus = "tables", n = 25, paritaet = null, log = () => {} }) {
  const aus = { modus, rollen: [], paritaet: null };
  for (const rolle of rollen) {
    let welt = null;
    try { welt = await weltFuer(rolle); } catch { welt = null; }
    if (!welt) { aus.rollen.push({ rolle, gruen: false, befunde: ["kein Konto / Anmeldung verweigert"] }); log(`  ✗ ${rolle} : kein Konto`); continue; }
    try {
      const r = await retestRolle(rolle, welt, { modus, n, log });
      aus.rollen.push(r);
      log(`${r.gruen ? "✓" : "✗"} ${rolle} : heute ${r.heute} · ${r.fiches} Fiches · ${r.ketten} Ketten · Quellen ${JSON.stringify(r.quellen)} · Rückweg ${r.rueckweg.gleich ? "gleich" : "ABWEICHEND"}/${r.rueckweg.serverAufrufe}`);
    } catch (e) {
      aus.rollen.push({ rolle, gruen: false, befunde: [`Fehler : ${String(e && e.message || e).slice(0, 120)}`] });
      log(`  ✗ ${rolle} : Fehler`);
    } finally { if (welt.schliessen) await welt.schliessen(); }
  }
  if (paritaet) {
    const p = await paritaet();
    aus.paritaet = p;
    p.gruen = !!p && ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"].every((k) => Number(p[k] || 0) === 0);
    log(`${p.gruen ? "✓" : "✗"} Parität : kv ${p.kv} · Tabelle ${p.tabelle} · fehlt ${p.fehlt} · überzählig ${p.ueberzaehlig} · abweichend ${p.abweichend} · Notizen ${p.notizen}`);
  }
  const gr = aus.rollen.filter((r) => r.gruen).length;
  aus.zusammenfassung = { rollen: aus.rollen.length, gruen: gr, abweichend: aus.rollen.reduce((s, r) => s + (r.abweichend || 0), 0) };
  aus.gruen = gr === aus.rollen.length && aus.rollen.length > 0 && (!aus.paritaet || aus.paritaet.gruen);
  return aus;
}

// ----------------------------------------------------------------------------- Supabase (Staging)
async function weltSupabase({ url, anonKey, konto }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await sb.auth.signInWithPassword({ email: konto.email, password: konto.passwort });
  if (error) throw new Error("Anmeldung verweigert");
  const rpc = async (name, args) => { const { data, error: e } = await sb.rpc(name, args); if (e) throw new Error(`${name} : ${e.code || ""}`); return data; };
  return {
    async heute() {
      const { data, error: e } = await sb.from("app_state").select("value,version").eq("key", "state:dokumente").maybeSingle();
      if (e) throw new Error("app_state : " + (e.code || ""));
      if (data) return { liste: JSON.parse(data.value), version: Number(data.version), quelle: "kv" };
      const t = await rpc("app_state_eigen_lesen", { p_key: "state:dokumente" });
      return t ? { liste: JSON.parse(t.value), version: Number(t.version), quelle: "eigen" } : { liste: null, version: null };
    },
    lesenRpc: (id) => rpc("dokument_lesen", { p_id: id, p_demo: false }),
    ketteRpc: (w) => rpc("dokument_kette_lesen", { p_wurzel: w, p_demo: false }),
    async serverModus() {
      const { data } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
      const m = data && data.value ? data.value["kvs:dokumente"] : null;
      return m === "dual" || m === "tables" ? m : "kv";
    },
    schliessen: async () => { try { await sb.auth.signOut(); } catch { /* egal */ } },
  };
}

async function paritaetSupabase({ url, serviceKey }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.rpc("kvs_dokumente_paritaet");
  if (error) throw new Error("kvs_dokumente_paritaet : " + (error.code || ""));
  const { count } = await sb.from("kv_lese_abweichungen").select("id", { count: "exact", head: true }).eq("domaene", "dokumente");
  const ohneBeispiele = { ...(data || {}) };
  delete ohneBeispiele.beispiele;
  return { ...ohneBeispiele, notizen: count == null ? null : count };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d = null) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref", STAGING);
  if (!refErlaubt(ref)) { console.error("retest-d2 : nur gegen Staging (Erlaubnisliste); diese Ref ist nicht zugelassen."); process.exit(2); }
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!anonKey) { console.error("SUPABASE_ANON_KEY fehlt (der anon-Schlüssel des Staging-Projekts)."); process.exit(2); }
  const kontenDatei = opt("--konten", ".env.staging.users");
  if (!fs.existsSync(kontenDatei)) { console.error(`Kontendatei fehlt: ${kontenDatei} (scripts/staging-konten.mjs)`); process.exit(2); }
  const mitParitaet = argv.includes("--paritaet");
  if (mitParitaet && !process.env.KEY_STAGING) { console.error("--paritaet : KEY_STAGING fehlt (service_role von Staging)."); process.exit(2); }
  const konten = kontenLesen(fs.readFileSync(kontenDatei, "utf8"));
  const modus = opt("--modus", "tables");
  if (!["kv", "dual", "tables"].includes(modus)) { console.error("--modus : kv | dual | tables"); process.exit(2); }
  const rollen = opt("--rollen") ? opt("--rollen").split(",").map((s) => s.trim()).filter(Boolean) : ROLLEN;
  const n = Math.max(1, Number(opt("--stichprobe", "25")) || 25);
  const json = argv.includes("--json");
  const url = `https://${ref}.supabase.co`;
  const log = json ? () => {} : (t) => console.log(t);
  log(`retest-d2 · staging · modus ${modus} · ${rollen.length} Rollen · Stichprobe ${n}${mitParitaet ? " · Parität" : ""}`);
  const aus = await retest({
    rollen, modus, n, log,
    weltFuer: async (rolle) => (konten[rolle] ? weltSupabase({ url, anonKey, konto: konten[rolle] }) : null),
    paritaet: mitParitaet ? () => paritaetSupabase({ url, serviceKey: process.env.KEY_STAGING }) : null,
  });
  if (json) console.log(JSON.stringify(aus, null, 1));
  else {
    const z = aus.zusammenfassung;
    log(`\n${aus.gruen ? "GRÜN" : "ROT"} · ${z.gruen}/${z.rollen} Rollen · abweichend ${z.abweichend}${aus.paritaet ? ` · Parität ${aus.paritaet.gruen ? "0" : "VERLETZT"}` : ""}`);
  }
  process.exit(aus.gruen ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("retest-d2 :", String(e && e.message || e).slice(0, 200)); process.exit(2); });
}
