#!/usr/bin/env node
// ============================================================
//  r363.6 · K1-PLAN-SCHIRM-2 — DER WOCHENPLAN AM ECHTEN BILDSCHIRM.
//
//  Auftrag des Inhabers, 31.10. ~08:37Z : am Telefon bequem planen, am
//  Rechner premium. Nur localhost, nur der Vite-Entwicklungsserver
//  (`/plan?dev=dispo`, hinter `import.meta.env.DEV` verriegelt), Demodaten
//  der App, keine Anmeldung, kein Staging, keine Prod.
//
//  Telefon (390×844 und 430×932, Touch) — gemessen im DOM :
//    T1 querscroll   : die Seite rollt in der Breite ;
//    T2 kopf         : Menü, Titel und Werkzeuge des Kopfs stehen nicht in
//                      EINER Zeile (Mitten > 8 px auseinander) ;
//    T3 quer         : der Plan rollt quer in seinem Kasten (Wischen in einer
//                      senkrecht rollenden Seite) — in der Standardansicht ;
//    T4 ziel         : ein sichtbarer Knopf im Wochenplan ist kleiner als
//                      44 × 44 px ;
//    T5 knopf        : ein Knopf im Wochenplan ist angeschnitten (sichtbar
//                      zwischen 1 % und 98 % seiner Breite oder Höhe, durch
//                      den Bildschirm oder einen Kasten mit overflow) ;
//    T6 name         : ein Name in einer Karte ist abgeschnitten (Ellipse,
//                      oder seine Zeile ragt aus dem sichtbaren Kasten) —
//                      gemessen an einer Karte mit vier Personen und drei
//                      Zeilen Material (karteFuellen, nur im DOM) ;
//    T7 haften       : nach dem Rollen klebt die Tag-Leiste nicht unter dem
//                      Kopf ;
//    T8 aktionen     : nicht alle Aktionen der Baustelle sind erreichbar
//                      (Schicht, Früh/Spät/Nacht/24 h, hoch, runter, Soll,
//                      Zwilling, Zeile löschen, Baustelle löschen) — direkt
//                      sichtbar oder nach einem Tipp auf « ⋯ », dann ganz im
//                      Bild und ≥ 44 px ;
//    T9 leiste       : die Werkzeugleiste einer Baustelle zeigt mehr als
//                      zwei Hauptaktionen oder bricht in zwei Zeilen um ;
//                      Löschen steht direkt sichtbar in der Leiste.
//    T11 zeit        : die Uhrzeit einer Karte ist abgeschnitten (Ellipse) —
//                      gemessen an der gefüllten Karte, die dazu ein
//                      Schicht-Kürzel « F » trägt wie eine Karte rund um die Uhr ;
//    T10 planstart   : der Plan (Kopf « KW … ») beginnt erst unterhalb der
//                      ersten Bildschirmhöhe (der Planer rollt erst über
//                      Falten und Werkzeuge, bevor er planen kann).
//    T12 woche-zeit  : in der Ansicht « Woche » (die sieben Tage
//                      nebeneinander, EIN Tipp entfernt, im Gerät gemerkt)
//                      ist die Uhrzeit einer Karte abgeschnitten —
//                      « 05:00-1… », die Beschwerde des Inhabers. Gemessen
//                      an derselben gefüllten Karte wie T11, nachdem der
//                      Umschalter auf « Woche » gestellt wurde. Gemessen wird
//                      beides : die Kürzung im Element (scrollWidth) UND der
//                      Zuschnitt durch die Karte (overflow) ;
//    T13 woche-ziel  : ein Knopf der Karte ist dort kleiner als 44 × 44 px
//                      (die Daumenziele der Ansicht « Tag » dürfen in
//                      « Woche » nicht schlechter sein).
//  Rechner (1440×900) — die Leiste steht wie bisher :
//    R1 querscroll, R2 knopf (wie T5, in der Werkzeugleiste),
//    R3 direkt       : die Aktionen der Baustelle sind ohne Menü sichtbar
//                      (kein « ⋯ » am Rechner) ;
//    R4 zeit         : wie T11 — die Uhrzeit der gefüllten Karte (mit
//                      Kürzel « F ») ist abgeschnitten ;
//    R5 ueberlapp    : ein Knopf der Karte (⧉, ⟳, ×) liegt ohne Survol über
//                      der Uhrzeit oder einem Namen.
//
//    node scripts/r363/wochenplan-schirm-bank.mjs [--basis http://127.0.0.1:5231]
//         [--port 5196] [--aus <dir>] [--nur 390,430,1440]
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
const AUS = path.resolve(arg("aus", path.join(process.env.BANK_TMP || "/tmp", "wochenplan-schirm")));
const NUR = (arg("nur", "") || "").split(",").filter(Boolean);
const CHROME = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASIS)) { console.error("NUR localhost: " + BASIS); process.exit(2); }

