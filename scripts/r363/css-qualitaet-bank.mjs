#!/usr/bin/env node
// ============================================================
//  r363.5 · K1-CSS-AUDIT — DIE GEPRÜFTEN SCHIRME AM ECHTEN BILDSCHIRM.
//
//  Nur localhost, nur der Vite-Entwicklungsserver (`?dev=dispo`, `?dev=ma` :
//  hinter `import.meta.env.DEV` verriegelt, lib/dev-harnisch.js). Demodaten
//  der App, keine Anmeldung, kein Staging, keine Prod.
//
//  Für jeden Schirm, bei 1440×900 (Büro) und 390×844 (Telefon hoch), misst
//  die Bank im DOM — und an zwei Stellen in den Pixeln :
//    ① querscroll  : die Seite rollt in der Breite (scrollWidth > Breite) ;
//    ② ausbruch    : ein Knopf, Feld, Chip oder eine Karte ragt aus seinem
//                    nächsten sichtbaren Kasten (Grund oder Rahmen) bzw. aus
//                    dem Bildschirm — ausgenommen, was in einem Rollkasten
//                    liegt (der rollt) und was fest steht ;
//    ②c angeschnitten : ein Knopf steht in einem quer rollenden Kasten zu
//                    ≥ 30 % und doch nicht ganz im Blick (z. B. « Lohn freigeben »
//                    am rechten Rand der Lohn-Monat-Tabelle). Nicht gezählt :
//                    Reiterleisten (der angeschnittene Reiter ist ihr Rollhinweis)
//                    und Spalten, die nur mit einem Rand hereinragen ;
//    ③ ueberlapp   : zwei Knöpfe/Felder überdecken sich, oder ein Knopf liegt
//                    über einem Text, der nicht zu ihm gehört (sichtbare
//                    Rechtecke, beschnitten von jedem Vorfahren mit overflow) ;
//    ②b rand       : ein Knopf oder Chip klebt (< 4 px) am linken/rechten Rand
//                    seiner Karte (.sec, .card, .kf-item) — er liegt im Rund
//                    der Ecke und liest sich als abgeschnitten ;
//    ④ reihe       : Knöpfe MIT Kasten (Grund oder Rahmen) nebeneinander in
//                    einer Reihe (gleiche Mitte, Abstand ≤ 16 px, auch über
//                    verschiedene Eltern) sind ungleich hoch (> 2,5 px) ;
//    ⑤ umbruch     : eine kurze Beschriftung (≤ 28 Zeichen) in einem Knopf
//                    oder Reiter läuft auf zwei Zeilen ;
//    ⑥ etikett     : in einer Tabelle als Karten (Telefon) steht ein Etikett
//                    nicht links (text-align des ::before) ;
//    ⑦ spalte      : die klebende erste Spalte hat eine andere Farbe als ihre
//                    Zeile (Pixel im Innenabstand der ersten und der zweiten
//                    Zelle, Abstand > 6 je Kanal) ;
//    ⑧ klasse      : ein sichtbares Element trägt NUR Klassen, die keine Regel
//                    der Seite kennt, und keinen style= (der Fall
//                    .urlaubsentgelt-wahl).
//  Fotos jedes Schirms nach --aus (Standard $BANK_TMP/css-qualitaet).
//
//    node scripts/r363/css-qualitaet-bank.mjs [--port 5195] [--basis http://localhost:5193]
//         [--nur name,name] [--aus <dir>] [--json <datei>]
//  --basis : einen schon laufenden Vite benutzen (sonst startet die Bank einen).
//  Ausgang 0 = grün, 1 = rot, 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const PORT = Number(arg("port", 5195));
const BASIS = arg("basis", `http://localhost:${PORT}`).replace(/\/$/, "");
const NUR = (arg("nur", "") || "").split(",").filter(Boolean);
const AUS = path.resolve(arg("aus", path.join(process.env.BANK_TMP || "/tmp", "css-qualitaet")));
const JSON_AUS = arg("json", "");
const CHROME = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASIS)) { console.error("NUR localhost: " + BASIS); process.exit(2); }

