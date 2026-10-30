// ============================================================
//  COCKPIT-TEST · KAPITEL 03–04 · AM SCHIRM (K3-COCKPIT-03-04).
//  Playwright gegen STAGING, je Rolle eine Anmeldung durch die Tür des Hauses
//  (`anmeldenVt2609ImFenster`, liest das Kampagnen-Passwort selbst; dieses
//  Skript sieht es nie). Je Szene: Ansicht öffnen, Navigation und Text lesen,
//  Foto bei 1440 px und 390 px. Nur lesen: nichts wird gespeichert.
//  Fotos und Befund gehen nach --aus (außerhalb des Repos).
//
//  node scripts/cockpit-k0304/schirm.mjs --aus <dir> [--nur einsatzleiter,lnb]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { anmeldenVt2609ImFenster } from "../v10/oeil/vt2609-anmeldung.mjs";
import { kontoMail, PROFIL_KONTO } from "../v10/lauf4/ecran/konten.mjs";
import { adresseBauen, maAdresseBauen } from "../../src/lib/navigation/adresse.js";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASIS = basisPruefen("https://josan-app-staging.josan-cockpit.workers.dev");

/** Die Szenen: Rolle, Konto, Ansichten, und welche Punkte des Katalogs sie belegen. */
export const SZENEN = [
  { rolle: "einsatzleiter", punkte: ["K0304.1", "K0304.6", "K0304.7", "K0304.12"], ansichten: ["lage", "plan", "unbest", "durchfuehrung"],
    fokus: { plan: [1400, 2200] }, kastenOeffnen: "plan" },
  { rolle: "gf", punkte: ["K0304.6", "K0304.7", "K0304.16"], ansichten: ["gfcockpit", "entscheidungen", "verlauf"] },
  { rolle: "statistiker", punkte: ["K0304.3", "K0304.7", "K0304.11", "K0304.18"], ansichten: ["rentab", "statzuord", "defizit"] },
  { rolle: "lnb", punkte: ["K0304.2", "K0304.7", "K0304.10", "K0304.17"], ansichten: ["ln"],
    klick: { ln: process.env.K0304_LN_REITER || "Rechnungen" }, fokus: { ln: process.env.K0304_LN_REITER ? [] : ["Vorschlag", "zuordnen", "Zugeordnet"] } },
  { rolle: "fuhrpark", punkte: ["K0304.5", "K0304.7", "K0304.15"], ansichten: ["fzliste"] },
  { rolle: "projektmanager", punkte: ["K0304.7", "K0304.13"], ansichten: ["projekte"] },
  { rolle: "verwaltung", punkte: ["K0304.7", "K0304.14", "K0304.15"], ansichten: ["stamm", "dokumente"] },
  { rolle: "material", punkte: ["K0304.7", "K0304.19", "K0304.20"], ansichten: ["material", "matverfolgung"],
    wochen: ["/material/kw40-2026", "/material/kw41-2026", "/material/kw42-2026", "/material/kw43-2026", "/material/kw45-2026", "/material/kw46-2026", "/material/kw47-2026", "/material/kw48-2026"],
    fokus: { material: ["ANNULLIERT", "Reservierung aufheben", "storniert"] } },
  { konto: "p-vt2609-m01", rolle: "mitarbeiter", punkte: ["K0304.4"], ma: ["heute", "plan", "stunden", "antr", "chat", "profil"] },
];

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

