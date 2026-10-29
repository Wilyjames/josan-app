#!/usr/bin/env node
// =============================================================================
// RETEST KOLLISIONS-SPUR auf STAGING (29.10.2026, K3-KOLLISION-SPUR ; Koordinator
// #20 6492572997 Punkt 2). NUR FUER DEN DEPLOY-AGENTEN, nach Einspielen von
// 20261031090000 auf Staging.
//
// DAS SKRIPT SCHALTET NICHTS. Der Deploy-Agent setzt `app_config.kollision_spur`
// selbst und ruft das Skript je Phase einmal auf :
//
//   SUPABASE_ACCESS_TOKEN=… JOSAN_V10_KAMPAGNE_PASSWORT=… [RETEST_SPUR_KONTEN=a,b] \
//     node scripts/kollision/retest-spur.mjs --ref sbiwnyrmfroabvnbjslj --phase aus
//   (Schalter AN setzen)
//     node scripts/kollision/retest-spur.mjs --ref sbiwnyrmfroabvnbjslj --phase an
//   (Schalter wieder AUS)
//     node scripts/kollision/retest-spur.mjs --ref sbiwnyrmfroabvnbjslj --phase aus
//
// WAS GEPRUEFT WIRD (je Phase) :
//   ① der Schalter steht so, wie die Phase es verlangt (sonst Exit 3, nichts geschieht) ;
//   ② ZWEI KONTEN (master, chefin) lesen denselben Testschluessel und schreiben
//     beide mit der gelesenen Version (CAS wie supabase.js) : der zweite trifft
//     0 Zeilen = eine echte Kollision. Das je Runde, `--runden` Mal (Vorgabe 3) ;
//   ③ jedes Konto meldet seine Kollisionen wie lib/kollisionSpur.js : EIN Aufruf
//     `kollision_zaehlen`, gebuendelt ;
//   ④ AUS : die RPC antwortet spur='aus', der Zaehler bleibt GLEICH (0 Zeilen
//     geschrieben). AN : der Zaehler des gefalteten Schluessels steigt um genau
//     die Zahl der gemeldeten Kollisionen ;
//   ⑤ im Zaehler steht kein Inhalt : nur die drei Spalten, kein Testwert, keine
//     uuid, keine Adresse, keine lange Zahl, keine uid der Konten.
//
// Testschluessel : `demo:retest:VT2609:kollision-spur:<feste uuid>` (VT2609-Testdaten, Demo-Welt, gefaltet
// zu `demo:retest:VT<n>:<id>:<id>`, Faltung 0a015512c). Er bleibt stehen ; jeder Lauf schreibt
// ihn neu, nichts wird geloescht.
//
// DASS DER CLIENT BEI AUS 0 AUFRUFE MACHT, beweist die Bank
// src/__tests__/kollision/spur-client.test.js (①) ; hier prueft Phase `aus` die
// zweite Wand : der Server zaehlt nicht, selbst wenn ein Aufruf kaeme.
//
// GEHEIMNISSE : Token, Passwort und API-Schluessel bleiben im Speicher ; die
// Ausgabe (JSON) traegt keinen davon, auch nicht in Fehlern (`schwaerzen`).
// Erlaubnisliste : NUR Staging. Prod → Exit 2.
// Exit : 0 gruen · 1 rot · 2 Aufruf/Erlaubnis · 3 Schalter steht falsch.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { STAGING, lesen as verwaltungLesen } from "./messung.mjs";

export const KONTEN = Object.freeze(["p-rolle-master@josan-test.invalid", "p-rolle-chefin@josan-test.invalid"]);
export const TEST_KEY = "demo:retest:VT2609:kollision-spur:00000000-0000-4000-8000-0000000c0115";
export const TEST_GEFALTET = "demo:retest:VT<n>:<id>:<id>";   // r357 : die Faltung 0a015512c macht ab Segment 3 jedes Wort zu <id> und Ziffern ab 2 Stellen zu <n> (kollision_schluessel_falten)
const MARKE = "INHALT-DARF-NICHT-IN-DEN-ZAEHLER";

/** Nimmt jedes bekannte Geheimnis aus einem Text. */
export function schwaerzen(text, geheim = []) {
  let t = String(text == null ? "" : text);
  for (const g of geheim) if (g && String(g).length >= 4) t = t.split(String(g)).join("‹geschwärzt›");
  return t.replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g, "‹jwt›").replace(/sbp_[A-Za-z0-9]{10,}/g, "‹token›");
}

