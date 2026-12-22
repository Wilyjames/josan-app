// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — ALLER ET RETOUR dans la VRAIE app (clé planspiel:innen_modell_1222).
//  Build local + monde de banc PGlite INVENTÉ (scripts/r33/boot-bank/welt.mjs) + double PostgREST ; aucun réseau hors 127.0.0.1.
//  Parcours : connexion → Planspiel → Einsatzleitung → une Schicht → son geste → l'écran réel (adresse, semaine, Kasten) →
//  « Zurück zur Einsatzleitung » ET le Retour du navigateur → la même Schicht, sa fiche ouverte. Clé AUS : l'intérieur d'hier.
//  node src/modules/planspiel1215/__tests__/innen-modell-1222-app.mjs --dist <dist> --cles <CLES-AN-PROD.txt> [--bilder <dir>]
//    [--breiten 390,1440] ; sortie 0 = tout tient, 1 = un point tombe. Dernière ligne : « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../scripts/r33/boot-bank/pgrest.mjs";
import { INNEN_MODELL_SCHALTER } from "../../../lib/planspielInnenModell1222.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost", ORT = arg("ort", "gewicht.einsatzleiter");
const DIST = path.resolve(arg("dist", "dist")), BILDER = arg("bilder", null) ? path.resolve(arg("bilder")) : null;
const BREITEN = String(arg("breiten", "390,1440")).split(",").map(Number);
const NUR = arg("orte", null);   // --orte fuhrpark,baustelle : seulement ces lieux, sans l'aller et retour
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const cles = fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
// les clés posées depuis cette liste : les fiches 17.–21.12 « Empfehlung: an » (comme __tests__/flux2-1221/flux2-app.mjs)
const FICHEN = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../../docs/schalter");
for (const f of fs.readdirSync(FICHEN)) { if (!/-12(1[7-9]|2[01])\.md$/.test(f)) continue; const t = fs.readFileSync(path.join(FICHEN, f), "utf8"), m = /^#\s+`?([a-z0-9_.]+:[a-z0-9_.]+|[a-z0-9_]+\.[a-z0-9_.]+)`?/m.exec(t);
  if (m && /Empfehlung[^\n]{0,8}\**\s*:?\s*\**\s*an\b|## (Pose — )?Empfehlung\s*\n+\s*\**\s*an\b/i.test(t)) cles.push(m[1]); }
// et les intérieurs AN en prod (host/__tests__/_angezeigtSzene1221.jsx#PROD_AN), plus Projekte (AUS là-bas : son bâtiment attend cette clé)
for (const d of ["ansicht", "antraege", "baustelle", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "mitarbeiter", "profile", "projekte", "qm", "quellen", "signale", "unterkunft", "verwaltung", "wochenplan", "zwilling"]) cles.push(`planspiel:innen_${d}_1218`);
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const stellen = async (an) => { const neu = { ...rf }; for (const k of cles) neu[k] = "an"; if (an) neu[INNEN_MODELL_SCHALTER] = "an"; else delete neu[INNEN_MODELL_SCHALTER];
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]); };

// un message inventé d'un Mitarbeiter, non lu, dans la base en mémoire : la Kommunikation doit le montrer
const MSG = "bank-ungelesen"; await db.query("update public.app_state set value = (value::jsonb || $1::jsonb), version = version + 1 where key = 'state:msgs'", [JSON.stringify([{ id: MSG, maId: "ma-probe", name: "Probe Person", from: "ma", topic: "allgemein", text: "Probe", ts: new Date(Date.now() - 864e5).toISOString(), rd: false, rm: false }])]);
const nutzer = new Map(KONTEN.map((k) => [k.email, k])), konto = KONTEN.find((k) => k.drole === "einsatzleiter");
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const RUNDGANG = [["abl.auslagen", "antraege"], ["abl.baustellenende", "baustelle"], ["abl.ln_anforderung", "berichte"], ["abl.fahrgemeinschaft_ausfall", "fahrgemeinschaft"], ["abl.einsatz_zur_rechnung", "finanzen"], ["abl.fahrzeug", "fuhrpark"], ["kat.dom.kommunikation", "kommunikation"], ["abl.tank_beleg_fehlt", "kraftstoff"], ["abl.material_qr", "material"], ["ma.band", "mitarbeiter"], ["abl.ausschreibung_angebot", "projekte"], ["abl.arbeitsunfall", "qm"], ["as.K1", "signale"], ["abl.unterkunft", "unterkunft"], ["abl.altfall_klaerung", "verwaltung"], ["abl.abwesenheit_ersatz", "wochenplan"], ["prof.sakra", "sakra"], ["prof.chefin", "profil-chefin"], ["prof.teamleiter", "profil-teamleiter"], ["prof.statistiker", "profil-statistiker"], ["prof.projektmanager", "profil-projektmanager"], ["prof.master", "profil-master"], ["prof.fuhrpark", "profil-fuhrpark"], ["prof.lnb", "profil-lnb"], ["org.sinne", "zwilling"], ["netz", "werkstatt"]];   // [élément de la ville, nom]
const punkte = []; const punkt = (name, ok, was = "") => { punkte.push({ name, ok: !!ok, was: String(was).slice(0, 200) }); console.error(`${ok ? "ok  " : "ROT "} ${name} ${was}`); };