async function lesen(page) {
  return page.evaluate(() => {
    const t = (document.body && document.body.innerText) || "";
    const side = document.querySelector(".side, nav.side, aside.side");
    const nav = side ? [...side.querySelectorAll("button, a")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean) : [];
    const fehler = [...document.querySelectorAll(".jg-err, [role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean);
    const main = document.querySelector("main") || document.body;
    const koepfe = [...main.querySelectorAll("h1,h2,h3,h4,.sec-h,.sec-t")].map((h) => (h.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 40);
    const knoepfe = [...new Set([...main.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter((x) => x && x.length < 50))].slice(0, 60);
    return { nav, fehler, koepfe, knoepfe, laenge: t.length, kopf: t.replace(/\s+/g, " ").slice(0, 400), pfad: location.pathname };
  });
}

async function fotos(page, aus, name) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await warten(400);
  await page.screenshot({ path: join(aus, `${name}-1440.png`) });
  await page.setViewportSize({ width: 390, height: 844 });
  await warten(600);
  await page.screenshot({ path: join(aus, `${name}-390.png`) });
  await page.setViewportSize({ width: 1440, height: 900 });
}

async function szeneSpielen(browser, szene, aus) {
  let sz = szene;
  const konto = sz.konto || PROFIL_KONTO[sz.rolle];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const fehlerKonsole = [];
  page.on("pageerror", (e) => fehlerKonsole.push(String(e.message || e).slice(0, 160)));
  const out = { rolle: sz.rolle, konto, punkte: sz.punkte, schirme: [] };
  try {
    await page.goto(BASIS + "/", { waitUntil: "domcontentloaded", timeout: 45000 });
    const a = await anmeldenVt2609ImFenster(page, { karte: { konto: kontoMail(konto) }, sekunden: 45 });
    out.anmeldung = { lebt: a.lebt, zustand: a.zustand, grund: a.grund };
    if (!a.lebt) return out;
    await warten(1500);
    if (process.env.K0304_WOCHEN && sz.wochen) sz = { ...sz, ansichten: sz.wochen };
    const ziele = sz.ma ? sz.ma.map((t) => ({ id: `ma-${t}`, pfad: maAdresseBauen(t) }))
      : sz.ansichten.map((v) => (v.startsWith("/") ? { id: v.slice(1).replace(/\//g, "-"), pfad: v, fokusId: v.split("/")[1] }
        : { id: v, pfad: adresseBauen({ view: v, montag: null }) }));
    for (const z of ziele) {
      await page.goto(BASIS + z.pfad, { waitUntil: "domcontentloaded", timeout: 45000 });
      await warten(Number(process.env.K0304_WARTEN || 4500));
      const l = await lesen(page);
      await fotos(page, aus, `${sz.rolle}-${z.id}`);
      const k = sz.klick && sz.klick[z.id];
      if (k) {
        const knopf = page.locator("button", { hasText: new RegExp(`^\\s*${k}`) }).first();
        if (await knopf.count()) { await knopf.click(); await warten(2500); await fotos(page, aus, `${sz.rolle}-${z.id}-${k.toLowerCase()}`); }
        Object.assign(l, await lesen(page), { klick: k, geklickt: true });
      }
      if (sz.kastenOeffnen === z.id && process.env.K0304_KASTEN) {
        // Lesend: die erste Schicht-Karte öffnen, das Ansprechpartner-Feld lesen, nichts speichern.
        const karte = page.getByText(/^\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}\s*$/).first();
        if (await karte.count()) { await karte.scrollIntoViewIfNeeded().catch(() => {}); await karte.click(); await warten(2000); }
        const ap = page.locator('[data-anker="kasten-ansprechpartner"]').first();
        l.kasten = { geoeffnet: !!(await karte.count()), apFeld: !!(await ap.count()) && await ap.isVisible().catch(() => false),
          apGefuellt: (await ap.count()) ? ((await ap.inputValue().catch(() => "")) || "").length > 0 : false };
        if (l.kasten.apFeld) { await ap.scrollIntoViewIfNeeded().catch(() => {}); await warten(400); }
        await fotos(page, aus, `${sz.rolle}-${z.id}-kasten`);
        await page.keyboard.press("Escape").catch(() => {});
      }
      out.schirme.push({ id: z.id, soll: z.pfad, ...l });
      // Fokus: zur ersten Stelle mit diesem Text scrollen und dort fotografieren.
      for (const [k, wort] of ((sz.fokus && (sz.fokus[z.id] || sz.fokus[z.fokusId])) || []).entries()) {
        if (typeof wort === "number") {
          await page.evaluate((y) => { const m = document.querySelector("main") || document.scrollingElement; m.scrollTo ? m.scrollTo(0, y) : window.scrollTo(0, y); window.scrollTo(0, y); }, wort);
          await warten(700); await page.screenshot({ path: join(aus, `${sz.rolle}-${z.id}-fokus${k}-1440.png`) });
          continue;
        }
        const da = await page.evaluate((w) => {
          const main = document.querySelector("main") || document.body;
          const it = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
          for (let n = it.nextNode(); n; n = it.nextNode()) {
            if (!n.nodeValue.includes(w) || !n.parentElement || n.parentElement.closest(".side, nav.side, aside.side")) continue;
            n.parentElement.scrollIntoView({ block: "center" });
            return true;
          }
          return false;
        }, wort);
        if (da) { await warten(500); await page.screenshot({ path: join(aus, `${sz.rolle}-${z.id}-fokus${k}-1440.png`) }); }
        out.schirme[out.schirme.length - 1][`fokus_${wort}`] = !!da;
      }
    }
  } catch (e) {
    out.abbruch = String((e && e.message) || e).slice(0, 200);
  } finally {
    out.konsole = fehlerKonsole.slice(0, 10);
    await ctx.close();
  }
  return out;
}

async function main() {
  const gefahr = journalGefahr();
  if (gefahr) throw new Error(gefahr);
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const aus = arg("--aus");
  if (!aus) throw new Error("--aus <dir> fehlt (außerhalb des Repos)");
  mkdirSync(aus, { recursive: true });
  const nur = arg("--nur") ? arg("--nur").split(",") : null;
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ proxy });
  const ergebnis = [];
  try {
    for (const sz of SZENEN) {
      if (nur && !nur.includes(sz.rolle)) continue;
      const r = await szeneSpielen(browser, sz, aus);
      ergebnis.push(r);
      console.log(`${r.rolle}: anmeldung=${r.anmeldung && r.anmeldung.lebt} schirme=${r.schirme.length}${r.abbruch ? " abbruch=" + r.abbruch : ""}`);
    }
  } finally { await browser.close(); }
  writeFileSync(join(aus, "befund.json"), JSON.stringify(ergebnis, null, 1));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