const GROESSEN = [[390, 844, true], [430, 932, true], [1440, 900, false]].filter(([w]) => !NUR.length || NUR.includes(String(w)));
const AKTIONEN = ["wochenplan.schichten", "wochenplan.zeile-hoch", "wochenplan.zeile-runter", "wochenplan.soll", "wochenplan.zwilling", "wochenplan.zeile-loeschen", "wochenplan.baustelle-loeschen"];

/** Messungen im Browser (eine Funktion, als Text übergeben). */
function messen(telefon) {
  const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false; if (e.closest("details:not([open]) > :not(summary)")) return false; return true; };
  const txt = (e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 30);
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + (txt(e) ? ` «${txt(e)}»` : "");
  const sicht = (e) => { const r = e.getBoundingClientRect(); let L = Math.max(0, r.left), T = r.top, R = Math.min(W, r.right), B = r.bottom; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); const q = p.getBoundingClientRect(); if (s.overflowX !== "visible") { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (s.overflowY !== "visible") { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } return { w: R - L, h: B - T }; };
  const wm = document.querySelector(".wm");
  const r = { querscroll: Math.max(0, document.scrollingElement.scrollWidth - W), kopf: [], quer: [], ziel: [], knopf: [], name: [], leiste: [] };
  if (!wm) { r.kopf.push("kein .wm"); return r; }
  // Kopf
  const mb = document.querySelector(".main > .mainbar");
  if (telefon && mb) {
    const teile = [mb.querySelector(":scope > .burger"), mb.querySelector(":scope > .mainbar-t"), mb.querySelector(":scope > .mainbar-tools")].filter((e) => e && vis(e));
    const mitten = teile.map((e) => { const q = e.getBoundingClientRect(); return q.top + q.height / 2; });
    if (mitten.length >= 2 && Math.max(...mitten) - Math.min(...mitten) > 8) r.kopf.push(`Kopf in ${new Set(mitten.map((m) => Math.round(m / 20))).size} Zeilen (Mitten ${mitten.map(Math.round).join(", ")}), Höhe ${Math.round(mb.getBoundingClientRect().height)} px`);
  }
  // quer rollender Plan
  const sc = wm.querySelector(".wm-scroll");
  if (telefon && sc) { const s = getComputedStyle(sc); if (/(auto|scroll)/.test(s.overflowX) && sc.scrollWidth > sc.clientWidth + 2) r.quer.push(`.wm-scroll rollt quer : ${sc.scrollWidth} px Inhalt in ${sc.clientWidth} px`); }
  // Knöpfe im Wochenplan, die im Bild stehen
  const knoepfe = [...wm.querySelectorAll("button, summary")].filter(vis).filter((e) => { const q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < H; });
  for (const e of knoepfe) {
    const q = e.getBoundingClientRect(); const v = sicht(e);
    if (v.w <= 0 || v.h <= 0) continue;   // ganz verborgen : « weiter rechts/unten », kein Schnitt
    const inBild = q.top >= 0 && q.bottom <= H;
    if (inBild && ((v.w < q.width - 2 && v.w > q.width * 0.01) || (v.h < q.height - 2 && v.h > q.height * 0.01))) r.knopf.push(`${name(e)} : ${Math.round(v.w)}×${Math.round(v.h)} von ${Math.round(q.width)}×${Math.round(q.height)} sichtbar`);
    if (telefon && (q.width < 43.5 || q.height < 43.5) && v.w > 2 && v.h > 2) r.ziel.push(`${name(e)} : ${Math.round(q.width)}×${Math.round(q.height)} px`);
  }
  // Namen in den Karten
  for (const b of [...wm.querySelectorAll(".wm-crow b")].filter(vis)) {
    const q = b.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) continue;
    const v = sicht(b);
    if (b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).textOverflow === "ellipsis") r.name.push(`${name(b)} mit Ellipse (${b.scrollWidth} > ${b.clientWidth})`);
    else if (v.h > 0 && v.h < q.height - 2) r.name.push(`${name(b)} : ${Math.round(v.h)} von ${Math.round(q.height)} px Höhe sichtbar`);
    else if (v.w > 0 && v.w < q.width - 2) r.name.push(`${name(b)} : ${Math.round(v.w)} von ${Math.round(q.width)} px Breite sichtbar`);
  }
  // Uhrzeit der Karten
  r.zeit = [];
  for (const z of [...wm.querySelectorAll(".wm-card .wm-zeit")].filter(vis)) { const q = z.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) continue; if (z.scrollWidth > z.clientWidth + 1) r.zeit.push(`${name(z)} abgeschnitten (${z.scrollWidth} > ${z.clientWidth})`); }
  // Knöpfe der Karte über Uhrzeit oder Namen (ohne Survol)
  r.ueberlapp = [];
  const schnitt = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  for (const k of [...wm.querySelectorAll(".wm-card")].filter(vis)) {
    const q = k.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) continue;
    const kn = [...k.querySelectorAll(".wm-k1 button")].filter(vis);
    const texte = [...k.querySelectorAll(".wm-zeit, .wm-crow b, .wm-leer-t, .wm-niemand")].filter(vis);
    for (const b of kn) for (const t of texte) { const tr = document.createRange(); tr.selectNodeContents(t); const rr = tr.getBoundingClientRect(); if (schnitt(b.getBoundingClientRect(), rr.width ? rr : t.getBoundingClientRect())) r.ueberlapp.push(`${name(b)} über ${name(t)}`); }
  }
  // Werkzeugleiste (Telefon)
  if (telefon) for (const t of [...wm.querySelectorAll(".wm-linie:not(.wm-linie-neu) .wm-band-tun")].filter(vis).slice(0, 4)) {
    const sichtbar = [...t.querySelectorAll("button")].filter(vis);
    const zeilen = new Set(sichtbar.map((e) => Math.round(e.getBoundingClientRect().top / 8)));
    if (sichtbar.length > 2) r.leiste.push(`${sichtbar.length} Knöpfe sichtbar : ${sichtbar.map(txt).join(" | ")}`);
    if (zeilen.size > 1) r.leiste.push(`Leiste in ${zeilen.size} Zeilen`);
    if (sichtbar.some((e) => e.matches(".wm-zl-loeschen"))) r.leiste.push("Löschen direkt sichtbar in der Leiste");
  }
  for (const k of Object.keys(r)) if (Array.isArray(r[k])) r[k] = [...new Set(r[k])];
  return r;
}

