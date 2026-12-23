// ============================================================
//  C2-PS-INNEN-W2 · 23.12.2026 — LE BANC DU DIRECT SANS NAVIGATEUR : les modules de l'app en Node, sur la base PGlite INVENTÉE
//  du banc de recette (scripts/planspiel-abnahme-1222), avec la vraie connexion et les vraies politiques RLS. Aucun réseau.
//    const B = await bankNode({ saat: async (db) => {…} });   // B.lade("/src/…"), B.db, B.sb, B.http4, B.zu()
//  Le monde (welt-*.tar) vient de BANK_TMP ; sans fichier, il est construit une fois (environ deux minutes) puis gardé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
export const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
process.chdir(WURZEL);
process.env.TZ = process.env.TZ || "Europe/Berlin";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme");
export const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "fix:ersatz_echte_personen_1222", "planspiel:baustelle_weg_1222"];

export async function bankNode({ drole = "chefin", karte = process.env.KARTE || null, an = AN, saat = null } = {}) {
  const { KONTEN, PASSWORT, weltBauen, LESETUER_STAGING } = await import("../r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const da = fs.existsSync(TMP) ? fs.readdirSync(TMP).filter((f) => /^welt-.*\.tar$/.test(f)).map((f) => path.join(TMP, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] : null;
  let db;
  if (da) { db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(da)]) }); await db.waitReady; }
  else {
    const { wocheBauen } = await import("../planspiel-abnahme-1222/woche.mjs");
    const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
    fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(path.join(TMP, "welt-direkt.tar"), Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer()));
  }
  const lies = async () => (await db.query("select value from public.app_config where key='read_from'")).rows[0].value;
  const k = { ...(await lies()) };
  if (karte) for (const l of fs.readFileSync(karte, "utf8").split("\n")) {
    if (!l.trim() || l.startsWith("#")) continue;
    const [s, roh = "an"] = l.split("\t"), v = roh.trim().replace(/^"|"$/g, "");
    if ((v === "an" || v === "ein") && !/^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/.test(s)) k[s.trim()] = v;
  }
  k.verlauf = "tables"; for (const x of an) k[x] = "an";
  await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify(k)]);
  if (saat) await saat(db);

  const rest = new PgRest(db, new Map(KONTEN.map((x) => [x.email, x]))), http4 = {}, fremd = new Set(), zaehl = { rufe: 0, tabellen: new Set() };
  globalThis.fetch = async (url, init = {}) => {
    const u = typeof url === "string" ? url : url.url || String(url);
    if (!/^https?:\/\/bank\.supabase\.co\/(rest|auth)\/v1\//.test(u)) { fremd.add(u.slice(0, 60)); throw new TypeError("kein Netz"); }
    const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, n) => { h[n] = v; }); zaehl.rufe++; { const m = /\/rest\/v1\/([^?]+)/.exec(u); if (m) zaehl.tabellen.add(m[1]); }
    let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
    let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
    if (a.status >= 400) { const s = `${a.status} ${new URL(u).pathname} ${String(a.body || "").slice(0, 120)}`; http4[s] = (http4[s] || 0) + 1; }
    return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
  };
  const { createServer } = await import("vite");
  const vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  await import("./huelle.mjs");
  const lade = (p) => vite.ssrLoadModule(p);
  const { supabase } = await lade("/src/supabase.js");
  const konto = KONTEN.find((x) => x.drole === drole), r = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT });
  if (!r.data || !r.data.session) throw new Error("nicht angemeldet: " + (r.error && r.error.message));
  return { db, sb: supabase, lade, http4, fremd, zaehl, karte: k, zu: async () => { await vite.close(); await db.close(); } };
}
