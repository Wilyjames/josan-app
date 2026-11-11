// ============================================================
//  HOTFIX-TANKBELEG (11.11.2026) — LE GESTE du Mitarbeiter : ouvrir le Beleg d'une Anfrage déjà payée, joindre un fichier,
//  saisir le montant, « Beleg senden », et constater que la pièce est DÉPOSÉE (state:fuelreq.belege).
//  Banc local : app BÂTIE (vite build, Supabase factice), double pgrest sur PGlite (scripts/r33/boot-bank/), compte
//  p-rolle-mitarbeiter@bank.test, données inventées (une Anfrage « angenommen » + sa transaction, semées ici) ; tout appel
//  hors 127.0.0.1 est abandonné et compté. Jamais staging ni prod.
//
//    node HOTFIX-TANKBELEG/outils/tankbeleg-geste.mjs --dist <dir> --sortie <dir> [--marque avant|apres] [--tailles 390x844,…]
//  Sortie : un JSON par taille (étapes franchies, fichier attaché, bouton, dépôt constaté) ; code de sortie 0 si toutes vertes.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/tankbeleg"));
const MARQUE = arg("marque", "");
const WEG = arg("weg", "karte");   // karte : « Senden » de la carte ; detail : la carte → la feuille Detail → son bouton Beleg
const FAKE = "https://bank.supabase.co";
const TAILLES = String(arg("tailles", "390x844,820x1180,1180x820,1440x900")).split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { w, h, touch: w < 1280 }; });
fs.mkdirSync(SORTIE, { recursive: true });

// un PNG minuscule fabriqué ici (aucun fichier du dépôt)
const pngFuer = (n) => (() => { const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(8, 0); ihdr.writeUInt32BE(8, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc(8 * (1 + 8 * 3), 0x40 + n * 17); for (let y = 0; y < 8; y++) raw[y * 25] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); })();

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const { db } = await weltBauen({ groessen: {}, log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
const maId = (await db.query("select mitarbeiter_id from public.profiles where id = $1", [konto.id])).rows[0].mitarbeiter_id;
const fremd = [];
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

async function saeen(n) {   // une Anfrage payée, sans Beleg (ERFUNDEN), par taille : chacune a la sienne
  const r = await db.query("select value from public.app_state where key = 'state:fuelreq'");
  const alt = r.rows.length ? (typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value) : {};
  const S = { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], ...(alt || {}) };
  const iso = new Date().toISOString();
  const aid = "bank-tk-a-" + n, tid = "bank-tk-t-" + n;
  S.anfragen = [...(S.anfragen || []).filter((a) => a.id !== aid), { id: aid, maId, maName: "", status: "angenommen", besonderheit: true, besonderheitGrund: "Banc HOTFIX-TANKBELEG",
    fahrzeugTyp: "auto", hinRueck: true, endpunkte: [], betragVorschlag: 40, betragFreigegeben: 40, createdAt: iso, updatedAt: iso }];
  S.transaktionen = [...(S.transaktionen || []).filter((t) => t.id !== tid), { id: tid, anfrageId: aid, betrag: 40, gesendetAm: iso, createdAt: iso }];
  await db.query(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 9300 + $2)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(S), n]);
  return { aid, tid };
}
const belege = async (tid) => { const r = await db.query("select value from public.app_state where key = 'state:fuelreq'");
  const S = typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value; return (S.belege || []).filter((b) => b.transaktionId === tid); };

