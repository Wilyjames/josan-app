// PLANSPIEL-FASSUNG, DIRECT — UN PASSAGE COMPLET de tous les Teile et Bauer présents, sur le monde INVENTÉ du banc : l'ordre, l'état, la durée de chacun.
//   node scripts/planspiel-direkt-1223/voller-lauf.mjs <CLES….tsv du bus> <dossier planspiel-direkt-1223 du bus>
//  Trois passages : le premier (modules à charger), puis deux autres. Durées du banc (PGlite dans le même processus), pas celles de la prod.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, bus] = process.argv.slice(2);
const HOST = "https://bank.supabase.co", leer = fs.mkdtempSync(path.join(process.env.BANK_TMP || "/tmp", "leer-")); fs.writeFileSync(path.join(leer, "index.html"), "");
const bank = await bankStarten({ karte, dist: leer, an: ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"] }), db = bank.db;
const { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
process.env.TZ = "Europe/Berlin"; Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: HOST, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });

// Le banc a passé ces quatre migrations AVANT que la carte de prod ne soit posée (clé vernetzung:auto_max_1217 encore AUS : elles n'écrivent rien).
// En prod la clé est AN : on les repasse, la table des Obergrenzen est alors celle de la prod.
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
const { teile, fehler } = await alleTeile(); console.log("Teile:", teile.length, "Fehler beim Laden:", fehler); const zeit = new Map(); let letzter;
for (let n = 1; n <= 3; n++) {
  const r0 = rufe.length, t = Date.now(), K = kontextNeu({ sb: supabase, jetzt: Date.now(), profil: "chefin" }), r = await laufen(K, teile); letzter = r; const eig = rufe.slice(r0);
  console.log(`Passage ${n}: ${Date.now() - t} ms · Aufrufe ${eig.length}, abgelehnt ${eig.filter((x) => x[2] >= 400).length}`); if (n === 1) console.log("Ordnung:", r.fehler);
  for (const e of r.bericht) zeit.set(e.name, [...(zeit.get(e.name) || []), e.ms]);
  if (n === 1) { const z = {}; for (const [m, p, st, ms] of eig) { const e = (z[`${m} ${p}`] ||= [0, 0, 0]); e[0]++; e[1] += ms; if (st >= 400) e[2]++; } console.table(Object.fromEntries(Object.entries(z).sort((a, b) => b[1][1] - a[1][1]).slice(0, 25))); console.log("schreibend:", Object.keys(z).filter((k) => !/^(GET|HEAD) |rpc\//.test(k))); console.log("abgelehnt:", [...new Set(eig.filter((x) => x[2] >= 400).map((x) => `${x[1]} ${x[2]}`))]); }
}
console.table(letzter.bericht.map((e) => ({ name: e.name, zustand: e.zustand, erster: zeit.get(e.name)[0], zweiter: zeit.get(e.name)[1], dritter: zeit.get(e.name)[2], stau: e.stau, grund: String(e.grund || "").slice(0, 110) })).sort((a, b) => b.dritter - a.dritter));
fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); process.exit(0);
