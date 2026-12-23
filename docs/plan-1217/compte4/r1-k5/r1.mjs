// PLANSPIEL-FASSUNG, DIRECT · Abläufe — LA PREUVE D'ÉGALITÉ : sur le monde INVENTÉ du banc, les scripts d'origine (bus, ausfuhr/) et les Teile
//  `ablaeufe`, `ablaufKatalog`, `ablaufBild` rendent le même JSON.
//   node scripts/planspiel-direkt-1223/ablaeufe-gleich.mjs <CLES….tsv du bus> <dossier planspiel-direkt-1223 du bus> [--schau]
//  Écarts voulus : `stand` = l'heure de la lecture (avant : l'heure du calcul) ; `kw` vient de K (avant : « KW 52 » écrit) ; l'ordre des suites
//  (437, table sans ordre) : comparé trié.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, bus] = process.argv.slice(2), A = path.join(bus, "ausfuhr"), lies = (f) => fs.readFileSync(path.join(A, f), "utf8");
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
await import(path.join(A, "huelle.mjs")); const L = (p) => vite.ssrLoadModule(p);
const { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === "chefin"), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error;
await (await L("/src/data/backendFlag.js")).modusFuer?.("verlauf"); (await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Leitung (Übung)", rolle: "disposition", drole: "chefin", droles: ["chefin"] });

// ---- les scripts d'origine
const { berlin } = await L("/src/modules/planspielFassung/direkt/kontext.js"), jetzt = Date.now(), W = path.join(leer, "w");
for (const d of ["final/echt/app", "final/echt/roh"]) fs.mkdirSync(path.join(W, d), { recursive: true });
for (const t of ["zwilling_ablauf_stufe", "zwilling_ablauf_deckel", "vernetzung_folgen"]) fs.writeFileSync(path.join(W, `final/echt/roh/${t}.json`), JSON.stringify((await db.query(`select * from public.${t}`)).rows));
const F = Object.getPrototypeOf(async function () {}).constructor, heute = berlin(jetzt).tag;
const lauf = async (n, text = lies(n)) => { const t = Date.now(); const r = await new F("L", "DB", "FS", "S", "INFO", "SB", text.replaceAll('"2026-12-22"', JSON.stringify(heute)))(L, db, fs, W, () => ({}), supabase); console.log(`  origine ${n} ${Date.now() - t} ms`); return r; };
globalThis.HEUTE = heute;
await lauf("s1.js"); await lauf("s2.js").catch((e) => { throw new Error("s2: " + e.stack); }); await lauf("s3.js"); const altE=JSON.parse(JSON.stringify(EINZEL)); await lauf("s4.js"); await lauf("f/kurz.js"); globalThis.KATALOG = (await L("/src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json")).default; await lauf("f/a6.js"); await lauf("f/a9.js"); await lauf("f/p15.js"); await lauf("f/p16.js");
// de f/f0.js, seulement les quatre noms dont ablauf.js a besoin
const f0 = lies("f/f0.js").split("\n"), nimm = (re) => f0.find((z) => re.test(z)); await lauf("f/f0.js (Auszug)", [nimm(/^const ort = /), "globalThis.ORTP = ort;", /globalThis\.de = .*?null\);/.exec(nimm(/globalThis\.de = /))[0], nimm(/^globalThis\.ablaufLaeuft = /) || nimm(/globalThis\.ablaufLaeuft = /)].join("\n"));
await lauf("f/ablauf.js"); const alt = JSON.parse(fs.readFileSync(path.join(W, "final/echt/app/ablaeufe.json"), "utf8")), altABL = JSON.parse(JSON.stringify(ABL)), altKHN = [...KHN], altX = JSON.parse(JSON.stringify(EXTRA));

