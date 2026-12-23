// ============================================================
//  BANC « QUI LIT QUOI » : les Teile du direct, un par un, sur le monde INVENTÉ (woche.mjs), sans réseau.
//  Pour chacun : sa durée, les clés du magasin qu'il lit (par la porte de l'app, sGet et ses sœurs, même quand l'app les a déjà en mémoire),
//  les tables et les portes du serveur. Sert à nommer dans `tabellen` les clés exactes au lieu de `app_state` entier, et à trouver où passe le temps.
//  Une porte du serveur (rpc) lit aussi des clés sans que l'app les nomme : elles sont relevées dans le texte de la fonction et de celles qu'elle appelle.
//  NUR=<Teil,…> : ces Teile et ce qu'il leur faut, rien d'autre (aucune mémoire remplie par un voisin). DROLE=<profil> : chefin par défaut.
//  AKTEUR=ohne : sans utilisateur posé, comme un banc nu. Sinon l'utilisateur est posé comme l'app le fait à la connexion.
//  PROBE=<clé,…|alle> : change vraiment chaque clé dans le monde inventé, relit seulement les Teile que cette clé touche, puis tout ; les deux doivent être égaux.
//  PROBE=abwesend : quatre comptes du bureau absents (la Vertretung que le serveur calcule).
//  Usage : KARTE=<clés>.tsv [AKTEUR=ohne] [GLEICH=3] [PASSAGES=1] [AUS=<fichier.json>] [BANK_TMP=<dossier>] node scripts/planspiel-direkt-1223/lese-spur.mjs
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const HIER = path.dirname(new URL(import.meta.url).pathname), WT = path.resolve(HIER, "../.."), TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-lese-spur"); process.chdir(WT); process.env.TZ = "Europe/Berlin"; fs.mkdirSync(TMP, { recursive: true });
if (!process.env.KARTE) throw new Error("KARTE (clés .tsv) manque");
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
const HOLEN = "sGet sGetViele sGetPraefix sSchluesselPraefix sKopf sGetBereich sGetPraefixMit".split(" ");
globalThis.KSPUR = []; globalThis.KMERK = (wie, k, warum) => KSPUR.push({ wo: wo.getStore() || null, wie, k: Array.isArray(k) ? k.join("|") : String(k), warum });
let gesetzt = 0;
const spur = { name: "lese-spur", enforce: "pre", transform(code, id) { if (!/\/src\/lib\/storage\.js(\?|$)/.test(id)) return null; return code.replace(/export (async )?function (\w+)\((\w+)([^)]*)\)\s*\{/g, (g, a, n, k) => (HOLEN.includes(n) ? (gesetzt++, `${g}globalThis.KMERK(${JSON.stringify(n)},${k});`) : g)); } };
const vite = await createServer({ root: WT, logLevel: "error", mode: "development", cacheDir: TMP + "/cache-spur", plugins: [spur], server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
const L = (p) => vite.ssrLoadModule(p), D = "/src/modules/planspielFassung/direkt/", { supabase: sb } = await L("/src/supabase.js"), drole = process.env.DROLE || "chefin", konto = KONTEN.find((k) => k.drole === drole);
{ const r = await sb.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (r.error) throw r.error; }
await (await L("/src/data/backendFlag.js")).leseReadFrom();
if (process.env.AKTEUR !== "ohne") (await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Leitung (Übung)", rolle: "disposition", drole, droles: [drole] });
if (gesetzt !== HOLEN.length) throw new Error(`le guet est posé sur ${gesetzt} portes du magasin au lieu de ${HOLEN.length}`);
const { kontextNeu } = await L(D + "kontext.js"), { laufen, alleTeile } = await L(D + "lauf.js"), { teile: da, fehler } = await alleTeile(); if (fehler.length) console.log("Teile refusés :", fehler);
const von = new Map(da.flatMap((t) => t.liefert.map((w) => [w, t]))), an = new Set(), nimm = (t) => { if (t && !an.has(t)) { an.add(t); t.braucht.forEach((b) => nimm(von.get(b))); } };
if (process.env.NUR) for (const n of process.env.NUR.split(",")) nimm(da.find((t) => t.name === n)); const teile = process.env.NUR ? da.filter((t) => an.has(t)) : da;
const gehuellt = teile.map((t) => ({ ...t, rechne: (K, o) => wo.run(t.name, () => t.rechne(K, o)) })); const aus = { passages: [], teile: {} };
let K = null;
for (let n = 1; n <= Number(process.env.PASSAGES || 1); n++) {
  const t0 = performance.now(); K = kontextNeu({ sb, profil: drole, jetzt: Date.now() }); const r = await laufen(K, gehuellt, { gleichzeitig: Number(process.env.GLEICH || 1), maxMs: 120000 });
  aus.passages.push({ ms: Math.round(performance.now() - t0), bericht: r.bericht }); console.log(`passage ${n} : ${Math.round(performance.now() - t0)} ms ·`, r.bericht.slice().sort((a, b) => b.ms - a.ms).slice(0, 12).map((b) => `${b.name} ${b.ms}`).join(" · ")); console.log("  pas finis :", r.bericht.filter((b) => b.zustand !== "fertig").map((b) => `${b.name} ${b.zustand} ${(b.grund || "").slice(0, 90)}`).join(" · ") || "aucun");
}
if (process.env.PROBE) {
  const SG = await L("/src/lib/storage.js"), { magasin } = await L(D + "schluessel.js"), { frischEreignis } = await L("/src/lib/frische.js"), ZIEL = (process.env.ZIEL || "ablaeufe,dran,entschieden,kosten,lnGeld,profilstand,sakra,wirtschaft,zahlen,bew,faktdaten,vergangen,betr").split(","), zt = teile.filter((t) => ZIEL.includes(t.name));
  const alle = [...new Set(zt.flatMap((t) => t.tabellen).filter((x) => /^app_state#/.test(x) && !x.endsWith("*")).map((x) => x.slice(10)))].sort(), keys = process.env.PROBE === "alle" ? alle : process.env.PROBE.split(",");
  // l'heure de la lecture et le journal technique de l'appareil (« diagnose ») ne sont pas un écart, ni l'ordre des noms d'un objet (les maisons se lisent en parallèle)
  const text = (v) => JSON.stringify(v, (k, x) => (typeof x === "function" || k === "diagnose" ? undefined : /^(gelesen|gelesenAm|um|stand|jetzt|seit|zeit)$/.test(k) && (typeof x === "number" || typeof x === "string") ? 0 : x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x))?.replace(/\d{4}-\d\d-\d\dT[\d:.]+(Z|\+\d\d:?\d\d)?/g, "T").replace(/\b1[78]\d{11}\b/g, "T") ?? "";
  const bild = (k) => Object.fromEntries(zt.flatMap((t) => t.liefert.map((w) => [w, k.werte.has(w) ? text(k.werte.get(w)) : "fehlt"]))), anders = (a, b) => Object.keys(a).filter((w) => a[w] !== b[w]);
  const passage = async (tabellen, jetzt) => { const k = kontextNeu({ sb, profil: drole, jetzt, alt: K }), t = performance.now(), r = await laufen(k, gehuellt, { gleichzeitig: 3, maxMs: 120000, tabellen }); K = k; return { ms: Math.round(performance.now() - t), n: r.bericht.filter((b) => b.zustand === "fertig" && b.ms >= 0).length, r }; };
  const wo1 = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `${a.slice(Math.max(0, i - 90), i + 50)}  ≠  ${b.slice(Math.max(0, i - 20), i + 50)}`; };
  const FELD = /^(name|titel|bezeichnung|notiz|baustelle|grund|bemerkung|kennzeichen|artikel|thema)$/, riss = (v, t = { n: 0 }) => (Array.isArray(v) ? v.map((x) => riss(x, t)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === "string" && k === "uhrzeit" && /:00$/.test(x) && t.n < 3 ? (t.n++, x.slice(0, -2) + "30") : typeof x === "string" && x && FELD.test(k) && t.n < 400 ? (t.n++, x + " x") : riss(x, t)])) : v);
  // KLINGELN=<clé,…> : seulement la sonnette, rien n'a changé ; combien de Teile se relisent, et combien de temps
  if (process.env.KLINGELN) { await passage(["app_state"], Date.now()); for (const key of process.env.KLINGELN.split(",")) { const jetzt = Date.now(), e = await passage(magasin([key]), jetzt); console.log("KLINGELN", key, "·", e.n, "Teile ·", e.ms, "ms ·", e.r.bericht.filter((b) => b.zustand === "fertig").sort((a, b) => b.ms - a.ms).slice(0, 8).map((b) => b.name + " " + b.ms).join(", ")); } process.exit(0); }
  // une semaine s'écrit par le dépôt du plan, comme l'écran ; le reste par le magasin
  const PL = (await L("/src/data/repositories/planung.js")).planungRepository, wt = (key) => (key.startsWith("plan:week:") ? key.slice(10) : null), lies = (key) => (wt(key) ? PL.readWeek(wt(key)) : SG.sGet(key, null)), schreib = (key, v) => (wt(key) ? PL.writeWeek(wt(key), v) : SG.sSet(key, v));
  // « abwesend » : quatre comptes du bureau sont absents dès aujourd'hui (state:antraege) ; le serveur en déduit qui les remplace, l'app ne lit pas cette clé elle-même
  if (keys.includes("abwesend")) { const ma = ((await SG.sGet("app:stammdaten", null)) || {}).mitarbeiter || []; let i = 10; for (const d of ["fuhrpark", "kraftstoff", "unterkunft", "einsatzleiter"]) await db.query("update public.profiles set mitarbeiter_id=$1 where id=$2", [ma[i++].id, KONTEN.find((x) => x.drole === d).id]); }
  const abwesend = async () => { const ids = (await db.query("select mitarbeiter_id m from public.profiles where role='disposition' and mitarbeiter_id is not null")).rows.map((z) => z.m), t = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); return ids.map((m, j) => ({ id: "probe-abw-" + j, typ: "urlaub", art: "Urlaub", maId: m, name: "Übung", status: "genehmigt", erstellt: new Date().toISOString(), von: t(-1), bis: t(3), detail: "Übung" })); };
  let rot = 0, fest = Date.now(); const signal = async () => new Map((await db.query("select key, version::text||updated_at::text v from app_state_signal")).rows.map((z) => [z.key, z.v]));
  await passage(["app_state", "kv_zeilen", ...teile.flatMap((t) => t.tabellen)], fest); const a0 = bild(K); await passage(["app_state", "kv_zeilen", ...teile.flatMap((t) => t.tabellen)], fest); console.log("témoin, deux passages complets sans changement : écarts", anders(a0, bild(K)).join(" ") || "0");
  for (const wahl of keys) {
    const key = wahl === "abwesend" ? "state:antraege" : wahl, s0 = await signal(), vor = bild(K); let w = null, f = ""; try { w = await lies(key); if (w == null) f = "clé vide dans ce monde"; else { const neu = wahl === "abwesend" ? [...w, ...(await abwesend())] : riss(w); if (JSON.stringify(neu) === JSON.stringify(w)) f = "rien à changer"; else await schreib(key, neu); } } catch (e) { f = "refusé : " + String(e.message || e).slice(0, 90); }
    const k = [...(await signal())].filter(([n, v]) => s0.get(n) !== v).map(([n]) => n); if (f || !k.length) { console.log("PROBE", key, "·", f || "n'a pas sonné"); continue; }
    for (const n of k) frischEreignis({ key: n }); const eng = await passage(magasin(k), fest), b1 = bild(K), voll = await passage(["app_state", "kv_zeilen", ...teile.flatMap((t) => t.tabellen)], fest), d = anders(b1, bild(K)); if (d.length) rot++;
    console.log(d.length ? "ROT  " : "GLEICH", key, "· changé dans la page :", anders(vor, b1).join(" ") || "rien", "· seulement les touchés", eng.n, "Teile", eng.ms, "ms · tout", voll.ms, "ms", d.length ? "· ÉCART " + d.join(" ") : "");
    if (d.length) for (const x of d) console.log("     ", x, "·", wo1(b1[x], bild(K)[x]));
    try { await schreib(key, w); for (const n of k) frischEreignis({ key: n }); await passage(["app_state", "kv_zeilen", ...teile.flatMap((t) => t.tabellen)], fest); } catch (e) { console.log("  remise en place refusée", String(e.message || e).slice(0, 80)); }
  }
  console.log(rot ? `${rot} écarts` : "aucun écart"); process.exit(rot ? 1 : 0);
}
// ce que les portes du serveur lisent dans le magasin, d'après leur texte (et celui des fonctions qu'elles appellent)
const fn = new Map(); for (const z of (await db.query("select proname, string_agg(prosrc, E'\\n') src from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname not in ('pg_catalog','information_schema') group by 1")).rows) fn.set(z.proname, z.src.replace(/--[^\n]*/g, ""));
const tuer = (n, gesehen = new Set()) => { if (gesehen.has(n) || !fn.has(n)) return []; gesehen.add(n); const src = fn.get(n), k = [...src.matchAll(/'((?:state|app|plan):[a-z0-9_:%*-]*)'/gi)].map((m) => m[1]); return [...k, ...[...src.matchAll(/\b([a-z][a-z0-9_]{3,})\s*\(/g)].flatMap((m) => tuer(m[1], gesehen))]; };
const satz = (l) => [...new Set(l)].sort();
for (const t of teile) { const k = KSPUR.filter((x) => x.wo === t.name), s = SPUR.filter((x) => x.wo === t.name); aus.teile[t.name] = { tabellen: t.tabellen, schluessel: satz(k.map((x) => (/Praefix|Bereich/.test(x.wie) ? x.k + "*" : x.k)).flatMap((x) => x.split("|"))), rohSchluessel: satz(s.filter((x) => x.p === "app_state").map((x) => x.q)), netz: satz(s.filter((x) => x.p !== "app_state").map((x) => x.p)), tuerSchluessel: Object.fromEntries(satz(s.filter((x) => x.p.startsWith("rpc/") && !/kv_tabellen_lesen/.test(x.p)).map((x) => x.p.slice(4))).map((n) => [n, satz(tuer(n))])) }; }
aus.ohneTeil = { schluessel: satz(KSPUR.filter((x) => !x.wo).map((x) => x.k)), netz: satz(SPUR.filter((x) => !x.wo).map((x) => x.p)) };
aus.werte = Object.fromEntries(["ABLAEUFE", "KHN"].map((w) => [w, K.werte.get(w)]));
if (process.env.AUS) fs.writeFileSync(process.env.AUS, JSON.stringify(aus, null, 1)); console.log("hors banc :", [...fremd].join(" ") || "0", "· refus :", Object.entries(http4).map(([k, n]) => n + "× " + k).join(" · ") || "0"); process.exit(0);