/** T12/T13 · Messungen in der Ansicht « Woche » am Telefon (eigene Funktion,
 *  damit der Standard-Durchgang unverändert bleibt). Gemessen wird nur, was
 *  im Bild steht : die Uhrzeit jeder sichtbaren Karte und ihre Knöpfe. */
function messenWoche() {
  const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); return !(s.visibility === "hidden" || s.display === "none" || +s.opacity === 0); };
  const imBild = (e) => { const q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < H && q.right > 0 && q.left < W; };
  // Wie in messen() : was von der Zelle nach dem Zuschnitt der Vorfahren
  // (overflow) und des Bildschirms übrig bleibt. Ohne das wäre die Messung
  // blind, sobald die Uhrzeit nicht mehr kürzt, sondern AUS der Karte ragt.
  const sicht = (e) => { const r = e.getBoundingClientRect(); let L = Math.max(0, r.left), T = r.top, R = Math.min(W, r.right), B = r.bottom; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const st = getComputedStyle(p); const q = p.getBoundingClientRect(); if (st.overflowX !== "visible") { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (st.overflowY !== "visible") { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } return { w: R - L, h: B - T }; };
  const txt = (e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 30);
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + (txt(e) ? ` «${txt(e)}»` : "");
  const sc = document.querySelector(".wm .wm-scroll");
  const r = { ansicht: sc ? sc.getAttribute("data-ansicht") : null, zeit: [], ziel: [] };
  if (r.ansicht !== "woche") { r.zeit.push(`die Ansicht « Woche » steht nicht (data-ansicht=${r.ansicht})`); return r; }
  const zellen = [...document.querySelectorAll(".wm .wm-card .wm-zeit")].filter(vis).filter(imBild);
  // Schutz gegen ein stummes Grün : ohne Uhrzeit im Bild ist nichts gemessen.
  if (!zellen.length) { r.zeit.push("keine Uhrzeit einer Karte im Bild — nichts gemessen"); return r; }
  for (const z of zellen) {
    const q = z.getBoundingClientRect(); const v = sicht(z);
    if (z.scrollWidth > z.clientWidth + 1) r.zeit.push(`${name(z)} abgeschnitten (${z.scrollWidth} > ${z.clientWidth})`);
    else if (/\u2026$/.test((z.innerText || "").trim())) r.zeit.push(`${name(z)} endet auf …`);
    else if (v.w > 0 && v.w < q.width - 1) r.zeit.push(`${name(z)} ragt aus ihrem Kasten (${Math.round(v.w)} von ${Math.round(q.width)} px sichtbar)`);
    else if (v.h > 0 && v.h < q.height - 1) r.zeit.push(`${name(z)} unten beschnitten (${Math.round(v.h)} von ${Math.round(q.height)} px sichtbar)`);
  }
  for (const b of [...document.querySelectorAll(".wm .wm-card .wm-k1 button")].filter(vis).filter(imBild)) {
    const q = b.getBoundingClientRect();
    if (q.width < 43.5 || q.height < 43.5) r.ziel.push(`${name(b)} : ${Math.round(q.width)}×${Math.round(q.height)} px`);
  }
  for (const k of Object.keys(r)) if (Array.isArray(r[k])) r[k] = [...new Set(r[k])];
  return r;
}

