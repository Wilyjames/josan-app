#!/usr/bin/env node
// ============================================================
//  r363.6 · K1-MA-PREMIUM — DER PLAN DES MITARBEITERS AM ECHTEN BILDSCHIRM.
//
//  Nur localhost, nur der Vite-Entwicklungsserver (`?dev=ma` : hinter
//  `import.meta.env.DEV` verriegelt, lib/dev-harnisch.js). Demodaten der App
//  (erfundene Namen), keine Anmeldung, kein Staging, keine Prod. Uhr der
//  Seite : Freitag der KW 44, 06:40 (die Demo-Woche hat heute eine Schicht
//  mit Treffpunkt, eine geänderte und eine unbestätigte Schicht und freie
//  Tage) ; eine Demo-Unterkunft für heute wird in den Demo-Speicher gelegt.
//
//  Für den Reiter « plan » (/ma/plan), bei 390×844 und 1440×900, hell und
//  dunkel, misst die Bank :
//    ① querscroll : die Seite rollt in der Breite ;
//    ② ausbruch   : ein Knopf / Link / eine Karte des Plans ragt aus dem
//                   Bildschirm oder aus seiner Karte (.next-card, .mcard) ;
//    ③ ziel       : ein Knopf oder Link des Plans (Treffpunkt-Karte, Route,
//                   Ansprechpartner, Anwesenheit, Wecker, Push) ist < 44 px hoch ;
//    ④ route      : die Heldenkarte zeigt zum Treffpunkt keinen Knopf ;
//    ⑤ akzent     : der Status einer Tageskarte ist ein Rahmen > 1,5 px, oder
//                   die Heldenkarte von heute trägt das Rot der Palette als
//                   Fläche (grober Block statt feinem Akzent) ;
//    ⑥ bewegung   : ohne Wunsch nach Ruhe blenden Heldenkarte und Tage nicht
//                   ein, oder « HEUTE » pulsiert nicht ; das Aufleuchten der
//                   heutigen Karte (mcard-flash) animiert etwas anderes als
//                   transform / opacity ;
//    ⑦ ruhe       : unter prefers-reduced-motion: reduce läuft noch eine
//                   Animation (Heldenkarte, Tage, Puls, Aufleuchten) ;
//    ⑧ kontrast   : Text der Heldenkarte, der Uhrzeit-Pille, der freien Tage
//                   oder des HEUTE-Chips unter 4,5:1 gegen seinen Grund.
//  Δ2 (K1, 31.10. 11:30Z) :
//    ⑨ raster     : in der heutigen Tageskarte liegen die Antwortknöpfe der
//                   Bestätigung nicht auf EINER Zeile in gleicher Höhe ; die drei
//                   Anwesenheitsknöpfe nicht auf einer Zeile in gleicher Breite ;
//                   « Route » steht nicht in der Treffpunkt-Zeile ; SAP-Nr. und
//                   Share-ID belegen zwei Zeilen ;
//    ⑩ countdown  : der Countdown der Heldenkarte rutscht unter den Kicker ;
//    ⑪ ueberdeckt : die Hinweisleiste (.cbar-hint) liegt unter dem J-Knopf ;
//    ⑫ punkt      : der Statuspunkt vor « HEUTE » ist grau (Buntheit < 60),
//                   pulsiert nicht oder verblasst im Puls unter 60 % Deckkraft.
//  Δ3 (K1, 31.10. 12:10Z), auf jeder Tageskarte mit Bestätigungsreihe :
//    ⑬ segment    : das gewählte Segment (Status) hebt sich mit Rand oder Fläche
//                   nicht ≥ 3:1 von der Reihe ab ;
//    ⑭ fokus      : ein Knopf der Reihe hat mit Tastatur-Fokus keine Outline
//                   ≥ 2 px mit ≥ 3:1 gegen den Reihengrund ;
//    ⑮ tabfolge   : die Tab-Folge der Knöpfe ist nicht die sichtbare (links → rechts) ;
//    ⑯ leerband   : eine Aktionszeile (.mc-actions) ohne Inhalt ist sichtbar ;
//    ⑰ einzeilig  : « Noch unsicher » bricht ab 390 px um.
//
//    node scripts/r363/ma-start-premium-bank.mjs [--basis http://127.0.0.1:5287] [--port 5196] [--aus <dir>] [--nur 390-hell,…]
//  --basis : einen schon laufenden Vite benutzen (sonst startet die Bank einen).
//  Ausgang 0 = grün, 1 = rot, 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { chromium } from "../lib/playwright-garde.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const PORT = Number(arg("port", 5196));
const BASIS = arg("basis", `http://127.0.0.1:${PORT}`).replace(/\/$/, "");
const AUS = arg("aus", "");
const UHR = new Date(arg("uhr", "2026-10-30T06:40:00+01:00"));
const MID = arg("mid", "fabian-nack");
const NUR = (arg("nur", "") || "").split(",").filter(Boolean);   // z. B. --nur 390-hell,1440-dunkel
const CHROME = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASIS)) { console.error("NUR localhost: " + BASIS); process.exit(2); }

