// =============================================================================
// scripts/gpt-retest/retest-chat-bilanz.mjs — K3-FIX-GPT-RETEST (30.10.2026,
// Audit GPT P10/P11, #20 6522711419) : STAGING-RETEST DES SCHALTERS
// `app_config.read_from["chat:bilanz"] = "server"`, 16 ROLLEN, NUR LESEND.
// Jamais contre la production : Erlaubnisliste = die Staging-Ref (EXIT 2 sonst).
// =============================================================================
//   node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet server   (nachdem der Deploy AN gesetzt hat)
//   node scripts/gpt-retest/retest-chat-bilanz.mjs --erwartet aus      (Rückweg : Schalter weg)
//   options : --rollen a,b · --konten <datei> (Standard .env.staging.users) · --json
//
// · JE ROLLE (angemeldet als die Rolle, anon-Schlüssel + Testkonto) :
//     1. KV-Seite (P10/P11, rpc chat_faden_bilanz) : die Rolle liest ihre
//        `chat:konv:%` per SELECT (wie ein GET) ; die Vereinigung ALLER Rollen
//        geht als Einzelgruppen an die RPC, dazu je eine Fragment-Gruppe.
//        GRÜN = die RPC rendet GENAU die Gruppen, deren Schlüssel die Rolle
//        selbst liest (kein Recht mehr, keins weniger), und je Gruppe
//        anzahl/ungelesen == chatBilanz des Clients (dedup an und aus),
//        letzte.ts == letzte Nachricht.
//     2. tables-Seite (P11, rpc chat_ungelesen_tabellen) : für die Fäden, die
//        die Rolle sieht (≤ 200), ungelesen == die zwei Abfragen von
//        `tables.bilanz` je Faden.
// · DER SCHALTER : app_config.read_from["chat:bilanz"] wird GELESEN und muss
//   `--erwartet` entsprechen. Dieses Skript setzt ihn NIE.
// · Es wird NICHTS geschrieben : kein app_state, kein app_config, keine Tabelle.
// · Ausgabe : Rollen und Zähler. Kein Text, kein Name, keine E-Mail, kein Passwort.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { STAGING, refErlaubt, kontenLesen, ROLLEN } from "../domaenen/retest-e.mjs";
import { chatBilanz } from "../../src/modules/chat/logic.js";

export { ROLLEN };
export const ERWARTET = ["server", "aus"];
const KONV_MAX = 400;

const nachrichten = (store) => (store && Array.isArray(store.messages) ? store.messages : []).filter(Boolean);
/** Der Fusionierer des Clients (chat/repository.js `zusammenLegen`) : dedup nach id, der erste gewinnt. */
function zusammen(stores, dedup) {
  const gesehen = new Set(); const aus = [];
  for (const s of stores) for (const m of nachrichten(s)) {
    const k = m && m.id ? String(m.id) : null;
    if (dedup && k) { if (gesehen.has(k)) continue; gesehen.add(k); }
    aus.push(m);
  }
  return aus;
}
const lesen = (v) => { try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return null; } };