// Die Schirme : [Name, Ansicht, Klicks]. Ein Klick ist der sichtbare Text eines
// Reiters/Knopfs im Inhalt. « ma » = die Mitarbeiter-App (Heute), nur hoch.
export const SCHIRME = [
  ["material-woche", "material", []],
  ["material-qr-baustellen", "matverfolgung", []],
  ["material-qr-sammelrueckgabe", "matverfolgung", ["Sammel-Rückgabe"]],
  ["unterkunft-woche", "unterkunft", ["Woche"]],
  ["unterkunft-adressen", "unterkunft", ["Baustellen-Adressen"]],
  ["ln-start", "ln", []],
  ["ln-eingang", "ln", ["Postfach", "Eingang"]],
  ["kraftstoff", "fuel", []],
  ["kraftstoff-navigation", "fuel", ["Navigation"]],
  ["ln-postfach", "ln", ["Postfach"]],
  ["lohn-pruefassistent", "lohnauto", []],
  ["lohn-konditionen", "lohnauto", ["Konditionen"]],
  ["lohn-azk", "lohnauto", ["AZK-Einstellungen"]],
  ["lohn-buero", "lohnauto", ["Büro"]],
  ["stundenloehne-matrix", "loehne", []],
  ["stamm-rechte", "stamm", ["Rechte"]],
  ["ma-heute", "@ma", []],
];
const GROESSEN = [[1440, 900, "1440"], [390, 844, "390"]];