async function lauf(breite, an, rundgang = null) {
  const rest = new PgRest(db, nutzer), tel = breite < 600, wo = `${breite} ${rundgang ? "RUNDGANG" : an ? "AN" : "AUS"} ·`;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", deviceScaleFactor: 2, isMobile: tel, hasTouch: tel, timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage(); const fehler = [], schreibt = []; let imFlug = 0, letzte = performance.now(), wacht = false;
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m), [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (r) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: r }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: r } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const rq = route.request(), url = rq.url();
    if (url.startsWith(APP.slice(0, -1))) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) return route.abort();
    if (wacht && !["GET", "HEAD", "OPTIONS"].includes(rq.method())) schreibt.push(`${rq.method()} ${url.replace(FAKE, "").slice(0, 70)}`);
    imFlug++; let a;
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1200, max = 40000) => { const ende = performance.now() + max; await warten(200); while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  const bild = async (n) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${n}-${breite}.png`) }); } };
  const lage = () => page.evaluate(() => ({ pfad: location.pathname, knopf: !!document.querySelector("#ps-rueckweg-1222"), gewaehlt: (document.querySelector(".el [data-oid][aria-pressed=true]") || { getAttribute: () => null }).getAttribute("data-oid"),
    fiche: (document.querySelector("[data-el-fiche]") || { getAttribute: () => null }).getAttribute("data-el-fiche"), fokus: document.activeElement && document.activeElement.getAttribute("data-oid"), titel: (document.querySelector(".el-kopf h2") || {}).textContent || null,
    sichtbar: (() => { const e = document.querySelector(".el [data-oid][aria-pressed=true]"); if (!e) return false; const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + 12); return !!t && e.contains(t); })() }));
  try {
    await page.goto(APP + "mein_zwilling", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", (rundgang ? KONTEN.find((k) => k.drole === "chefin") : konto).email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 60000 });
    await ruhe();
    await page.evaluate(() => { if (!location.pathname.startsWith("/mein_zwilling")) { history.pushState({ josanOrt: "/mein_zwilling" }, "", "/mein_zwilling"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/mein_zwilling" } })); } });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 }); await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForSelector(".ps1215 .pl-svg", { timeout: 60000 }); await ruhe();
    // les intérieurs arrivent en différé (fichier à part) : attendre que la ville sache ouvrir, puis seulement toucher
    const bereit = (o) => page.waitForFunction((x) => window.PL_SEITE && window.PL_SEITE.innen && window.PL_APP && window.PL_APP.innen && window.PL_APP.innen.was(x), o, { timeout: 45000 }).then(() => true, () => false);
    await bereit(rundgang ? rundgang[0][0] : ORT);
    if (rundgang) {   // chaque lieu de la ville, l'un après l'autre : son bâtiment, sans erreur, la vue d'hier au bout du bouton
      for (const [o, name] of rundgang) {
        fehler.length = 0; const da = await page.evaluate((x) => !!(window.PL_SEITE && window.PL_SEITE.innen && window.PL_SEITE.innen(x)), o);
        if (da) await page.waitForFunction(() => document.querySelector(".gb-raum") || document.querySelector(".pl-innen .pi-innen:not([data-einsatzmodell])"), null, { timeout: 90000 }).catch(() => {}); await ruhe(700, 15000);
        // le bâtiment du lieu seulement : celui des Belege (ville_uploads, section .vu) peut se tenir dessous et a les mêmes classes
        const r = await page.evaluate(() => { const q = (x) => [...document.querySelectorAll(x)].filter((e) => !e.closest(".vu")), R = q(".gb-raum"), h = q(".el-kopf h2")[0];
          return { zeilen: R.map((e) => `${e.querySelector("b").textContent} = ${e.querySelector("span").textContent}`), blind: R.filter((e) => /nicht gelesen/.test(e.textContent)).map((e) => e.querySelector("b").textContent), raeume: R.length, dinge: q(".gb-schild").length, satz: h ? h.textContent : null, breit: document.documentElement.scrollWidth <= innerWidth, ng: (q(".el-fuss p").map((e) => e.textContent).find((t) => /Nicht gelesen/.test(t)) || "").slice(0, 90) }; });
        if (NUR) console.error(`     ${r.zeilen.join(" | ")}`);
        if (name === "kommunikation") punkt(`${wo} die ungelesene Nachricht eines Mitarbeiters steht im Posteingang`, await page.evaluate((id) => { const e = document.querySelector(`.gb-schild[data-oid="teampost:${id}"]`); return !!e && /Nachricht von Probe Person/.test(e.textContent); }, MSG), r.zeilen[0]);
        await bild(`ort-${name}`); let hier = false; if (r.raeume) { await page.click('.gb-gestern:text("Alle bisherigen Angaben")'); hier = await page.waitForFunction(() => ![...document.querySelectorAll(".el")].some((e) => !e.closest(".vu")) && document.querySelector(".pi-innen"), null, { timeout: 8000 }).then(() => true, () => false); if (hier) { await page.evaluate(() => window.PL_APP.innen.neu()); await warten(1500); await ruhe(500, 8000); hier = await page.evaluate(() => ![...document.querySelectorAll(".el")].some((e) => !e.closest(".vu")) && !!document.querySelector(".pi-innen")); }   // des données fraîches ne referment pas ce que la personne a ouvert
          if (!hier) await bild(`gestern-${name}`); }
        punkt(`${wo} ${name}: ${r.raeume} Räume, ${r.dinge} Schilder, Ansicht von gestern erreichbar`, da && r.raeume > 1 && r.breit && hier && !fehler.length, [r.satz, r.blind.length ? `Zimmer nicht gelesen: ${r.blind.join(", ")}` : "", r.ng, da ? "" : "öffnet nicht", hier ? "" : "gestern fehlt", ...fehler].filter(Boolean).join(" · "));
        await page.evaluate(() => { const S = window.PL_SEITE; if (S && S.innenZu) S.innenZu(); });
      }
      return;
    }
    const auf = await page.evaluate((o) => !!(window.PL_SEITE && window.PL_SEITE.innen && window.PL_SEITE.innen(o)), ORT); punkt(`${wo} die Stadt öffnet ${ORT}`, auf, auf ? "" : await page.evaluate((o) => { const I = window.PL_APP && window.PL_APP.innen; return JSON.stringify({ motor: !!I, was: I ? I.was(o) : null, seite: !!window.PL_SEITE }); }, ORT)); if (!auf) { await bild("rot"); return; }
    if (!an) { await page.waitForSelector(".pl-innen .pi-innen", { timeout: 30000 }); await ruhe(); punkt(`${wo} der Innenraum von gestern`, await page.evaluate(() => ![...document.querySelectorAll(".el")].some((e) => !e.closest(".vu")) && !document.querySelector("#ps-rueckweg-1222"))); await bild("aus"); return; }
    await page.waitForSelector(".el-kopf h2", { timeout: 30000 }); await ruhe();
    punkt(`${wo} Einsatzleitung gezeichnet`, true, (await lage()).titel); await bild("app-haus");
    wacht = true;
    for (const [weg, zurueck] of [["Knopf", () => page.click("#ps-rueckweg-1222 button")], ["Browser", () => page.goBack()]]) {
      const ids = await page.$$eval('.gb-schild[data-oid^="schicht:"]:is([data-z=offen],[data-z=blockiert])', (l) => l.map((e) => e.getAttribute("data-oid"))), id = ids[0];
      if ((await lage()).gewaehlt !== id) await page.click(`.gb-schild[data-oid="${id}"]`);
      await warten(500); await bild("app-schicht"); punkt(`${wo} ${weg}: die Schicht bleibt neben ihrer Fiche sichtbar`, (await lage()).sichtbar);
      const g = await page.$(".el-fiche a.el-geste"); if (!g) { punkt(`${wo} ${weg}: die Schicht hat ein Tun`, false); return; }
      const ziel = await g.getAttribute("href"), text = await g.textContent(); await page.locator(".el-fiche a.el-geste").first().click(); await ruhe(); await warten(800);
      const dort = await lage(); punkt(`${wo} ${weg}: „${text}“ öffnet den echten Bildschirm`, dort.pfad !== "/mein_zwilling" && dort.knopf, `${ziel} → ${dort.pfad}`); await bild("app-ziel");
      await zurueck(); await page.waitForSelector(".el-kopf h2", { timeout: 30000 }).catch(() => {}); await ruhe(); await warten(500);
      const da = await lage(); punkt(`${wo} ${weg}: zurück an derselben Schicht`, da.pfad.startsWith("/mein_zwilling") && da.gewaehlt === id && da.fiche === id && !da.knopf && da.sichtbar && da.fokus === id, JSON.stringify(da)); await bild(`app-zurueck-${weg}`);
    }
    if (!tel) punkt(`${wo} Karte rechts daneben, nicht eingeklappt, das Haus ganz im Rahmen`, await page.evaluate(() => { const f = document.querySelector(".el-fiche"), r = document.querySelector(".gb-rahmen"); return !f.hasAttribute("data-kurz") && f.getBoundingClientRect().left >= r.getBoundingClientRect().right && r.scrollWidth <= r.clientWidth + 1; }));
    // audit du Chef (AU-4.2a) : chercher un remplaçant depuis une Schicht à venir, par le moteur du personnel de l'app
    { let gefunden = null; const sah = []; await page.waitForFunction(() => document.querySelectorAll('.gb-schild[data-oid^="schicht:"]').length > 1, null, { timeout: 20000 }); for (const id of await page.$$eval('.gb-schild[data-oid^="schicht:"]', (l) => l.map((e) => e.getAttribute("data-oid")))) {
        if ((await lage()).fiche !== id) await page.evaluate((x) => document.querySelector(`.gb-schild[data-oid="${x}"]`).click(), id); await warten(250);
        if (await page.$("[data-ersatz]")) { gefunden = id; break; } sah.push(`${id}/${(await lage()).fiche}`); }
      if (await page.$("[data-ersatz]")) { await page.click("[data-ersatz]"); await page.waitForFunction(() => { const e = document.querySelector(".el-ersatz"); return e && !/Wird gesucht/.test(e.textContent); }, null, { timeout: 60000 }); const t = await page.evaluate(() => document.querySelector(".el-ersatz").textContent); punkt(`${wo} Ersatz suchen: Personen, Antworten, was offen bleibt`, /(Sofort möglich|Nach Klärung|Möglich nach|Niemand|Laut Plan|nicht gelesen)/.test(t) && /Bisherige Antworten/.test(t) && /Danach noch offen/.test(t), t.replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/g, "·").slice(0, 200)); await bild("app-ersatz"); } else punkt(`${wo} Ersatz suchen angeboten`, false, sah.join(" ") || "keine Schicht"); }
    punkt(`${wo} kein Seitenfehler`, !fehler.length, fehler.join(" | ")); punkte.push({ name: `${wo} Anfragen ausser GET (zur Durchsicht)`, ok: true, was: [...new Set(schreibt)].join(" | ").slice(0, 1500) });
  } catch (e) { punkt(`${wo} Ablauf`, false, String(e && e.message)); await bild("rot"); } finally { await ctx.close(); }
}

await stellen(true); if (!NUR) await Promise.all(BREITEN.map((b) => lauf(b, true)));
if (!process.argv.includes("--ohne-rundgang")) for (const b of NUR ? BREITEN : [1440]) await lauf(b, true, NUR ? RUNDGANG.filter(([, n]) => NUR.split(",").includes(n)) : RUNDGANG);
if (!NUR) { await stellen(false); await lauf(BREITEN[BREITEN.length - 1], false); }
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(punkte));
process.exit(punkte.every((p) => p.ok) ? 0 : 1);