/** Eine Rolle. welt = { ich, kvChat(), bilanz(gruppen, mich, dedup), konvTabellen(), ungelesenTabellen(ids), ungelesenEinzeln(id) } */
export async function retestRolle(rolle, welt, alleKeys, { log = () => {} } = {}) {
  const r = { rolle, kv: { sichtbar: 0, gruppen: 0, gleich: 0 }, tables: { faeden: 0, gleich: 0 }, befunde: [] };
  const befund = (t) => { r.befunde.push(t); log(`  ✗ ${rolle} : ${t}`); };
  const eigen = new Map((await welt.kvChat()).filter((z) => z.value != null).map((z) => [z.key, lesen(z.value)]));
  r.kv.sichtbar = eigen.size;
  // Einzelgruppen über die Vereinigung, dazu Fragment-Gruppen (Paare in Reihenfolge)
  const gruppen = alleKeys.map((k) => [k]);
  for (let i = 0; i + 1 < alleKeys.length && i < 20; i += 2) gruppen.push([alleKeys[i], alleKeys[i + 1]]);
  for (const dedup of [true, false]) {
    const zeilen = new Map((await welt.bilanz(gruppen, welt.ich, dedup)).map((z) => [Number(z.gruppe), z]));
    gruppen.forEach((g, gi) => {
      const da = g.filter((k) => eigen.has(k));
      const z = zeilen.get(gi);
      if (!da.length) { if (z) befund(`KV : Gruppe ${gi} gerendert, die die Rolle nicht liest (dedup ${dedup})`); return; }
      if (!z) { befund(`KV : Gruppe ${gi} fehlt, obwohl die Rolle sie liest (dedup ${dedup})`); return; }
      r.kv.gruppen++;
      const stores = da.map((k) => eigen.get(k));
      const ms = zusammen(stores, dedup);
      const b = chatBilanz({ messages: ms }, welt.ich);
      const ersteMs = nachrichten(stores[0]);
      const letzteTs = ersteMs.length ? ersteMs[ersteMs.length - 1].ts ?? null : null;
      const zTs = z.letzte ? z.letzte.ts ?? null : null;
      if (Number(z.anzahl) !== ms.length) befund(`KV : Gruppe ${gi} anzahl ${z.anzahl} ≠ ${ms.length}`);
      else if (Number(z.ungelesen) !== b.ungelesen) befund(`KV : Gruppe ${gi} ungelesen ${z.ungelesen} ≠ ${b.ungelesen}`);
      else if (zTs !== letzteTs) befund(`KV : Gruppe ${gi} letzte.ts weicht ab`);
      else r.kv.gleich++;
    });
  }
  const ids = (await welt.konvTabellen()).slice(0, 200);
  r.tables.faeden = ids.length;
  if (ids.length) {
    const rpc = new Map((await welt.ungelesenTabellen(ids)).map((z) => [z.konversation_id, Number(z.ungelesen) || 0]));
    for (const id of ids) {
      const einzeln = await welt.ungelesenEinzeln(id);
      if ((rpc.get(id) ?? 0) !== einzeln) befund(`tables : ein Faden ${rpc.get(id) ?? 0} ≠ ${einzeln}`);
      else r.tables.gleich++;
    }
  }
  r.gruen = r.befunde.length === 0;
  return r;
}

export async function retest({ rollen = ROLLEN, weltFuer, erwartet, schalterLesen, log = () => {} }) {
  if (!ERWARTET.includes(erwartet)) throw new Error("--erwartet server|aus");
  const aus = { erwartet, schalter: null, rollen: [], zusammenfassung: {}, befunde: [] };
  const welten = new Map();
  try {
    for (const rolle of rollen) welten.set(rolle, await weltFuer(rolle));
    const ist = await schalterLesen();
    aus.schalter = ist;
    if ((ist === "server" ? "server" : "aus") !== erwartet) aus.befunde.push(`Schalter ist ${ist ?? "aus"}, erwartet ${erwartet}`);
    const alle = new Set();
    for (const [, w] of welten) if (w) for (const z of await w.kvChat()) alle.add(z.key);
    const alleKeys = [...alle].sort().slice(0, KONV_MAX);
    aus.zusammenfassung.schluessel = alleKeys.length;
    for (const rolle of rollen) {
      const w = welten.get(rolle);
      if (!w) { aus.rollen.push({ rolle, gruen: false, befunde: ["kein Konto"] }); log(`  ✗ ${rolle} : kein Konto`); continue; }
      const r = await retestRolle(rolle, w, alleKeys, { log });
      aus.rollen.push(r);
      log(`  ${r.gruen ? "✓" : "✗"} ${rolle.padEnd(16)} KV sichtbar ${r.kv.sichtbar} · Gruppen =${r.kv.gleich}/${r.kv.gruppen} · tables =${r.tables.gleich}/${r.tables.faeden}`);
    }
  } finally {
    for (const [, w] of welten) if (w && w.schliessen) await w.schliessen();
  }
  const z = aus.zusammenfassung;
  z.rollen = aus.rollen.length;
  z.gruen = aus.rollen.filter((r) => r.gruen).length;
  aus.gruen = z.rollen > 0 && z.gruen === z.rollen && aus.befunde.length === 0;
  return aus;
}

