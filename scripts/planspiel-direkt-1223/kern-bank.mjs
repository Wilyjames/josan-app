// ============================================================
//  PLANSPIEL, DIRECT · C2-PLAN-BILD · 23.12.2026 — le service qui rejoue les scripts d'origine (ausfuhr/kern.mjs du bus) sur le monde INVENTÉ du dépôt.
//  Node, PGlite dans le même processus, les modules de l'app par vite : aucun navigateur, aucun hôte réel, aucune écriture hors de BANK_TMP.
//  L'heure est figée après la connexion (deux lectures du même monde se comparent mot pour mot) ; `festeUhr: false` pour mesurer une durée ou un délai ; `wart` ajoute l'attente d'un vrai réseau à chaque requête.
//    import { kernStarten } from "./kern-bank.mjs";
//    const k = await kernStarten({ karte: "<CLES….tsv>", an: [...], wart: 60 });
//    await k.skript("<ausfuhr>/s1.js"); const { bericht, K } = await k.teile(["quellen", "bau"]); await k.zu();
// ============================================================
import crypto from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
export const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."); process.chdir(WURZEL); process.env.TZ = "Europe/Berlin";
const FAKE = "https://bank.supabase.co";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-direkt"), log = (s) => console.error(`[kern] ${s}`);

/** Une enveloppe minimale de window/document : les modules se chargent, rien n'est dessiné (huelle.mjs du bus, réduite). */
function huelle() {
  const g = globalThis, nix = () => {}, setz = (k, v) => { try { Object.defineProperty(g, k, { configurable: true, writable: true, value: v }); } catch { g[k] = v; } };
  class Speicher { m = new Map(); getItem(k) { return this.m.has(String(k)) ? this.m.get(String(k)) : null; } setItem(k, v) { this.m.set(String(k), String(v)); } removeItem(k) { this.m.delete(String(k)); } clear() { this.m.clear(); } key(i) { return [...this.m.keys()][i] ?? null; } get length() { return this.m.size; } }
  const knoten = (tag = "div") => ({ tagName: tag.toUpperCase(), nodeType: 1, style: { setProperty: nix, removeProperty: nix }, dataset: {}, children: [], childNodes: [], classList: { add: nix, remove: nix, toggle: nix, contains: () => false }, setAttribute: nix, getAttribute: () => null, removeAttribute: nix, hasAttribute: () => false, appendChild: (x) => x, append: nix, prepend: nix, insertBefore: (x) => x, removeChild: nix, remove: nix, addEventListener: nix, removeEventListener: nix, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }), textContent: "", innerHTML: "", sheet: { insertRule: nix }, cloneNode: () => knoten(tag), contains: () => false, getContext: () => null, focus: nix });
  setz("window", g); setz("self", g); setz("document", { ...knoten("#document"), nodeType: 9, documentElement: knoten("html"), head: knoten("head"), body: knoten("body"), createElement: knoten, createElementNS: (_n, t) => knoten(t), createTextNode: (t) => ({ nodeType: 3, textContent: t }), createDocumentFragment: () => knoten("#fragment"), getElementById: () => null, getElementsByTagName: () => [], getElementsByClassName: () => [], hidden: false, visibilityState: "visible", readyState: "complete", cookie: "", fonts: { ready: Promise.resolve(), load: async () => [] }, activeElement: null });
  setz("location", new URL("http://bank.staging.localhost/")); setz("history", { pushState: nix, replaceState: nix, state: null, length: 1 }); setz("localStorage", new Speicher()); setz("sessionStorage", new Speicher());
  setz("navigator", { userAgent: "node", language: "de-DE", languages: ["de-DE"], onLine: true, hardwareConcurrency: 4, maxTouchPoints: 0, storage: { estimate: async () => ({}) } });
  setz("matchMedia", () => ({ matches: false, media: "", addEventListener: nix, removeEventListener: nix, addListener: nix, removeListener: nix }));
  const E = new EventTarget(); for (const k of ["addEventListener", "removeEventListener", "dispatchEvent"]) setz(k, E[k].bind(E));
  setz("innerWidth", 1440); setz("innerHeight", 900); setz("devicePixelRatio", 1); setz("requestAnimationFrame", (f) => setTimeout(() => f(performance.now()), 16)); setz("cancelAnimationFrame", clearTimeout);
  setz("requestIdleCallback", (f) => setTimeout(() => f({ timeRemaining: () => 50, didTimeout: false }), 1)); setz("cancelIdleCallback", clearTimeout); setz("getComputedStyle", () => ({ getPropertyValue: () => "" })); setz("scrollTo", nix);
  class Beob { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } } for (const k of ["ResizeObserver", "IntersectionObserver", "MutationObserver"]) setz(k, Beob);
  class El {} for (const k of ["HTMLElement", "Element", "Node", "SVGElement", "HTMLInputElement", "ShadowRoot", "HTMLIFrameElement"]) setz(k, El);
  setz("CSS", { escape: String, supports: () => false }); setz("screen", { width: 1440, height: 900 }); setz("Image", class { set src(_v) {} }); setz("PopStateEvent", class extends Event { constructor(t, o = {}) { super(t); this.state = o.state; } });
  setz("WebSocket", class { readyState = 3; close() {} send() {} addEventListener() {} removeEventListener() {} });
}

