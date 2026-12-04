// ============================================================
//  PORTE VISUELLE T16 « Verteilung übernehmen » (M40-V16, 04.12 ; ordre de la propriétaire : écran premium sous clé AN).
//  Scène browser/verteilung.jsx?int6=1 : la vraie carte sous la vraie feuille, la carte des clés de PROD (ui:entete_alle_1123,
//  ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an) + les clés du lot AN, le serveur de l'intégration 6 (20261204201980,
//  décision M10 71) simulé. DONNÉES INVENTÉES (aucun nom de personne).
//  390 / 1280 × clair / sombre × (repliée, liste, liste ouverte, durchgespielt, übernommen) :
//   · aucun défilement horizontal, rien hors de la carte ; contraste AA ; au plus 2 graisses par carte (boutons comptés à part, D4 M40) ;
//   · chaque case à cocher sur la ligne de son libellé ; boutons à la hauteur du champ (--tap) ; aucun emoji ;
//   · défaut (a) : aucun nom translittéré depuis un id ; défaut (b) : les 3 étapes de la décision 71 sans case, « Bleibt, wo es ist ».
//  Captures PNG : $VERTEILUNG_VISUEL_BILDER (sinon aucune) — <écran>-nachher-<largeur>-<hell|dunkel>.png.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/verteilung.html";
const BILDER = process.env.VERTEILUNG_VISUEL_BILDER || "";
const D71 = ["schritt:fahrzeug_schaden#2", "schritt:material_verlust#2", "schritt:material_verlust#5"];
const TRANSLIT = ["Uebergabe", "Rueckgabe", "Fuehrerschein", "Personal Lohn", "Ln Ausgang", "Tank Ln", "Material Logistik", "Lager Fuhrpark",
  "Rechnung Unterkunft", "Bilanz Eingang", "Ausschreibung Qm", "Fahrzeug Schaden", "Material Verlust", "Abteilung projektmanager", "Abteilung qm", "sicherungsplan#2", "eingangsrechnung#3"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = () => {
  const d = document.documentElement;
  const c = document.querySelector("[data-cockpit='verteilung']");
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const kr = c.getBoundingClientRect();
  const raus = alle.filter((e) => e.getClientRects().length && (e.getBoundingClientRect().right > kr.right + 0.5 || e.getBoundingClientRect().left < kr.left - 0.5))
    .map((e) => e.tagName + ":" + (e.textContent || "").trim().slice(0, 20));
  const rgb = (s) => {
    let m = /rgba?\(([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = /color\(srgb ([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) { const b = rgb(getComputedStyle(x).backgroundColor); if (b && b.a > 0) { schichten.push(b); if (b.a >= 1) break; } }
    if (!schichten.length || schichten[schichten.length - 1].a < 1) schichten.push(rgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 });
    let o = schichten.pop();
    while (schichten.length) { const s = schichten.pop(); o = { r: s.r * s.a + o.r * (1 - s.a), g: s.g * s.a + o.g * (1 - s.a), b: s.b * s.a + o.b * (1 - s.a), a: 1 }; }
    return o;
  };
  const mitText = alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0) && e.getClientRects().length);
  const schwach = [];
  for (const e of mitText) {
    const st = getComputedStyle(e);
    if (st.visibility === "hidden") continue;
    const btn = e.closest("button");
    if (btn && btn.disabled) continue;
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) continue;
    const k = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    const px = parseFloat(st.fontSize); const soll = px >= 24 || (Number(st.fontWeight) >= 700 && px >= 18.66) ? 3 : 4.5;
    if (k < soll) schwach.push(`${e.textContent.trim().slice(0, 30)} ${k.toFixed(2)}<${soll}`);
  }
  const gewichte = [...new Set(mitText.filter((e) => !e.closest("button")).map((e) => getComputedStyle(e).fontWeight))].sort();
  const knopfGewichte = [...new Set(mitText.filter((e) => e.closest("button")).map((e) => getComputedStyle(e.closest("button")).fontWeight))].sort();
  const haken = [...c.querySelectorAll("input[type=checkbox]")].filter((i) => i.getClientRects().length).map((i) => {
    const t = i.closest("label") && i.closest("label").querySelector("span"); if (!t) return 999;
    const a = i.getBoundingClientRect();
    const r = document.createRange(); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); const n = w.nextNode();
    if (!n) return 999; r.setStart(n, 0); r.setEnd(n, 1); const z = r.getBoundingClientRect();
    return Math.abs((a.top + a.bottom) / 2 - (z.top + z.bottom) / 2); }).filter((x) => x > 12);
  const knopfH = [...c.querySelectorAll("button")].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().height));
  const feldH = [...c.querySelectorAll("input[type=text]")].map((b) => Math.round(b.getBoundingClientRect().height));
  const klein = [...c.querySelectorAll("button")].filter((b) => b.getClientRects().length).map((b) => b.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length;
  const emoji = (c.innerText.match(/\p{Extended_Pictographic}/gu) || []).filter((x) => !/[→·–—©®™↩]/.test(x));
  const radien = [...c.querySelectorAll("button, input[type=text]")].map((b) => parseFloat(getComputedStyle(b).borderTopLeftRadius)).filter((r) => r > 16);
  return { scroll: d.scrollWidth - d.clientWidth, raus, schwach, gewichte, knopfGewichte, haken, knopfH, feldH, klein, emoji, radien, text: c.innerText };
};