// ----------------------------------------------------------------------------- Supabase (Staging)
async function weltSupabase({ url, anonKey, konto }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: an, error } = await sb.auth.signInWithPassword({ email: konto.email, password: konto.passwort });
  if (error) throw new Error("Anmeldung verweigert");
  const ich = an.user.id;
  const pruefe = (e) => { if (e) throw new Error(e.code || e.message || "Fehler"); };
  return {
    ich,
    async kvChat() {
      const { data, error: e } = await sb.from("app_state").select("key,value,version").like("key", "chat:konv:%").order("key").limit(KONV_MAX); pruefe(e);
      return data || [];
    },
    async bilanz(gruppen, mich, dedup) {
      const { data, error: e } = await sb.rpc("chat_faden_bilanz", { p_gruppen: gruppen.map((g) => g), p_mich: mich, p_dedup: dedup }); pruefe(e);
      return data || [];
    },
    async konvTabellen() {
      const { data, error: e } = await sb.from("konversationen").select("id").order("id").limit(200); pruefe(e);
      return (data || []).map((z) => z.id);
    },
    async ungelesenTabellen(ids) {
      const { data, error: e } = await sb.rpc("chat_ungelesen_tabellen", { p_konv: ids }); pruefe(e);
      return data || [];
    },
    async ungelesenEinzeln(id) {   // die Regel von tables.bilanz (chat/repository.js)
      const { data: t, error: e1 } = await sb.from("konversation_teilnehmer").select("letzte_lesung_am").eq("konversation_id", id).eq("profil_id", ich).maybeSingle(); pruefe(e1);
      let q = sb.from("nachrichten").select("id", { count: "exact", head: true }).eq("konversation_id", id).neq("autor_id", ich);
      if (t && t.letzte_lesung_am) q = q.gt("created_at", t.letzte_lesung_am);
      const { count, error: e2 } = await q; pruefe(e2);
      return count || 0;
    },
    async schalter() {
      const { data, error: e } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle(); pruefe(e);
      const v = data && (typeof data.value === "string" ? lesen(data.value) : data.value);
      return (v && v["chat:bilanz"]) || null;
    },
    schliessen: async () => { try { await sb.auth.signOut(); } catch { /* egal */ } },
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d = null) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref", STAGING);
  if (!refErlaubt(ref)) { console.error("retest-chat-bilanz : nur gegen Staging (Erlaubnisliste) ; diese Ref ist nicht zugelassen."); process.exit(2); }
  const erwartet = opt("--erwartet");
  if (!ERWARTET.includes(erwartet)) { console.error("--erwartet server|aus (der Stand, den der Deploy gesetzt hat)"); process.exit(2); }
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!anonKey) { console.error("SUPABASE_ANON_KEY fehlt (der anon-Schlüssel des Staging-Projekts)."); process.exit(2); }
  const kontenDatei = opt("--konten", ".env.staging.users");
  if (!fs.existsSync(kontenDatei)) { console.error(`Kontendatei fehlt : ${kontenDatei} (scripts/staging-konten.mjs)`); process.exit(2); }
  const konten = kontenLesen(fs.readFileSync(kontenDatei, "utf8"));
  const rollen = opt("--rollen") ? opt("--rollen").split(",").map((s) => s.trim()).filter(Boolean) : ROLLEN;
  const json = argv.includes("--json");
  const log = json ? () => {} : (t) => console.log(t);
  const url = `https://${ref}.supabase.co`;
  log(`retest-chat-bilanz · Staging · erwartet ${erwartet} · ${rollen.length} Rollen`);
  let ersteWelt = null;
  const aus = await retest({
    rollen, erwartet, log,
    weltFuer: async (rolle) => { if (!konten[rolle]) return null; const w = await weltSupabase({ url, anonKey, konto: konten[rolle] }); ersteWelt = ersteWelt || w; return w; },
    schalterLesen: async () => (ersteWelt ? ersteWelt.schalter() : null),
  });
  if (json) console.log(JSON.stringify(aus, null, 2));
  else {
    for (const b of aus.befunde) log(`  ✗ ${b}`);
    log(`${aus.gruen ? "GRÜN" : "ROT"} : ${aus.zusammenfassung.gruen}/${aus.zusammenfassung.rollen} Rollen · Schalter ${aus.schalter ?? "aus"} · ${aus.zusammenfassung.schluessel} Schlüssel`);
  }
  process.exit(aus.gruen ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
