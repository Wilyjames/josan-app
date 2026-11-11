// ============================================================
//  JUGE du hotfix « barre de navigation latérale » (11.11.2026) — MESURE seulement, ne touche à aucun fichier de l'app.
//  Même banc que HOTFIX-ECRANS-MA/outils/ecrans-ma.mjs : app BÂTIE en local (vite build, Supabase factice
//  https://bank.supabase.co), double pgrest sur PGlite (scripts/r33/boot-bank/), comptes p-rolle-<drole>@bank.test,
//  données inventées ; tout appel hors 127.0.0.1 est ABANDONNÉ et compté. Jamais staging ni prod.
//
//    node HOTFIX-NAV-JUGE/outils/nav-mesure.mjs --dist <dir> --sortie <dir> [--marque avant|apres] [--par 4]
//
//  Par profil × taille : nombre d'entrées de la barre (nav.side-nav), hauteur de chacune, le VIDE entre la dernière
//  entrée (ou « Nach Nutzung ordnen ») et le pied (.side-foot), le défilement de la barre ; une capture de la barre
//  (aside.side) et une empreinte de sa géométrie pour prouver « identique au pixel près » (Admin, GF).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/juge-nav"));
const MARQUE = arg("marque", "");
const PAR = Number(arg("par", "4"));
const NUR = new RegExp(arg("nur", "."));   // filtre sur « profil taille »
const WARTE = Number(arg("warte", "3500"));
const FAKE = "https://bank.supabase.co";
fs.mkdirSync(SORTIE, { recursive: true });

const PROFILE = [["Admin", "master"], ["GF", "chefin"], ["Einsatzleitung", "einsatzleiter"], ["Teamleiter", "teamleiter"], ["Verwaltung", "verwaltung"],
  ["Lohn", "lohn"], ["Material", "material"], ["Kraftstoff", "kraftstoff"], ["Unterkunft", "unterkunft"]];
const TAILLES = [{ n: "1366x768", w: 1366, h: 768 }, { n: "1440x900", w: 1440, h: 900 }, { n: "1920x1080", w: 1920, h: 1080 },
  { n: "ipad-1024x768", w: 1024, h: 768, touch: true }, { n: "ipad-1180x820", w: 1180, h: 820, touch: true }];
const UA_MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const { db } = await weltBauen({ groessen: {}, log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const fremd = [];
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

async function kontext(t) {
  const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: 1, serviceWorkers: "block",
    ...(t.touch ? { hasTouch: true, userAgent: UA_MAC } : {}) });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  if (t.touch) { const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }, { name: "any-pointer", value: "coarse" }, { name: "any-hover", value: "none" }] }).catch(() => {});
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }).catch(() => {}); }
  return { ctx, page };
}