async function eineTaille(t, n) {
  const { aid, tid } = await saeen(n);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: 1, serviceWorkers: "block", ...(t.touch ? { hasTouch: true, isMobile: t.w < 700 } : {}) });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
  const res = { taille: `${t.w}x${t.h}`, schritte: {} };
  const tag = `${t.w}x${t.h}${MARQUE ? "-" + MARQUE : ""}`;
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 90000 });
    await page.click("[data-welt=mitarbeiter]").catch(() => {});
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector(".maapp .macontent", { timeout: 120000 }); await page.waitForTimeout(2000);
    await page.evaluate(() => document.querySelector('[data-anker="ma-tab-tank"]')?.click()); await page.waitForTimeout(2500);
    res.schritte.tank = await page.evaluate(() => document.querySelector(".macontent")?.getAttribute("data-ma-tab") === "tank");
    // 1) le bouton « Beleg » de l'Anfrage payée (carte de la liste, ou la tuile « Belege offen »)
    const knopf = await page.evaluate((id) => { const b = document.querySelector(`[data-a="tkBeleg"][data-v="${id}"]`) || document.querySelector('[data-a="tf"][data-v="tank"]');
      if (!b) return null; const r = b.getBoundingClientRect(); return { t: (b.innerText || "").trim().slice(0, 30), sichtbar: r.width > 0 && r.height > 0, dis: b.disabled }; }, aid);
    res.schritte.belegKnopf = knopf;
    await page.screenshot({ path: path.join(SORTIE, `1-tank-${tag}.png`) });
    if (!knopf) throw new Error("kein Beleg-Knopf");
    if (WEG === "detail") {
      const det = await page.evaluate((id) => { const k = document.querySelector(`#tk-liste [data-a="tkDet"][data-v="${id}"]`); if (!k) return null; k.scrollIntoView({ block: "center" }); k.click(); return true; }, aid);
      await page.waitForTimeout(1500);
      res.schritte.detail = await page.evaluate(() => { const b = document.querySelector('.mx-sh-f [data-a="tkBeleg"], [data-a="tkBeleg"].mx-btn'); if (!b) return { knopf: false, fuss: [...document.querySelectorAll(".mx-sh-f button")].map((x) => (x.innerText || "").trim().slice(0, 30)) };
        const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { knopf: true, t: (b.innerText || "").trim().slice(0, 30), r: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, erreichbar: !!hit && (b === hit || b.contains(hit)) }; });
      await page.screenshot({ path: path.join(SORTIE, `1b-detail-${tag}.png`) });
      if (!det || !res.schritte.detail.knopf) throw new Error("Detail ohne Beleg-Knopf : " + JSON.stringify(res.schritte.detail));
      await page.evaluate(() => { const b = document.querySelector('.mx-sh-f [data-a="tkBeleg"], [data-a="tkBeleg"].mx-btn'); b.click(); });
    } else await page.evaluate((id) => { const b = document.querySelector(`[data-a="tkBeleg"][data-v="${id}"]`) || document.querySelector('[data-a="tf"][data-v="tank"]'); b.scrollIntoView({ block: "center" }); b.click(); }, aid);
    await page.waitForTimeout(1500);
    // 2) l'écran du Beleg : visible, à l'écran, avec son champ fichier et son bouton
    res.schritte.blatt = await page.evaluate(() => { const s = document.querySelector("[data-beleg-modus]"); if (!s) return null;
      let n = s; const sicht = (e) => { const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && Number(c.opacity) > 0.05; };
      let ok = true; for (; n && n !== document.body; n = n.parentElement) if (!sicht(n)) { ok = false; break; }
      const r = s.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = Math.min(r.top + 20, innerHeight - 5); const hit = document.elementFromPoint(cx, cy);
      return { modus: s.getAttribute("data-beleg-modus"), sichtbar: ok && r.width > 0 && r.height > 0, imBild: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
        oben: !!hit && (s.contains(hit) || !!hit.closest("[data-beleg-modus]") || !!hit.closest(".mx-sh-b")), deckt: hit && !s.contains(hit) ? String(hit.className || hit.tagName).slice(0, 60) : null,
        r: { y: Math.round(r.top), u: Math.round(r.bottom), h: Math.round(r.height) }, H: innerHeight }; });
    await page.screenshot({ path: path.join(SORTIE, `2-beleg-${tag}.png`) });
    if (!res.schritte.blatt || !res.schritte.blatt.sichtbar) throw new Error("Beleg-Blatt unsichtbar");
    // 3) le fichier (le champ est caché par dessin : le label le porte) puis le montant
    const datei = await page.$('[data-beleg-modus] input[type=file]');
    res.schritte.dateiFeld = !!datei;
    await datei.setInputFiles({ name: `beleg-bank-${n}.png`, mimeType: "image/png", buffer: pngFuer(n) });   // un fichier DIFFÉRENT par taille (sinon la garde du doublon refuse, à raison)
    await page.waitForTimeout(1200);
    res.schritte.angehaengt = await page.evaluate(() => [...document.querySelectorAll("[data-beleg-modus] .mxb3-datei b")].map((b) => b.innerText));
    const betrag = await page.$$('[data-beleg-modus] .mx-fld input');
    const felder = await page.evaluate(() => [...document.querySelectorAll("[data-beleg-modus] .mx-fld")].map((l) => (l.innerText || "").split("\n")[0]));
    for (let i = 0; i < felder.length; i++) { if (/km/i.test(felder[i])) { await betrag[i].fill(String(84210 + n * 300)); await betrag[i].evaluate((e) => e.blur()); } if (/Betrag/i.test(felder[i])) { await betrag[i].fill(`3${n},50`); await betrag[i].evaluate((e) => e.blur()); } }
    await page.waitForTimeout(3000);   // OCR (local) peut tourner : on lui laisse le temps, la saisie fait foi
    const senden = await page.evaluate(() => { const b = document.querySelector('[data-a="belegSenden"]'); if (!b) return null; b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { dis: b.disabled, grund: b.title || null, erreichbar: !!hit && (b === hit || b.contains(hit)), deckt: hit && !(b === hit || b.contains(hit)) ? String(hit.className || hit.tagName).slice(0, 60) : null }; });
    res.schritte.sendenKnopf = senden;
    await page.screenshot({ path: path.join(SORTIE, `3-bereit-${tag}.png`) });
    if (!senden || senden.dis) throw new Error("Senden gesperrt : " + JSON.stringify(senden));
    await page.click('[data-a="belegSenden"]', { timeout: 5000 });
    for (let i = 0; i < 20 && !(await belege(tid)).length; i++) await page.waitForTimeout(500);
    const b = await belege(tid);
    res.schritte.abgelegt = b.map((x) => ({ betrag: x.belegBetrag, dateien: (x.dateiIds || []).length + (x.dateiId ? 1 : 0), status: x.status }));
    await page.screenshot({ path: path.join(SORTIE, `4-gesendet-${tag}.png`) });
    res.gruen = b.length > 0;
  } catch (e) { res.fehler = String(e).slice(0, 300); res.gruen = false; }
  res.seitenfehler = fehler.slice(0, 5);
  await ctx.close();
  return res;
}

const aus = [];
for (let i = 0; i < TAILLES.length; i++) { const r = await eineTaille(TAILLES[i], i); aus.push(r); console.error(`[${r.taille}] ${r.gruen ? "VERT" : "ROUGE"} ${r.fehler || ""} ${JSON.stringify(r.schritte)}`.slice(0, 900)); }
fs.writeFileSync(path.join(SORTIE, `tankbeleg${MARQUE ? "-" + MARQUE : ""}.json`), JSON.stringify({ fremd: [...new Set(fremd)], aus }, null, 1));
console.error(`appels hors 127.0.0.1 : ${new Set(fremd).size}`);
await browser.close(); server.close();
process.exit(aus.every((r) => r.gruen) ? 0 : 1);