const LAEUFE = [[390, 844, "hell"], [390, 844, "dunkel"], [1440, 900, "hell"], [1440, 900, "dunkel"]];

/** Die Messung im Browser (ohne Wunsch nach Ruhe). */
function messen() {
  const W = document.documentElement.clientWidth;
  const r = { querscroll: [], ausbruch: [], ziel: [], route: [], akzent: [], bewegung: [], kontrast: [], raster: [], countdown: [], ueberdeckt: [], punkt: [], segment: [], fokus: [], tabfolge: [], leerband: [], einzeilig: [] };
  const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.querscroll.push(`${sw} px`);
  const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.display !== "none" && s.visibility !== "hidden"; };
  const nm = (e) => e.tagName.toLowerCase() + "." + String(e.className || "").trim().split(/\s+/).slice(0, 2).join(".") + " «" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 26) + "»";
  const plan = [...document.querySelectorAll(".maapp .next-card, .maapp .wecker-row, .maapp .frei-strip, .maapp .mdays")];
  const ziele = plan.flatMap((p) => [...p.querySelectorAll("button, a")]).filter(vis);
  // ② Ausbruch
  for (const e of [...ziele, ...document.querySelectorAll(".maapp .mcard, .maapp .next-card")].filter(vis)) {
    const b = e.getBoundingClientRect();
    if (b.left < -1 || b.right > W + 1) { r.ausbruch.push(`${nm(e)} ⊄ Bildschirm (${Math.round(b.left)}–${Math.round(b.right)} / ${W})`); continue; }
    const k = e.parentElement && e.parentElement.closest(".mcard, .next-card");
    if (k) { const q = k.getBoundingClientRect(); if (b.left < q.left - 1 || b.right > q.right + 1) r.ausbruch.push(`${nm(e)} ⊄ ${nm(k).slice(0, 30)}`); }
  }
  // ③ Daumenziele
  const ZIEL = ".next-card .tp-link, .mcard .tp-link, .mc-actions > .linkbtn, .mcard .anw, .btn-ics, .btn-notif";
  for (const e of document.querySelectorAll(ZIEL)) { if (!vis(e)) continue; const h = e.getBoundingClientRect().height; if (h < 43.5) r.ziel.push(`${nm(e)} ${Math.round(h)} px`); }
  // ④ Route in der Heldenkarte
  const held = document.querySelector(".maapp .next-card");
  if (!held) r.route.push("keine Heldenkarte (.next-card)");
  else if (held.querySelector(".tp-zeile") && !held.querySelector(".tp-zeile a[href]")) r.route.push("Treffpunkt ohne Knopf (Karte/Route)");
  // ⑤ feine Akzente
  for (const k of document.querySelectorAll(".maapp .mcard")) { const bl = parseFloat(getComputedStyle(k).borderLeftWidth); if (bl > 1.5) { r.akzent.push(`${k.id} : Rahmen links ${bl} px`); break; } }
  if (held && held.matches(".today, .d1")) { const s = getComputedStyle(held); if (/rgb\(162, 51, 47\)|rgb\(122, 26, 26\)/.test(s.backgroundImage + s.backgroundColor)) r.akzent.push("Heldenkarte : rote Fläche"); }
  // ⑥ Bewegung
  const anim = (e, p) => e ? getComputedStyle(e, p).animationName : "none";
  if (anim(held) === "none") r.bewegung.push("Heldenkarte blendet nicht ein");
  const tag = document.querySelector(".maapp .mdays > .mday");
  if (anim(tag) === "none") r.bewegung.push("Tage blenden nicht ein");
  const heute = document.querySelector(".maapp .today-dot");
  if (heute && anim(heute, "::before") === "none") r.bewegung.push("HEUTE pulsiert nicht");
  const keyframes = {};
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const ru of rules) if (ru.type === CSSRule.KEYFRAMES_RULE) keyframes[ru.name] = ru; }
  const karte = document.querySelector(".maapp .mcard");
  if (karte) {
    karte.classList.add("mcard-flash");
    for (const p of [null, "::after"]) {
      for (const n of anim(karte, p).split(",").map((x) => x.trim()).filter((x) => x && x !== "none")) {
        const kf = keyframes[n]; if (!kf) continue;
        for (const f of kf.cssRules) for (let i = 0; i < f.style.length; i++) { const prop = f.style[i]; if (!/^(transform|opacity|animation-timing-function|translate|scale)$/.test(prop)) r.bewegung.push(`Aufleuchten ${n} animiert ${prop}`); }
      }
    }
    karte.classList.remove("mcard-flash");
  }
  r.bewegung = [...new Set(r.bewegung)];
  // ⑧ Kontrast
  const rgb = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const kr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const misch = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
  // Der Grund : der erste deckende Grund nach oben ; ein Verlauf zählt mit seiner mittleren Farbe.
  const grund = (e) => {
    const schichten = [];
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      const bi = s.backgroundImage; if (bi && bi !== "none") { const cs = [...bi.matchAll(/rgba?\([^)]+\)/g)].map((m) => rgb(m[0])); if (cs.length) { schichten.push(cs[Math.floor(cs.length / 2)]); if (cs[Math.floor(cs.length / 2)].a >= 1) break; } }
      const c = rgb(s.backgroundColor); if (c && c.a > 0) { schichten.push(c); if (c.a >= 1) break; }
    }
    let u = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = schichten.length - 1; i >= 0; i--) u = misch(schichten[i], u);
    return u;
  };
  for (const sel of [".next-card .next-kick", ".next-card .next-count", ".next-card .next-main b", ".next-card .next-main span", ".next-card .tp-zeile", ".next-card .tp-link", ".mc-time", ".frei-strip .fs-day", ".today-dot", ".mc-t b"]) {
    const e = document.querySelector(".maapp " + sel); if (!e || !vis(e)) continue;
    const f = rgb(getComputedStyle(e).color); const g = grund(e);
    const k = kr(misch(f, g), g); if (k < 4.5) r.kontrast.push(`${sel} ${k.toFixed(2)}:1`);
  }
  // ⑨ das Raster der heutigen Karte
  const gleich = (a, b, tol = 2) => Math.abs(a - b) <= tol;
  const heuteKarte = document.querySelector(".maapp .mday.today .mcard");
  if (heuteKarte) {
    const knoepfe = [...heuteKarte.querySelectorAll(".bst-row > button")].filter(vis).map((e) => e.getBoundingClientRect());
    if (knoepfe.length > 1 && !knoepfe.every((b) => gleich(b.top, knoepfe[0].top) && gleich(b.height, knoepfe[0].height))) r.raster.push(`Bestätigung : ${knoepfe.length} Knöpfe nicht auf einer Zeile (${knoepfe.map((b) => Math.round(b.top) + "/" + Math.round(b.width)).join(" ")})`);
    const anw = [...heuteKarte.querySelectorAll(".anw-btns > button.anw")].filter(vis).map((e) => e.getBoundingClientRect());
    if (anw.length === 3 && !anw.every((b) => gleich(b.top, anw[0].top) && gleich(b.width, anw[0].width))) r.raster.push(`Anwesenheit : nicht eine 3er-Zeile (${anw.map((b) => Math.round(b.top) + "/" + Math.round(b.width)).join(" ")})`);
    const tp = heuteKarte.querySelector(".tp-zeile");
    if (tp && !tp.querySelector("a[href]")) r.raster.push("Route nicht in der Treffpunkt-Zeile");
    if (tp) { const a = tp.querySelector("a[href]"); if (a && !(a.getBoundingClientRect().top < tp.getBoundingClientRect().top + 20)) r.raster.push("Route unter dem Treffpunkt statt daneben"); }
    const sap = heuteKarte.querySelector('[data-anker="ma-schicht-sap"]'), share = heuteKarte.querySelector('[data-anker="ma-schicht-share"]');
    if (sap && share && !gleich(sap.getBoundingClientRect().top, share.getBoundingClientRect().top, 4)) r.raster.push("SAP-Nr. und Share-ID auf zwei Zeilen");
  }
  // ⑩ Countdown neben dem Kicker
  const kick = document.querySelector(".maapp .next-card .next-kick"), cnt = document.querySelector(".maapp .next-card .next-count");
  if (kick && cnt && vis(cnt)) { const a = kick.getBoundingClientRect(), b = cnt.getBoundingClientRect(); if (b.top >= a.bottom - 2) r.countdown.push(`Countdown unter dem Kicker (${Math.round(b.top)} ≥ ${Math.round(a.bottom)})`); }
  // ⑪ Hinweisleiste und J-Knopf
  const hint = [...document.querySelectorAll(".maapp .cbar-hint, .maapp .cbar .cbtn")].find(vis), jk = [...document.querySelectorAll(".jd-knopf")].find(vis);
  if (hint && jk) { const a = hint.getBoundingClientRect(), b = jk.getBoundingClientRect(); if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) r.ueberdeckt.push(`${nm(hint).slice(0, 40)} ∩ J-Knopf`); }
  // ⑫ der Statuspunkt
  if (held && held.matches(".today")) {
    const ps = getComputedStyle(kick, "::before"); const c = rgb(ps.backgroundColor);
    if (!c || ps.content === "none") r.punkt.push("kein Statuspunkt");
    else {
      const bunt = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
      if (bunt < 60 || c.a < 0.9) r.punkt.push(`Punkt grau (${ps.backgroundColor})`);
      if (ps.animationName === "none") r.punkt.push("Punkt pulsiert nicht");
      const kf = keyframes[ps.animationName];
      if (kf) for (const f of kf.cssRules) { const o = f.style.opacity; if (o !== "" && Number(o) < 0.6) { r.punkt.push(`Puls verblasst auf ${o}`); break; } }
    }
  }
  // ⑬–⑰ die Bestätigungsreihen
  const gesehen = new Set();
  for (const reihe of document.querySelectorAll(".maapp .mcard .bst-row")) {
    if (!vis(reihe)) continue;
    const id = reihe.closest(".mcard").id; const g = grund(reihe);
    const pill = reihe.querySelector(":scope > .bst-pill:not(.orange)");
    const knoepfe = [...reihe.querySelectorAll(":scope > button")].filter(vis);
    if (pill && vis(pill) && !reihe.querySelector(":scope > .bst-ok")) {
      const ps = getComputedStyle(pill);
      const rand = parseFloat(ps.borderTopWidth) >= 1 && rgb(ps.borderTopColor) && rgb(ps.borderTopColor).a > 0.5 ? kr(misch(rgb(ps.borderTopColor), g), g) : 0;
      const flaeche = kr(grund(pill), g);
      if (Math.max(rand, flaeche) < 3 && !gesehen.has("s")) { gesehen.add("s"); r.segment.push(`${id} : Rand ${rand.toFixed(2)}:1, Fläche ${flaeche.toFixed(2)}:1`); }
    }
    for (const b of knoepfe) {
      if (b.disabled) continue;
      b.focus(); const fs = getComputedStyle(b); const oc = rgb(fs.outlineColor);
      const k = fs.outlineStyle === "none" || !oc ? 0 : kr(misch(oc, g), g);
      if ((parseFloat(fs.outlineWidth) < 2 || k < 3) && !gesehen.has("f" + b.className)) { gesehen.add("f" + b.className); r.fokus.push(`${id} ${b.className} : ${fs.outlineStyle} ${fs.outlineWidth} ${k.toFixed(2)}:1`); }
      b.blur();
    }
    const zeile = knoepfe;
    const sichtbar = [...zeile].sort((a, b) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return Math.abs(x.top - y.top) > 4 ? x.top - y.top : x.left - y.left; });
    if (sichtbar.some((b, i) => b !== zeile[i]) && !gesehen.has("t")) { gesehen.add("t"); r.tabfolge.push(`${id} : Tab ${zeile.map((b) => b.className).join(",")} ≠ sichtbar ${sichtbar.map((b) => b.className).join(",")}`); }
    const spaet = reihe.querySelector(":scope > .bst-later");
    if (W >= 390 && spaet && vis(spaet) && !gesehen.has("e")) {
      const tn = [...spaet.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      const rg = document.createRange(); rg.selectNodeContents(spaet);
      const tops = new Set([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4)));
      if (tn.length && tops.size > 1) { gesehen.add("e"); r.einzeilig.push(`${id} : « Noch unsicher » auf ${tops.size} Zeilen`); }
    }
  }
  for (const a of document.querySelectorAll(".maapp .mcard .mc-actions")) if (vis(a) && !a.children.length) { r.leerband.push(`${a.closest(".mcard").id} : leere Aktionszeile`); }
  return r;
}