/** Die Messung, im Browser. */
function messen() {
  const W = document.documentElement.clientWidth;
  const AUS_KLASSEN = ".toast, .toasts, [role=tooltip], .side:not(.open), [aria-hidden=true], .nbell-pop";
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false; if (e.closest("details:not([open]) > :not(summary)")) return false; if (e.closest(AUS_KLASSEN)) return false; return true; };
  const txt = (e) => (e.innerText || e.value || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 36);
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (txt(e) ? ` «${txt(e)}»` : "");
  // fest : position fixed, oder oben klebend (Kopfleisten). Ein UNTEN klebender Fuß wird gemessen :
  // er wird über den Inhalt seiner Sektion gezogen (MA-Mappe), genau das soll die Bank sehen.
  const fest = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.position === "fixed" || (s.position === "sticky" && s.top !== "auto")) return true; } return false; };
  const sicht = (e) => { const r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== "visible" || s.overflowY !== "visible") { const q = p.getBoundingClientRect(); if (s.overflowX !== "visible") { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (s.overflowY !== "visible") { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } } return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T }; };
  const hatKasten = (e) => { const s = getComputedStyle(e); const bg = s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor); const bgi = s.backgroundImage && s.backgroundImage !== "none"; const bd = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none"; return bg || bgi || bd; };
  const r = { querscroll: Math.max(0, document.scrollingElement.scrollWidth - W), ausbruch: [], rand: [], angeschnitten: [], ueberlapp: [], reihe: [], umbruch: [], etikett: [], klasse: [], spalteZellen: [] };
  const ziele = [...document.querySelectorAll("button, a.btn, [role=tab], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .kf-chip, .wchip, .chip, .card, .kf-item")].filter(vis);
  // ② Ausbruch
  for (const e of ziele) {
    if (fest(e)) continue;
    const b = e.getBoundingClientRect();
    let k = null;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== "visible") { k = { p, roll: true }; break; } if (hatKasten(p)) { k = { p, roll: false }; break; } }
    if (k && !k.roll) { const q = k.p.getBoundingClientRect(); if (b.left < q.left - 1.5 || b.right > q.right + 1.5) r.ausbruch.push(`${name(e)} ⊄ ${name(k.p).slice(0, 48)} (${Math.round(b.left)}–${Math.round(b.right)} / ${Math.round(q.left)}–${Math.round(q.right)})`); }
    else if (!k && (b.right > W + 1 || b.left < -1)) r.ausbruch.push(`${name(e)} ⊄ Bildschirm (${Math.round(b.left)}–${Math.round(b.right)} / ${W})`);
  }
  // ②b am Rand der Karte
  for (const e of ziele) {
    if (fest(e) || !e.matches("button, a.btn, .kf-chip, .wchip, .chip")) continue;
    let karte = null;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).overflowX !== "visible" && !p.matches(".sec, .card, .kf-item")) break; if (p.matches(".sec, .card, .kf-item")) { karte = p; break; } }
    if (!karte) continue;
    const b = e.getBoundingClientRect(), q = karte.getBoundingClientRect();
    if (q.right - b.right < 4 || b.left - q.left < 4) r.rand.push(`${name(e)} am Rand von ${name(karte).slice(0, 40)} (${Math.round(b.left - q.left)} / ${Math.round(q.right - b.right)} px)`);
  }
  // ②c angeschnitten in einem quer rollenden Kasten
  for (const e of ziele) {
    if (fest(e) || !e.matches("button, a.btn")) continue;
    const b = e.getBoundingClientRect(); const v = sicht(e);
    // Reiterleisten rollen mit Absicht quer : der angeschnittene Nachbarreiter ist ihr Rollhinweis.
    // Gezählt wird ein Knopf, der zu mindestens 30 % im Blick steht und doch beschnitten ist.
    if (e.closest(".seg2, [role=tablist], .ln-reiter, .mat-reiter")) continue;
    if (v.width >= b.width * 0.3 && v.width < b.width - 2) r.angeschnitten.push(`${name(e)} : ${Math.round(v.width)} von ${Math.round(b.width)} px sichtbar`);
  }
  // ③ Überlappung : Knopf/Feld gegen Knopf/Feld, und Knopf gegen fremden Text
  // Ein Knopf OHNE Kasten (linkbtn) ist am Schirm nur sein Text : gemessen wird dann das Textrechteck.
  const flaeche = (e) => { const s = sicht(e); if (hatKasten(e) || e.matches("select, input")) return s; const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(); const L = Math.max(s.left, t.left), R = Math.min(s.right, t.right), T = Math.max(s.top, t.top), B = Math.min(s.bottom, t.bottom); return { left: L, right: R, top: T, bottom: B, width: R - L, height: B - T }; };
  const kn = ziele.filter((e) => e.matches("button, a.btn, [role=tab], select, input") && !fest(e)).map((e) => [e, flaeche(e)]).filter(([, s]) => s.width > 2 && s.height > 2);
  const schnitt = (a, b) => [Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)];
  for (let i = 0; i < kn.length; i++) for (let j = i + 1; j < kn.length; j++) {
    const [a, ra] = kn[i], [b, rb] = kn[j]; if (a.contains(b) || b.contains(a)) continue;
    const [ox, oy] = schnitt(ra, rb); if (ox > 2 && oy > 2) r.ueberlapp.push(`${name(a)} ∩ ${name(b)} (${Math.round(ox)}×${Math.round(oy)})`);
  }
  const texte = [...document.querySelectorAll("main *, .maapp *")].filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1) && vis(e) && !e.closest("button, select, label, a, [role=tab]") && !fest(e));
  for (const [k, rk] of kn) {
    if (!k.matches("button, a.btn")) continue;
    for (const t of texte) {
      if (k.contains(t) || t.contains(k)) continue;
      const rg = document.createRange(); rg.selectNodeContents(t); const rt = sicht(t); const tb = rg.getBoundingClientRect();
      const box = { left: Math.max(rt.left, tb.left), right: Math.min(rt.right, tb.right), top: Math.max(rt.top, tb.top), bottom: Math.min(rt.bottom, tb.bottom) };
      const [ox, oy] = schnitt(rk, box); if (ox > 4 && oy > 4) r.ueberlapp.push(`${name(k)} über Text ${name(t).slice(0, 60)} (${Math.round(ox)}×${Math.round(oy)})`);
    }
  }
  // ④ Reihen : Knöpfe mit Kasten, nebeneinander (gleiche Mitte, Abstand ≤ 16 px)
  const kaesten = kn.filter(([e]) => e.matches("button, a.btn, [role=tab]") && hatKasten(e)).map(([e]) => [e, e.getBoundingClientRect()]);
  for (let i = 0; i < kaesten.length; i++) for (let j = 0; j < kaesten.length; j++) {
    if (i === j) continue; const [a, ra] = kaesten[i], [b, rb] = kaesten[j];
    if (a.contains(b) || b.contains(a)) continue;
    const luecke = rb.left - ra.right; if (luecke < -1 || luecke > 16) continue;
    if (Math.abs((ra.top + ra.height / 2) - (rb.top + rb.height / 2)) > 4 && Math.abs(ra.top - rb.top) > 4) continue;
    // Höhe aus dem Layout (offsetHeight) : eine laufende Animation (die Glocke « ruft ») skaliert nur das Bild
    if (Math.abs(a.offsetHeight - b.offsetHeight) > 2.5) r.reihe.push(`Höhen ${a.offsetHeight}/${b.offsetHeight} [${txt(a).slice(0, 20)} | ${txt(b).slice(0, 20)}] @${name(a.parentElement).slice(0, 30)}`);
  }
  // ⑤ Umbruch kurzer Beschriftungen
  for (const [e] of kn) {
    if (!e.matches("button, a.btn, [role=tab]")) continue;
    const t = (e.innerText || "").replace(/\s+/g, " ").trim(); if (!t || t.length > 28) continue;
    // gewollt gestapelt (Spalte, Raster, oder Kinder als Blöcke : Name über Chip) ist kein Umbruch
    const es = getComputedStyle(e); if ((/flex/.test(es.display) && /column/.test(es.flexDirection)) || /grid/.test(es.display)) continue;
    if ([...e.children].filter((c) => /^(block|flex|grid)$/.test(getComputedStyle(c).display)).length >= 2) continue;
    const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.25;
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const mitten = [];
    for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.nodeValue.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1) mitten.push((q.top + q.bottom) / 2); }
    mitten.sort((a, b) => a - b); let zeilen = mitten.length ? 1 : 0; for (let i = 1; i < mitten.length; i++) if (mitten[i] - mitten[i - 1] > lh * 0.7) zeilen++;
    if (zeilen >= 2) r.umbruch.push(`${name(e)} (${Math.round(e.getBoundingClientRect().width)} px, ${zeilen} Zeilen)`);
  }
  // ⑥ Etiketten der Karten-Tabellen
  for (const td of document.querySelectorAll(".tbl-karten td[data-lbl], .tbl-karten td[data-label], .tbl.tbl-karten td[data-lbl], .tbl.tbl-karten td[data-label]")) {
    if (!vis(td) || getComputedStyle(td).display === "table-cell") continue;
    const s = getComputedStyle(td, "::before"); if (!s.content || s.content === "none" || s.content === "normal") continue;
    if (!/^(left|start)$/.test(s.textAlign)) r.etikett.push(`${name(td).slice(0, 50)} : Etikett ${s.content.slice(0, 24)} steht ${s.textAlign}`);
  }
  // ⑦ die Zellen für den Pixelvergleich (erste klebende Zelle, Nachbarzelle)
  for (const tr of document.querySelectorAll(".table-scroll .tbl tbody tr")) {
    const a = tr.querySelector("td.b:first-child"); const b = a && a.nextElementSibling;
    if (!a || !b || !vis(a) || !vis(b) || getComputedStyle(a).position !== "sticky") continue;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    r.spalteZellen.push({ a: { x: ra.left + 2, y: ra.top + 2 }, b: { x: rb.right - 3, y: rb.top + 2 }, wer: name(a).slice(0, 40) });
    if (r.spalteZellen.length >= 6) break;
  }
  // ⑧ Klassen ohne Regel
  const bekannt = new Set();
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } const lauf = (rs) => { for (const ru of rs) { if (ru.selectorText) for (const m of ru.selectorText.matchAll(/\.([A-Za-z0-9_-]+)/g)) bekannt.add(m[1]); if (ru.cssRules) lauf(ru.cssRules); } }; lauf(rules); }
  for (const e of document.querySelectorAll("main [class], .maapp [class]")) {
    if (!vis(e) || e.hasAttribute("style")) continue;
    const ks = (typeof e.className === "string" ? e.className : "").split(/\s+/).filter(Boolean);
    if (!ks.length || ks.some((k) => bekannt.has(k))) continue;
    if (!e.firstElementChild && !(e.innerText || "").trim()) continue;
    // nur Elemente, deren Inhalt nach Formatierung verlangt : Text UND Formularelemente darin
    if (!e.querySelector("input, select, textarea, button, b, strong, label")) continue;
    r.klasse.push(`${name(e).slice(0, 70)}`);
  }
  for (const k of Object.keys(r)) if (Array.isArray(r[k]) && k !== "spalteZellen") r[k] = [...new Set(r[k])];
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

