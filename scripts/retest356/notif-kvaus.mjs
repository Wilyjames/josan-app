// =============================================================================
// scripts/retest356/notif-kvaus.mjs — Train r356 (29.10.2026, K3-STORAGE,
// Koordinator #36 6494173344) : RETEST read_from["notifications:kv"] = "aus"
// AUF STAGING, 16 ROLLEN. Nur für den Deploy-Agenten ; nie gegen Prod.
// =============================================================================
//   SUPABASE_ANON_KEY=… node scripts/retest356/notif-kvaus.mjs --ref sbiwnyrmfroabvnbjslj --phase aus
//     (Schalter steht : read_from.notifications = tables, read_from["notifications:kv"] = aus)
//   SUPABASE_ANON_KEY=… node scripts/retest356/notif-kvaus.mjs --ref sbiwnyrmfroabvnbjslj --phase kv
//     (Rückweg : "notifications:kv" entfernt)
//   Optionen : --konten <datei> (Standard $RETEST_KONTEN, sonst .env.staging.users),
//              --rollen a,b ; mit SUPABASE_ACCESS_TOKEN zusätzlich glocke_kv_paritaet()
//              (nur lesend, `begin transaction read only … rollback` ; ohne EXECUTE in diesem
//              Pfad meldet ⑦ „nur als postgres messbar“ statt rot, siehe paritaetLesen).
//
// DAS SKRIPT SCHALTET NICHTS. Je Phase :
//   ① der Server-Schalter steht wie die Phase (sonst Exit 3, nichts geschrieben) ;
//   ② master sendet je Rolle EINE VT2609-Testmeldung an `konto:<uid>` (glocke_senden,
//     derselbe Aufruf wie tables.tabelleSenden) ;
//   ③ jede Rolle sieht in der Tabelle genau ihre Zeile (RLS) ;
//   ④ die Leser unter kvAus (backup.js notifVorherLesen, baustelleCascade.js,
//     DiagnoseView ; 3c66147ae) lesen glocke_meldungen : wer state:notifv2 lesen
//     darf, sieht alle Testmeldungen ; wer den KV nicht lesen darf, sieht keine ;
//     G39 (le propriétaire 09.11.2026) : die Mitarbeiter-Sitzung sieht genau ihre eine ;
//   ⑤ master zieht alle zurück (glocke_zurueckziehen) : bei jeder Rolle
//     zurückgezogen, in glocke_meldungen keine mehr ;
//   ⑥ Phase aus : state:notifv2 hat dieselbe Version wie vorher (die Kopie ist
//     eingefroren ; das Skript selbst schreibt app_state nie).
// GESCHRIEBEN wird nur in `notifications`, nur VT2609-Testmeldungen (quelle_id
// `VT2609-r356-notif:…`, Titel „VT2609 …“) ; sie bleiben zurückgezogen stehen,
// nichts wird gelöscht. `nurVt2609` verweigert jede andere Meldung.
// Ausgabe : Rollen, Zähler, ja/nein. Keine uid, keine E-Mail, kein Passwort, kein Schlüssel.
// ERLAUBNISLISTE : nur Staging ; jede andere Ref, Prod eingeschlossen → Exit 2.
// Exit : 0 grün · 1 rot · 2 Aufruf/Erlaubnis · 3 Schalter steht falsch.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { STAGING, ERLAUBTE_REFS, refErlaubt, ROLLEN, kontenLesen } from "../w4-storage/retest-dual.mjs";

export { STAGING, ERLAUBTE_REFS, refErlaubt, ROLLEN };
export const KV_KEY = "state:notifv2";
export const TYP = "vt2609_retest";
export const PHASEN = ["aus", "kv"];

/** Nur VT2609-Testmeldungen dürfen das Skript verlassen. */
export function nurVt2609(liste) {
  for (const n of liste) {
    if (!n || !String(n.id || "").startsWith("VT2609-r356-notif:") || !String(n.titel || "").startsWith("VT2609 ") || n.typ !== TYP)
      throw new Error("nurVt2609 : keine VT2609-Testmeldung");
  }
  return liste;
}

export const testMeldung = (lauf, rolle, uid) => ({
  id: `VT2609-r356-notif:${lauf}:${rolle}`, an: `konto:${uid}`, typ: TYP, prioritaet: "info",
  titel: "VT2609 Retest r356", text: "VT2609 · Testmeldung (notifications:kv), wird sofort zurückgezogen",
});

/** ⑦ über einen Lese-Weg `lesenFn(sql) → rows`. Der Read-only-Pfad der Management-API hat auf
 *  glocke_kv_paritaet() kein EXECUTE (ACL : postgres, service_role ; 42501 auf Staging, 29.10.2026).
 *  Erst das Recht fragen, denn Postgres prüft EXECUTE schon beim Aufbau des Ausdrucks (ein CASE
 *  hilft nicht). Fehlt es : { nurPostgres } statt eines roten Schritts ; jeder andere Fehler bleibt einer. */