let server = null;
const stop = () => { if (server && !server.killed) { try { server.kill("SIGTERM"); } catch { /* schon weg */ } } };
process.on("exit", stop);
async function warte(url, ms = 120000) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) { try { const x = await fetch(url, { redirect: "manual" }); if (x.status < 500) return true; } catch { /* noch nicht */ } await new Promise((res) => setTimeout(res, 500)); }
  return false;
}

async function oeffne(browser, w, h, telefon) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, hasTouch: telefon, isMobile: telefon });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/plan?dev=dispo`, { waitUntil: "domcontentloaded" });
  const profil = page.getByRole("button").filter({ hasText: "Administrator" }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 }).catch(() => null);
  if (await profil.isVisible().catch(() => false)) { await profil.click(); await page.waitForTimeout(2500); }
  await page.waitForFunction(() => !document.querySelector(".boot") && !!document.querySelector(".wm .wm-linie"), null, { timeout: 90000 });
  await page.waitForTimeout(1200);
  // der Ruf der Glocke deckt den Kopf : schließen (er gehört nicht zum Wochenplan)
  for (const x of await page.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  await page.waitForTimeout(300);
  return page;
}

/** Den Plan ins Bild : die erste Baustelle direkt unter dem Kopf. */
async function zumPlan(page, versatz = 0) {
  await page.evaluate((v) => { const l = document.querySelector(".wm .wm-linie"); const mb = document.querySelector(".main > .mainbar"); const lt = document.querySelector(".wm .wm-tage-leiste"); const oben = (mb ? mb.getBoundingClientRect().height : 0) + (lt && getComputedStyle(lt).display !== "none" ? lt.getBoundingClientRect().height + 8 : 0); window.scrollTo(0, l.getBoundingClientRect().top + window.scrollY - oben - 8 + v); }, versatz);
  await page.waitForTimeout(400);
}

/** T6 unter Last : die erste sichtbare Karte bekommt vier Personen und drei
 *  Zeilen Material (Kopien ihrer eigenen Zeilen, nur im DOM dieser Messung) —
 *  so voll wie die Karte auf dem Foto des Inhabers. */
async function karteFuellen(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const k = [...document.querySelectorAll(".wm .wm-card")].find((c) => { const q = c.getBoundingClientRect(); return q.width > 2 && q.left >= 0 && q.right <= W && c.querySelector(".wm-crow"); });
    if (!k) return false;
    window.scrollTo(0, k.getBoundingClientRect().top + window.scrollY - document.documentElement.clientHeight * 0.3);
    const crew = k.querySelector(".wm-crew"); const z = crew.querySelector(".wm-crow");
    while (crew.querySelectorAll(".wm-crow").length < 4) { const c = z.cloneNode(true); const b = c.querySelector("b"); if (b) b.textContent = "Vorname Doppelname-Nachname"; crew.appendChild(c); }
    let mat = k.querySelector(".wm-mat");
    if (!mat) { mat = document.createElement("div"); mat.className = "wm-mat"; k.querySelector(".wm-foot").before(mat); }
    while (mat.children.length < 3) { const s = document.createElement("span"); s.textContent = "🧰 Erdungsgarnitur · 2"; mat.appendChild(s); }
    const k1 = k.querySelector(".wm-k1"); const zeit = k1 && k1.querySelector(".wm-zeit");
    if (k1 && zeit && !k1.querySelector(".wm-spur")) { const sp = document.createElement("span"); sp.className = "wm-spur s-F"; sp.textContent = "F"; k1.insertBefore(sp, k1.firstChild); }
    if (zeit) zeit.textContent = "05:00-13:00";
    return true;
  });
}

/** Einen Tag mit Schichten wählen (Telefon), damit Karten im Bild stehen. */
async function tagMitSchichten(page) {
  return page.evaluate(() => {
    const k = [...document.querySelectorAll(".wm .wm-tage-leiste .wm-tag-knopf")];
    let best = -1, n = -1; k.forEach((b, i) => { const z = parseInt((b.querySelector(".wm-tag-zahl") || {}).textContent || "0", 10) || 0; if (z > n) { n = z; best = i; } });
    if (best >= 0 && getComputedStyle(k[best]).display !== "none") { k[best].click(); return best; }
    return -1;
  });
}

/** Den Umschalter auf « Woche » stellen (Telefon) — ein Tipp, wie beim
 *  Planer. Gibt false zurück, wenn der Umschalter fehlt oder nicht greift. */
async function zurWoche(page) {
  const k = page.locator('[data-anker="wochenplan.ansicht"] button').filter({ hasText: /Woche/ }).first();
  if (!await k.count() || !await k.isVisible().catch(() => false)) return false;
  await k.click();
  await page.waitForTimeout(700);
  return page.evaluate(() => { const s = document.querySelector(".wm .wm-scroll"); return !!s && s.getAttribute("data-ansicht") === "woche"; });
}

async function aktionen(page, telefon) {
  const fehl = [];
  const linie = page.locator(".wm .wm-linie:not(.wm-linie-neu)").first();
  const mehr = linie.locator(".wm-mehr");
  const mehrSichtbar = await mehr.isVisible().catch(() => false);
  if (!telefon && mehrSichtbar) fehl.push("« ⋯ » am Rechner sichtbar");
  if (telefon && mehrSichtbar) { await mehr.click(); await page.waitForTimeout(400); }
  const vp = page.viewportSize();
  for (const a of AKTIONEN) {
    const e = linie.locator(`[data-anker="${a}"]`).first();
    if (!await e.count()) { fehl.push(`${a} fehlt im DOM`); continue; }
    if (!await e.isVisible()) { fehl.push(`${a} nicht sichtbar${telefon ? (mehrSichtbar ? " (auch nicht im Blatt)" : " (kein « ⋯ »)") : ""}`); continue; }
    const q = await e.boundingBox();
    if (!q || q.x < -1 || q.y < -1 || q.x + q.width > vp.width + 1 || q.y + q.height > vp.height + 1) { if (telefon && mehrSichtbar) fehl.push(`${a} im Blatt nicht ganz im Bild (${q && Math.round(q.y)})`); continue; }
    if (telefon && (q.width < 43.5 || q.height < 43.5)) fehl.push(`${a} : ${Math.round(q.width)}×${Math.round(q.height)} px`);
  }
  if (telefon && mehrSichtbar) {
    // Früh / Spät / Nacht / 24 h im Blatt
    const fsn = await linie.locator(".wm-schicht-tuer button:visible").count();
    if (fsn < 5) fehl.push(`im Blatt nur ${fsn} von 5 Schicht-Knöpfen`);
    const zu = linie.locator(".wm-blatt-zu");
    if (await zu.isVisible().catch(() => false)) { await zu.click(); await page.waitForTimeout(300); }
    if (await linie.locator(".wm-blatt-offen").count()) fehl.push("das Blatt schließt nicht");
  }
  return fehl;
}

async function haften(page) {
  await page.evaluate(() => window.scrollBy(0, 1400));
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const lt = document.querySelector(".wm .wm-tage-leiste"); const mb = document.querySelector(".main > .mainbar");
    if (!lt || getComputedStyle(lt).display === "none") return ["keine Tag-Leiste"];
    const a = lt.getBoundingClientRect(), b = mb.getBoundingClientRect();
    return Math.abs(a.top - b.bottom) > 3 ? [`Tag-Leiste bei ${Math.round(a.top)} px, Kopf endet bei ${Math.round(b.bottom)} px`] : [];
  });
}

async function lauf() {
  if (!process.argv.includes("--basis")) {
    console.error(`vite dev → ${BASIS}`);
    server = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, TZ: "Europe/Berlin" } });
    if (!await warte(BASIS + "/")) { console.error("Vite antwortet nicht."); return 2; }
  }
  fs.mkdirSync(AUS, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
  let rot = 0;
  try {
    for (const [w, h, telefon] of GROESSEN) {
      const page = await oeffne(browser, w, h, telefon);
      const planstart = await page.evaluate(() => { window.scrollTo(0, 0); const e = document.querySelector(".wm .wm-head") || document.querySelector(".wm"); return Math.round(e.getBoundingClientRect().top + window.scrollY); });
      if (telefon) await tagMitSchichten(page);
      await zumPlan(page);
      await karteFuellen(page); await page.waitForTimeout(200);
      const m = await page.evaluate(messen, telefon);
      await page.screenshot({ path: path.join(AUS, `plan-${w}.png`) });
      const b = telefon
        ? { T1_querscroll: m.querscroll > 0 ? [`${m.querscroll} px`] : [], T2_kopf: m.kopf, T3_quer: m.quer, T4_ziel: m.ziel, T5_knopf: m.knopf, T6_name: m.name, T11_zeit: m.zeit, T9_leiste: m.leiste, T10_planstart: planstart > h ? [`Plan beginnt bei ${planstart} px, Bildschirm ${h} px`] : [] }
        : { R1_querscroll: m.querscroll > 0 ? [`${m.querscroll} px`] : [], R2_knopf: m.knopf, R4_zeit: m.zeit, R5_ueberlapp: m.ueberlapp };
      if (telefon) { b.T8_aktionen = await aktionen(page, true); await zumPlan(page); b.T7_haften = await haften(page); }
      else b.R3_direkt = await aktionen(page, false);
      if (telefon) {
        // T12/T13 : dieselbe Karte, nur die Ansicht « Woche » — EIN Tipp entfernt.
        const ok = await zurWoche(page);
        let gefuellt = false;
        if (ok) { await zumPlan(page); gefuellt = await karteFuellen(page); await page.waitForTimeout(250); }
        const mw = ok ? await page.evaluate(messenWoche) : { zeit: ["der Umschalter « Woche » greift nicht"], ziel: [] };
        if (ok && !gefuellt) mw.zeit.push("keine Karte zu füllen — nichts gemessen");
        b.T12_woche_zeit = mw.zeit; b.T13_woche_ziel = mw.ziel;
        await page.screenshot({ path: path.join(AUS, `plan-${w}-woche.png`) });
      }
      const n = Object.values(b).reduce((s, l) => s + l.length, 0);
      rot += n;
      console.log(`${n ? "ROT " : "GRÜN"} wochenplan ${w} — ${Object.entries(b).map(([k, l]) => `${k}=${l.length}`).join(" ")}`);
      for (const [k, l] of Object.entries(b)) for (const x of l.slice(0, 6)) console.log(`     ${k}: ${x}`);
      await page.context().close();
    }
  } finally { await browser.close(); }
  console.log(rot ? `ROT : ${rot} Befunde` : "GRÜN : keine Befunde");
  return rot ? 1 : 0;
}

lauf().then((c) => { stop(); process.exit(c); }, (e) => { console.error(e && e.stack || e); stop(); process.exit(2); });