async function oeffneDispo(browser, view, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/${view}?dev=dispo`, { waitUntil: "domcontentloaded" });
  const profil = page.getByRole("button").filter({ hasText: "Administrator" }).first();
  const menue = page.locator(`[data-anker="menue-eintrag-${view}"]`).first();
  await Promise.race([profil.waitFor({ state: "visible", timeout: 120000 }).catch(() => null), menue.waitFor({ state: "attached", timeout: 120000 }).catch(() => null)]);
  if (await profil.isVisible().catch(() => false)) { await profil.click(); await page.waitForTimeout(2500); }
  if (await menue.count()) { const an = await menue.evaluate((e) => e.classList.contains("on")); if (!an) { await menue.scrollIntoViewIfNeeded().catch(() => {}); await menue.click().catch(() => {}); await page.waitForTimeout(2000); } }
  return page;
}
async function oeffneMa(browser, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", timezoneId: "Europe/Berlin", hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  const spaeter = page.getByText("Später einrichten", { exact: false }).first();
  await spaeter.waitFor({ timeout: 120000 }).catch(() => {});
  if (await spaeter.isVisible().catch(() => false)) { await spaeter.click(); await page.waitForTimeout(1500); }
  await page.locator(".maapp").first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  return page;
}
async function klick(page, text) {
  for (const e of await page.locator("main [role=tab], main button").filter({ hasText: text }).all()) {
    if (await e.isVisible().catch(() => false)) { await e.scrollIntoViewIfNeeded().catch(() => {}); await e.click(); await page.waitForTimeout(1500); return true; }
  }
  return false;
}
async function pixel(page, punkte) {
  // ⑦ in den Pixeln : je Zeile ein Bildausschnitt, Farbe am Innenrand beider Zellen
  const fehl = [];
  for (const z of punkte) {
    const buf = await page.screenshot({ clip: { x: 0, y: Math.max(0, z.a.y - 1), width: page.viewportSize().width, height: 3 } }).catch(() => null);
    if (!buf) continue;
    const farbe = await page.evaluate(async ({ b64, xa, xb }) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      const p = (x) => Array.from(g.getImageData(Math.max(0, Math.min(img.width - 1, Math.round(x))), 1, 1, 1).data.slice(0, 3));
      return [p(xa), p(xb)];
    }, { b64: buf.toString("base64"), xa: z.a.x, xb: z.b.x });
    const d = Math.max(...farbe[0].map((v, i) => Math.abs(v - farbe[1][i])));
    if (d > 6) fehl.push(`${z.wer} : erste Spalte rgb(${farbe[0]}) gegen Zeile rgb(${farbe[1]})`);
  }
  return fehl;
}

async function lauf() {
  if (!process.argv.includes("--basis")) {
    console.error(`vite dev → ${BASIS}`);
    server = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, TZ: "Europe/Berlin" } });
    if (!await warte(BASIS + "/")) { console.error("Vite antwortet nicht."); return 2; }
  }
  fs.mkdirSync(AUS, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
  const ergebnis = []; let rot = 0;
  try {
    for (const [name, view, klicks] of SCHIRME) {
      if (NUR.length && !NUR.includes(name)) continue;
      for (const [w, h, gname] of GROESSEN) {
        if (view === "@ma" && w > 600) continue;
        const page = view === "@ma" ? await oeffneMa(browser, w, h) : await oeffneDispo(browser, view, w, h);
        const fehlend = [];
        for (const k of klicks) if (!await klick(page, k)) fehlend.push(k);
        // Die App muss STEHEN : kein Ladeschirm (.boot) — sonst misst die Bank einen leeren Schirm.
        const steht = await page.waitForFunction(() => !document.querySelector(".boot") && !!document.querySelector("main, .maapp"), null, { timeout: 60000 }).then(() => true, () => false);
        if (!steht) fehlend.push("(App lädt nicht)");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(700);
        const m = await page.evaluate(messen);
        m.spalte = await pixel(page, m.spalteZellen); delete m.spalteZellen;
        await page.screenshot({ path: path.join(AUS, `${name}-${gname}.png`), fullPage: true });
        const befunde = { querscroll: m.querscroll > 0 ? [`${m.querscroll} px`] : [], ausbruch: m.ausbruch, rand: m.rand, angeschnitten: m.angeschnitten, ueberlapp: m.ueberlapp, reihe: m.reihe, umbruch: m.umbruch, etikett: m.etikett, spalte: m.spalte, klasse: m.klasse };
        if (fehlend.length) befunde.weg = [`Klick nicht gefunden : ${fehlend.join(", ")}`];
        const n = Object.values(befunde).reduce((s, l) => s + l.length, 0);
        if (n) rot += n;
        console.log(`${n ? "ROT " : "GRÜN"} ${name} ${gname} — ${Object.entries(befunde).map(([k, l]) => `${k}=${l.length}`).join(" ")}`);
        for (const [k, l] of Object.entries(befunde)) for (const x of l.slice(0, 8)) console.log(`     ${k}: ${x}`);
        ergebnis.push({ name, groesse: gname, befunde });
        await page.context().close();
      }
    }
  } finally { await browser.close(); }
  if (JSON_AUS) fs.writeFileSync(JSON_AUS, JSON.stringify({ basis: "lokal ?dev", ergebnis }, null, 1));
  console.log(rot ? `ROT : ${rot} Befunde` : "GRÜN : keine Befunde");
  return rot ? 1 : 0;
}

lauf().then((c) => { stop(); process.exit(c); }, (e) => { console.error(e && e.stack || e); stop(); process.exit(2); });
