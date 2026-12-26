// ============================================================
//  C2-PLAN-ABNAHME · 22.12.2026 — LE BANC DE RECETTE DU PLANSPIEL SUR L'APP MONTÉE (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md).
//  Vraie coque (build de prod local, connexion, menu, Mein Zwilling › Planspiel), base PGlite INVENTÉE avec toutes les
//  migrations de l'arbre (scripts/r33/boot-bank) + une semaine complète INVENTÉE (woche.mjs), double PostgREST.
//  Aucune requête hors 127.0.0.1 ; aucun vrai nom, aucun montant réel. Le monde est gardé dans un fichier (rapide au 2e essai).
//  Usage depuis un autre script :
//    import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
//    const bank = await bankStarten({ karte: "<CLES-PROD….tsv>", an: ["planspiel:plan_konzept_1222"] });
//    const s = await bank.sitzung({ drole: "chefin", breite: 390 });   // s.page = la ville ouverte et prête
//    await s.klick("bau.x"); await s.bild("name"); await s.zu(); await bank.zu();
// ============================================================
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

export const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
process.chdir(WURZEL);   // welt.mjs lit les migrations depuis cwd
const { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } = await import("../r33/boot-bank/welt.mjs");
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
const { wocheBauen } = await import("./woche.mjs");
export { KONTEN };

const FAKE = "https://bank.supabase.co";
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme");
const log = (s) => console.error(`[bank] ${s}`);
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".pdf": "application/pdf" };

const SPUR = `, plugins: [...(c.plugins || []), { name: "bank-spur", enforce: "pre", transform: (code, id) => (/\\/src\\/.*\\.jsx?$/.test(id) && code.includes("componentDidCatch(") ? { code: code.replace(/componentDidCatch\\(\\s*(\\w*)[^)]*\\)\\s*\\{/g, (_, a) => "componentDidCatch(" + (a || "__f") + ", __i) { (window.__grenzen ||= []).push({ ort: location.pathname, text: String((" + (a || "__f") + " && " + (a || "__f") + ".message) || " + (a || "__f") + "), stapel: String((" + (a || "__f") + " && " + (a || "__f") + ".stack) || \\"\\"), teile: String((__i && __i.componentStack) || \\"\\") });"), map: null } : null) }]`;
/** Le build de l'arbre, sur le faux hôte de staging. Refait si le commit ou les fichiers de src ont changé. */
/** zusatz : du code ajouté à la fin de src/main.jsx dans CE build seulement (rien n'est écrit dans l'arbre) ; sert aux mesures. */
export function appBauen({ dist = path.join(TMP, "dist"), neu = false, zusatz = "", spur = false, karten = false, wurzel = WURZEL } = {}) {   // spur : chaque filet de React dit aussi l'erreur et l'endroit (window.__grenzen) ; wurzel : un autre arbre, pour comparer deux états ; karten : avec les cartes des sources (40 s de plus) ; sert à scripts/vor-der-pose
  const git = (...a) => execFileSync("git", a, { cwd: wurzel, encoding: "utf8", maxBuffer: 1 << 28 });
  const stand = crypto.createHash("sha1").update(git("rev-parse", "HEAD:src") + (fs.existsSync(path.join(wurzel, "docs/planspiel-1215")) ? git("rev-parse", "HEAD:docs/planspiel-1215") : "") + git("diff", "HEAD", "--", "src", "docs/planspiel-1215", "index.html", "public") + git("status", "--porcelain", "--", "src", "docs/planspiel-1215") + zusatz + (spur ? "spur3" : "") + (karten ? "karten" : "")).digest("hex");
  const marke = path.join(path.dirname(dist), path.basename(dist) + ".stand");
  if (!neu && fs.existsSync(path.join(dist, "index.html")) && fs.existsSync(marke) && fs.readFileSync(marke, "utf8") === stand) return dist;
  log("vite build → " + dist);
  fs.mkdirSync(path.dirname(dist), { recursive: true });
  const cfg = path.join(path.dirname(dist), path.basename(dist) + ".vite.mjs");
  fs.writeFileSync(cfg, `import basis from ${JSON.stringify(path.join(wurzel, "vite.config.js"))};\nexport default async (env) => { const c = typeof basis === "function" ? await basis(env) : basis; const zusatz = ${JSON.stringify(zusatz)}; return { ...c, cacheDir: ${JSON.stringify(dist + ".cache")}, ...(zusatz ? { plugins: [...(c.plugins || []), { name: "bank-zusatz", enforce: "pre", transform: (code, id) => (/\\/src\\/main\\.jsx$/.test(id) ? { code: code + "\\n" + zusatz, map: null } : null) }] } : {})${karten ? ', build: { ...c.build, sourcemap: "hidden" }' : ""}${spur ? SPUR : ""} }; };\n`);
  execFileSync("npx", ["vite", "build", "--config", cfg, "--outDir", dist, "--emptyOutDir"], { cwd: wurzel, maxBuffer: 1 << 28, stdio: ["ignore", "ignore", spur ? "pipe" : "inherit"],   // spur : les avis du build se taisent, une panne les garde dans son message
   
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
  if (fs.readdirSync(path.join(dist, "assets")).some((f) => f.endsWith(".js") && /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(dist, "assets", f), "utf8")))) throw new Error("le build porte un hôte Supabase réel ; arrêt.");
  fs.writeFileSync(marke, stand);
  return dist;
}

