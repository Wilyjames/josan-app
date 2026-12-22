// ============================================================
//  C2-VITESSE · HOTFIX 22.12.2026 — LES ÉCRANS DE DÉMARRAGE sous la feuille critique (perf:css_kritisch_1221).
//  Le Chef a vu « Profil wählen » sans mise en page : la feuille critique avait été relevée sur les premières pages, jamais
//  sur les écrans d'AVANT (choix du profil, chargement, compte sans données, compte sans fiche, « Mein Bereich »).
//  Ici la feuille entière est RETENUE sur le réseau : on voit l'écran tel qu'il est tant qu'elle n'est pas là, on la libère, et
//  chaque élément doit garder le même style calculé (::before et ::after compris).
//    node scripts/c2-vitesse/start-schirme.mjs --dist <dist> --cles <tsv> [--breiten 320,390,412,1440] [--faelle wahl,…] [--bilder <dossier>] [--sammeln <f.json>]
//  Sortie 1 dès qu'un élément change. --sammeln : les règles de la feuille entière qui touchent ces écrans, à TOUTE largeur
//  (pour css-kritisch.mjs --dazu). Monde de banc PGlite, aucun hôte réel.
// ============================================================
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs"; import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { regelSchluessel } from "./css-teilmenge.mjs";
const postcss = createRequire(import.meta.url)("postcss");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; const l = (s) => String(s || "").split(",").filter(Boolean);
const DIST = path.resolve(arg("dist", "dist")), FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html"); r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: () => {} });
if (arg("cles")) { const k = ((await db.query("select value from public.app_config where key='read_from'")).rows[0] || {}).value || {}; for (const z of fs.readFileSync(arg("cles"), "utf8").split("\n")) { const [n, v = "an"] = z.trim().split("\t"); if (n && !n.startsWith("#") && /^"?(an|ein)"?$/.test(v) && !/^(kvs:|lies_zeile|schreib_zeile|eigen_)/.test(n)) k[n] = "an"; } await db.query("insert into public.app_config (key,value) values ('read_from',$1::jsonb) on conflict (key) do update set value=excluded.value", [JSON.stringify(k)]); }
const BUERO = KONTEN.find((k) => k.drole === "chefin"), MA = KONTEN.find((k) => k.drole === "mitarbeiter");
const spalten = (await db.query("select column_name c from information_schema.columns where table_schema='public' and table_name='profiles'")).rows.map((x) => x.c);
const vorher = async (e) => (await db.query("select * from public.profiles where email=$1", [e])).rows[0];
const setzen = (e, o) => db.query(`update public.profiles set ${Object.keys(o).map((k, i) => `${k}=$${i + 2}`).join(",")} where email=$1`, [e, ...Object.values(o)]);
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "lohn", "verwaltung", "lnb", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "material", "qm"];
const fiche = MA ? (await vorher(MA.email)).mitarbeiter_id : null;
const nutzer = new Map(KONTEN.map((k) => [k.email, k])); const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
/** Chaque cas : le compte, ses colonnes, le sélecteur qui dit « l'écran est là », un geste d'avant. */
const FAELLE = {
  wahl: { konto: BUERO, spalten: { droles: ALLE, mitarbeiter_id: fiche }, da: ".pw-root .pw-tile" },
  neustart: { konto: BUERO, spalten: { droles: ALLE }, da: ".pw-root .pw-tile", sw: true, tun: async (p) => { await p.waitForSelector(".pw-tile"); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {}); await p.reload({ waitUntil: "domcontentloaded" }); } },   // le démarrage suivant, service worker en place, session gardée
  laden: { konto: BUERO, spalten: { droles: ALLE }, da: ".boot .boot-c", halt: true },
  bereich: { konto: BUERO, welt: "ma", spalten: { droles: ALLE, mitarbeiter_id: fiche }, da: ".maapp" },   // « Mein Bereich » d'un compte Büro qui porte aussi une fiche
  ohneAkte: { konto: MA, welt: "ma", spalten: { mitarbeiter_id: "gibt-es-nicht" }, da: '[data-anker="mitarbeiter-sans-fiche"]' },
  mitarbeiter: { konto: MA, welt: "ma", spalten: {}, da: ".maapp" },
};
// la première page de chaque profil, APRÈS le choix (« seite.<profil> ») ; --faelle seiten = toutes
for (const d of ALLE) FAELLE["seite." + d] = { konto: BUERO, spalten: { droles: [d], drole: d }, da: "nav", ruhe: 1500 };
const GEWAEHLT = l(arg("faelle", "wahl,neustart,laden,bereich,ohneAkte,mitarbeiter")).flatMap((x) => (x === "seiten" ? ALLE.map((d) => "seite." + d) : [x]));
// ce que le banc n'atteint pas (compte sans données, attente de session, Kundenmodus) : leurs éléments, posés à part pour le relevé
const REST_HTML = '<div class="app-bg" data-start-aus><button class="btn-prim">x</button><button class="btn-ghost">x</button><button class="linkbtn">x</button><div class="hint orange">x</div><div class="laedt">x<span class="laedt-balken"><span></span></span></div></div>';
const stile = () => { for (const a of document.getAnimations()) { try { a.finish(); } catch { /* sans fin */ a.cancel(); } } const aus = []; for (const el of document.querySelectorAll("body, body *")) { if (el.closest("script,style,[data-start-aus]")) continue; const wer = el.tagName.toLowerCase() + (el.getAttribute("class") ? "." + el.getAttribute("class").trim().split(/\s+/).slice(0, 3).join(".") : ""); for (const ps of [null, "::before", "::after"]) { const c = getComputedStyle(el, ps), o = {}; for (let i = 0; i < c.length; i++) if (!/^(perspective-origin|transform-origin)$/.test(c[i])) o[c[i]] = c.getPropertyValue(c[i]); aus.push([wer + (ps || ""), o]); } } return aus; };
const kacheln = () => { const t = [...document.querySelectorAll(".pw-tile")]; if (!t.length) return null; const roh = document.createElement("button"); document.body.appendChild(roh); const g = getComputedStyle(roh).backgroundColor; roh.remove(); return { n: t.length, roh: t.filter((x) => getComputedStyle(x).backgroundColor === g && getComputedStyle(x).backgroundImage === "none").length, polster: t.filter((x) => parseFloat(getComputedStyle(x).paddingTop) < 6).length, niedrig: t.filter((x) => x.getBoundingClientRect().height < 44).length,
  heraus: t.filter((x) => { const r = x.getBoundingClientRect(); return [...x.querySelectorAll(".pw-role,.pw-desc")].some((y) => { const q = y.getBoundingClientRect(); return q.right > r.right + 1 || q.bottom > r.bottom + 1 || q.left < r.left - 1; }); }).length, seite: document.documentElement.scrollWidth > innerWidth + 1 }; };