/** Le monde inventé du banc (welt.mjs + woche.mjs), gardé dans un fichier par (migrations, scripts, jour). */
async function weltHolen(PGlite, pgcrypto) {
  const W = await import("../r33/boot-bank/welt.mjs"), h = crypto.createHash("sha1").update(new Date().toDateString());
  for (const f of fs.readdirSync("supabase/migrations").sort()) h.update(f + fs.statSync(path.join("supabase/migrations", f)).size);
  for (const f of ["scripts/r33/boot-bank/welt.mjs", "scripts/planspiel-abnahme-1222/woche.mjs", "src/lib/demoData.js"]) h.update(fs.readFileSync(f));
  const datei = path.join(TMP, `welt-${h.digest("hex").slice(0, 12)}.tar`);
  if (fs.existsSync(datei)) return new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(datei)]) });
  const { wocheBauen } = await import("../planspiel-abnahme-1222/woche.mjs"), { db, tags } = await W.weltBauen({ log, lesetuer: W.LESETUER_STAGING });
  await wocheBauen(db, { tags, konten: W.KONTEN }); fs.mkdirSync(TMP, { recursive: true });
  fs.writeFileSync(datei + ".teil", Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); fs.renameSync(datei + ".teil", datei); return db;
}

/** `aendern(db)` : une variante du monde, posée avant la connexion (semaine vide, aucun véhicule …). */
export async function kernStarten({ karte, an = [], ohne = [], drole = "chefin", wart = 0, aendern = null, festeUhr = true } = {}) {
  const rq = createRequire(WURZEL + "/package.json"), { PGlite } = await import(rq.resolve("@electric-sql/pglite")), { pgcrypto } = await import(rq.resolve("@electric-sql/pglite/contrib/pgcrypto"));
  const { KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { kartelesen } = await import("../planspiel-abnahme-1222/bank.mjs");
  const db = await weltHolen(PGlite, pgcrypto); await db.waitReady; if (aendern) await aendern(db);
  const k0 = { ...(await db.query("select value from public.app_config where key='read_from'")).rows[0].value, ...kartelesen(karte), verlauf: "tables" }; for (const x of an) k0[x] = "an"; for (const x of ohne) delete k0[x];
  await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify(k0)]);
  huelle();
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), info = { rufe: 0, fehler: {}, fremd: new Set(), pfade: {}, schreiben: [], schluessel: new Set() };
  // les tables vraiment lues, et celles où une ligne a été écrite, relevées par Postgres lui-même (fonctions et règles d'accès comprises) ;
  // les compteurs d'une session sont cumulés : on retient la différence
  const echtTx = db.transaction.bind(db), vorher = new Map(); info.tabellen = new Set(); info.geschrieben = new Set();
  db.transaction = (fn) => echtTx(async (tx) => { const r = await fn(tx);
    try {
      for (const z of (await tx.query("select relname n, coalesce(seq_scan,0)+coalesce(idx_scan,0) l, n_tup_ins+n_tup_upd+n_tup_del s from pg_stat_xact_user_tables")).rows) {
        const v = vorher.get(z.n) || [0, 0], w = [Number(z.l), Number(z.s)]; vorher.set(z.n, w); if (w[0] > v[0]) info.tabellen.add(z.n); if (w[1] > v[1]) info.geschrieben.add(z.n);
      }
    } catch { /* transaction déjà refusée */ } return r; });
  let gleich = 0, hoechst = 0;
  globalThis.fetch = async (url, init = {}) => {
    const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE + "/")) { info.fremd.add(u.slice(0, 60)); throw new TypeError("kein Netz"); }
    const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => (h[k] = v)); const m = init.method || "GET", p = new URL(u).pathname; info.rufe++; info.pfade[`${m} ${p}`] = (info.pfade[`${m} ${p}`] || 0) + 1;
    if (m !== "GET" && m !== "HEAD" && !/\/auth\/|\/rpc\/|\/functions\//.test(p)) info.schreiben.push(`${m} ${p}`);
    gleich++; hoechst = Math.max(hoechst, gleich); info.gleichzeitig = hoechst; if (wart) await new Promise((r) => setTimeout(r, wart));
    let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
    for (const x of (decodeURIComponent(u) + " " + (b || "")).matchAll(/(?:state|app|plan):[a-z_0-9]+/g)) info.schluessel.add(x[0]);
    let a; try { a = await rest.behandeln({ method: m, url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; } finally { gleich--; }
    if (a.status >= 400) { const k = `${a.status} ${p}`; info.fehler[k] = (info.fehler[k] || 0) + 1; }
    return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
  };
  const { createServer } = await import(rq.resolve("vite")), vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  const L = (p) => vite.ssrLoadModule(p), { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === drole);
  const r = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (!r.data || !r.data.session) throw new Error("Anmeldung: " + (r.error && r.error.message));
  await (await L("/src/data/backendFlag.js")).leseReadFrom();   // la carte des clés, comme l'app au démarrage
  { const [V, R] = await Promise.all([L("/src/lib/verlauf.js"), L("/src/lib/rechte.js")]); V.setVerlaufAkteur({ id: konto.id, name: "Bank", rolle: "disposition", drole, droles: [drole] }); R.setRechteProfil?.(drole); await R.rechteLaden(supabase); }   // qui est là et ses droits, comme la coque de l'app
  const Echt = Date, fest = Echt.now(); if (festeUhr) globalThis.Date = class extends Echt { constructor(...a) { if (a.length) super(...a); else super(fest); } static now() { return fest; } };
  const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { laufen, alleTeile } = await L("/src/modules/planspielFassung/direkt/lauf.js"), K = kontextNeu({ sb: supabase, jetzt: fest, profil: drole });
  fs.mkdirSync(TMP + "/final/echt/app", { recursive: true });
  return { db, L, K, info, supabase,
    /** Un script d'origine ; sa constante de date devient le jour du banc, `aendern(texte)` y pose un autre écart voulu. */
    async skript(datei, aendern = (t) => t) { const F = Object.getPrototypeOf(async function () {}).constructor, t = performance.now(), text = aendern(fs.readFileSync(datei, "utf8").replaceAll("2026-12-22", K.heute)); const r = await new F("L", "DB", "FS", "S", "INFO", "SB", text)(L, db, fs, TMP, () => ({}), supabase); return { r, ms: Math.round(performance.now() - t) }; },
    async teile(namen, ctx = K) { const { teile } = await alleTeile(), zeit = {}; let t = performance.now(); const b = await laufen(ctx, teile.filter((x) => namen.includes(x.name)), { melde: (e) => { zeit[e.name] = Math.round(performance.now() - t); t = performance.now(); } }); return { ...b, zeit, K: ctx }; },
    kontext: (o = {}) => kontextNeu({ sb: supabase, jetzt: fest, profil: drole, ...o }),
    async zu() { await vite.close(); await db.close(); } };
}
/** Les écarts entre deux valeurs JSON : [chemin, a, b], au plus `max`. */
export function abstand(a, b, { max = 20, ohne = () => false } = {}) {
  const aus = [], geh = (x, y, p) => { if (aus.length >= max || ohne(p)) return; if (x && y && typeof x === "object" && typeof y === "object" && Array.isArray(x) === Array.isArray(y)) { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) geh(x[k], y[k], p + "/" + k); } else if (x !== y) aus.push([p, x === undefined ? "–" : typeof x, y === undefined ? "–" : typeof y]); };
  geh(a, b, ""); return aus;
}