/** Une colonne `date` sort comme chez PostgREST (« 2026-12-28 »), pas comme un instant JS : sans cela, un Teil juste échoue ici et marche en ligne. */
const ausDatei = (datei) => new PGlite({ extensions: { pgcrypto }, parsers: { 1082: (v) => v }, loadDataDir: new Blob([fs.readFileSync(datei)]) });
/** Le monde inventé, gardé dans un fichier par (migrations, boot-bank, woche.mjs, jour). */
export async function weltHolen({ neu = false } = {}) {
  const h = crypto.createHash("sha1").update(new Date().toDateString() + (process.env.BANK_WELT || ""));
  for (const f of fs.readdirSync("supabase/migrations").sort()) h.update(f + fs.statSync(path.join("supabase/migrations", f)).size);
  for (const f of ["scripts/r33/boot-bank/welt.mjs", "scripts/planspiel-abnahme-1222/woche.mjs", "src/lib/demoData.js"]) h.update(fs.readFileSync(f));
  const datei = path.join(TMP, `welt-${h.digest("hex").slice(0, 12)}.tar`);
  if (!neu && fs.existsSync(datei)) return ausDatei(datei);
  const { db, tags } = await weltBauen({ log, lesetuer: LESETUER_STAGING });
  const bericht = await wocheBauen(db, { tags, konten: KONTEN });
  for (const z of bericht) log(z);
  fs.mkdirSync(TMP, { recursive: true });
  fs.writeFileSync(datei + ".teil", Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); fs.renameSync(datei + ".teil", datei);
  await db.close(); return ausDatei(datei);
}

/** Les clés AN d'un fichier « clé<TAB>valeur » ou « une clé par ligne ». */
export function kartelesen(datei) {
  const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;   // le stockage du monde de banc décide, pas la prod
  const aus = {};
  for (const l of fs.readFileSync(datei, "utf8").split("\n")) { if (!l.trim() || l.startsWith("#")) continue; const [k, roh = "an"] = l.split("\t"); const v = roh.trim().replace(/^"|"$/g, ""); if ((v === "an" || v === "ein") && !OHNE.test(k)) aus[k.trim()] = v; }
  return aus;
}

/** Die Stadt ist da: die alte meldet PL_BEREIT ; die von heute liegt im Rahmen stadt.html und ist bereit, wenn sie gezeichnet ist (FERTIG) und kein Teil mehr gelesen wird (REST.wird). Der Rahmen wird jedes Mal neu gesucht: neue Daten ersetzen ihn (A6, 26.12.2026). */
async function stadtBereit(page, frist = 90000) {
  for (const bis = Date.now() + frist; Date.now() < bis; await page.waitForTimeout(250)) {
    if (await page.evaluate(() => window.PL_BEREIT === true).catch(() => false)) return true;
    for (const f of page.frames()) if (/\/stadt\.html/.test(f.url()) && await f.evaluate(() => !!window.FERTIG && typeof REST !== "undefined" && !REST.wird).catch(() => false)) return true;
  }
  return false;
}