/** Unter prefers-reduced-motion: reduce darf nichts laufen. */
function ruhe() {
  const r = [];
  const an = (e, p) => { if (!e) return false; const s = getComputedStyle(e, p); return s.animationName !== "none" && parseFloat(s.animationDuration) > 0.01; };
  const held = document.querySelector(".maapp .next-card"); if (an(held)) r.push("Heldenkarte animiert");
  const tag = document.querySelector(".maapp .mdays > .mday"); if (an(tag)) r.push("Tag animiert");
  const heute = document.querySelector(".maapp .today-dot"); if (an(heute, "::before")) r.push("HEUTE-Puls läuft");
  const kick = document.querySelector(".maapp .next-card.today .next-kick"); if (an(kick, "::before")) r.push("Statuspunkt pulsiert");
  const karte = document.querySelector(".maapp .mcard");
  if (karte) { karte.classList.add("mcard-flash"); if (an(karte) || an(karte, "::after")) r.push("Aufleuchten animiert"); karte.classList.remove("mcard-flash"); }
  return r;
}

let server = null;
const stop = () => { if (server && !server.killed) { try { server.kill("SIGTERM"); } catch { /* weg */ } } };
process.on("exit", stop);
async function warte(url, ms = 120000) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) { try { const x = await fetch(url, { redirect: "manual" }); if (x.status < 500) return true; } catch { /* noch nicht */ } await new Promise((res) => setTimeout(res, 500)); }
  return false;
}

