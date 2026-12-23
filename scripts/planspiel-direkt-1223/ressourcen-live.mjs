// ============================================================
//  BANC « RESSOURCEN EN DIRECT » (ligne 32) — monde INVENTÉ (woche.mjs), aucun réseau, deux navigateurs simulés :
//  A lit la ville par le moteur du direct ; B est le bureau et change une ressource par les vrais gestes de l'app.
//  Entre les deux, le seul lien est celui de la production : la ligne de `app_state_signal` que l'écriture laisse (clé), rien d'autre.
//  Mesure : du geste fini jusqu'à RESS changé ; ce qui a bougé ; et RESS égal au script d'origine s2.js relu à neuf.
//  Usage : KARTE=<clés>.tsv S2=<bus>/docs/plan-1217/planspiel-direkt-1223/ausfuhr/s2.js [BANK_TMP=<dossier>] node scripts/planspiel-direkt-1223/ressourcen-live.mjs
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const HIER = path.dirname(new URL(import.meta.url).pathname), WT = path.resolve(HIER, "../.."), TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-ressourcen"); process.chdir(WT); process.env.TZ = "Europe/Berlin"; fs.mkdirSync(TMP, { recursive: true });
if (!process.env.KARTE || !process.env.S2) throw new Error("KARTE (clés .tsv) et S2 (script d'origine) manquent");
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" });
const rq = createRequire(WT + "/package.json"); const { PGlite } = await import(rq.resolve("@electric-sql/pglite")); const { pgcrypto } = await import(rq.resolve("@electric-sql/pglite/contrib/pgcrypto"));
const { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } = await import(WT + "/scripts/r33/boot-bank/welt.mjs"); const { PgRest } = await import(WT + "/scripts/r33/boot-bank/pgrest.mjs"); const { wocheBauen } = await import(WT + "/scripts/planspiel-abnahme-1222/woche.mjs"); const { kartelesen } = await import(WT + "/scripts/planspiel-abnahme-1222/bank.mjs");
const tar = TMP + `/welt-${new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })}.tar`; let db;
if (fs.existsSync(tar)) { db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(tar)]) }); await db.waitReady; } else { const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN }); fs.writeFileSync(tar, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); }
const { AsyncLocalStorage } = await import("node:async_hooks"); const wo = new AsyncLocalStorage(); globalThis.WO = wo;
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); globalThis.SPUR = []; const http4 = {}, fremd = new Set();
globalThis.fetch = async (url, init = {}) => { const u = typeof url === "string" ? url : url.url || String(url); if (!/^https:\/\/bank\.supabase\.co\/(rest|auth)\/v1\//.test(u)) { fremd.add(u.slice(0, 80)); throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => (h[k] = v)); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString(); const t = performance.now(); let a;
  try { a = await rest.behandeln({ method: (init.method || url.method || "GET").toUpperCase(), url: u, headers: h, body: b }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  const pf = new URL(u); SPUR.push({ wo: wo.getStore() || null, m: init.method || "GET", p: pf.pathname.replace("/rest/v1/", ""), q: decodeURIComponent(pf.search).slice(0, 6000), b: String(b || "").slice(0, 4000), ms: Math.round(performance.now() - t), n: String(a.body || "").length, st: a.status });
  if (a.status >= 400) { const k = a.status + " " + pf.pathname + " " + String(a.body || "").slice(0, 160); http4[k] = (http4[k] || 0) + 1; }
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } }); };
const SPEICHER = "fuhrpark material unterkunft unterkunft_zuordnungen unterkunft_entscheidungen unterkunft_vertraege fahrgemeinschaften fahrgemeinschaft fahrgemeinschaft_vorschlaege fahrgemeinschaft_probleme".split(" ");
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "fix:ersatz_echte_personen_1222", "planspiel:baustelle_weg_1222"];
const welt0 = (await db.query("select value from public.app_config where key='read_from'")).rows[0].value; const karte = { ...welt0, ...kartelesen(process.env.KARTE), verlauf: "tables" }; for (const k of AN) karte[k] = "an"; Object.assign(karte, { "kvs:fuhrpark": "tables", "kvs:material": "tables", "kvs:unterkunft_entscheidungen": "tables" }); for (const k of SPEICHER) karte["schreib_zeile." + k] = "ein"; /* le stockage de la production */ await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify(karte)]);
await import(HIER + "/ressourcen-huelle.mjs"); const { createServer } = await import(rq.resolve("vite"));
async function neu(drole) { const vite = await createServer({ root: WT, logLevel: "error", mode: "development", cacheDir: TMP + "/cache-" + drole, server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } }); const L = (p) => vite.ssrLoadModule(p); const { supabase } = await L("/src/supabase.js"); const r = await supabase.auth.signInWithPassword({ email: KONTEN.find((k) => k.drole === drole).email, password: PASSWORT }); if (r.error) throw r.error; return { L, sb: supabase, vite }; }
const A = await neu("chefin"); globalThis.A = A; globalThis.neuB = async (d = "master") => { const ls = globalThis.localStorage, ss = globalThis.sessionStorage; localStorage = new ls.constructor(); sessionStorage = new ss.constructor(); const B = await neu(d); B.ls = localStorage; B.ss = sessionStorage; localStorage = ls; sessionStorage = ss; B.tun = async (f) => { const l = localStorage, s = sessionStorage; localStorage = B.ls; sessionStorage = B.ss; try { return await wo.run("B", f); } finally { localStorage = l; sessionStorage = s; } }; return B; };
process.on("unhandledRejection", (e) => console.log("UNGEFANGEN", String((e && e.message) || e).slice(0, 200))); process.on("uncaughtException", (e) => { console.log("FEHLER", String((e && e.stack) || e).slice(0, 600)); process.exit(2); });