/** quelle : l'adresse d'un serveur « vite » local ; le banc sert alors les fichiers source, sans build (une machine de 15 Go ne finit plus le build, 24.12.). */
export async function bankStarten({ karte, an = [], ohne = [], dist, quelle = null, bauen = !dist && !quelle, neueWelt = false, zusatz = "", nachSchreiben = null, weltFertig = null, welt = null } = {}) {
  if (!karte) throw new Error("karte : le fichier des clés de la prod manque (docs/plan-1217/controle/CLES-PROD-….tsv du bus)");
  const DIST = bauen ? appBauen({ dist, zusatz }) : quelle ? null : path.resolve(dist);
  const server = http.createServer((req, res) => {
    if (quelle) { const z = new URL(req.url, quelle); if (z.hostname !== "127.0.0.1") { res.writeHead(502); return res.end(); }
      if (req.headers["sec-fetch-dest"] === "worker") { res.writeHead(404); return res.end(); }   // sans build, un Worker n'a pas sa protection (worker-ohne-netz.mjs) : il fermerait la session ; l'app calcule alors sans lui
      return http.get(z, { headers: { accept: req.headers.accept || "*/*", ...(req.headers["sec-fetch-dest"] ? { "sec-fetch-dest": req.headers["sec-fetch-dest"] } : {}) } }, (a) => { res.writeHead(a.statusCode, a.headers); a.pipe(res); }).on("error", () => { res.writeHead(502); res.end(); }); }
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (f.startsWith(DIST) && f !== DIST && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html");   // /planspiel-fassung/ : sa propre page, comme en ligne
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://bank.staging.localhost:${server.address().port}`;
  const db = await weltHolen({ neu: neueWelt });
  if (weltFertig) await weltFertig(db);   // un banc ajuste son monde après la semaine commune
  if (welt) log(await welt(db));   // une variante du monde (welt-voll.mjs) : posée sur la copie en mémoire, jamais dans le fichier gardé
  const erwartet = ((await db.query("select value from public.app_config where key = 'abnahme_erwartet'")).rows[0] || {}).value || null;   // ce que woche.mjs a posé : l'écran doit dire la même chose
  const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
  const kartePosen = async (mehr = an, weg = ohne) => {
    const k = { ...welt0, ...kartelesen(karte), verlauf: "tables" };   /* valeur de la prod, confirmée par COORD2 le 22.12. */ for (const x of mehr) { const [n, w = "an"] = x.split("="); k[n] = w; } for (const x of weg) delete k[x];
    await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); return Object.keys(k).length;
  };
  log(`carte : ${await kartePosen()} clés (+${an.join(", ") || "—"})`);
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ ...(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {}), args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

  /** Une session : connexion réelle, puis Mein Zwilling › Planspiel, ville prête. `ort` : une autre adresse de l'app. */
  async function sitzung({ drole = "chefin", person = null, breite = 1440, hoehe, dunkel = false, planspiel = true, uhr = null, skala = 1, ruhig: ruheMs = 600, stoerung = null, zone = "Europe/Berlin", ankunft = null, fremdRest = null, init = null } = {}) {   // ankunft : la page s'ouvre sur ce lien (e-mail d'invitation) et s'arrête là ; fremdRest(req) → réponse d'une fonction du serveur que le double ne connaît pas, ou null
    const konto = KONTEN.find((k) => (person ? k.person === person : k.drole === drole)); if (!konto) throw new Error("aucun compte pour " + (person || drole)); drole = konto.drole;   // person : le téléphone d'une personne précise (comptes de welt-voll.mjs)
    const rest = new PgRest(db, nutzer), mobil = breite <= 414;
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe || (mobil ? 844 : 900) }, serviceWorkers: "block", timezoneId: zone, locale: "de-DE", hasTouch: mobil, isMobile: mobil, deviceScaleFactor: skala, colorScheme: dunkel ? "dark" : "light" });
    if (init) await ctx.addInitScript(init);   // Z3 26.12 : ein anderer Kalendertag (scripts/netz-1226)
    const page = await ctx.newPage();
    if (uhr) await page.clock.install({ time: uhr });
    const s = { drole, konto, rest, page, ctx, konsole: [], http4: [], schreiben: [], rufe: [], fremd: [], zeiten: {}, stoerung };
    let offen = 0, letzte = performance.now(); const kanaele = new Map(); s.kanaele = kanaele;   // les canaux temps réel ouverts : topic → { ws, arr, jr, pg }
    /** La sonnette du serveur : « la clé K a changé » (table app_state_signal), sans la valeur, comme en vrai. → nombre de canaux joints. */
    s.klingel = (key) => { let n = 0; for (const [topic, k] of kanaele) k.pg.forEach((c, i) => { if (c.table !== "app_state_signal") return; n += 1;
      const payload = { ids: [i + 1], data: { schema: "public", table: c.table, type: "UPDATE", commit_timestamp: new Date().toISOString(), columns: [{ name: "key", type: "text" }], record: { key }, old_record: { key }, errors: null } };
      k.ws.send(JSON.stringify(k.arr ? [k.jr, null, topic, "postgres_changes", payload] : { join_ref: k.jr, ref: null, topic, event: "postgres_changes", payload })); }); return n; };
    await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") kanaele.set(topic, { ws, arr, jr, pg: (payload && payload.config && payload.config.postgres_changes) || [] });
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }));
    // JUMEAU-1, 24.12. (N8) : la fonction de bord « admin-accounts », action « list ». Le banc ne la servait pas : la ville et l'assistant disaient
    // « Konten nicht gelesen » et « Tagesberichte nicht gelesen » alors que l'app les lit en production. La liste vient de la base du banc ;
    // comme la vraie fonction, un compte sans profil de bureau reçoit 403. Les autres actions restent sans réponse (elles écrivent).
    const kontenFrage = (b) => { try { return JSON.parse(b || "{}").action === "list"; } catch { return false; } };
    const kontenListe = async (h) => { let sub = ""; try { sub = JSON.parse(Buffer.from(String(h.authorization || "").split(".")[1] || "", "base64url").toString("utf8")).sub || ""; } catch { /* sans jeton lisible : refus */ }
      const ich = sub ? (await db.query("select drole, droles, role from public.profiles where id = $1", [sub])).rows[0] : null;
      if (!ich || (!ich.drole && !(Array.isArray(ich.droles) && ich.droles.length))) return { status: 403, body: '{"error":"forbidden"}' };
      const r = await db.query("select * from public.profiles order by created_at"); return { status: 200, body: JSON.stringify({ profiles: r.rows.map((p) => ({ ...p, confirmed: true, last_sign_in_at: null })) }) }; };
    await ctx.route("**/*", async (route) => { const r = route.request(), url = r.url();
      if (url.startsWith(APP) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      if (!url.startsWith(FAKE)) { s.fremd.push(new URL(url).host); return route.abort(); }
      const pfad = new URL(url).pathname; offen++; letzte = performance.now(); const t = performance.now(); let a;
      // stoerung(chemin, méthode, adresse entière et corps) → vrai : cette requête tombe en 503 (panne inventée ; s.stoerung se change en route)
      if (s.stoerung && s.stoerung(pfad, r.method(), decodeURIComponent(url) + (r.postData() || ""))) a = { status: 503, body: '{"message":"Störung (Bank)"}' }; else if (pfad === "/functions/v1/admin-accounts" && kontenFrage(r.postData())) a = await kontenListe(r.headers()).catch((e) => ({ status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) })); else try { a = (fremdRest && await fremdRest({ method: r.method(), url, pfad, headers: r.headers(), body: r.postData() }, rest)) || await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
      if (nachSchreiben && a.status < 400 && !["GET", "HEAD"].includes(r.method()) && !/\/auth\//.test(pfad)) await nachSchreiben(s, pfad).catch((e) => log("nachSchreiben " + e.message));
      s.rufe.push([r.method(), pfad, Math.round(performance.now() - t)]);
      if (!["GET", "HEAD"].includes(r.method()) && !/\/rpc\/([a-z0-9_]*_lesen|zwilling_verteilung_stempel)$|\/auth\//.test(pfad)) s.schreiben.push({ wann: Date.now(), methode: r.method(), pfad, body: String(r.postData() || "").slice(0, 400) });
      offen--; letzte = performance.now(); if (a.status >= 400) s.http4.push(`${a.status} ${r.method()} ${pfad} ${String(a.body || "").slice(0, 160)}`);
      if (s.spaet && s.spaet(pfad, r.method())) await new Promise((f) => setTimeout(f, s.spaetMs || 30000));   // Z3, 26.12. : die Basis hat geschrieben, die Antwort kommt erst nach 30 s
      if (s.verloren && a.status < 400 && s.verloren(pfad, r.method(), decodeURIComponent(url) + (r.postData() || ""))) return route.abort("connectionreset");   // la base a écrit, la réponse se perd en route (s.verloren : même forme que stoerung)
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
    page.on("console", (c) => { if (c.type() === "error") s.konsole.push(c.text().replace(/\s+/g, " ").slice(0, 200)); });
    page.on("pageerror", (e) => s.konsole.push("pageerror: " + String((e && e.message) || e).slice(0, 200)));
    s.ruhig = async (max = 12000, still = ruheMs) => { const bis = performance.now() + max; while (performance.now() < bis) { if (offen === 0 && performance.now() - letzte > still) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };
    s.geh = async (ort) => { await page.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, ort); await page.waitForTimeout(300); await s.ruhig(); };
    s.bild = async (datei, opt = {}) => { fs.mkdirSync(path.dirname(path.resolve(datei)), { recursive: true }); await page.screenshot({ path: datei, ...(datei.endsWith(".jpg") ? { type: "jpeg", quality: 70 } : {}), ...opt }); };
    /** Un VRAI clic (souris ou doigt au milieu de la partie visible) sur un lieu de la ville, par son id data-o. false = pas là ou couvert. */
    s.klick = async (id) => {
      await page.evaluate((i) => { const g = [...document.querySelectorAll(`.ps1215 [data-o="${CSS.escape(i)}"]`)].find((x) => x.getBoundingClientRect().width > 0); if (g) { const r = g.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 90) g.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); } }, id); await page.waitForTimeout(60);
      const p = await page.evaluate((i) => { const g = [...document.querySelectorAll(`.ps1215 [data-o="${CSS.escape(i)}"]`)].find((x) => x.getBoundingClientRect().width > 0); if (!g) return { grund: "absent" };
        for (const e of [...g.querySelectorAll("text,path,rect,polygon,circle"), g]) { const r = e.getBoundingClientRect(); if (!r.width) continue; for (const [fx, fy] of [[.5, .5], [.3, .5], [.7, .5], [.5, .3], [.5, .7]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const t = document.elementFromPoint(x, y); if (t && t.closest && t.closest("[data-o]") === g) return { x, y }; } }
        const r = g.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; if (mx < 0 || mx > innerWidth || my < 0 || my > innerHeight) return { grund: `hors écran (${Math.round(mx)}, ${Math.round(my)})` };
        const u = document.elementFromPoint(mx, my); return { grund: `couvert par « ${((u && (u.innerText || u.getAttribute("class"))) || "?").replace(/\s+/g, " ").slice(0, 40)} »` }; }, id);
      if (p.grund) return p.grund;
      if (mobil) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);
      await page.waitForTimeout(250); await s.ruhig(2500, 250); return true;
    };
    s.text = (sel = ".ps1215") => page.evaluate((x) => [...document.querySelectorAll(x)].map((e) => e.innerText).join("\n"), sel);
    s.zu = () => ctx.close();
    const t0 = performance.now(), mark = (n) => { s.zeiten[n] = Math.round(performance.now() - t0); };
    if (ankunft) { await page.goto(APP + ankunft, { waitUntil: "domcontentloaded" }); await s.ruhig(15000); mark("ankunft"); return s; }
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 }); mark("anmeldung");
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(200); }
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav", { timeout: 90000 }).catch(() => {}); await s.ruhig(15000); mark("app");
    if (!planspiel) return s;
    await s.geh("/plan"); await s.ruhig();   // l'app dépose la semaine lue (relais appStand)
    await s.geh("/mein_zwilling");
    if (!(await page.waitForSelector(':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible', { timeout: 30000 }).then(() => true, () => false))) { s.griff = "onglet Planspiel absent"; return s; }
    const t1 = performance.now();
    await page.click(':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible');
    if (!(await stadtBereit(page))) { s.griff = "ville non prête"; return s; }
    s.zeiten.stadtBereit = Math.round(performance.now() - t1);
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 60000 }).catch(() => {}); s.zeiten.gelesen = Math.round(performance.now() - t1);
    await s.ruhig(20000);
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click().catch(() => {}); await page.waitForTimeout(200); }
    return s;
  }
  return { APP, db, browser, nutzer, erwartet, sitzung, kartePosen, zu: async () => { await browser.close(); server.close(); await db.close(); } };
}