const ZAEHLER_SQL = `select coalesce(sum(n), 0)::int n from public.kv_kollision_zaehler
  where schluessel_gefaltet = '${TEST_GEFALTET}' and tag = (now() at time zone 'Europe/Berlin')::date`;
const SCHALTER_SQL = `select (select value #>> '{}' from public.app_config where key = 'kollision_spur') schalter,
  to_regclass('public.kv_kollision_zaehler') is not null tabelle`;
const INHALT_SQL = `select
  (select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns
    where table_schema = 'public' and table_name = 'kv_kollision_zaehler') spalten,
  (select coalesce(json_agg(z), '[]'::json)::text from public.kv_kollision_zaehler z) zeilen`;

/** Ein Konto ueber supabase-js : lesen, CAS-schreiben, anlegen, zaehlen. */
async function kontoVerbinden(url, anon, mail, passwort) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.auth.signInWithPassword({ email: mail, password: passwort });
  if (error || !data || !data.user) throw new Error(`Anmeldung ${mail} : ${(error && error.message) || "ohne Nutzer"}`);
  return {
    uid: data.user.id,
    async lesen(key) {
      const r = await sb.from("app_state").select("version").eq("key", key).maybeSingle();
      if (r.error) throw new Error("lesen : " + r.error.message);
      return r.data ? Number(r.data.version) : null;
    },
    async anlegen(key, value) {
      const r = await sb.from("app_state").insert({ key, value, version: 1, updated_at: new Date().toISOString() }).select("version");
      if (r.error && !/duplicate key|23505/i.test(r.error.message || r.error.code || "")) throw new Error("anlegen : " + r.error.message);
    },
    async casSchreiben(key, value, v) {
      const r = await sb.from("app_state").update({ value, version: v + 1, updated_at: new Date().toISOString() })
        .eq("key", key).eq("version", v).select("version");
      if (r.error) throw new Error("schreiben : " + r.error.message);
      return !!(r.data && r.data.length);
    },
    async zaehlen(keys) {
      const r = await sb.rpc("kollision_zaehlen", { p_keys: keys });
      if (r.error) throw new Error("kollision_zaehlen : " + r.error.message);
      return r.data;
    },
    async abmelden() { await sb.auth.signOut().catch(() => {}); },
  };
}

async function anonSchluessel(ref, token, fetchFn = fetch) {
  const r = await fetchFn(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`api-keys HTTP ${r.status}`);
  const k = (await r.json()).find((x) => x && x.name === "anon");
  if (!k || !k.api_key) throw new Error("anon-Schluessel fehlt");
  return k.api_key;
}

