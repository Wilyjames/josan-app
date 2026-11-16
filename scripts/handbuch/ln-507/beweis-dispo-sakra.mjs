// Preuve 507 ② au navigateur : la Disposition dérive les documents du plan ;
// puis la Sakra signe sur l original depuis le lecteur 475 (téléphone).
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { nimmWennFrei, gib } from "../../v10/moteur/schleuse.mjs";
const BASE = "http://127.0.0.1:5268";
const OUT = resolve("C:/Users/wilfr/AppData/Local/Temp/josan-507/docs/AUTOPILOT/LN-507/nachher");
mkdirSync(OUT, { recursive: true });
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MOI = `dispo507-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 600000 });
if (!j.genommen) process.exit(2);
process.on("exit", () => gib("CHROME", MOI, j.marke));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
const log = []; const sag = (s) => { console.log(s); log.push(s); };
const konsole = []; page.on("console", (m) => { const t = m.text(); if (/planFolger|nachfuehren|Fehler|Error/i.test(t)) konsole.push(t.slice(0, 600)); });
const klick = (anker) => page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (!b) return false; b.click(); return true; }, anker);
try {
  // ---- ② la Disposition au bureau
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 90000 }).catch(() => {});
  const tiles = await page.$$(".pw-tile");
  sag("tuiles de profil: " + tiles.length);
  if (tiles[0]) await tiles[0].evaluate((e) => e.click());
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await warte(9000);
  const toasts = await page.$$eval('[data-testid="toast"]', (a) => a.map((e) => e.textContent));
  sag("toasts Dispo: " + JSON.stringify(toasts));
  sag("console: " + JSON.stringify(konsole.slice(0, 6)));
  await warte(4000);
  sag("console apres 13 s: " + JSON.stringify(konsole.slice(0, 6)));
  await page.screenshot({ path: resolve(OUT, "10-dispo-toast.png") });
  // la liste des documents, par le magasin de l écran (ancre du Postfach LN ou de la Ablage)
  const okLn = await page.evaluate(() => { const b = document.querySelector('.side-grp-items [data-view="ln"]') || document.querySelector('[data-view="ln"]'); if (!b) return false; b.click(); return true; });
  sag("vue ln ouverte: " + okLn);
  await warte(3000);
  const ln = await page.evaluate(() => {
    const t = document.body.innerText;
    const m = t.match(/Leistungsnachweis[^\n]*/g) || [];
    return { laenge: t.length, zeilen: m.slice(0, 12) };
  });
  sag("vue ln: " + JSON.stringify(ln));
  await page.screenshot({ path: resolve(OUT, "11-dispo-ln.png"), fullPage: false });
  const okDok = await page.evaluate(() => { const b = document.querySelector('[data-view="dokumente"]'); if (!b) return false; b.click(); return true; });
  sag("vue dokumente ouverte: " + okDok);
  await warte(3000);
  const dok = await page.evaluate(() => {
    const t = document.body.innerText;
    return { leistungsnachweise: (t.match(/Leistungsnachweis/g) || []).length, checklisten: (t.match(/Checkliste/g) || []).length,
      abgeleitet: (t.match(/aus dem aktuellen Wochenplan abgeleitet/g) || []).length };
  });
  sag("vue dokumente: " + JSON.stringify(dok));
  await page.screenshot({ path: resolve(OUT, "12-dispo-dokumente.png"), fullPage: true });

  // ---- la Sakra au téléphone : lecteur 475 puis signature au pad
  await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
  await page.goto(BASE + "/?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
  await warte(1500);
  await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
  await warte(800);
  const zu = await page.$$eval('[data-anker="sakra-mappe-zu-dokument"]', (a) => a.map((e) => { const b = e.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); return e.getAttribute("data-vorlage") + " | " + (b ? b.className + " " + b.textContent : "ohne Knopf") + " | " + e.textContent.replace(/\s+/g, " ").slice(0, 90); }));
  sag("Sakra, zur Unterschrift: " + JSON.stringify(zu));
  await page.screenshot({ path: resolve(OUT, "20-sakra-heute.png") });
  await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-oeffnen"]')]; (l.find((x) => x.classList.contains("btn-prim")) || l[0]).click(); });
  await warte(3500);
  const ankers = await page.$$eval("[data-anker]", (a) => [...new Set(a.map((e) => e.getAttribute("data-anker")))].filter((x) => /unterschrift|leser|lesen/.test(x)));
  sag("ancres du document: " + ankers.join(","));
  sag("zone: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 400) : "absent"; }));
  await page.screenshot({ path: resolve(OUT, "21-sakra-dokument.png") });
  sag("lesen: " + await klick("dokument.unterschrift-lesen"));
  await warte(2500);
  await page.screenshot({ path: resolve(OUT, "22-sakra-leser.png") });
  sag("vom Leser unterschreiben: " + await klick("dokument.leser-unterschreiben"));
  await warte(1500);
  sag("dle-offen nach dem Leser: '" + await page.evaluate(() => document.documentElement.className) + "'");
  const pad = await page.$(".signatur-pad");
  sag("pad: " + !!pad);
  if (pad) {
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const p = document.querySelector(".signatur-pad"); if (p) p.scrollIntoView({ block: "center", behavior: "instant" }); });
    await warte(1200);
    await page.screenshot({ path: resolve(OUT, "23-sakra-pad-vorher.png") });
    const r = await pad.boundingBox();
    sag("pad box: " + JSON.stringify(r));
    // le tracé au doigt
    await page.touchscreen.touchStart(r.x + 20, r.y + r.height * 0.6);
    for (let i = 1; i <= 20; i++) await page.touchscreen.touchMove(r.x + 20 + (r.width - 40) * i / 20, r.y + r.height * (0.6 + 0.25 * Math.sin(i / 2)));
    await page.touchscreen.touchEnd();
    await warte(400);
    const st = await page.evaluate(() => document.scrollingElement.scrollTop);
    sag("scrollTop pendant le trace (inchange = le pad garde le doigt): " + st);
    await page.screenshot({ path: resolve(OUT, "24-sakra-pad-gezeichnet.png") });
    sag("speichern: " + await klick("dokument.unterschrift-speichern"));
    await warte(3000);
    const nach = await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 300) : "absent"; });
    sag("zone nach der Signatur: " + nach);
    sag("refus/toasts: " + await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"], .dka-refus, [data-anker*="refus"], [role=alert]')].map((e) => e.textContent.slice(0, 160)).join(" || ")));
    sag("stand: " + await page.evaluate(() => { const s = document.querySelector('[data-anker^="dokument.stand"], [data-anker*="letzter-stand"], [data-anker*="fassung"]'); return s ? s.getAttribute("data-anker") + " | " + s.innerText.replace(/\s+/g, " ").slice(0, 200) : "absent"; }));
    await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); if (z) z.scrollIntoView({ block: "start" }); });
    await warte(400);
    await page.screenshot({ path: resolve(OUT, "25-sakra-nach-signatur.png") });
  }
  // ---- la Checkliste et la Kontrolle : le meme ecran, le meme lecteur, le meme pad
  for (const [i, name] of [[1, "checkliste"], [2, "kontrolle"]]) {
    await page.goto(BASE + "/?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 90000 });
    await warte(1500);
    await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
    await warte(800);
    const ok = await page.evaluate((i) => { const l = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-dokument"]')]; const b = l[i] && l[i].querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); if (!b) return false; b.click(); return l[i].getAttribute("data-vorlage"); }, i);
    sag(name + " geoeffnet: " + ok);
    await warte(3500);
    const an = await page.$$eval("[data-anker]", (a) => [...new Set(a.map((e) => e.getAttribute("data-anker")))].filter((x) => /unterschrift-(lesen|oeffnen)|pdf-ansicht|stand/.test(x)));
    sag(name + " ancres: " + an.join(","));
    await page.screenshot({ path: resolve(OUT, `3${i}-sakra-${name}-dokument.png`) });
    sag(name + " lesen: " + await klick("dokument.unterschrift-lesen"));
    await warte(2500);
    sag(name + " lecteur: " + await page.evaluate(() => { const v = document.querySelector('[data-anker="dokument.leser"]'); return v ? "seiten=" + v.dataset.seiten + " zoom=" + v.dataset.zoom + " feld=" + !!document.querySelector('[data-anker="dokument.leser-feld"]') : "absent"; }));
    await page.screenshot({ path: resolve(OUT, `3${i}-sakra-${name}-leser.png`) });
    sag(name + " vom Leser unterschreiben: " + await klick("dokument.leser-unterschreiben"));
    await warte(1200);
    const pad2 = await page.$(".signatur-pad");
    sag(name + " pad: " + !!pad2);
    if (pad2) {
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const p = document.querySelector(".signatur-pad"); if (p) p.scrollIntoView({ block: "center", behavior: "instant" }); });
      await warte(1200);
      const r = await pad2.boundingBox();
      sag(name + " pad box: " + JSON.stringify(r));
      await page.touchscreen.touchStart(r.x + 20, r.y + r.height * 0.6);
      for (let k = 1; k <= 20; k++) await page.touchscreen.touchMove(r.x + 20 + (r.width - 40) * k / 20, r.y + r.height * (0.6 + 0.25 * Math.sin(k / 2)));
      await page.touchscreen.touchEnd();
      await warte(400);
      await page.screenshot({ path: resolve(OUT, `3${i}-sakra-${name}-pad.png`) });
      sag(name + " speichern: " + await klick("dokument.unterschrift-speichern"));
      await warte(3000);
      sag(name + " zone nach der Signatur: " + await page.evaluate(() => { const z = document.querySelector('[data-anker="dokument.unterschriften"]'); return z ? z.innerText.replace(/\s+/g, " ").slice(0, 200) : "absent"; }));
      await page.screenshot({ path: resolve(OUT, `3${i}-sakra-${name}-nach.png`) });
    }
  }
} catch (e) { sag("ERREUR " + (e && e.stack || e)); }
writeFileSync(resolve(OUT, "dispo507.log"), log.join("\n"));
await browser.close();