export const NUR_POSTGRES = "nur als postgres messbar";
export async function paritaetLesen(lesenFn) {
  const [d] = await lesenFn("select has_function_privilege('public.glocke_kv_paritaet()', 'EXECUTE') as darf");
  if (!d || d.darf !== true) return { nurPostgres: true, grund: "EXECUTE fehlt im Lese-Pfad" };
  try { return (await lesenFn("select public.glocke_kv_paritaet() as r"))[0].r; }
  catch (e) {
    if (/42501|permission denied for function/i.test(String((e && e.message) || e))) return { nurPostgres: true, grund: "42501 im Lese-Pfad" };
    throw e;
  }
}

/** Phase gegen den Server-Schalter (app_config.read_from, für jedes Konto lesbar). */
export function schalterPasst(readFrom, phase) {
  const rf = readFrom || {};
  const aus = rf.notifications === "tables" && rf["notifications:kv"] === "aus";
  return phase === "aus" ? aus : rf["notifications:kv"] !== "aus";
}

/** Der Lauf. `weltFuer(rolle)` → { uid, readFrom, kvVersion, meldungen, senden, zurueckziehen, eigeneZeilen }. */
export async function retest({ phase, rollen = ROLLEN, weltFuer, lauf = Date.now().toString(36), paritaet = null, log = () => {} }) {
  const aus = { phase, schritte: [], rollen: {}, ok: false };
  const schritt = (name, ok, info = {}) => { aus.schritte.push({ name, ok, ...info }); return ok; };
  if (!rollen.includes("master")) throw new Error("--rollen : master wird als Sender gebraucht");
  const welten = {};
  for (const r of rollen) welten[r] = await weltFuer(r);
  const m = welten.master;

  const rf = await m.readFrom();
  aus.schalter = { notifications: rf.notifications || "kv", "notifications:kv": rf["notifications:kv"] || null };
  if (!schritt(`① Schalter passt zur Phase '${phase}'`, schalterPasst(rf, phase), aus.schalter)) { aus.exit = 3; return aus; }

  const kvVorher = await m.kvVersion(KV_KEY);
  const liste = nurVt2609(rollen.map((r) => testMeldung(lauf, r, welten[r].uid)));
  const ids = liste.map((n) => n.id);
  const srv = await m.senden(liste);
  schritt("② master sendet je Rolle eine VT2609-Testmeldung", !!srv && Number(srv.empfaenger) === rollen.length, { empfaenger: srv && srv.empfaenger });

  let ok3 = true, ok4 = true;
  for (const r of rollen) {
    const w = welten[r], b = [];
    const eigen = await w.eigeneZeilen(ids);
    if (!(eigen.length === 1 && eigen[0].quelle_id === `VT2609-r356-notif:${lauf}:${r}` && !eigen[0].zurueckgezogen_am)) b.push("③ eigene Zeile fehlt oder fremde sichtbar");
    const kvSichtbar = !!(await w.kvVersion(KV_KEY));
    const gesehen = (await w.meldungen([TYP])).filter((z) => ids.includes(z.quelle_id)).length;
    // G39 (le propriétaire 09.11.2026) : la session Mitarbeiter ne lit que SES cloches — sa Testmeldung (konto:<uid>), une seule.
    const soll = r === "mitarbeiter" ? 1 : (kvSichtbar ? ids.length : 0);
    if (gesehen !== soll) b.push(`④ glocke_meldungen ${gesehen}/${ids.length} (soll ${soll}), KV ${kvSichtbar ? "lesbar" : "verweigert"}`);
    aus.rollen[r] = { eigen: eigen.length, kv: kvSichtbar, meldungen: gesehen, befunde: b };
    if (b.some((x) => x.startsWith("③"))) ok3 = false;
    if (b.some((x) => x.startsWith("④"))) ok4 = false;
    log(`${r.padEnd(16)} eigen ${eigen.length}  KV ${kvSichtbar ? "ja " : "nein"}  meldungen ${gesehen}  ${b.length ? "ROT " + b.join(" ; ") : "grün"}`);
  }
  schritt("③ jede Rolle sieht genau ihre Zeile", ok3);
  schritt("④ glocke_meldungen so weit wie der KV", ok4);

  const n = await m.zurueckziehen(ids);
  let ok5 = Number(n) === rollen.length;
  for (const r of rollen) {
    const w = welten[r];
    const eigen = await w.eigeneZeilen(ids);
    const rest = (await w.meldungen([TYP])).filter((z) => ids.includes(z.quelle_id)).length;
    const gut = eigen.length === 1 && !!eigen[0].zurueckgezogen_am && rest === 0;
    aus.rollen[r].zurueck = gut;
    if (!gut) { ok5 = false; aus.rollen[r].befunde.push("⑤ nicht zurückgezogen"); }
  }
  schritt("⑤ zurückgezogen bei allen, keine Testmeldung mehr offen", ok5, { zurueckgezogen: Number(n) || 0 });

  const kvNachher = await m.kvVersion(KV_KEY);
  aus.kv = { vorher: kvVorher ? kvVorher.version : null, nachher: kvNachher ? kvNachher.version : null };
  if (phase === "aus") schritt("⑥ state:notifv2 eingefroren (gleiche Version)", !!kvVorher && !!kvNachher && kvVorher.version === kvNachher.version, aus.kv);

  if (paritaet) {
    const p = await paritaet();
    aus.paritaet = p;
    if (p && p.nurPostgres) {
      // 29.10.2026 (Koordinator #36 6496456378) : dem Read-only-Pfad fehlt EXECUTE — kein Befund der App, kein Exit 1
      schritt(`⑦ glocke_kv_paritaet : ${NUR_POSTGRES}`, true, { uebersprungen: true, grund: p.grund });
      log(`⑦ glocke_kv_paritaet : ${NUR_POSTGRES} (${p.grund})`);
    } else schritt("⑦ glocke_kv_paritaet : unlesbar 0", !!p && Number(p.unlesbar) === 0, p || {});
  }
  aus.ok = aus.schritte.every((x) => x.ok);
  aus.exit = aus.ok ? 0 : 1;
  return aus;
}

