// C4-ABNAHME-3 · 23.12.2026 — D1, D2 et D3 livrés par les VRAIS Teile et Bauer du direct, sur le monde INVENTÉ du banc, posés en fichiers pour la page.
//   node scripts/planspiel-direkt-wege-1223/daten-bauen.mjs <CLES….tsv du bus> <dossier planspiel-direkt-1223 du bus> <dossier de sortie>
//   puis : seite-bauen.mjs <bus>/docs/plan-1217 <dossier de la page> <dossier de sortie>
// UHR=2026-…T10:00:00+01:00 lit le même monde à une autre heure du jour (jour et nuit ne montrent pas les mêmes défauts).
// Même banc que scripts/planspiel-direkt-1223/voller-lauf.mjs (C2-PLAN-ABLAEUFE) : base PGlite, aucun réseau. Se lance dans un dépôt où les branches du direct sont réunies.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, bus, ziel] = process.argv.slice(2); if (!ziel) { console.error("Aufruf: daten-bauen.mjs <CLES….tsv> <bus>/docs/plan-1217/planspiel-direkt-1223 <ordner>"); process.exit(2); }
// l'heure demandée vaut pour tout le banc (base, app, lecture) : plusieurs Teile lisent l'horloge eux-mêmes
if (process.env.UHR) { const Echt = Date, ab = Echt.parse(process.env.UHR) - Echt.now(); globalThis.Date = class extends Echt { constructor(...a) { if (a.length) super(...a); else super(Echt.now() + ab); } static now() { return Echt.now() + ab; } }; }
const HOST = "https://bank.supabase.co", leer = fs.mkdtempSync(path.join(process.env.BANK_TMP || "/tmp", "leer-")); fs.writeFileSync(path.join(leer, "index.html"), "");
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
const { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === "chefin"), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error;
await (await L("/src/data/backendFlag.js")).modusFuer?.("verlauf"); (await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Leitung (Übung)", rolle: "disposition", drole: "chefin", droles: ["chefin"] });


const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { laufen, alleTeile } = await L("/src/modules/planspielFassung/direkt/lauf.js");
const { teile, fehler } = await alleTeile(); console.log("Teile:", teile.length, "Fehler beim Laden:", JSON.stringify(fehler));
console.log("Lesezeit:", new Date().toString());
const t = Date.now(), K = kontextNeu({ sb: supabase, jetzt: Date.now(), profil: "chefin" }), r = await laufen(K, teile);
console.log(`Durchgang: ${Date.now() - t} ms ; Ordnung: ${JSON.stringify(r.fehler)}`);
for (const e of r.bericht) if (e.zustand !== "fertig") console.log(`  ${e.zustand} ${e.name}: ${String(e.grund || "").slice(0, 200)}`);
fs.mkdirSync(ziel, { recursive: true }); const d3 = {}, schreib = (n, x) => fs.writeFileSync(path.join(ziel, n), JSON.stringify(x));
for (const [n, w] of K.werte) if (n.startsWith("Z_")) d3[n.slice(2)] = w;
for (const [n, w] of [["d1", "D1"], ["d2", "D2"]]) if (K.werte.has(w)) schreib(n + ".json", K.werte.get(w)); else console.log(w + ": nicht geliefert");
schreib("d3.json", d3); schreib("bericht.json", { am: new Date().toISOString(), bericht: r.bericht }); console.log("D3:", Object.keys(d3).join(", "));
const schreibend = [...new Set(rufe.filter((x) => !/^(GET|HEAD)$/.test(x[0]) && !/^rpc\//.test(x[1])).map((x) => x[0] + " " + x[1]))]; console.log("schreibend:", schreibend.join(", ") || "nichts");
fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); process.exit(0);
