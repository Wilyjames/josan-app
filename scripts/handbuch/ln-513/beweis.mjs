// Preuve 513 au navigateur, 390 x 844 tactile : le chemin du Bauüberwacher,
// compte des taps et des écrans entre « document ouvert » et « signature
// enregistrée ». Avant (vorher) : le mode client explicite ; après (nachher) :
// un geste, le trait, Fertig. Paysage mesuré aussi (844 x 390).
// Usage : node scripts/handbuch/ln-513/beweis.mjs <vorher|nachher> [port]
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
const ETAPE = process.argv[2] || "nachher";
const BASE = "http://127.0.0.1:" + (process.argv[3] || "5278");
const OUT = resolve("docs/AUTOPILOT/LN-513/" + ETAPE);
mkdirSync(OUT, { recursive: true });
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions"] });
const page = await browser.newPage();
const log = []; const sag = (s) => { console.log(s); log.push(s); };
const konsole = []; page.on("console", (m) => { const t = m.text(); if (m.type() === "error" || /Error|Fehler/i.test(t)) konsole.push(m.type() + " " + t.slice(0, 300)); });
page.on("pageerror", (e) => konsole.push("pageerror " + String(e).slice(0, 300)));
let taps = 0; const schirme = [];
const schirm = (n) => { if (schirme[schirme.length - 1] !== n) schirme.push(n); };
/** Un tap sur une ancre : compté. */
const tap = async (anker, was) => {
  const r = await page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); if (!b) return "fehlt"; if (b.disabled) return "disabled"; b.click(); return "ok"; }, anker);
  taps++; sag(`tap ${taps} · ${was} (${anker}) : ${r}`); return r;
};
const foto = (n) => page.screenshot({ path: resolve(OUT, n + ".png") });
const text = (anker, max = 300) => page.evaluate((a, m) => { const z = document.querySelector(`[data-anker="${a}"]`); return z ? z.innerText.replace(/\s+/g, " ").slice(0, m) : "absent"; }, anker, max);
const PORTRAIT = { viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" };
const QUER = { ...PORTRAIT, viewport: { ...PORTRAIT.viewport, width: 844, height: 390 } };
const strich = async () => {
  const pad = await page.$(".signatur-pad");
  if (!pad) { sag("pad: absent"); return false; }
  await page.evaluate(() => { const p = document.querySelector(".signatur-pad"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "center", behavior: "instant" }); });
  await warte(600);
  const r = await pad.boundingBox();
  await page.touchscreen.touchStart(r.x + 20, r.y + r.height * 0.6);
  for (let i = 1; i <= 20; i++) await page.touchscreen.touchMove(r.x + 20 + (r.width - 40) * i / 20, r.y + r.height * (0.6 + 0.25 * Math.sin(i / 2)));
  await page.touchscreen.touchEnd();
  taps++; sag(`tap ${taps} · le trait au doigt sur le pad`);
  await warte(400);
  return true;
};
const oeffnen = async () => {
  await page.goto(BASE + "/?dev=ma&mid=arvid-brachfeld", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-dokument"]', { timeout: 90000 });
  await warte(10000);
  await page.waitForSelector('[data-anker="sakra-mappe-zu-dokument"]', { timeout: 90000 });
  await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
  await warte(800);
  const zu = await page.$$eval('[data-anker="sakra-mappe-zu-dokument"]', (a) => a.map((e) => e.getAttribute("data-vorlage") + " | " + e.textContent.replace(/\s+/g, " ").slice(0, 60)));
  sag("Zur Unterschrift: " + JSON.stringify(zu));
  const ok = await page.evaluate(() => {
    const e = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-dokument"]')].find((x) => /^LNW-/.test(x.getAttribute("data-vorlage") || ""));
    if (!e) return false;
    const b = e.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]'); if (!b) return "ohne Knopf";
    b.click(); return e.getAttribute("data-vorlage");
  });
  sag("Leistungsnachweis geoeffnet: " + ok);
  await page.waitForSelector('[data-anker="dokument.pdf-ansicht"]', { timeout: 45000 }).catch(() => sag("pdf-ansicht: nicht gemalt (45 s)"));
  await warte(1500);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  schirm("Dokument (Sakra)");
};
try {
  await page.emulate(PORTRAIT);
  await oeffnen();
  await foto("10-dokument-kopf");
  sag("kopf: " + await text("dokument.pdf-ansicht", 400));
  if (ETAPE === "vorher") {
    // ---- le chemin d'aujourd'hui : zone en bas, mode client, nom, pad, confirmation, sortie
    await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.unterschriften"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
    await warte(400);
    sag("il faut descendre jusqu'à la section Unterschriften : scrollY=" + await page.evaluate(() => Math.round(window.scrollY)));
    await foto("11-unterschriften-unten");
    await tap("dokument.kundenmodus-oeffnen", "Bauüberwacher unterschreiben lassen (dans la zone, en bas)");
    await warte(1200);
    schirm("Kundenmodus");
    await foto("12-kundenmodus");
    sag("kundenmodus: " + await text("kundenmodus.kopf"));
    const feld = await page.$('[data-anker="kundenmodus.kundenname"]');
    if (feld) { await feld.tap(); taps++; sag(`tap ${taps} · le champ du nom (vide, à taper au clavier)`); await page.keyboard.type("HERR KELLER"); }
    await tap("kundenmodus.unterschreiben", "Unterschreiben (la décision)");
    await warte(1500);
    schirm("Kundenmodus · pad");
    await foto("13-kundenmodus-pad");
    await strich();
    await foto("14-pad-gezeichnet");
    await tap("kundenmodus.bestaetigen", "Unterschrift bestätigen");
    await warte(3000);
    schirm("Kundenmodus · fertig");
    sag("fertig: " + await text("kundenmodus.fertig"));
    await foto("15-fertig");
    await tap("kundenmodus.rueckgabe", "Gerät an den Sakra zurückgeben");
    await warte(800);
    schirm("Kundenmodus · Ausgang (Passwort)");
    await foto("16-ausgang-passwort");
    const pw = await page.$('[data-anker="kundenmodus.passwort"]');
    if (pw) { await pw.tap(); taps++; sag(`tap ${taps} · le champ du mot de passe du Sakra (clavier)`); }
    sag("puis « Entsperren » (tap " + (taps + 1) + ") : le mot de passe du Sakra, que la démo ne vérifie pas ici");
    taps++;
    schirm("Dokument (Sakra)");
  } else {
    // ---- le paysage d'abord (la zone n'est pas encore signée)
    await page.emulate(QUER);
    await warte(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    const q = await tap("dokument.pdf-ansicht.bauueberwacher", "Bauüberwacher unterschreiben lassen (paysage)");
    taps--;
    await warte(2500);
    sag("paysage · lecteur: " + await page.evaluate(() => { const v = document.querySelector('[data-anker="dokument.leser"]'); const p = document.querySelector('[data-anker="dokument.leser-pad"]'); const f = document.querySelector('[data-anker="dokument.leser-flaeche"]'); const r = p && p.getBoundingClientRect(); const g = f && f.getBoundingClientRect(); return v ? `seiten=${v.dataset.seiten} pad=${!!p} pad@${r ? Math.round(r.left) + "," + Math.round(r.top) + " " + Math.round(r.width) + "x" + Math.round(r.height) : "-"} flaeche@${g ? Math.round(g.left) + "," + Math.round(g.top) + " " + Math.round(g.width) + "x" + Math.round(g.height) : "-"}` : "absent"; }));
    await foto("19-quer-leser-pad");
    if (q === "ok") { await page.evaluate(() => { const b = document.querySelector('[data-anker="dokument.leser-schliessen"]'); if (b) b.click(); }); await warte(800); }
    await page.emulate(PORTRAIT);
    await warte(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    await foto("20-dokument-kopf-portrait");
    sag("bouton visible sans défiler : " + await page.evaluate(() => { const b = document.querySelector('[data-anker="dokument.pdf-ansicht.bauueberwacher"]'); if (!b) return "absent"; const r = b.getBoundingClientRect(); return `y=${Math.round(r.top)} h=${Math.round(r.height)} innerHeight=${window.innerHeight} scrollY=${Math.round(window.scrollY)}`; }));
    await tap("dokument.pdf-ansicht.bauueberwacher", "Bauüberwacher unterschreiben lassen (en haut)");
    await warte(2500);
    schirm("Leser + Pad (Bauüberwacher)");
    sag("lecteur: " + await page.evaluate(() => { const v = document.querySelector('[data-anker="dokument.leser"]'); return v ? "seiten=" + v.dataset.seiten + " feld=" + !!document.querySelector('[data-anker="dokument.leser-feld"]') + " pad=" + !!document.querySelector('[data-anker="dokument.leser-pad"]') : "absent"; }));
    sag("nom pré-rempli: " + await page.evaluate(() => { const i = document.querySelector('[data-anker="dokument.kunde-name"]'); return i ? JSON.stringify(i.value) : "absent"; }));
    sag("sakra caché: " + await page.evaluate(() => { const m = document.querySelector('[data-anker="ma-dokument"]'); return m ? "kundenmodus=" + m.getAttribute("data-kundenmodus") + " aria-hidden=" + m.getAttribute("aria-hidden") : "absent"; }));
    sag("verrou localStorage: " + await page.evaluate(() => Object.keys(localStorage).filter((k) => /kunden/i.test(k)).map((k) => k + "=" + localStorage.getItem(k).slice(0, 80)).join(" ")));
    await foto("21-leser-pad-offen");
    await strich();
    await foto("22-pad-gezeichnet");
    sag("fertig disabled? " + await page.evaluate(() => { const b = document.querySelector('[data-anker="dokument.kunde-fertig"]'); return b ? b.disabled + " · " + b.title : "absent"; }));
    await tap("dokument.kunde-fertig", "Fertig");
    await warte(3500);
    schirm("Dokument (Sakra)");
    sag("lecteur fermé: " + await page.evaluate(() => !document.querySelector('[data-anker="dokument.leser"]')));
    sag("verrou après Fertig: " + await page.evaluate(() => Object.keys(localStorage).filter((k) => /kunden/i.test(k)).join(",") || "aucun"));
    sag("toasts: " + await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"], .toast, [role=status], [role=alert]')].map((e) => e.textContent.replace(/\s+/g, " ").slice(0, 160)).filter(Boolean).join(" || ")));
    sag("bouton après: " + await text("dokument.pdf-ansicht.bauueberwacher-grund", 300));
    await foto("23-zurueck-beim-sakra");
    await page.evaluate(() => { const k = document.querySelector('[data-anker="dokument.unterschriften"]'); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
    await warte(400);
    sag("zones: " + await text("dokument.unterschriften", 500));
    await foto("24-zonen-nach-signatur");
    await page.evaluate(() => { const k = document.querySelector(".dka-pdf-seite"); if (k) k.scrollIntoView({ block: "start", behavior: "instant" }); });
    await warte(1500);
    await foto("25-formular-mit-strich");
    await page.evaluate(() => window.scrollTo(0, 0));
    await warte(300);
    await tap("dokument.pdf-ansicht.bauueberwacher", "second clic : le motif attendu (déjà signée)");
    taps--;
    await warte(800);
    sag("motif du second clic: " + await text("dokument.pdf-ansicht.bauueberwacher-grund", 300));
    await foto("26-zweiter-klick-motiv");
  }
  sag(`TAPS ${ETAPE}: ${taps} · ÉCRANS: ${schirme.length} (${schirme.join(" → ")})`);
  sag("console: " + JSON.stringify(konsole.slice(0, 20)));
} catch (e) { sag("ERREUR " + (e && e.stack || e)); }
writeFileSync(resolve(OUT, "beweis.log"), log.join("\n") + "\n");
await browser.close();