/** Der Lauf einer Phase. `lesenFn(sql)` liest (nur lesend) ; `konten` sind zwei verbundene Konten. */
export async function retest({ phase, runden = 3, lesenFn, konten }) {
  const aus = { phase, runden, schritte: [], ok: false };
  const schritt = (name, ok, info = {}) => { aus.schritte.push({ name, ok, ...info }); return ok; };
  const [s] = await lesenFn(SCHALTER_SQL);
  const schalter = s && s.schalter === "an" ? "an" : "aus";
  aus.schalter = schalter;
  if (!s || !s.tabelle) { schritt("① Tabelle kv_kollision_zaehler da", false); aus.exit = 1; return aus; }
  if (schalter !== phase) { schritt(`① Schalter steht '${phase}'`, false, { ist: schalter }); aus.exit = 3; return aus; }
  schritt(`① Schalter steht '${phase}'`, true);

  const vorher = (await lesenFn(ZAEHLER_SQL))[0].n;
  const [a, b] = konten;
  await a.anlegen(TEST_KEY, JSON.stringify({ marke: MARKE, lauf: 0 }));
  const gemerkt = [new Set(), new Set()];
  let kollisionen = 0;
  for (let i = 0; i < runden; i++) {
    const va = await a.lesen(TEST_KEY), vb = await b.lesen(TEST_KEY);
    if (va == null || va !== vb) { schritt(`② Runde ${i + 1} : gleiche Version gelesen`, false, { va, vb }); aus.exit = 1; return aus; }
    const erster = i % 2 ? b : a, zweiter = i % 2 ? a : b;
    const ok1 = await erster.casSchreiben(TEST_KEY, JSON.stringify({ marke: MARKE, lauf: i, von: "erster" }), va);
    const ok2 = await zweiter.casSchreiben(TEST_KEY, JSON.stringify({ marke: MARKE, lauf: i, von: "zweiter" }), va);
    if (!ok1 || ok2) { schritt(`② Runde ${i + 1} : genau eine Kollision`, false, { ok1, ok2 }); aus.exit = 1; return aus; }
    gemerkt[i % 2 ? 0 : 1].add(TEST_KEY);   // der zweite merkt sich den Schluessel, wie mitWiederholung
    kollisionen++;
  }
  schritt("② zwei Konten, echte Kollisionen", true, { kollisionen });

  // ③ je Konto EIN gebuendelter Aufruf (lib/kollisionSpur.js : ein Set je Minute)
  const antworten = [];
  for (const [i, k] of [a, b].entries()) if (gemerkt[i].size) antworten.push(await k.zaehlen([...gemerkt[i]]));
  const gemeldet = gemerkt[0].size + gemerkt[1].size;
  schritt("③ gebuendelt gemeldet", antworten.every((r) => r && r.ok === true && r.spur === phase), { aufrufe: antworten.length, spur: antworten.map((r) => r && r.spur) });

  const nachher = (await lesenFn(ZAEHLER_SQL))[0].n;
  aus.zaehler = { vorher, nachher };
  if (phase === "aus") schritt("④ AUS : Zaehler unveraendert, 0 gezaehlt", nachher === vorher && antworten.every((r) => r.gezaehlt === 0));
  else schritt("④ AN : Zaehler steigt um die gemeldeten Kollisionen", nachher === vorher + gemeldet, { erwartet: vorher + gemeldet });

  const [inh] = await lesenFn(INHALT_SQL);
  const zeilen = String((inh && inh.zeilen) || "");
  const fremd = [MARKE, a.uid, b.uid, "00000000-0000-4000-8000-0000000c0115", "@"].filter((x) => x && zeilen.includes(x));
  const muster = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-|[0-9]{6,}/i.test(zeilen.replace(/"tag":"[0-9-]+"/g, ""));
  schritt("⑤ kein Inhalt, keine id, keine uid im Zaehler", inh && inh.spalten === "schluessel_gefaltet,tag,n" && !fremd.length && !muster,
    { spalten: inh && inh.spalten, fremd: fremd.length, muster });

  aus.ok = aus.schritte.every((x) => x.ok);
  aus.exit = aus.ok ? 0 : 1;
  return aus;
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref"), phase = opt("--phase"), runden = Number(opt("--runden", "3"));
  if (ref !== STAGING) { console.error("--ref : nur Staging (" + STAGING + ")"); process.exit(2); }
  if (phase !== "an" && phase !== "aus") { console.error("--phase an|aus"); process.exit(2); }
  if (!Number.isInteger(runden) || runden < 1 || runden > 10) { console.error("--runden 1..10"); process.exit(2); }
  const token = process.env.SUPABASE_ACCESS_TOKEN, passwort = process.env.JOSAN_V10_KAMPAGNE_PASSWORT;
  if (!token || !passwort) { console.error("SUPABASE_ACCESS_TOKEN und JOSAN_V10_KAMPAGNE_PASSWORT noetig"); process.exit(2); }
  const geheim = [token, passwort];
  const konten = [];
  try {
    const anon = await anonSchluessel(ref, token);
    geheim.push(anon);
    const mails = process.env.RETEST_SPUR_KONTEN ? process.env.RETEST_SPUR_KONTEN.split(",").map((x) => x.trim()).filter(Boolean) : KONTEN;   // r356 : Konten aus der Umgebung, Standard die zwei Testkonten
    if (mails.length !== 2) throw new Error("RETEST_SPUR_KONTEN : genau zwei Konten");
    for (const mail of mails) konten.push(await kontoVerbinden(`https://${ref}.supabase.co`, anon, mail, passwort));
    const aus = await retest({ phase, runden, konten, lesenFn: (sql) => verwaltungLesen(ref, sql, { token }) });
    console.log(schwaerzen(JSON.stringify(aus, null, 1), geheim));
    process.exitCode = aus.exit;
  } catch (e) {
    console.error("kollision/retest-spur :", schwaerzen(String((e && e.message) || e).slice(0, 300), geheim));
    process.exitCode = 1;
  } finally {
    for (const k of konten) await k.abmelden();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main();
