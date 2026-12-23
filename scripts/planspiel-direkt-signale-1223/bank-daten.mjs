// C4-ABNAHME-3 · 23.12.2026 — le moteur du direct sur le monde INVENTÉ du banc, pour un profil et une heure choisis. Aucun réseau, base PGlite.
// Kopie von scripts/planspiel-direkt-wege-1223/bank-daten.mjs (C4-ABNAHME-3), dazu `modul` (ein Modul der App laden).
// Même montage que scripts/planspiel-direkt-1223/voller-lauf.mjs (C2-PLAN-ABLAEUFE). Un processus = un profil : les caches de l'app ne passent pas de l'un à l'autre.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
export { KONTEN };
/** L'heure de tout le banc (base, app, lecture). À appeler avant `oeffnen`, puis encore pour avancer. */
let ab = 0; const Echt = Date;
export function uhrStellen(iso) { ab = Echt.parse(iso) - Echt.now(); if (globalThis.Date === Echt) globalThis.Date = class extends Echt { constructor(...a) { if (a.length) super(...a); else super(Echt.now() + ab); } static now() { return Echt.now() + ab; } }; }
export async function oeffnen({ karte, bus, profil = "chefin" }) {
const D = "/src/modules/planspielFassung/direkt/", HOST = "https://bank.supabase.co", leer = fs.mkdtempSync(path.join(process.env.BANK_TMP || "/tmp", "leer-")); fs.writeFileSync(path.join(leer, "index.html"), "");
const bank = await bankStarten({ karte, dist: leer, an: ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"] }), db = bank.db;
const { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
process.env.TZ = "Europe/Berlin"; Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: HOST, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });

for (const m of ["20261217202200_auto_max_nachzug", "20261218600000_projekte_deckel", "20261222124100_auto_max_d1_nachtrag_1222", "20261222124200_auto_max_p6_nachzug_1222"]) await db.exec(fs.readFileSync(path.join(WURZEL, "supabase/migrations", m + ".sql"), "utf8"));
console.log("Obergrenzen repassées ; clé AN :", (await db.query("select public.vernetzung_auto_max_an() as an")).rows[0].an);
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), echt = globalThis.fetch, rufe = [];
globalThis.fetch = async (url, init = {}) => { const u = typeof url === "string" ? url : url.url || String(url); if (!/^https?:\/\/[^/]+\/(rest|auth)\/v1\//.test(u)) throw new TypeError("kein Netz");
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((x, k) => (h[k] = x)); const t = Date.now(); let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: init.body || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  rufe.push([init.method || "GET", new URL(u).pathname.replace("/rest/v1/", ""), a.status, Date.now() - t]); return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } }); };
const { createServer } = await import(createRequire(WURZEL + "/package.json").resolve("vite"));
const vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(bus, "ausfuhr/huelle.mjs")); const L = (p) => vite.ssrLoadModule(p);
const { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === profil), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error;
await (await L("/src/data/backendFlag.js")).modusFuer?.("verlauf"); (await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Profil (Übung)", rolle: "disposition", drole: profil, droles: [profil] });


const { kontextNeu } = await L(D + "kontext.js"), { laufen, betroffen, alleTeile } = await L(D + "lauf.js"), R = await L(D + "rechte.js").catch(() => null), P = await L(D + "ohneBetraege.js").catch(() => null), I = await L(D + "ich.js").catch(() => null);
const { teile, fehler } = await alleTeile();
return { modul: L, teile, fehler, rufe, kontextNeu, laufen, betroffen, R, P, I, sb: supabase, db, async zu() { fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); } };
}
