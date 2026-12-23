// C2-PLAN-EINSTELLEN · 23.12.2026 — preuve d'égalité des Teile des réglages : scripts d'origine (bus, ausfuhr/) contre direkt/teile, sur le monde inventé.
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/gleich-einstellen.mjs <ausfuhr> <CLES….tsv> [profil]
// Aucun navigateur, aucun réseau : PGlite et le double PostgREST du dépôt, dans ce processus. Tout écart est imprimé avec son chemin. rc 0 = égal.
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const [ausfuhr, karte, drole = "chefin"] = process.argv.slice(2).map((x, i) => (i < 2 ? path.resolve(x) : x));
process.env.TZ = "Europe/Berlin"; const FAKE = "https://bank.supabase.co", HTTPS_TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: HTTPS_TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: HTTPS_TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"); const leer = fs.mkdtempSync(path.join(os.tmpdir(), "gleich-"));
const bank = await bankStarten({ karte, dist: leer }), db = bank.db;
if (process.env.FAELLE) for (let n = 0; n < 10; n++) await db.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, offen, erste_am, geschlossen_am) values ($1, 'kompass', 'bank', 'schicht_unbestaetigt', 'Probe', $2::jsonb, (now() at time zone 'Europe/Berlin')::date - $3::int, false, now() - make_interval(days => $3 + 4), now() - make_interval(days => $3 + $4)) on conflict (id) do nothing`, [`kompass:gleich_${n}`, JSON.stringify({ sid: `gleich_${n}`, stunden: 7.5 }), n < 6 ? 3 : 12, n < 5 ? 2 : n < 8 ? 0 : -1]);
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), rufe = new Map(), fehler = new Map(); let fremd = 0, schreibt = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; console.log("fremd", u.slice(0, 60)); throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  const m = init.method || "GET", pfad = new URL(u).pathname; rufe.set(pfad, (rufe.get(pfad) || 0) + 1); if (!["GET", "HEAD"].includes(m) && !/\/rpc\/|\/auth\/|\/functions\//.test(pfad)) schreibt++;
  let a; try { a = await rest.behandeln({ method: m, url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  if (a.status >= 400) fehler.set(`${a.status} ${pfad}`, (fehler.get(`${a.status} ${pfad}`) || 0) + 1);
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
const { createServer } = await import("vite"), vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(ausfuhr, "huelle.mjs")); globalThis.location = new URL("http://bank.staging.localhost/"); const L = (p) => vite.ssrLoadModule(p), S = path.join(leer, "w"); for (const d of ["echt94/f", "final/echt/app"]) fs.mkdirSync(path.join(S, d), { recursive: true }); fs.writeFileSync(path.join(S, "echt94/f/stell.json"), "{}");
const { supabase } = await L("/src/supabase.js"), an = await supabase.auth.signInWithPassword({ email: KONTEN.find((k) => k.drole === drole).email, password: PASSWORT }); if (!an.data || !an.data.session) { console.log("nicht angemeldet", an.error && an.error.message); process.exit(2); }
const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { laufen, betroffen } = await L("/src/modules/planspielFassung/direkt/lauf.js"), jetzt0 = kontextNeu({ sb: supabase, profil: drole });
// les scripts d'origine : seules leurs constantes (jour, lundi, semaine, compte) suivent ce monde
const F = Object.getPrototypeOf(async () => {}).constructor, ms = {};
for (const s of ["s1", "f/g0", "f/kurz", "f/g2", "f/e1", "f/e2", "f/e3", "f/einst"]) { const t = Date.now(), text = fs.readFileSync(path.join(ausfuhr, s + ".js"), "utf8").replaceAll('"2026-12-22"', JSON.stringify(jetzt0.heute)).replaceAll('"2026-12-21"', JSON.stringify(jetzt0.montag)).replaceAll('"KW 52"', JSON.stringify("KW " + jetzt0.kw)).replaceAll('"chefin"', JSON.stringify(drole)); globalThis.de ||= (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : null);
  try { await new F("L", "DB", "FS", "S", "INFO", "SB", text)(L, db, fs, S, () => ({}), supabase); } catch (e) { console.log("SKRIPT", s, String(e.stack || e).slice(0, 600)); process.exit(2); } ms[s] = Date.now() - t; }
const ohneUhr = (o) => { for (const l of Object.values(o || {})) for (const x of l) delete x.gerechnetAm; return o; };   // l'heure du calcul diffère forcément
const alt = JSON.parse(fs.readFileSync(path.join(S, "final/echt/app/einstellen.json"), "utf8")), T = async (n) => (await L(`/src/modules/planspielFassung/direkt/teile/${n}.js`)).teil;
const teile = [...await Promise.all(["quellen", "einst_katalog", "einst_auswahl", "einst_wirkung", "einstellen"].map(T)), { name: "graph (sortie du script)", braucht: [], liefert: ["STUNDE"], tabellen: [], rechne: async () => ({ STUNDE: globalThis.STUNDE }) }];
// quelles tables derrière chaque appel : les fonctions de la base, suivies de proche en proche
const FN = new Map((await db.query("select proname, string_agg(prosrc, ' ') src from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' group by 1")).rows.map((x) => [x.proname, x.src])), TAB = new Set((await db.query("select tablename from pg_tables where schemaname = 'public'")).rows.map((x) => x.tablename));
const tabellenVon = (start) => { const da = new Set(), aus = new Set(), auf = [...start]; for (let n = auf.pop(); n; n = auf.pop()) { if (da.has(n)) continue; da.add(n); if (TAB.has(n)) { aus.add(n); continue; } for (const [, w] of (FN.get(n) || "").matchAll(/public\.([a-z0-9_]+)/g)) if (TAB.has(w)) aus.add(w); else if (FN.has(w)) auf.push(w); } return [...aus].sort(); };
const je = {}; for (const t of teile) { const f = t.rechne; Object.defineProperty(t, "rechne", { value: async (K) => { rufe.clear(); const x = await f.call(t, K); je[t.name] = tabellenVon([...rufe.keys()].map((p) => p.split("/").pop())); return x; } }); }
rufe.clear(); fehler.clear(); schreibt = 0; const K = kontextNeu({ sb: supabase, profil: drole, jetzt: globalThis.JETZT.getTime() }), r = await laufen(K, teile), J = (x) => JSON.parse(JSON.stringify(x ?? null));
let gleich = 0; const weg = []; const vgl = (a, b, p) => { if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) vgl(a[k], b[k], `${p}.${k}`); } else if (Object.is(a, b)) gleich++; else if (!(a === undefined && b === undefined)) weg.push([p, a, b]); };
if (process.env.ZEIGE) console.log(JSON.stringify(J(K.werte.get("EINSTELLEN")), null, 1).slice(0, 6000));
const neu = J(K.werte.get("EINSTELLEN"));
if (neu) { delete alt.stand; delete neu.stand; const ng = neu.nichtGelesen; delete neu.nichtGelesen; console.log("nichtGelesen", JSON.stringify(ng)); }
vgl(J(globalThis.EAUS), J(K.werte.get("EAUS")), "EAUS"); vgl(ohneUhr(J(globalThis.EWIRK)), ohneUhr(J(K.werte.get("EWIRK"))), "EWIRK"); vgl(alt, neu, "EINSTELLEN");
console.log("Skripte ms", JSON.stringify(ms)); for (const e of r.bericht) console.log("Teil", e.name, e.zustand, e.ms, "ms", e.grund || ""); const wk = Object.values(K.werte.get("EWIRK") || {}).flat();
console.log("Wirkungen", wk.length, "berechenbar", wk.filter((x) => x.berechenbar).length, "zu lange", wk.filter((x) => x.grund === "dauert zu lange").length, "gezeigt", neu && neu.zahlen.gezeigt, "von", neu && neu.zahlen.einstellungen);
console.log("Aufrufe der Teile", JSON.stringify([...rufe].sort((a, b) => b[1] - a[1]))); for (const [n, l] of Object.entries(je)) if (l.length) console.log("Tabellen", n, l.length, JSON.stringify(l)); console.log("Fehler", JSON.stringify([...fehler]), "fremde Hosts", fremd, "Schreiben", schreibt);
for (const x of weg.slice(0, 40)) console.log("ANDERS", x[0], JSON.stringify(x[1])?.slice(0, 160), "→", JSON.stringify(x[2])?.slice(0, 160)); console.log(`Gleichheit ${gleich}/${gleich + weg.length}`);
await vite.close(); await bank.zu(); process.exit(weg.length || !neu ? 1 : 0);
