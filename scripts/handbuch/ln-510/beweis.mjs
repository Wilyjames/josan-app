// Preuve 510 au navigateur, 390 x 844 : la Disposition dérive les documents du
// plan ; le Mitarbeiter de la démo ouvre le Tagesnachweis FSG/FWD où il est
// « C » (sans A-Nummer dans le plan, interne Nr. vide), et signe sa ligne.
// Usage : node scripts/handbuch/ln-510/beweis.mjs <vorher|nachher> [port]
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
const ETAPE = process.argv[2] || "nachher";
const BASE = "http://127.0.0.1:" + (process.argv[3] || "5270");
const OUT = resolve("docs/AUTOPILOT/LN-510/" + ETAPE);
mkdirSync(OUT, { recursive: true });
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
const log = []; const sag = (s) => { console.log(s); log.push(s); };
const konsole = []; page.on("console", (m) => { const t = m.text(); if (m.type() === "error" || m.type() === "warning" || /planFolger|Error|Fehler|refus/i.test(t)) konsole.push(m.type() + " " + t.slice(0, 300)); });
page.on("requestfailed", (r) => konsole.push("requestfailed " + r.url().slice(0, 200) + " " + (r.failure() && r.failure().errorText)));
page.on("response", (r) => { if (r.status() >= 400) konsole.push("http " + r.status() + " " + r.url().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror " + String(e).slice(0, 300)));
const klick = (anker) => page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (!b) return false; b.click(); return true; }, anker);
const foto = (n) => page.screenshot({ path: resolve(OUT, n + ".png") });
try {
  // LE MONDE DE DÉMO MEURT À CHAQUE CHARGEMENT (magasin en mémoire) : ce que la
  // Disposition dérive sous ?dev=dispo n'existe plus sous ?dev=ma. La
  // précondition se pose donc DANS la session du Mitarbeiter, par les mêmes
  // fonctions que planFolger (planAbleiten, neuesDokument), et le magasin est
  // écrit par sSet : l'état de la capture, sans A-Nummer dans le plan.
  await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
  // Un premier chargement chauffe Vite (optimisation des dépendances, puis un
  // rechargement de page qui tuerait le magasin en mémoire) ; le vrai parcours
  // part du second.
  await page.goto(BASE + "/?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-dokument"], [data-anker="sakra-mappe-zur-unterschrift"]', { timeout: 90000 });
  // le temps du rechargement que Vite s'accorde après l'optimisation des
  // dépendances : la précondition s'écrit APRÈS, dans le magasin qui reste.
  await warte(12000);
  await page.waitForSelector('[data-anker="sakra-mappe-zu-dokument"], [data-anker="sakra-mappe-zur-unterschrift"]', { timeout: 90000 });
  const vorbereitung = await page.evaluate(async () => {
    // LE MÊME MODULE QUE L'APP : Vite sert les modules de l'app avec « ?t=… »
    // après une modification ; un import sans ce suffixe ferait une SECONDE
    // instance de storage.js (DEMO faux, MEM vide) et l'écriture n'arriverait
    // jamais au magasin de l'écran. L'adresse exacte se lit chez le navigateur.
    const url = (p) => (performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.split("?")[0].endsWith(p))) || p;
    const [{ demoData }, { planAbleiten }, { checklisteGrappen }, { neuesDokument }, S, A, Q] = await Promise.all([
      import(url("/src/lib/demoData.js")), import(url("/src/lib/dokument/planFolger.js")), import(url("/src/lib/checkliste.js")),
      import(url("/src/lib/dokument/objekt.js")), import(url("/src/lib/storage.js")), import(url("/src/lib/dokument/ablage.js")),
      import(url("/src/data/queryClient.js")),
    ]);
    if (!S.DEMO) throw new Error("storage.js n'est pas l'instance de l'app (DEMO faux)");
    const data = demoData();
    for (const w of data.weeks) for (const b of w.blocks || []) for (const D of b.days || []) if (D) { delete D.anr; delete D.interneNr; }
    const neu = [];
    for (const g of checklisteGrappen({ weeks: data.weeks })) {
      for (const v of planAbleiten(data, g).ln) {
        if (!/^LNW-(FWD|FSG)$/.test(v.entwurf.vorlage)) continue;
        neu.push(neuesDokument({ id: "dok-510-" + neu.length, ...v.entwurf, jetzt: new Date().toISOString(), erstelltVon: "Disposition" }));
      }
    }
    const liste = await S.sGet(A.DOKUMENTE_KEY, []);
    await S.sSet(A.DOKUMENTE_KEY, [...(Array.isArray(liste) ? liste : []), ...neu]);
    Q.queryClient.invalidateQueries({ queryKey: ["dokumente"] });
    return neu.map((d) => [d.id, d.vorlage, d.felder && d.felder.baustelle, Object.values(d.tabellen).flat().filter((r) => r && r.name).map((r) => r.name + ":" + r.taetigkeit)]);
  });
  sag("vorbereitet (FWD/FSG aus dem Plan, ohne A-Nummer): " + JSON.stringify(vorbereitung));
  await warte(2500);
  await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
  await warte(800);
  const zu = await page.$$eval('[data-anker="sakra-mappe-zu-dokument"]', (a) => a.map((e) => e.getAttribute("data-vorlage") + " | " + e.textContent.replace(/\s+/g, " ").slice(0, 80)));
  sag("Zur Unterschrift: " + JSON.stringify(zu));
  const ok = await page.evaluate(() => {
    const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-dokument"]')];
    const e = l.find((x) => /^LNW-(FSG|FWD)$/.test(x.getAttribute("data-vorlage") || ""));
    if (!e) return false;
    const b = e.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); if (!b) return "ohne Knopf";
    b.click(); return e.getAttribute("data-vorlage");
  });
  sag("FSG/FWD geoeffnet: " + ok);
  // la feuille peinte par pdf.js (Wortlaut 339 ④) prend quelques secondes
  await page.waitForSelector('[data-anker="dokument.pdf-ansicht"]', { timeout: 45000 }).catch(() => sag("pdf-ansicht: nicht gemalt (45 s)"));
  await warte(1500);
  const ankers = await page.$$eval("[data-anker]", (a) => [...new Set(a.map((e) => e.getAttribute("data-anker")))].filter((x) => /unterschr|leser|lesen|pdf-ansicht|offen/.test(x)));
  sag("ancres: " + ankers.join(","));
  sag("offen: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.offen"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 300) : "absent"; }));
  sag("zones: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 600) : "absent"; }));
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const k = document.querySelector('[data-anker="dokument.pdf-ansicht.herunterladen"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
  await warte(600);
  await foto("10-dokument-kopf");
  await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.offen"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
  await warte(400);
  await foto("11-noch-zu-ergaenzen");
  await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.unterschriften"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
  await warte(400);
  await foto("12-unterschriften");
  if (ETAPE === "nachher") {
    await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.pdf-ansicht.herunterladen"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
    sag("in der App unterschreiben: " + await klick("dokument.pdf-ansicht.unterschreiben"));
    await warte(2500);
    sag("lecteur: " + await page.evaluate(() => { const v = document.querySelector('[data-anker="dokument.leser"]'); return v ? "seiten=" + v.dataset.seiten + " feld=" + !!document.querySelector('[data-anker="dokument.leser-feld"]') : "absent"; }));
    sag("grund: " + await page.evaluate(() => { const g = document.querySelector('[data-anker="dokument.pdf-ansicht.unterschreiben-grund"]'); return g ? g.textContent : "keiner"; }));
    await foto("20-leser");
    sag("vom Leser unterschreiben: " + await klick("dokument.leser-unterschreiben"));
    await warte(1500);
    const pad = await page.$(".signatur-pad");
    sag("pad: " + !!pad);
    if (pad) {
      await page.evaluate(() => { const p = document.querySelector(".signatur-pad"); if (p) p.scrollIntoView({ block: "center", behavior: "instant" }); });
      await warte(1000);
      const r = await pad.boundingBox();
      await page.touchscreen.touchStart(r.x + 20, r.y + r.height * 0.6);
      for (let i = 1; i <= 20; i++) await page.touchscreen.touchMove(r.x + 20 + (r.width - 40) * i / 20, r.y + r.height * (0.6 + 0.25 * Math.sin(i / 2)));
      await page.touchscreen.touchEnd();
      await warte(400);
      await foto("21-pad-gezeichnet");
      sag("speichern: " + await klick("dokument.unterschrift-speichern"));
      await warte(3500);
      sag("zones nach der Signatur: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 500) : "absent"; }));
      sag("toasts: " + await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"], .dka-refus, [role=alert]')].map((e) => e.textContent.slice(0, 160)).join(" || ")));
      await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.unterschriften"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
      await warte(400);
      await foto("22-nach-signatur");
      // la feuille repeinte : le trait sur la ligne
      await page.evaluate(() => { const k = document.querySelector(".dka-pdf-seite"); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
      await warte(1500);
      await foto("23-formular-mit-strich");
      sag("zweiter Klick (Motiv erwartet): " + await klick("dokument.pdf-ansicht.unterschreiben"));
      await warte(800);
      sag("grund nach dem zweiten Klick: " + await page.evaluate(() => { const g = document.querySelector('[data-anker="dokument.pdf-ansicht.unterschreiben-grund"]'); return g ? g.textContent : "keiner"; }));
      await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.pdf-ansicht.herunterladen"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
      await warte(400);
      await foto("24-zweiter-klick-motiv");
    }
  }
  sag("console: " + JSON.stringify(konsole.slice(0, 20)));
} catch (e) { sag("ERREUR " + (e && e.stack || e)); }
writeFileSync(resolve(OUT, "beweis.log"), log.join("\n") + "\n");
await browser.close();
