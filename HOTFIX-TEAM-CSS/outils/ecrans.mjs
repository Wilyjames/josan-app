// ============================================================
//  HOTFIX-TEAM-CSS (11.11.2026) · l'INSTRUMENT DES ÉCRANS — Cockpit → Kommunikation → Team,
//  les 7 onglets du rail, aux 4 tailles de l'ordre de Wilfrid (1900×980, 1440×900, 390×844, 360×740).
//
//  L'app BÂTIE (vite build, adresse Supabase factice https://bank.supabase.co) tourne sous
//  http://bank.staging.localhost:<port> ; chaque appel Supabase est rendu par le double
//  scripts/r33/boot-bank/pgrest.mjs sur PGlite (toutes les migrations, RLS par compte).
//  Tout le reste que 127.0.0.1 est ABANDONNÉ et compté : rien n'atteint le staging ni la prod.
//  Compte : p-rolle-einsatzleiter@bank.test (monde de banc, données inventées). TZ=UTC.
//
//    node HOTFIX-TEAM-CSS/outils/ecrans.mjs --dist <dir> --sortie <dir> [--tailles 1900x980,…] [--jeu tel|tablettes|bureau|tout] [--seulement ipad-mini,…]
//        [--onglets chats,bell,…] [--marque avant|apres] [--json <fichier>]
//
//  Ne touche à AUCUN fichier de l'app : il lit, mesure, et écrit des PNG + un JSON.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/hotfix-team-ecrans"));
const MARQUE = arg("marque", "");
const FAKE = "https://bank.supabase.co";
// --- LES POINTS DE VUE (ordre de Wilfrid ~10:20Z : « vérifie que l'application s'adapte bien à tous les écrans et est
//     responsive, notamment même pour les tablettes et les iPad »). Largeur × hauteur en px CSS, le user-agent, et si
//     l'écran tourne. iPadOS 13+ se présente comme un Macintosh avec le tactile : les deux lectures sont faites. ---
const UA_IPAD = "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const UA_MAC_TACTILE = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
const UA_ANDROID_TAB = "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const JEUX = {
  tel: [
    { nom: "tel-360", w: 360, h: 740, tactile: true, mobil: true },
    { nom: "tel-390", w: 390, h: 844, tactile: true, mobil: true },
    { nom: "tel-430", w: 430, h: 932, tactile: true, mobil: true },
  ],
  tablettes: [
    { nom: "ipad-mini", w: 744, h: 1133, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    // 11.11 · A demande explicitement 1024×768 pour l'express 31b : c'est l'iPad 9,7" en paysage (768×1024 en portrait).
    { nom: "ipad-9-7", w: 768, h: 1024, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    { nom: "ipad-10-2", w: 810, h: 1080, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    { nom: "ipad-air", w: 820, h: 1180, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    { nom: "ipad-pro-11", w: 834, h: 1194, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    { nom: "ipad-pro-12-9", w: 1024, h: 1366, tactile: true, mobil: true, ua: UA_IPAD, tourner: true },
    { nom: "ipad-pro-11-mac", w: 834, h: 1194, tactile: true, mobil: false, ua: UA_MAC_TACTILE, tourner: true },
    { nom: "ipad-pro-12-9-mac", w: 1024, h: 1366, tactile: true, mobil: false, ua: UA_MAC_TACTILE, tourner: true },
    { nom: "android-tab", w: 800, h: 1280, tactile: true, mobil: true, ua: UA_ANDROID_TAB, tourner: true },
  ],
  bureau: [
    { nom: "bureau-1280", w: 1280, h: 800 },
    { nom: "bureau-1440", w: 1440, h: 900 },
    { nom: "bureau-1920", w: 1920, h: 1080 },
  ],
};
JEUX.tout = [...JEUX.tel, ...JEUX.tablettes, ...JEUX.bureau];
// --seulement <noms> : un sous-ensemble du jeu, par nom (p. ex. « ipad-mini,ipad-air »). Le relevé des 8 tablettes en portrait ET
//   paysage dépasse l'heure ; on le prend par paquets, chacun avec son JSON, pour ne rien perdre si un paquet est interrompu.
const SEUL = arg("seulement") ? String(arg("seulement")).split(",").map((x) => x.trim()).filter(Boolean) : null;
const TAILLES0 = arg("jeu") ? (JEUX[arg("jeu")] || (() => { throw new Error("jeu inconnu : " + arg("jeu") + " (tel, tablettes, bureau, tout)"); })())
  : String(arg("tailles", "1900x980,1440x900,390x844,360x740")).split(",").map((t) => { const [w, h] = t.split("x").map(Number);
      return { nom: w + "x" + h, w, h, tactile: w < 700, mobil: w < 700 }; });
const TAILLES = SEUL ? (() => { const v = TAILLES0.filter((t) => SEUL.includes(t.nom));
      const manque = SEUL.filter((n) => !TAILLES0.some((t) => t.nom === n));
      if (manque.length) throw new Error("taille inconnue dans --seulement : " + manque.join(",") + " (du jeu : " + TAILLES0.map((t) => t.nom).join(",") + ")");
      return v; })() : TAILLES0;
const ONGLETS = String(arg("onglets", "chats,bell,post,aufg,antr,outbox,anfr")).split(",");
const ETATS = String(arg("etats", "vollbild,menue")).split(",");
const NAMEN = { chats: "Chats", bell: "Meldungen", post: "Postfach", aufg: "Aufgaben", antr: "Antraege", outbox: "Anforderung", anfr: "Anfragen" };
fs.mkdirSync(SORTIE, { recursive: true });

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;

const { db } = await weltBauen({ groessen: {}, log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
const fremd = [];

// --- des tâches À PRENDRE pour l'Abteilung (données ERFUNDEN) : sans elles, Team › Aufgaben est vide
//     et le bouton « Für meine Abteilung übernehmen » de l'ordre de Wilfrid n'existe pas à l'écran.
//     Même forme que koordination/repository.js (state:koordination = { todos, … }).
{
  const iso = new Date().toISOString();
  const T = (n, titel, x = {}) => ({ id: "hotfix-team-" + n, titel, beschreibung: "", status: "zugewiesen", prioritaet: "normal",
    quelle: "zugewiesen", besitzerId: null, besitzerName: "", besitzerRolle: "einsatzleiter", zugewiesenVon: "teamleiter",
    deadline: null, frist: null, dateien: [], statusVerlauf: [], erledigtAm: null, createdAt: iso, updatedAt: iso, ...x });
  const todos = [
    T(1, "Einsatzplan der kommenden Woche prüfen und freigeben"),
    T(2, "Begehung der Baustelle vorbereiten und Unterlagen zusammenstellen", { status: "offen" }),
    T(3, "Schon übernommen", { besitzerId: konto.id, besitzerName: "Disposition", status: "in_arbeit" }),
  ];
  const r = await db.query(`select value from public.app_state where key = 'state:koordination'`);
  const alt = r.rows.length ? (typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value) : null;
  const neu = { todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [], ...(alt || {}) };
  neu.todos = [...todos, ...(Array.isArray(neu.todos) ? neu.todos : [])];
  await db.query(`insert into public.app_state (key, value, version) values ('state:koordination', $1, 9100)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(neu)]);
  console.error("[welt] state:koordination : " + neu.todos.length + " Aufgaben (3 erfunden, 2 zu übernehmen)");
}

/** Géométrie d'un élément, arrondie au pixel. */
const MESS = `(el) => { if (!el) return null; const b = el.getBoundingClientRect();
  return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right), u: Math.round(b.bottom) }; }`;

async function eineTaille(def) {
  const { w, h, nom: nomT, ua, tactile, mobil, tourner } = def;
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1`] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: "block",
    ...(mobil ? { isMobile: true } : {}), ...(tactile ? { hasTouch: true } : {}), ...(ua ? { userAgent: ua } : {}) });
  const page = await ctx.newPage();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar", { timeout: 120000 });
  await page.waitForTimeout(2500);

  // --- Cockpit → Kommunikation ---
  const hin = await page.evaluate(() => {
    const el = document.querySelector('[data-view="showroom"]');
    if (el) { el.click(); return "showroom"; }
    const mehr = [...document.querySelectorAll("nav.tabbar button")].find((x) => /mehr/i.test(x.innerText || ""));
    if (mehr) { mehr.click(); return "mehr"; }
    return false;
  });
  if (hin === "mehr") { await page.waitForTimeout(1200);
    await page.evaluate(() => { const el = document.querySelector('[data-view="showroom"]') || [...document.querySelectorAll("button, a")].find((x) => /^kommunikation$/i.test(((x.innerText || "").trim().split("\n")[0] || ""))); if (el) el.click(); }); }
  await page.waitForTimeout(2500);
  // --- la bande / la vitrine du Ressort Kommunikation → Team (première ligne du libellé = « Team ») ---
  await page.evaluate(() => { const el = [...document.querySelectorAll(".zentrale-glied, .zentrale button, .km-seite button, button, a")]
    .find((x) => /^team$/i.test(((x.innerText || "").trim().split("\n")[0] || "").trim())); if (el) el.click(); });
  await page.waitForSelector("#komm-maquette.teamapp", { timeout: 90000 });
  await page.waitForTimeout(2500);

  const je = {};
  // On tourne l'écran SANS recharger la page — c'est ce que fait un appareil qu'on pivote, et c'est là que les
  // mises en page qui ne se remesurent pas se voient (cf. la faute du cadre après « Vollbild »).
  const lagen = tourner ? ["portrait", "paysage"] : ["-"];
  for (const lage of lagen) {
  if (lage === "paysage") { await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(1200); }
  // chaque orientation repart du plein écran, pour que les deux lectures soient comparables
  await page.evaluate(() => { const b = document.querySelector('[data-anker="team.vollbild.an"]'); if (b) b.click(); });
  await page.waitForTimeout(800);
  // L'ordre de Wilfrid parle de la coque AUTOUR de Team (boutons ronds du haut à droite, « + Vollbild »
  // collé au titre) : au bureau Team s'ouvre en plein écran et la coque est masquée. On regarde donc les
  // DEUX états — plein écran, puis après « Zurück » (le seul état où la Kopfleiste est là).
  for (const stand of ETATS) {
  if (stand === "menue") {
    await page.evaluate(() => { const b = document.querySelector('[data-anker="team.vollbild.zurueck"]'); if (b) b.click(); });
    await page.waitForTimeout(1600);
  }
  for (const k of ONGLETS) {
    const ok = await page.evaluate((kk) => { const el = document.querySelector(`[data-anker="team.rail.${kk}"]`); if (!el) return false; el.click(); return true; }, k);
    await page.waitForTimeout(1800);
    const m = await page.evaluate(({ MESSS, kk }) => {
      const mess = eval(MESSS);
      const q = (s) => mess(document.querySelector(s));
      const alle = (s) => [...document.querySelectorAll(s)].map(mess);
      const farbe = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e);
        return { fg: c.color, bg: c.backgroundColor, bord: c.borderColor, deckkraft: c.opacity }; };
      const fensterF = (x, y) => { const e = document.elementFromPoint(x, y); let n = e, bg = "rgba(0, 0, 0, 0)";
        while (n && (bg === "rgba(0, 0, 0, 0)" || bg === "transparent")) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; } return bg; };
      const uebern = [...document.querySelectorAll('[data-anker^="team.aufgabe.uebernehmen."]')].map((btn) => {
        const wrap = btn.parentElement, row = wrap && wrap.querySelector(".row");
        return { btn: mess(btn), row: mess(row), body: mess(row && row.querySelector(".body")), wrap: mess(wrap) }; });
      const voll = document.querySelector('[data-anker="team.vollbild"]');
      const vollKnopf = document.querySelector('[data-anker="team.vollbild.an"], [data-anker="team.vollbild.zurueck"]');
      const titel = document.querySelector("#left .lh h1, #left h1");
      const mbts = [...document.querySelectorAll(".mainbar :is(.mbt,.nbell)")].map((e) => { const c = getComputedStyle(e);
        return { g: mess(e), fg: c.color, bg: c.backgroundColor, bord: c.borderColor, hinter: fensterF(Math.round(e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2), Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)) }; });
      return {
        onglet: kk, voll_an: document.documentElement.hasAttribute("data-komm-voll"),
        fenster: { w: window.innerWidth, h: window.innerHeight }, seite: { h: Math.round(document.documentElement.scrollHeight), b: Math.round(document.documentElement.scrollWidth) },
        rahmen: q("#komm-maquette"), app: q("#komm-maquette .app"), rail: q("#komm-maquette #rail"),
        left: q("#komm-maquette #left"), chat: q("#komm-maquette #chat"), rechts: q("#komm-maquette #right"),
        welcome: q("#komm-maquette #chat .welcome"), welcome_text: (document.querySelector("#komm-maquette #chat .welcome") || {}).innerText || null,
        chat_inhalt: (() => { const c = document.querySelector("#komm-maquette #chat"); if (!c) return null;
          return { leer: !c.innerText.trim(), welcome: !!c.querySelector(".welcome"), faden: !!c.querySelector(".km-fk, .blase, .eingabe, .km-eingabe"), text: c.innerText.trim().slice(0, 60).replace(/\n/g, " / ") }; })(),
        mainbar: q(".mainbar"), mainbar_farbe: farbe(".mainbar"), mbts,
        voll: mess(voll), voll_knopf: mess(vollKnopf), voll_text: vollKnopf ? vollKnopf.innerText.trim() : null,
        titel: mess(titel), titel_text: titel ? titel.innerText.trim() : null,
        zeilen: alle("#komm-maquette #left .row").length, uebern,
        // Ce que le TÉLÉPHONE sanctionne : ce qui sort du cadre pour de bon, ce qui est coupé SANS ellipse,
        // et les cibles sous 44 px (la règle du doigt, déjà tenue ailleurs dans la maison : --tap).
        ueberlauf: (() => {
          const cadre = document.querySelector("#komm-maquette"); if (!cadre) return null;
          const c = cadre.getBoundingClientRect();
          const nom = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
          const beschnitten = (e) => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) {
            const o = getComputedStyle(n).overflowX; if (o !== "visible") return true; } return false; };
          const raus = []; const abgeschnitten = []; const ziele = [];
          for (const e of cadre.querySelectorAll("*")) {
            const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
            const g = getComputedStyle(e); const txt = (e.textContent || "").trim();
            if (b.right > c.right + 1 && txt && !beschnitten(e)) raus.push({ wo: nom(e), r: Math.round(b.right), cadre: Math.round(c.right), t: txt.slice(0, 40) });
            if (e.scrollWidth > e.clientWidth + 1 && txt && g.textOverflow === "clip" && (g.overflowX === "hidden" || g.overflowX === "clip")) {
              // 11.11 : dire QUI dépasse, pas seulement qui rogne. Un conteneur signalé sans son enfant fautif a coûté une
              // demi-heure d'enquête (les 8 px de #left au bureau : c'est .row, et la feuille l'écrit l. 223, « déborde de 8 »).
              let enfant = null; const bord = e.getBoundingClientRect().left + e.clientWidth;
              for (const k of e.children) { const kb = k.getBoundingClientRect();
                if (kb.width && kb.right > bord + 1 && (!enfant || kb.right > enfant.r)) enfant = { wo: nom(k), r: Math.round(kb.right), bord: Math.round(bord) }; }
              abgeschnitten.push({ wo: nom(e), s: e.scrollWidth, c: e.clientWidth, t: txt.slice(0, 40), ...(enfant ? { par: enfant } : {}) });
            }
            if (e.matches('button,a[href],input,select,textarea,[role="button"],[role="tab"]') && !e.closest("[hidden]") && (b.width < 44 || b.height < 44))
              ziele.push({ wo: nom(e), w: Math.round(b.width), h: Math.round(b.height), t: (e.getAttribute("aria-label") || txt).slice(0, 30) });
          }
          return { raus: raus.slice(0, 10), raus_n: raus.length, abgeschnitten: abgeschnitten.slice(0, 10), abgeschnitten_n: abgeschnitten.length,
            ziele: ziele.slice(0, 14), ziele_n: ziele.length,
            quer: Math.round(document.documentElement.scrollWidth) > Math.round(document.documentElement.clientWidth) };
        })(),
      };
    }, { MESSS: MESS, kk: k });
    const schl = (lage === "-" ? "" : lage + ":") + stand + ":" + k;
    je[schl] = { gefunden: ok, stand, lage, ...m };
    const nom = `team-${lage === "-" ? "" : lage + "-"}${stand}-${NAMEN[k].toLowerCase()}-${nomT}${MARQUE ? "-" + MARQUE : ""}.png`;
    await page.screenshot({ path: path.join(SORTIE, nom) });
    je[schl].bild = nom;
    console.error(`[${nomT}${lage === "-" ? "" : " " + lage}] ${stand} ${NAMEN[k]} : ${ok ? "ok" : "ONGLET INTROUVABLE"}${m.voll_an ? " · Vollbild" : ""} → ${nom}`);
  }
  }
  }
  await browser.close();
  return je;
}

const aus = {};
for (const t of TAILLES) aus[t.nom] = await eineTaille(t);
aus.__fremd = [...new Set(fremd)];
const ziel = arg("json", path.join(SORTIE, "mesures" + (MARQUE ? "-" + MARQUE : "") + ".json"));
fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
console.error("mesures → " + ziel + " ; appels hors 127.0.0.1 : " + aus.__fremd.length);
server.close();
process.exit(0);