async function weltSupabase({ url, anonKey, konto }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.auth.signInWithPassword({ email: konto.email, password: konto.passwort });
  if (error || !data || !data.user) throw new Error("Anmeldung verweigert");
  const pruefe = (r, was) => { if (r.error) throw new Error(`${was} : ${String(r.error.message || r.error.code).slice(0, 160)}`); return r.data; };
  return {
    uid: data.user.id,
    async readFrom() { const d = pruefe(await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle(), "app_config"); return (d && d.value) || {}; },
    async kvVersion(key) { const d = pruefe(await sb.from("app_state").select("version").eq("key", key).maybeSingle(), "app_state"); return d ? { version: Number(d.version) } : null; },
    async meldungen(typen) { return pruefe(await sb.rpc("glocke_meldungen", { p_typen: typen }), "glocke_meldungen") || []; },
    async senden(liste) { return pruefe(await sb.rpc("glocke_senden", { p_liste: nurVt2609(liste) }), "glocke_senden"); },
    async zurueckziehen(ids) {
      if (!ids.every((i) => String(i).startsWith("VT2609-r356-notif:"))) throw new Error("nurVt2609 : fremde id");
      return pruefe(await sb.rpc("glocke_zurueckziehen", { p_ids: ids }), "glocke_zurueckziehen");
    },
    async eigeneZeilen(ids) { return pruefe(await sb.from("notifications").select("quelle_id, zurueckgezogen_am").in("quelle_id", ids), "notifications") || []; },
    async abmelden() { await sb.auth.signOut().catch(() => {}); },
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref"), phase = opt("--phase");
  if (!refErlaubt(ref)) { console.error("notif-kvaus : nur gegen Staging (Erlaubnisliste) ; diese Ref ist nicht zugelassen."); process.exit(2); }
  if (!PHASEN.includes(phase)) { console.error("--phase aus|kv"); process.exit(2); }
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!anonKey) { console.error("SUPABASE_ANON_KEY fehlt (der anon-Schlüssel des Staging-Projekts)."); process.exit(2); }
  const kontenDatei = opt("--konten", process.env.RETEST_KONTEN || ".env.staging.users");
  if (!fs.existsSync(kontenDatei)) { console.error(`Kontendatei fehlt : ${kontenDatei} (scripts/staging-konten.mjs)`); process.exit(2); }
  const konten = kontenLesen(fs.readFileSync(kontenDatei, "utf8"));
  const rollen = opt("--rollen") ? opt("--rollen").split(",") : ROLLEN;
  for (const r of rollen) if (!konten[r]) { console.error(`Konto fehlt für Rolle ${r}`); process.exit(2); }
  const url = `https://${ref}.supabase.co`;
  const welten = [];
  let paritaet = null;
  if (process.env.SUPABASE_ACCESS_TOKEN) {
    const { lesen } = await import("../kollision/messung.mjs");
    paritaet = () => paritaetLesen((sql) => lesen(ref, sql, { token: process.env.SUPABASE_ACCESS_TOKEN }));
  }
  try {
    const aus = await retest({
      phase, rollen, paritaet, log: (t) => console.error(t),
      weltFuer: async (r) => { const w = await weltSupabase({ url, anonKey, konto: konten[r] }); welten.push(w); return w; },
    });
    console.log(JSON.stringify(aus, null, 1));
    process.exitCode = aus.exit;
  } finally {
    for (const w of welten) await w.abmelden();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("notif-kvaus :", String((e && e.message) || e).slice(0, 200)); process.exit(1); });
}