const L = A.L, D = "/src/modules/planspielFassung/direkt/", gl = (x) => JSON.stringify(x), warte = (ms) => new Promise((r) => setTimeout(r, ms));
await (await L("/src/data/backendFlag.js")).leseReadFrom();
const { kontextNeu } = await L(D + "kontext.js"), { alleTeile } = await L(D + "lauf.js"), { dauerlaufNeu } = await L(D + "dauerlauf.js"), { namenAus, spaeter, unterschied } = await L(D + "ressourcen.js"), { RESS_HAEUSER } = await L(D + "teile/ressourcen.js"), { frischEreignis } = await L("/src/lib/frische.js");
const alle = (await alleTeile()).teile.filter((t) => ["quellen", "ressourcen"].includes(t.name));
// `quellen` et `bau` appartiennent à d'autres fenêtres : ici avec les noms précis proposés (quellen) et « spaeter: » (bau, joué par s2.js)
const Qkeys = ["durchfuehrung", "anwesen", "monatsabschluss", "nachtraege", "conf", "conf2", "wa", "ln", "ist", "antraege", "ketten", "koordination", "zeitbefunde"].map((k) => "app_state#state:" + k);
const s2 = async (K) => { const aus = {}, F = Object.getPrototypeOf(async function () {}).constructor, FSX = { writeFileSync: (_f, t) => Object.assign(aus, JSON.parse(t)) }; const roh = fs.readFileSync(process.env.S2, "utf8"), neu = roh.replace(/const H = "\d{4}-\d\d-\d\d"/, `const H = "${K.heute}"`); globalThis.I = K.I; globalThis.Q = K.Q; globalThis.IQ = K.IQ; await new F("FS", "S", "INFO", neu)(FSX, "", () => null); return aus; };
const bau = { name: "bau", braucht: ["Q", "I", "IQ"], liefert: ["BAU"], tabellen: ["fuhrpark", "unterkunft", "material", "fahrgemeinschaften", "fahrgemeinschaft"].map((k) => "spaeter:app_state#state:" + k), rechne: async (K) => ({ BAU: await s2(K) }) };
// chaque Teil est suivi : les clés du magasin qu'il lit vraiment, et ses fonctions serveur
const GELESEN = {}; const schluesselAus = (z) => z.p === "app_state" ? (/key=eq\.([^&]+)/.test(z.q) ? [z.q.match(/key=eq\.([^&]+)/)[1]] : (z.q.match(/key=in\.\(([^)]*)\)/) || [, ""])[1].split(",").map((x) => x.replace(/^"|"$/g, "")).filter(Boolean)) : /^rpc\/kv_tabellen_lesen/.test(z.p) ? JSON.parse(z.b).p_keys || [] : /^rpc\/app_state_eigen/.test(z.p) ? [JSON.parse(z.b).p_key] : [];
const mitSpur = (t) => ({ ...t, rechne: async (K, o) => { const i = SPUR.length, r = await t.rechne(K, o); const g = (GELESEN[t.name] ||= { keys: new Set(), rpc: new Set() }); for (const z of SPUR.slice(i)) if (!z.wo) { const k = schluesselAus(z); if (k.length) k.forEach((x) => g.keys.add(x)); else g.rpc.add(z.p); } return r; } });
const teile = alle.map((t) => (t.name === "quellen" ? { ...t, tabellen: [...Qkeys, "app_state#plan:*", "app_state#app:stammdaten"] } : t)).concat(bau).map(mitSpur);
const RESSDA = (K) => RESS_HAEUSER.every((h) => K.RESS[h].m && K.RESS[h].m.objekte.length); const paesse = []; const d = dauerlaufNeu({ teile, kontext: async (alt) => kontextNeu({ sb: A.sb, alt }), fertig: (s) => paesse.push({ t: performance.now(), s }) });
const start = performance.now(); await d.start(); console.log("premier passage", Math.round(performance.now() - start), "ms", paesse[0].s.bericht.map((b) => `${b.name} ${b.zustand} ${b.ms}`).join(" · "));
const { trifft } = await L(D + "lauf.js"), RT = alle.find((t) => t.name === "ressourcen").tabellen, ohneNamen = [...GELESEN.ressourcen.keys].filter((k) => !RT.some((n) => trifft(n, "app_state#" + k)));
for (const n of ["quellen", "ressourcen"]) console.log(`lu par ${n} :`, [...GELESEN[n].keys].sort().map((k) => k.replace(/^plan:week:.*/, "plan:week:*")).filter((k, i, a) => a.indexOf(k) === i).join(" "), "| serveur :", [...GELESEN[n].rpc].sort().join(" "));
if (ohneNamen.length) console.log("ROT  clés lues mais pas déclarées par ressourcen :", ohneNamen.join(" "));
const B = await neuB("master"), BK = await B.L("/src/data/backendFlag.js"); await B.tun(() => BK.leseReadFrom());
const R = async (p, n) => (await B.L("/src/modules/" + p + "/repository.js"))[n]; const F = await R("fuhrpark", "fuhrparkRepository"), U = await R("unterkunft", "unterkunftRepository"), M = await R("material", "materialRepository"), G = await R("fahrgemeinschaft", "fahrgemeinschaftenRepository");
const K0 = d.stand().K, P = K0.IQ.mitarbeiter, akt = { name: "Büro (Übung)", drole: "master", rolle: "master" }, u0 = await B.tun(() => F.uebersicht()), frei = u0.fahrzeuge.find((f) => !f.mitarbeiterId && f.status === "verfuegbar"), mitFz = u0.fahrzeuge.find((f) => f.mitarbeiterId && f.status === "verfuegbar"), g0 = (await B.tun(() => G.liste())).find((g) => g.status !== "Abgelehnt" && g.status !== "Problem"); if (!RESSDA(K0)) throw new Error("le premier passage n'a rien lu : banc mal réglé");
const tagPlus = (t, n) => new Date(Date.parse(t + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10); let bel = null; const stamp = Date.now();
const GESTEN = [
  ["véhicule en panne", "fuhrpark", () => F.panneMelden({ fahrzeugId: mitFz.id, maId: mitFz.mitarbeiterId, maName: "Übung", beschreibung: "Übung", clientRequestId: "p" + stamp })],
  ["véhicule retiré à son conducteur", "fuhrpark", () => F.zuordnen({ fahrzeugId: mitFz.id, mitarbeiterId: null, akteur: akt.name, rolle: "master", grund: "Übung" })],
  ["véhicule donné à quelqu'un", "fuhrpark", () => F.zuordnen({ fahrzeugId: frei.id, mitarbeiterId: mitFz.mitarbeiterId, mitarbeiterName: P.find((p) => p.id === mitFz.mitarbeiterId).name, akteur: akt.name, rolle: "master", grund: "Übung" })],
  ["lit occupé", "unterkunft", async () => (bel = await U.belegen("pa-uk-2", { maId: P[1].id, name: P[1].name, von: K0.heute, bis: tagPlus(K0.heute, 3), clientRequestId: "b" + stamp, grund: "Übung" }, akt))],
  ["lit rendu", "unterkunft", () => U.freigeben("pa-uk-2", bel.id, K0.heute, akt)],
  ["matériel sorti du dépôt", "material", () => M.bewegungBuchen({ artikelId: "pa-m2", typ: "ausgabe", baustelle: "Musterstadt Gbf", menge: 6, wer: "Übung", empfaenger: "Übung", clientRequestId: "m" + stamp })],
  ["matériel rendu", "material", () => M.bewegungBuchen({ artikelId: "pa-m2", typ: "rueckgabe", baustelle: "Beispielhausen Bf", menge: 2, wer: "Übung", empfaenger: "Übung", clientRequestId: "n" + stamp })],
  ["trajet : problème signalé", "fahrgemeinschaft", () => G.statusSetzen(g0.id, "Problem", akt, "Übung", { rolle: "master" })],
];
const signal = async () => new Map((await db.query("select key, version::text v, updated_at::text u from app_state_signal")).rows.map((z) => [z.key, z.v + z.u]));
let gut = 0; const schlecht = ohneNamen.length ? ["clés non déclarées"] : [];
for (const [name, haus, tun] of GESTEN) {
  const s0 = await signal(), alt = d.stand().K.RESS, n0 = paesse.length; let fehler = null; try { await B.tun(tun); } catch (e) { fehler = String(e.message || e).slice(0, 200); }
  if (fehler) { schlecht.push(name); console.log("ROT ", name, "geste refusé :", fehler); continue; }
  const t0 = performance.now(), keys = []; for (const [k, v] of await signal()) if (s0.get(k) !== v) keys.push(k);
  for (const key of keys) { frischEreignis({ key }); d.geaendert(namenAus({ key })); }   // ce que fait storage.subscribe, puis l'hôte
  while (paesse.length === n0 && performance.now() - t0 < 30000) await warte(10);
  const e = paesse[n0], ms = e ? Math.round(e.t - t0) : null, neu = d.stand().K.RESS, diff = unterschied(alt, neu), gerechnet = e ? e.s.bericht.filter((b) => b.zustand !== "behalten").map((b) => `${b.name} ${b.ms}`) : [];
  if (process.env.ZEIG) { console.log("     anders:", gl(diff.haeuser[haus]));  const kurz = (R0) => R0[haus].m.objekte.map((o) => [o.id, o.name, o.stufe, o.zustand, o.kurz, o.grund].join(" ¦ ")); const a = new Set(kurz(alt)); for (const z of kurz(neu)) if (!a.has(z)) console.log("     jetzt:", z.slice(0, 260)); }
  // le second temps, comme l'hôte : les Teile lents
  const t1 = performance.now(), n1 = paesse.length; d.geaendert(spaeter(keys.flatMap((key) => namenAus({ key })))); while (paesse.length === n1 && performance.now() - t1 < 60000) await warte(20); const ms2 = Math.round(performance.now() - t1);
  const ohne = (x) => { const y = structuredClone(x); delete y.ms; if (y.alt && y.alt.stand) delete y.alt.stand.gelesenAm; return gl(y); }, BAU = d.stand().K.BAU, gleich = RESS_HAEUSER.filter((h) => neu[h].m && neu[h].m.objekte.length && ohne(neu[h]) === ohne(BAU[h])).length;
  const ok = !!ms && ms < 5000 && !!(diff.haeuser[haus] || []).length && gleich === RESS_HAEUSER.length; if (ok) gut++; else schlecht.push(name);
  console.log(ok ? "GRÜN" : "ROT ", name, `· ${ms} ms · recalculé : ${gerechnet.join(", ")} · clés ${keys.join(" ")} · maisons ${Object.entries(diff.haeuser).map(([h, l]) => h + " " + l.length).join(", ")} · personnes ${diff.mitarbeiter.length}, chantiers ${diff.baustellen.length} · égal à s2 ${gleich}/${RESS_HAEUSER.length} · le reste (bau) ${ms2} ms`);
}
d.halt(); console.log(`${gut}/${GESTEN.length} gestes`, schlecht.length ? "rouges : " + schlecht.join(", ") : "", "· hôtes hors banc :", [...fremd].join(" ") || "0"); for (const [k, n] of Object.entries(http4)) console.log("  réponse", n, k); process.exit(schlecht.length ? 1 : 0);