let schlecht = 0; const treffer = new Set(); const FAMILIEN = /\.(pw-|kmo-|boot\b|boot-|laedt|wtoast\b|toasts?\b)/;   // les écrans de démarrage en entier, états compris (survol, focus, erreur)
for (const name of GEWAEHLT) for (const breite of l(arg("breiten", "320,390,412,1440")).map(Number)) {
  const f = FAELLE[name]; if (!f.konto) { console.log(`${name} : pas de compte`); continue; } const alt = await vorher(f.konto.email); const neu = Object.fromEntries(Object.entries(f.spalten).filter(([k]) => spalten.includes(k))); if (Object.keys(neu).length) await setzen(f.konto.email, neu);
  const mobil = breite < 600, ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, serviceWorkers: f.sw ? "allow" : "block", reducedMotion: "reduce", isMobile: mobil, hasTouch: mobil, timezoneId: "Europe/Berlin", locale: "de-DE" }), p = await ctx.newPage(), rest = new PgRest(db, nutzer); let frei; const tor = new Promise((r) => { frei = r; }); let daten; const datenTor = f.halt ? new Promise((r) => { daten = r; }) : null; let gefragt = false, drin = false;
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m), [jr, ref, topic, event] = arr ? m : [m.join_ref, m.ref, m.topic, m.event]; const a = { status: "ok", response: event === "phx_join" ? { postgres_changes: [] } : {} }; ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", a] : { join_ref: jr, ref, topic, event: "phx_reply", payload: a })); }));
  await ctx.route("**/*", async (r) => { const q = r.request(), u = q.url(); if (u.startsWith(APP)) { if (/\/assets\/styles-[^/]*\.js$/.test(u)) { gefragt = true; await tor; } return r.continue().catch(() => {}); } if (!u.startsWith(FAKE)) return r.abort(); if (datenTor && drin && !/\/auth\/|profiles|app_config/.test(u)) await datenTor; let a; try { a = await rest.behandeln({ method: q.method(), url: u, headers: q.headers(), body: q.postData() }); } catch (e) { a = { status: 500, body: "{}" }; } return r.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {}); });
  try {
    await p.goto(APP, { waitUntil: "domcontentloaded" }); await p.waitForSelector("input[type=email]", { timeout: 60000 }); await p.getByText(f.welt === "ma" ? "Mitarbeiter" : "Disposition", { exact: true }).first().click().catch(() => {});
    await p.fill("input[type=email]", f.konto.email); await p.fill("input[type=password]", PASSWORT); drin = true; await p.evaluate(() => document.querySelector("form button[type=submit]").click());
    if (f.tun) await f.tun(p); await p.waitForSelector(f.da, { timeout: 60000 }); await p.waitForTimeout(f.halt ? 150 : 700);
    const laenge = () => p.evaluate(() => { const e = document.getElementById("josan-app-stil"); return e ? e.textContent.length : 0; }); const vorL = await laenge();
    const ruhigBild = async (d) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `${name}-${breite}-${d}.png`) }); } };
    const wer = await p.evaluate(kacheln); await ruhigBild("kritisch"); const krit = await p.evaluate(() => document.getElementById("josan-app-stil").textContent); frei();
    if (gefragt || vorL < 1e6) await p.waitForFunction(() => { const e = document.getElementById("josan-app-stil"); return e && e.textContent.length > 1e6; }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(200);
    if (f.ruhe) await p.waitForTimeout(f.ruhe);
    // le même DOM sous les deux feuilles, d'un seul tenant : seule la feuille change (les chiffres et bandeaux qui arrivent n'y sont pour rien)
    const nachL = await laenge(); const [a, b] = await p.evaluate(([k, q]) => { const st = (0, eval)("(" + q + ")"), e = document.getElementById("josan-app-stil"), v = e.textContent; const b = st(); e.textContent = k; const a = st(); e.textContent = v; return [a, b]; }, [krit, stile.toString()]); await ruhigBild("ganz"); const werB = await p.evaluate(kacheln);
    const diff = []; if (a.length !== b.length) diff.push(`Elemente ${a.length} → ${b.length}`); else for (let i = 0; i < a.length; i++) { const d = Object.keys(b[i][1]).filter((k) => a[i][1][k] !== b[i][1][k] && !k.startsWith("--")); if (d.length) diff.push(`${a[i][0]} : ${d.slice(0, 4).map((k) => `${k} ${a[i][1][k]} → ${b[i][1][k]}`).join(" ; ")}`); }
    if (diff.length || (wer && (wer.roh || wer.polster || wer.niedrig || wer.heraus || wer.seite))) schlecht++;
    console.log(`${name} ${breite}${f.sw ? ` (service worker ${await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller))})` : ""} : feuille ${vorL} → ${nachL} ; ${a.length / 3} éléments ; ${diff.length} différences${wer ? ` ; tuiles ${JSON.stringify(wer)} → ${JSON.stringify(werB)}` : ""}`); for (const d of diff.slice(0, Number(arg("zeigen", 4)))) console.log("   " + d.slice(0, 260));
    if (arg("sammeln")) {   // toute règle qui touche un élément de cet écran, SANS regarder la largeur (@media) : l'écran sera juste partout
      const tx = await p.evaluate(() => document.getElementById("josan-app-stil").textContent); if (tx.length < 1e6) throw new Error("feuille entière absente");
      const L = []; postcss.parse(tx).walkRules((r) => { let sel = r.selector, k = false; for (let q = r.parent; q && q.type !== "root"; q = q.parent) { if (q.type === "atrule" && /keyframes$/i.test(q.name)) k = true; if (q.type === "rule") sel = sel.includes("&") ? sel.replace(/&/g, q.selector) : q.selector + " " + sel; } if (!k) L.push([regelSchluessel(r), sel]); });
      await p.evaluate((h) => { const d = document.createElement("div"); d.innerHTML = h; document.body.appendChild(d); }, REST_HTML); const da = await p.evaluate((L) => { const PE = /::?(before|after|first-line|first-letter)\b|::[a-z-]+(\([^)]*\))?/gi, ZU = /:(hover|focus-visible|focus-within|focus|active|visited|target)\b/gi; const aus = []; for (const [k, sel] of L) { let m = false; try { m = !!document.querySelector(sel.replace(PE, "").replace(ZU, "").split(",").map((t) => t.trim() || "*").join(",")); } catch { m = false; } if (m) aus.push(k); } return aus; }, L); for (const k of da) treffer.add(k); for (const [k, sel] of L) if (FAMILIEN.test(sel)) treffer.add(k); }
  } catch (e) { schlecht++; console.log(`${name} ${breite} : ERREUR ${String(e.message).slice(0, 200)} | ${await p.evaluate(() => location.pathname + " " + document.body.innerText.slice(0, 160).replace(/\s+/g, " ")).catch(() => "")}`); }
  frei(); if (daten) daten(); await ctx.close(); const zurueck = Object.fromEntries(Object.keys(neu).map((k) => [k, alt[k]])); if (Object.keys(zurueck).length) await setzen(f.konto.email, zurueck);
}
if (arg("sammeln")) { fs.writeFileSync(arg("sammeln"), JSON.stringify([...treffer])); console.log("règles touchées : " + treffer.size); }
await browser.close(); server.close(); await db.close(); console.log(schlecht ? `ROUGE : ${schlecht} cas` : "VERT"); process.exit(schlecht ? 1 : 0);