// Die Maschine ist geteilt : ein abgestürzter Tab (Speicher) wird einmal neu geöffnet, nie als Befund gezählt.
async function oeffne(browser, w, h, theme, reduce) {
  try { return await oeffne1(browser, w, h, theme, reduce); }
  catch (e) { console.error(`(neu geöffnet nach : ${String(e && e.message || e).split("\n")[0]})`); return oeffne1(browser, w, h, theme, reduce); }
}
async function oeffne1(browser, w, h, theme, reduce) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", timezoneId: "Europe/Berlin", hasTouch: w < 600, isMobile: w < 600, reducedMotion: reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.on("crash", () => ctx.close().catch(() => {}));
  await page.clock.install({ time: UHR });
  await page.goto(`${BASIS}/ma/plan?dev=ma&mid=${MID}`, { waitUntil: "domcontentloaded" });
  const spaeter = page.getByText("Später einrichten", { exact: false }).first();
  await spaeter.waitFor({ timeout: 180000 }).catch(() => {});
  if (await spaeter.isVisible().catch(() => false)) { await spaeter.click(); await page.waitForTimeout(1200); }
  await page.locator(".maapp .mdays .mcard").first().waitFor({ timeout: 180000 });
  await page.evaluate(async (mid) => {
    const s = await import("/src/lib/storage.js"); const q = await import("/src/data/queryClient.js");
    await s.sSet("state:unterkunft", { unterkuenfte: [{ id: "demo-uk-1", name: "Pension am Rebenhang", adresse: "Weinstraße 12, Neustadt", kontakt: "", belegungen: [{ id: "demo-b-1", maId: mid, name: "", von: "2026-10-30", bis: "2026-10-31" }] }] });
    q.queryClient.invalidateQueries({ queryKey: ["unterkunft"] });
  }, MID).catch(() => {});
  if (theme === "dunkel") await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForTimeout(1500);
  return page;
}