describe("PORTE VISUELLE T16 · Verteilung übernehmen (clés de PROD + clé du lot AN, serveur de l'intégration 6)", () => {
  it("390/1280 × clair/sombre : premium mesuré, défauts (a) et (b) corrigés", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const ton = dark === "1" ? "dunkel" : "hell";
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      const js = [];
      page.on("pageerror", (e) => js.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&int6=1`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='verteilung']", { timeout: 90000 });
      const karte = await page.evaluate(() => window.__karte);
      for (const k of ["ui:entete_alle_1123", "ui:entete_modell_1123", "ln:struktur_1203", "ui:zentrale_kopf", "zwilling:verteilung_1204", "netz:verteilung_1204"]) {
        if (karte[k] !== "an") fehler.push(`${breite}-${ton}: clé ${k} ≠ an`);
      }
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const n = `${schritt}-${breite}-${ton}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.raus.length) fehler.push(`${n}: hors de la carte ${m.raus.slice(0, 3).join(" | ")}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.slice(0, 3).join(" | ")}`);
        if (m.gewichte.length > 2) fehler.push(`${n}: ${m.gewichte.length} graisses ${m.gewichte.join("/")}`);
        if (m.knopfGewichte.length > 1) fehler.push(`${n}: boutons en ${m.knopfGewichte.join("/")}`);
        if (m.haken.length) fehler.push(`${n}: case hors de la ligne de son libellé ${JSON.stringify(m.haken)}`);
        if (m.klein) fehler.push(`${n}: ${m.klein} cible(s) < 44 px`);
        if (m.emoji.length) fehler.push(`${n}: emoji ${m.emoji.join(" ")}`);
        if (m.radien.length) fehler.push(`${n}: bouton/champ en pilule (${m.radien.join(",")})`);
        if (m.feldH.length && m.knopfH.some((h) => h !== m.feldH[0])) fehler.push(`${n}: boutons ${[...new Set(m.knopfH)]} ≠ champ ${m.feldH[0]}`);
        for (const t of TRANSLIT) if (m.text.includes(t)) fehler.push(`${n}: nom translittéré « ${t} »`);
        if (BILDER) await (await page.$("[data-cockpit='verteilung']")).screenshot({ path: path.join(BILDER, `${schritt}-nachher-${breite}-${ton}.png`) });
        return m;
      };
      await pruefen("zu");
      await page.click("[data-verteilung-geste='lesen']"); await page.waitForSelector("[data-verteilung='liste']");
      const liste = await pruefen("liste");
      // défaut (b), décision 71 : les 3 étapes arrivent « gesperrt » du serveur ; sans case, avec « Bleibt, wo es ist »
      for (const id of D71) {
        const z = page.locator(`[data-verteilung-zeile='${id}']`);
        const zu = await z.getAttribute("data-zustand"); const kasten = await z.locator("input[type=checkbox]").count();
        const bleibt = kasten ? "" : await z.locator("[data-verteilung-bleibt]").innerText();
        if (zu !== "gesperrt" || kasten !== 0 || !bleibt.includes("Bleibt, wo es ist")) fehler.push(`${breite}-${ton}: décision 71 ${id} montrée « ${zu} » (case ${kasten})`);
      }
      const kaesten = await page.locator("[data-verteilung-zeile] input[type=checkbox]").count();
      if (kaesten !== 39) fehler.push(`${breite}-${ton}: ${kaesten} cases (39 attendues : 42 − les 3 de la décision 71)`);
      // défaut (a) : les noms du Stamm et des Abläufe, avec leurs umlauts
      for (const t of ["Fuhrpark: Fahrzeugübergabe & Schäden", "Führerschein: Kontrolle und Erneuerung"]) if (!liste.text.includes(t)) fehler.push(`${breite}-${ton}: « ${t} » absent`);
      await page.evaluate(() => document.querySelectorAll("[data-cockpit='verteilung'] details").forEach((x) => { x.open = true; }));
      await pruefen("liste-offen");
      await page.evaluate(() => document.querySelectorAll("[data-cockpit='verteilung'] details").forEach((x) => { x.open = false; }));
      await page.click("[data-verteilung-geste='durchspielen']"); await page.waitForSelector("[data-verteilung='ergebnis']");
      const sim = await pruefen("durchgespielt");
      if (!sim.text.includes("Kein Lohn-Schritt wird berührt (5 bleiben gesperrt).")) fehler.push(`${breite}-${ton}: phrase de simulation sans les 5 éléments Lohn`);
      await page.fill("[data-verteilung-grund]", "Entlastung der Einsatzleitung");
      await page.click("[data-verteilung-geste='uebernehmen']"); await page.waitForSelector("[data-verteilung-geste='zurueck']");
      await pruefen("uebernommen");
      if (js.length) fehler.push(`${breite}-${ton}: erreurs JS ${js.join(" | ")}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