const MESSEN = String(function () {
  const R = (b) => ({ y: Math.round(b.top), u: Math.round(b.bottom), h: Math.round(b.height), w: Math.round(b.width) });
  const sicht = (el) => { const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const side = document.querySelector("aside.side"), nav = document.querySelector("nav.side-nav"), foot = document.querySelector(".side-foot");
  if (!side || !nav) return { fehlt: true, side: !!side, nav: !!nav };
  // les ENTRÉES : chaque bouton/lien visible de la liste (têtes de groupe et éléments), hors la bascule « Nach Nutzung ordnen »
  const eintr = [...nav.querySelectorAll("button, a[href]")].filter((b) => sicht(b) && !b.closest(".side-ordnung") && !b.matches(".side-grp-pin, .nav-fav-hoch") && b.getBoundingClientRect().height >= 16);
  const zeilen = eintr.map((b) => ({ t: (b.innerText || b.getAttribute("aria-label") || "").trim().split("\n")[0].slice(0, 28), k: String(b.className || "").slice(0, 30), ...R(b.getBoundingClientRect()) }));
  const ord = document.querySelector(".side-ordnung");
  const letzte = Math.max(0, ...zeilen.map((z) => z.u));
  const ordU = ord && sicht(ord) ? Math.round(ord.getBoundingClientRect().bottom) : null;
  const ende = Math.max(letzte, ordU || 0);
  const fr = foot && sicht(foot) ? foot.getBoundingClientRect() : null;
  const scroller = [...new Set([side, ...side.querySelectorAll("*")])].filter((n) => /(auto|scroll)/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1)
    .map((n) => ({ el: n.tagName.toLowerCase() + "." + String(n.className).split(" ")[0], sh: n.scrollHeight, ch: n.clientHeight }));
  const sb = side.getBoundingClientRect();
  const geo = JSON.stringify(zeilen.map((z) => [z.t, z.y, z.h, z.w])) + "|" + (fr ? Math.round(fr.top) : "-") + "|" + Math.round(sb.width) + "x" + Math.round(sb.height);
  return { W: innerWidth, H: innerHeight, side: { x: Math.round(sb.left), w: Math.round(sb.width), h: Math.round(sb.height), sichtbar: sb.right > 10 && sb.left < innerWidth },
    n: zeilen.length, hoehen: zeilen.map((z) => z.h), hMin: zeilen.length ? Math.min(...zeilen.map((z) => z.h)) : null, hMax: zeilen.length ? Math.max(...zeilen.map((z) => z.h)) : null,
    letzteU: letzte, ordnungU: ordU, fussY: fr ? Math.round(fr.top) : null, vide: fr ? Math.round(fr.top - ende) : null,
    rollt: scroller, zeilen, geo, mitarbeiterAnsicht: /Mitarbeiter-Ansicht/.test(nav.innerText || "") };
});

async function einFall(p, t) {
  const konto = KONTEN.find((k) => k.drole === p[1]);
  const { ctx, page } = await kontext(t);
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 90000 });
    await page.click("[data-welt=disposition]").catch(() => {});
    await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav", { timeout: 120000, state: "attached" });
    await page.waitForTimeout(WARTE);
    await page.keyboard.press("Escape").catch(() => {});
    await page.mouse.move(t.w - 5, t.h / 2).catch(() => {});   // le pointeur loin de la barre (pas de survol)
    await page.waitForTimeout(400);
    const m = await page.evaluate(`(${MESSEN})()`);
    const nom = `nav-${p[0]}-${t.n}${MARQUE ? "-" + MARQUE : ""}.png`;
    const side = await page.$("aside.side");
    if (side && m.side && m.side.sichtbar) { const buf = await side.screenshot({ path: path.join(SORTIE, nom), animations: "disabled",
      mask: [page.locator("aside.side .badge, aside.side .grp-alert, aside.side .tab-badge, aside.side .nav-fav-zeile .badge")], maskColor: "#ff00ff" }); /* les compteurs arrivent quand ils veulent (données) : masqués, ils ne font pas « changer » une barre */ m.bild = nom; m.bildSha = crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16); }
    m.geoSha = crypto.createHash("sha256").update(m.geo || "").digest("hex").slice(0, 16);
    return { profil: p[0], drole: p[1], taille: t.n, ...m };
  } catch (e) { return { profil: p[0], drole: p[1], taille: t.n, fehler: String(e).slice(0, 200) }; }
  finally { await ctx.close(); }
}

const faelle = PROFILE.flatMap((p) => TAILLES.map((t) => [p, t])).filter(([p, t]) => NUR.test(p[0] + " " + t.n));
const aus = [];
await Promise.all(Array.from({ length: PAR }, async () => { while (faelle.length) { const [p, t] = faelle.shift(); const r = await einFall(p, t); aus.push(r);
  console.error(`[${p[0]} ${t.n}] ${r.fehler ? "FEHLER " + r.fehler : `n=${r.n} h=${r.hMin}-${r.hMax} vide=${r.vide} rollt=${(r.rollt || []).length}`}`); } }));
const ordnung = (r) => PROFILE.findIndex((p) => p[0] === r.profil) * 10 + TAILLES.findIndex((t) => t.n === r.taille);
aus.sort((a, b) => ordnung(a) - ordnung(b));
const ziel = path.join(SORTIE, "nav" + (MARQUE ? "-" + MARQUE : "") + ".json");
fs.writeFileSync(ziel, JSON.stringify({ marque: MARQUE, fremd: [...new Set(fremd)], aus }, null, 1));
console.error("→ " + ziel + " ; appels hors 127.0.0.1 : " + new Set(fremd).size);
await browser.close(); server.close(); process.exit(0);