async function lauf() {
  if (!process.argv.includes("--basis")) {
    console.error(`vite dev → ${BASIS}`);
    server = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, TZ: "Europe/Berlin" } });
    if (!await warte(BASIS + "/")) { console.error("Vite antwortet nicht."); return 2; }
  }
  if (AUS) fs.mkdirSync(AUS, { recursive: true });
  let rot = 0;
  // Ein Browser je Lauf : auf der geteilten Maschine wächst ein langer Browser bis zum Absturz.
  for (const [w, h, theme] of LAEUFE) {
    if (NUR.length && !NUR.includes(`${w}-${theme}`)) continue;
    const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
    try {
      const page = await oeffne(browser, w, h, theme, false);
      await page.keyboard.press("Shift");   // Tastatur-Modalität : :focus-visible gilt für den Fokus der Messung
      const m = await page.evaluate(messen);
      if (AUS) await page.screenshot({ path: path.join(AUS, `ma-plan-${w}-${theme}.png`), fullPage: true });
      await page.context().close();
      const pr = await oeffne(browser, w, h, theme, true);
      m.ruhe = await pr.evaluate(ruhe);
      await pr.context().close();
      const n = Object.values(m).reduce((s, l) => s + l.length, 0); rot += n;
      console.log(`${n ? "ROT " : "GRÜN"} ma-plan ${w} ${theme} — ${Object.entries(m).map(([k, l]) => `${k}=${l.length}`).join(" ")}`);
      for (const [k, l] of Object.entries(m)) for (const x of l.slice(0, 6)) console.log(`     ${k}: ${x}`);
    } finally { await browser.close().catch(() => {}); }
  }
  console.log(rot ? `ROT : ${rot} Befunde` : "GRÜN : keine Befunde");
  return rot ? 1 : 0;
}

lauf().then((c) => { stop(); process.exit(c); }, (e) => { console.error(e && e.stack || e); stop(); process.exit(2); });
