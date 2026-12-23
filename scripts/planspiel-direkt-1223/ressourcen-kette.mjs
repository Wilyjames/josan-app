// ============================================================
//  BANC « RESSOURCEN EN DIRECT » (ligne 32) — monde INVENTÉ (woche.mjs), aucun réseau, deux navigateurs simulés :
//  A lit la ville par le moteur du direct ; B est le bureau et change une ressource par les vrais gestes de l'app.
//  Entre les deux, le seul lien est celui de la production : la ligne de `app_state_signal` que l'écriture laisse (clé), rien d'autre.
//  Ici la chaîne ENTIÈRE (tous les Teile et Bauer présents dans l'arbre) avec l'Eilweg : délai de la carte, délai du passage complet, égalité
//  des deux, et un second geste pendant un passage. À jouer sur une réunion des lots, environ 6 min.
//  Usage : KARTE=<clés>.tsv S2=x [BANK_TMP=<dossier>] node scripts/planspiel-direkt-1223/ressourcen-kette.mjs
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
const { kontextNeu } = await L(D + "kontext.js"), { alleTeile } = await L(D + "lauf.js"), { dauerlaufNeu } = await L(D + "dauerlauf.js"), { mitEilweg } = await L(D + "eilweg.js"), { namenAus, spaeter, unterschied } = await L(D + "ressourcen.js"), { RESS_HAEUSER } = await L(D + "teile/ressourcen.js"), { frischEreignis } = await L("/src/lib/frische.js");
const alle = (await alleTeile()).teile.filter((t) => ["quellen", "ressourcen"].includes(t.name));
// `quellen` et `bau` appartiennent à d'autres fenêtres : ici avec les noms précis proposés (quellen) et « spaeter: » (bau, joué par s2.js)
const teile = (await alleTeile()).teile;
const RESSDA = (K) => RESS_HAEUSER.every((h) => K.RESS[h].m && K.RESS[h].m.objekte.length); const start = performance.now(), fertigUm = new Map(), paesse = []; const d = mitEilweg({ teile, kontext: async (alt) => kontextNeu({ sb: A.sb, alt }), melde: (e) => { fertigUm.set(e.name, performance.now()); if (!d.stand().K) console.log("T", Math.round(performance.now() - start), e.name, e.zustand, e.ms, "stau", e.stau, (e.grund || "").slice(0, 120)); }, maxMs: 120000, fertig: (s) => paesse.push({ t: performance.now(), s }) }, dauerlaufNeu);
await d.start(); console.log("premier passage", Math.round(performance.now() - start), "ms", paesse[0].s.bericht.sort((x, y) => y.ms - x.ms).map((b) => `${b.name} ${b.zustand === "fertig" ? "" : b.zustand + " " + (b.grund || "").slice(0, 80)} ${b.ms}`).join(" · "));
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
let gut = 0; const schlecht = [];
for (const [name, haus, tun] of GESTEN) {
  const s0 = await signal(), alt = d.stand().K.RESS, n0 = paesse.length; let fehler = null; try { await B.tun(tun); } catch (e) { fehler = String(e.message || e).slice(0, 200); }
  if (fehler) { schlecht.push(name); console.log("ROT ", name, "geste refusé :", fehler); continue; }
  const t0 = performance.now(), keys = []; for (const [k, v] of await signal()) if (s0.get(k) !== v) keys.push(k);
  for (const key of keys) { frischEreignis({ key }); d.geaendert(namenAus({ key })); }   // ce que fait storage.subscribe, puis l'hôte
  while (!paesse.slice(n0).some((x) => !x.s.eil) && performance.now() - t0 < 200000) await warte(20);
  const e = paesse.slice(n0).find((x) => x.s.eil), v = paesse.slice(n0).find((x) => !x.s.eil); if (e) gut++;
  const dinge = (K) => { const o = K.D1.o; return ["fuhrpark", "unterkunft", "material", "fahrgemeinschaft"].map((h) => K.D1.h[h].r.map((r) => r.d.map((i) => o[i].n + "|" + o[i].z + "|" + o[i].k + "|" + o[i].g)).flat().join("~")).join("#"); };
  const rang = (K) => { const o = K.D1.o, m = Object.entries(K.KENN).flatMap(([k, l]) => l.map((x) => [k, x[2]])); return m.every(([, i]) => o[i]); };
  console.log("KETTE", name, "· Eilweg", e ? Math.round(e.t - t0) : "NEIN " + d.stand().eilFehler, "ms ·", e ? e.s.bericht.map((x) => x.name + " " + (x.zustand === "fertig" ? x.ms : x.zustand)).join(", ") : "", "· touchés", e ? e.s.unterschied.mitarbeiter.length + "+" + e.s.unterschied.baustellen.length : "", "· tout", v ? Math.round(v.t - t0) : null, "ms · mêmes maisons que le passage complet", e && v ? dinge(e.s.K) === dinge(v.s.K) : null, "· intérieurs égaux", e && v ? Object.keys(v.s.K.EINZEL.ma).filter((x) => gl(v.s.K.EINZEL.ma[x]) !== gl(e.s.K.EINZEL.ma[x])).length + "/" + Object.keys(v.s.K.EINZEL.bs).filter((x) => gl(v.s.K.EINZEL.bs[x]) !== gl(e.s.K.EINZEL.bs[x])).length + " différents" : null, "D1 entier égal", e && v ? gl(e.s.K.D1) === gl(v.s.K.D1) : null, "rangs", e ? rang(e.s.K) : null);
}
{ // un second geste pendant le passage complet du premier
  const klingeln = async (f) => { const s0 = await signal(); await B.tun(f); const t = performance.now(), ks = []; for (const [k, v] of await signal()) if (s0.get(k) !== v) ks.push(k); for (const key of ks) { frischEreignis({ key }); d.geaendert(namenAus({ key })); } return t; };
  const n0 = paesse.length; await klingeln(() => M.bewegungBuchen({ artikelId: "pa-m1", typ: "ausgabe", baustelle: "Musterstadt Gbf", menge: 2, wer: "Übung", empfaenger: "Übung", clientRequestId: "x" + stamp })); await warte(9000); const n1 = paesse.length, t1 = await klingeln(() => F.panneMelden({ fahrzeugId: "pa-fz-4", maId: null, maName: "Übung", beschreibung: "Übung", clientRequestId: "y" + stamp }));
  while (!paesse.slice(n1).some((x) => x.s.eil) && performance.now() - t1 < 60000) await warte(20); const e = paesse.slice(n1).find((x) => x.s.eil), wz = (K) => K.D1.o.filter((o) => /XX-UE 103/.test(o.n)).map((o) => o.z + ":" + o.k).join(","); console.log("KETTE pendant un passage ·", e ? Math.round(e.t - t1) : "NEIN", "ms ·", wz(e.s.K)); await warte(100000); console.log("KETTE suite :", paesse.slice(n0).map((x) => Math.round(x.t - t1) + (x.s.eil ? " eil " : " voll ") + wz(x.s.K)).join(" → "));
}
d.halt(); console.log(`${gut}/${GESTEN.length} gestes`, schlecht.length ? "rouges : " + schlecht.join(", ") : "", "· hôtes hors banc :", [...fremd].join(" ") || "0"); for (const [k, n] of Object.entries(http4)) console.log("  réponse", n, k); process.exit(schlecht.length ? 1 : 0);
