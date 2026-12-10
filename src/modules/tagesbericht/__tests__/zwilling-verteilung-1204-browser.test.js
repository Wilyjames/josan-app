// ============================================================
//  ZWILLING · « Verteilung übernehmen » MESURÉ DANS CHROMIUM (M10-A4 04.12, lot T16). Repris de la branche m10/zw-verteilung-1204
//  (a611b3562d : serveur vite, fonction de mesure, contraste) et adapté à la carte de cette branche.
//  Scène browser/verteilung.jsx : la vraie carte sous la vraie feuille, au volume de l'analyse (251 étapes), client simulé.
//  390 / 1280 px × clair / sombre × (repliée, lue + listes ouvertes, simulée, Bestätigen, übernommen) : aucun défilement horizontal,
//  rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px, contraste AA (hors la question Bestätigen commune : fonds en dégradé). Appels : repliée 0 ; « Anzeigen » 1 lecture ; « Simulieren » 0 ;
//  « Übernehmen » 1 écriture + 1 relecture. Mesures (console MESSUNG T16) : clic « Simulieren » → résultat, clic « Ja » → « Übernommen. »,
//  clic « Anzeigen » → listes. Captures PNG : $VERTEILUNG_BILDER (sinon aucune).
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
const BILDER = process.env.VERTEILUNG_BILDER || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='verteilung']") => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  const klein = [...(c ? c.querySelectorAll("button") : [])].map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: r.width, h: r.height }; })
    .filter((b) => b.w < 44 || b.h < 44);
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
  const schwach = []; let gemessen = 0;
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    if (e.closest(".modal-bg")) continue;   // la question Bestätigen (composant commun, inchangé) : fonds en dégradé (--navy, .btn-prim) que cette mesure ne lit pas ; ses bancs à elle (frage-gefahr-kontrast-1280 …)
    const st = getComputedStyle(e);
    if (st.visibility === "hidden" || st.display === "none") continue;
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) continue;
    const l1 = lum(fg); const l2 = lum(bg);
    const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    gemessen += 1;
    const btn = e.closest("button");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  // porte visuelle (04.12) : au plus 2 graisses dans la carte ; chaque case à cocher sur la ligne de son libellé
  const gewichte = [...new Set(alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length)
    .map((e) => getComputedStyle(e).fontWeight))].sort();
  const haken = [...(c ? c.querySelectorAll("input[type=checkbox]") : [])].filter((i) => i.getClientRects().length).map((i) => {
    const t = i.closest("label") && i.closest("label").querySelector("span"); if (!t) return 999;
    const a = i.getBoundingClientRect();
    const r = document.createRange(); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); const n = w.nextNode();
    if (!n) return 999; r.setStart(n, 0); r.setEnd(n, 1); const z = r.getBoundingClientRect();   // le premier caractère du libellé
    return Math.abs((a.top + a.bottom) / 2 - (z.top + z.bottom) / 2); }).filter((x) => x > 12);
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, gewichte, haken, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("ZWILLING · Verteilung übernehmen — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, appels comptés, gestes < 1 s", async () => {
    const fehler = []; const mess = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      const jsFehler = [];
      page.on("pageerror", (e) => jsFehler.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='verteilung']", { timeout: 90000 });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));   // comme a611b3562d : la transition du survol finie
        const m = await page.evaluate(messen);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (m.gemessen < 3) fehler.push(`${n}: rien mesuré`);
        if (m.gewichte.length > 2) fehler.push(`${n}: ${m.gewichte.length} graisses ${m.gewichte.join("/")}`);
        if (m.haken.length) fehler.push(`${n}: case à cocher hors de la ligne de son libellé ${JSON.stringify(m.haken)}`);
        if (BILDER) await (await page.$("[data-cockpit='verteilung']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      const zeit = async (klick, warten) => {
        // 10.12 (rot-b) : le geste se mesure du clic à la réponse, pas le trajet du robot jusqu'au bouton. Sous html{scroll-behavior:smooth}
        // (styles.js, 512abf73d8), page.click défilait en douceur jusqu'au bouton (≈ 940 px à 390 px de large) et le chronomètre comptait
        // ≈ 900 ms de défilement avant le premier événement click (sonde : click DOM à 907 ms, « Zurücksetzen » à 964 ms, soit ~60 ms d'app).
        // Le bouton est donc amené à l'écran AVANT le chrono, d'un coup, comme la personne le voit avant de toucher.
        await page.$eval(klick, (e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
        const t = await page.evaluate(() => performance.now());
        await page.click(klick); await page.waitForSelector(warten);
        return Math.round((await page.evaluate(() => performance.now())) - t);
      };
      // ① repliée : aucun appel
      let m = await pruefen("zu");
      if (m.rufe.length) fehler.push(`${name}: appel avant « Vorschlag lesen » ${JSON.stringify(m.rufe)}`);
      // ② lire : UNE lecture ; 46 lignes, 42 cochables, 4 avec leur raison
      const tLesen = await zeit("[data-verteilung-geste='lesen']", "[data-verteilung='liste']");
      m = await pruefen("liste");   // Schritte ouverte, les trois autres parties repliées
      await page.evaluate(() => document.querySelectorAll("[data-cockpit='verteilung'] details").forEach((x) => { x.open = true; }));
      await pruefen("liste-offen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_verteilung_lesen"])) fehler.push(`${name}: lecture ${JSON.stringify(m.rufe)}`);
      expect(await page.locator("[data-verteilung-zeile]").count()).toBe(46);
      expect(await page.locator("[data-verteilung-zeile] input[type=checkbox]").count()).toBe(42);
      expect(await page.locator("[data-verteilung-zeile='vertretung:personal_lohn'] [data-verteilung-bleibt]").innerText()).toContain("Lohn");
      // ③ Durchspielen : 0 appel, le résultat chiffré
      const tSim = await zeit("[data-verteilung-geste='durchspielen']", "[data-verteilung='ergebnis']");
      m = await pruefen("durchgespielt");
      if (m.rufe.length !== 1) fehler.push(`${name}: appel au clic Durchspielen ${JSON.stringify(m.rufe)}`);
      expect(await page.locator("[data-verteilung-satz]").innerText()).toContain("38 → 27");
      // ④ Übernehmen : 1 écriture + 1 relecture
      await page.fill("[data-verteilung-grund]", "Entlastung der Einsatzleitung");
      const tUeb = await zeit("[data-verteilung-geste='uebernehmen']", "[data-verteilung-geste='zurueck']");
      m = await pruefen("uebernommen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_verteilung_lesen", "netz_verteilung_uebernehmen", "netz_verteilung_lesen"])) fehler.push(`${name}: écriture ${JSON.stringify(m.rufe)}`);
      expect(m.text).toContain("Übernommen (Version 1)");
      // ⑤ Zurücksetzen : 1 écriture + 1 relecture
      await page.fill("[data-verteilung-grund]", "doch nicht");
      await page.click("[data-verteilung-geste='zurueck']");
      await page.waitForFunction(() => !document.querySelector("[data-verteilung-geste='zurueck']"));
      m = await pruefen("zurueck");
      if (m.rufe[m.rufe.length - 2] !== "netz_verteilung_zurueck") fehler.push(`${name}: zurück ${JSON.stringify(m.rufe)}`);
      if (jsFehler.length) fehler.push(`${name}: erreurs JS ${jsFehler.join(" | ")}`);
      mess.push({ name, lesen_ms: tLesen, durchspielen_ms: tSim, uebernehmen_ms: tUeb });
      for (const [k, v] of [["lesen", tLesen], ["durchspielen", tSim], ["uebernehmen", tUeb]]) if (v >= 1000) fehler.push(`${name}: ${k} ${v} ms ≥ 1 s`);
      await page.close();
    }
    console.log("MESSUNG T16", JSON.stringify(mess));
    expect(fehler).toEqual([]);
  }, 600000);
});
