// ============================================================
//  C2-NICHT-GELESEN · 23.12.2026 — LA PREUVE PAR ÉGALITÉ des Teile du direct, sans navigateur.
//  Même monde INVENTÉ que la recette (scripts/r33/boot-bank + planspiel-abnahme-1222/woche.mjs), même double PostgREST, droits réels (RLS) ;
//  les modules de l'app sont chargés par Vite (ssrLoadModule), avec le client Supabase de l'app. Rien hors de ce processus.
//    const B = await skriptBank({ karte: "<CLES-….tsv>", an: [], drole: "chefin" });
//    await B.skript("<chemin>/f/a5.js")   // le script d'origine, tel quel (L, DB, FS, S, INFO, SB)
//    const K = await B.kontext({ jetzt }); await B.lade("/src/…"); await B.zu();
// ============================================================
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { createRequire } from "node:module";
export const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."); process.chdir(WURZEL); process.env.TZ = process.env.TZ || "Europe/Berlin";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });
const rq = createRequire(WURZEL + "/package.json");
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme");

async function weltHolen({ PGlite, pgcrypto, neu, log }) {
  const { weltBauen, KONTEN, LESETUER_STAGING } = await import("../r33/boot-bank/welt.mjs"), { wocheBauen } = await import("../planspiel-abnahme-1222/woche.mjs");
  const h = crypto.createHash("sha1").update(new Date().toDateString());
  for (const f of fs.readdirSync("supabase/migrations").sort()) h.update(f + fs.statSync(path.join("supabase/migrations", f)).size);
  for (const f of ["scripts/r33/boot-bank/welt.mjs", "scripts/planspiel-abnahme-1222/woche.mjs", "src/lib/demoData.js"]) h.update(fs.readFileSync(f));
  const datei = path.join(TMP, `welt-${h.digest("hex").slice(0, 12)}.tar`);
  if (!neu && fs.existsSync(datei)) return new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(datei)]) });
  const { db, tags } = await weltBauen({ log, lesetuer: LESETUER_STAGING }); for (const z of await wocheBauen(db, { tags, konten: KONTEN })) log(z);
  fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(datei + ".teil", Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); fs.renameSync(datei + ".teil", datei); return db;
}

export async function skriptBank({ karte, an = [], ohne = [], drole = "chefin", neu = false, huelle, log = (s) => console.error("[skript-bank] " + s) } = {}) {
  const { PGlite } = await import(rq.resolve("@electric-sql/pglite")), { pgcrypto } = await import(rq.resolve("@electric-sql/pglite/contrib/pgcrypto"));
  const db = await weltHolen({ PGlite, pgcrypto, neu, log }); await db.waitReady;
  const { KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), http4 = {}, rufe = [], stoerung = { fn: null };
  const k0 = (await db.query("select value from public.app_config where key='read_from'")).rows[0].value, OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/, k = { ...k0, verlauf: "tables" };
  if (karte) for (const l of fs.readFileSync(karte, "utf8").split("\n")) { if (!l.trim() || l.startsWith("#")) continue; const [n, roh = "an"] = l.split("\t"), v = roh.trim().replace(/^"|"$/g, ""); if ((v === "an" || v === "ein") && !OHNE.test(n)) k[n.trim()] = v; }
  for (const n of an) k[n] = "an"; for (const n of ohne) delete k[n];
  await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify(k)]);
  globalThis.fetch = async (url, init = {}) => {
    const u = typeof url === "string" ? url : url.url || String(url); if (!/^https:\/\/bank\.supabase\.co\/(rest|auth)\/v1\//.test(u)) throw new TypeError("kein Netz: " + u.slice(0, 60));
    const kopf = {}; new Headers(init.headers || url.headers || {}).forEach((v, n) => (kopf[n] = v)); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
    const pfad = new URL(u).pathname; let a; rufe.push(`${init.method || "GET"} ${pfad}`);
    if (stoerung.fn && stoerung.fn(pfad)) a = { status: 503, body: '{"message":"Störung (Bank)"}' }; else try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: kopf, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
    if (a.status >= 400) { const n = `${a.status} ${pfad} ${String(a.body || "").slice(0, 140)}`; http4[n] = (http4[n] || 0) + 1; }
    return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
  };
  const { createServer } = await import(rq.resolve("vite"));
  const vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  if (huelle) await import(path.resolve(huelle));
  Object.defineProperty(globalThis, "location", { configurable: true, writable: true, value: new URL("http://bank.staging.localhost/") });   // der Host entscheidet die Umgebung (src/lib/umgebung.js)
  const lade = (p) => vite.ssrLoadModule(p), { supabase } = await lade("/src/supabase.js");
  const anmelden = async (rolle) => { const r = await supabase.auth.signInWithPassword({ email: KONTEN.find((x) => x.drole === rolle).email, password: PASSWORT }); if (r.error) throw r.error; };
  await anmelden(drole); await (await lade("/src/data/backendFlag.js")).leseReadFrom();
  const werk = fs.mkdtempSync(path.join(TMP, "werk-")); fs.mkdirSync(path.join(werk, "final/echt/app"), { recursive: true }); fs.mkdirSync(path.join(werk, "final/echt/roh"), { recursive: true });
  const info = () => ({ http4, rufe: rufe.length });
  return { db, sb: supabase, vite, lade, anmelden, werk, http4, rufe, stoerung, chefin: KONTEN.find((x) => x.drole === "chefin").email,
    roh(name, zeilen) { fs.writeFileSync(path.join(werk, "final/echt/roh", name + ".json"), JSON.stringify(zeilen)); },
    aus(name) { return JSON.parse(fs.readFileSync(path.join(werk, "final/echt/app", name + ".json"), "utf8")); },
    async skript(datei, ersetzen = (t) => t) { const F = Object.getPrototypeOf(async function () {}).constructor; return new F("L", "DB", "FS", "S", "INFO", "SB", ersetzen(fs.readFileSync(datei, "utf8")))(lade, db, fs, werk, info, supabase); },
    async kontext(o = {}) { return (await lade("/src/modules/planspielFassung/direkt/kontext.js")).kontextNeu({ sb: supabase, ...o }); },
    async zu() { await vite.close(); await db.close(); fs.rmSync(werk, { recursive: true, force: true }); } };
}