const alleAnders = (a, b, name) => { const l = Object.keys({ ...a, ...b }).filter((k) => a[k] !== b[k]); if (l.length) console.log(`   ${name}:`, l.length, l.slice(0, 40).map((k) => `${k} ${a[k]}≠${b[k]}`).join(" · ")); };
// ---- les Teile
const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { laufen, ordnen } = await L("/src/modules/planspielFassung/direkt/lauf.js"), T = async (n) => (await L(`/src/modules/planspielFassung/direkt/teile/${n}.js`)).teil;
const K = kontextNeu({ sb: supabase, jetzt }), teile = await Promise.all(["quellen", "ablaeufe", "ablaufKatalog", "ablaufBild", "einzel"].map(T)); console.log("Fehler der Ordnung:", ordnen(teile).fehler);
const r0 = rufe.length; const { bericht } = await laufen(K, teile); console.log(bericht); const eigene = rufe.slice(r0);
const neu = JSON.parse(JSON.stringify(K.werte.get("ABLAEUFE") ?? null));
const flach = (o) => JSON.stringify(o), sort = (l) => [...l].map(flach).sort(); let n = 0, gut = 0;
const gleich = (name, a, b) => { n++; const ok = flach(a) === flach(b); if (ok) gut++; if (!ok || !name.startsWith('EINZEL')) console.log(`${ok ? "GLEICH " : "ANDERS "} ${name}`); if (!ok) { const p = (x, y, w = "") => { if (flach(x) === flach(y)) return null; if (x && y && typeof x === "object" && typeof y === "object") for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const r = p(x[k], y[k], `${w}.${k}`); if (r) return r; } return `${w}: ${String(flach(x)).slice(0, 200)} ≠ ${String(flach(y)).slice(0, 200)}`; }; console.log("   ", p(a, b)); } };
if (neu) {
  for (const k of Object.keys(alt)) if (!["stand", "folgen", "folgenJeWeg"].includes(k)) gleich(k, alt[k], neu[k]);
  gleich("folgen (sortiert)", sort(alt.folgen), sort(neu.folgen)); const weg = (l) => sort(l.map((x) => ({ ...x, bsp: undefined, zahl: x.zahl }))); gleich("folgenJeWeg (sortiert, ohne Beispiele)", weg(alt.folgenJeWeg), weg(neu.folgenJeWeg));
  gleich("Beispiele je Weg sind Folgen dieses Wegs", neu.folgenJeWeg.map((x) => x.bsp.length), neu.folgenJeWeg.map((x) => Math.min(5, x.zahl)));
  gleich("keine Felder mehr oder weniger", Object.keys(alt).sort(), Object.keys(neu).sort());
}
gleich("ABL", altABL, JSON.parse(JSON.stringify(K.werte.get("ABL") ?? null))); gleich("EXTRA", altX, JSON.parse(JSON.stringify(K.werte.get("EXTRA") ?? null))); gleich("KHN", altKHN, [...(K.werte.get("KHN") || [])]);
gleich("K1216", K1216, K.werte.get("K1216")); gleich("KH", KH.ablaeufe, (K.werte.get("KH") || {}).ablaeufe);
if (neu) alleAnders(Object.fromEntries(alt.katalog.map((x) => [x.id, x.dk])), Object.fromEntries(neu.katalog.map((x) => [x.id, x.dk])), "Obergrenzen");
if (neu) console.log("   nichtGelesen:", neu.nichtGelesen, "Fahrzeuge mit Inhalt:", (await K.einmal("innen:fuhrpark", () => null))?.modell?.modell1222?.objekte?.filter((o) => o.art === "fahrzeug").map((o) => (o.enthaelt || []).length));
console.log("   gelesen von:", [...new Set(rufe.map((x) => x[1]))].sort().join(" "));
console.log(`Fahrzeug erkannt: ${neu && neu.laufend.filter((x) => x.objekt).length} ; laufend ${neu && neu.laufend.length} ; Aufrufe der Teile: ${eigene.length}, davon schreibend: ${eigene.filter(([m, p]) => m !== "GET" && !p.startsWith("rpc/")).length}`);
if (process.argv.includes("--schau")) { console.log("Vorgänge:", neu.laufend.map((x) => x.id)); console.log("enthaelt:", K.werte && JSON.stringify((await K.einmal("innen:fuhrpark", () => null))?.modell?.modell1222?.objekte?.filter((o) => o.art === "fahrzeug").map((o) => o.enthaelt))); console.log("ABL:", (K.werte.get("ABL").punkte || []).map((p) => p.id)); console.log("im kv:", (await db.query("select key from public.app_state where value::text like '%0a1b2c3d-4e5f%'")).rows, (await db.query("select key from public.app_state where value::text like '%pa-fpe-1%'")).rows); }
{ const E = JSON.parse(JSON.stringify(K.werte.get('EINZEL') ?? null)); if (!E) gleich('EINZEL', altE, E); else for (const a of ['bs', 'ma']) { gleich(`EINZEL.${a} mêmes clés`, Object.keys(altE[a]).sort(), Object.keys(E[a]).sort()); for (const k of Object.keys(altE[a])) gleich(`EINZEL.${a}.${k}`, altE[a][k], E[a][k]); console.log('   fehler', a, Object.values(E[a]).filter((x) => !x || x.fehler).length, 'dinge', Object.values(E[a]).reduce((s, x) => s + ((x && x.objekte) || []).length, 0)); }
  const s = new Map(); const geh = (o, w) => { if (typeof o === 'string' ? /NaN|undefined|Invalid Date|\[object|Infinity/.test(o) : typeof o === 'number' && !Number.isFinite(o)) { const p = w.replace(/\.\d+/g, '.*'); s.set(p, [(s.get(p) || [0])[0] + 1, String(o).slice(0, 120)]); } else if (o && typeof o === 'object') for (const k in o) geh(o[k], w + '.' + k); }; for (const k of ['ABLAEUFE', 'ABL', 'EINZEL']) geh(K.werte.get(k), k); console.log('MÜLL:', JSON.stringify([...s]).slice(0, 1500)); const A = K.werte.get('ABLAEUFE'); console.log('ABLAEUFE', JSON.stringify(A && { kw: A.kw, stand: A.stand, zahlen: A.zahlen, laufend: A.laufend && A.laufend.map((x) => [x.id, x.frist, x.zustand, x.schritt && x.schritt.position]) }).slice(0, 2500)); console.log('WELT', heute, K.kw, K.montag, 'Schichten', (K.IQ.schichten || []).length, 'dans la semaine', (K.IQ.schichten || []).filter((x) => x.datum >= K.montag && x.datum < new Date(Date.parse(K.montag) + 7 * 864e5).toISOString().slice(0, 10)).length, 'Fz', JSON.stringify(K.Q && Object.keys(K.Q)).slice(0, 200)); }
console.log(`Gleichheit ${gut}/${n}`); fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); process.exit(gut === n ? 0 : 1);
