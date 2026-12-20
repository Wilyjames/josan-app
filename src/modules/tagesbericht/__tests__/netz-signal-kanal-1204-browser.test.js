// ============================================================
//  M10-A14 (04.12) lot t6b « Kanal und Ruhezeiten » — PORTE VISUELLE dans Chromium (scène browser/signal-kanal.jsx : le vrai
//  onglet Abläufe, la vraie feuille, la carte des clés de PROD + clés de la porte, netz:signal_kanal_1204 « an », Leitung).
//  390 / 1280 px × clair / sombre × (repliée, ouverte, simulée « * » Ruhezeit 22–6 + Wochenende) : aucun défilement horizontal,
//  rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px, contraste AA, AU PLUS 2 graisses (texte ; boutons à part), police var(--jf), aucun emoji ;
//  repliée = aucune lecture ; ouverte = 2 lectures ; Simulieren = AUCUN appel. Captures PNG : $KANAL_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/signal-kanal.html";
const BILDER = process.env.KANAL_BILDER || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='signal-kanal']") => {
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
  const mitText = alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  // un champ de choix (JosanWahl .jw) est un CHAMP : sa valeur compte avec le texte ; les boutons d'action comptés à part
  const knopf = (e) => !!e.closest("button") && !e.closest(".jw");
  // ≤ 2 graisses pour le texte de la carte (champs compris) ; les boutons comptés à part (≤ 2 eux aussi)
  const graisses = [...new Set(mitText.filter((e) => !knopf(e)).map((e) => getComputedStyle(e).fontWeight))];
  const knopfGraisses = [...new Set(mitText.filter(knopf).map((e) => getComputedStyle(e).fontWeight))];
  const beispiel = (liste) => Object.fromEntries([...new Set(liste.map((e) => getComputedStyle(e).fontWeight))].map((w) => [w, liste.filter((e) => getComputedStyle(e).fontWeight === w).slice(0, 2).map((e) => `${e.tagName.toLowerCase()}.${e.className}:${e.textContent.trim().slice(0, 18)}`)]));
  const wo = { text: beispiel(mitText.filter((e) => !knopf(e))), knopf: beispiel(mitText.filter(knopf)) };
  // la police de la maison (var(--jf)) partout dans la carte, jamais la police par défaut du navigateur
  const probe = document.createElement("span"); probe.style.fontFamily = "var(--jf)"; document.body.appendChild(probe);
  const jf = getComputedStyle(probe).fontFamily; probe.remove();
  const fremd = [...new Set(mitText.map((e) => getComputedStyle(e).fontFamily).filter((x) => x !== jf))];
  const emoji = alle.some((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /\p{Extended_Pictographic}/u.test(n.textContent)));
  // porte visuelle t6b (R2 §19 b, c) : l'indice d'ouverture = le chevron au trait de LinienIcon (son tracé, pas le repli « cockpit ») ;
  // dans le récapitulatif simulé, la flèche seule sur sa ligne (sous l'avant, au-dessus de l'après)
  const chev = c ? c.querySelector("[data-kanal-chevron] svg path") : null;
  const chevron = chev ? { d: chev.getAttribute("d"), dreh: getComputedStyle(chev.closest("[data-kanal-chevron]")).transform } : null;
  const satz = c ? c.querySelector("[data-kanal-aenderung]") : null;
  const teile = satz ? [...satz.children].map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), oben: r.top, unten: r.bottom }; }) : [];
  return { chevron, teile, graisses, knopfGraisses, wo, jf, fremd, emoji, scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("lot t6b · Kanal und Ruhezeiten — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, ≤ 2 graisses, aucun emoji ; lectures à l'ouverture seulement ; Simulieren sans appel", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='signal-kanal']", { timeout: 90000 });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (m.graisses.length > 2) fehler.push(`${n}: ${m.graisses.length} graisses ${JSON.stringify(m.wo.text)}`);
        if (m.knopfGraisses.length > 2) fehler.push(`${n}: boutons en ${m.knopfGraisses.length} graisses ${JSON.stringify(m.wo.knopf)}`);
        if (!m.jf || /^\s*"?(serif|Times)/i.test(m.jf) || m.fremd.length) fehler.push(`${n}: police hors maison ${JSON.stringify(m.fremd)} (jf=${m.jf})`);
        if (m.emoji) fehler.push(`${n}: emoji dans la carte`);
        // R2 §19 a (M3 r3) : aucun id technique de signal en clair dans la carte (« glocke:… », « ereignis:… », « frist:… »)
        if (/\b[a-z]+:[a-z][A-Za-z0-9_]/.test(m.text)) fehler.push(`${n}: id brut à l'écran ${JSON.stringify(m.text.match(/\b[a-z]+:[a-z][A-Za-z0-9_]*/g))}`);
        if (!m.chevron || m.chevron.d !== "m9 6 6 6-6 6") fehler.push(`${n}: pas de chevron LinienIcon ${JSON.stringify(m.chevron)}`);
        if (BILDER) {
          // fenêtre assez haute pour la carte entière (une capture plus haute que la fenêtre laisse des zones non peintes)
          const el = await page.$("[data-cockpit='signal-kanal']");
          const h = await el.evaluate((x) => Math.ceil(x.getBoundingClientRect().height));
          await page.setViewportSize({ width: breite, height: Math.max(900, h + 120) });
          await el.scrollIntoViewIfNeeded();
          await el.screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
          await page.setViewportSize({ width: breite, height: 900 });
        }
        return m;
      };
      let m = await pruefen("zu");
      if (m.rufe.some((r) => /netz_signal_kanal|netz_zwilling_verlauf/.test(r))) fehler.push(`${name}: lecture avant ouverture`);
      await page.click("[data-kanal-geste='oeffnen']");
      await page.waitForSelector("[data-kanal-form]", { timeout: 30000 });
      m = await pruefen("offen");
      if (!m.chevron || m.chevron.dreh === "none") fehler.push(`${name}: chevron non tourné à l'ouverture`);
      // la liste « Signal » : les libellés de la maison (GLOCKE_TEXT, puis lesbarerName), jamais l'id
      await page.click("[data-kanal-wahl='signal']");
      const liste = await page.$eval("[role='listbox']", (e) => e.innerText);
      if (BILDER) {
        // D33 : la vue touchée par les libellés = la liste « Signal » ouverte (rectangle carte ∪ liste)
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const box = await page.evaluate(() => {
          const rs = [document.querySelector("[data-kanal-wahl='signal']").closest("[data-kanal-form]"), document.querySelector("[role='listbox']")].map((e) => e.getBoundingClientRect());
          const x = Math.max(0, Math.min(...rs.map((r) => r.left)) - 8); const y = Math.max(0, Math.min(...rs.map((r) => r.top)) - 8);
          return { x, y, width: Math.min(innerWidth - x, Math.max(...rs.map((r) => r.right)) - x + 8), height: Math.max(...rs.map((r) => r.bottom)) - y + 8 };
        });
        await page.screenshot({ path: path.join(BILDER, `${name}-signal-liste.png`), clip: box });
      }
      if (/\b[a-z]+:[a-z]/.test(liste) || !liste.includes("AU-Bescheinigung eingegangen") || !liste.includes("Beleg Eingang") || !liste.includes("HU/TÜV fällig") || liste.includes("Tuev Faellig")) fehler.push(`${name}: liste Signal ${JSON.stringify(liste)}`);
      await page.click("[role='listbox'] [data-wert='*']");
      const vor = m.rufe.length;
      expect(m.rufe.filter((r) => /netz_signal_kanal_lesen|netz_zwilling_verlauf/.test(r)).length, name).toBe(2);
      const waehle = async (feld, wert) => { await page.click(`[data-kanal-wahl='${feld}']`); await page.click(`[role='listbox'] [data-wert='${wert}']`); };
      await waehle("ruhe", "fenster");
      await waehle("we", "ja");
      await page.click("[data-kanal-geste='simulieren']");
      await page.waitForSelector("[data-kanal-ergebnis]", { timeout: 30000 });
      await page.fill("[data-kanal-grund]", "Nachts und am Wochenende Ruhe");
      m = await pruefen("simuliert");
      if (m.rufe.length !== vor) fehler.push(`${name}: Simulieren a appelé ${m.rufe.slice(vor).join(",")}`);
      expect(m.text, name).toContain("Ruhezeit 22:00–06:00");
      const [vorher, pfeil, nachher] = m.teile;
      if (!(m.teile.length === 3 && pfeil.t === "→" && pfeil.oben >= vorher.unten - 1 && nachher.oben >= pfeil.unten - 1)) fehler.push(`${name}: flèche du récapitulatif pas sur sa ligne ${JSON.stringify(m.teile)}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600_000);
});
