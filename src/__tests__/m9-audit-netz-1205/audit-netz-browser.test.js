// ============================================================
//  M9 · 05.12.2026 — AUDIT des écrans TAGESBERICHT / NETZ allumés par l'intégration 5, sous la CARTE DES CLÉS DE PROD
//  (carte.js — demande M3 12:26Z : l'état SOUS la clé netz:audit_bild_1205 = an, sur la carte de prod du moment 1373 fed99c3e6076 ;
//  avant : carte-prod-1205.json, la carte 0801 sans la clé, cf. LISEZMOI du bus). L'APP RÉELLE
//  (vite, ?dev=dispo, Geschäftsführung) ; les réponses du serveur par un client simulé posé sur les portes de banc des
//  modules du Netz (browser/app-daten.js, fixtures des scènes du module) ; aucun réseau hors 127.0.0.1.
//  Onglet Tagesberichte · Team › Abläufe (NetzCockpit, ses cartes : Wartet, Probleme, Steuern, So läuft es, Das Netz lernt,
//  Was wäre wenn (complet), Entlastung, Einstellung testen › EskalationKetteTeil, Automatik pausieren), dépliés.
//  390 / 1280 × clair / sombre. Défauts jugés par carte (audit-netz-messen.js) : débordement, texte coupé, contraste < AA,
//  plus de deux graisses, emoji, bouton hors de sa carte ou recouvert ; plus les erreurs de console.
//  LES EMOJI sont relevés (audit.json) mais NE SONT PAS JUGÉS ici : les retirer change le texte des cartes (≈ 270 dans
//  NetzCockpit / netzCockpit.js / NetzRegelTest / NetzPauseFragtKarte, et des bancs du libellé) — lot à part, soumis à M3.
//  AUDIT_BILDER=<dossier> : captures par carte et audit.json. AUDIT_NUR_MESSEN=1 : consigner sans juger (passe AVANT).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { MESSEN } from "./audit-netz-messen.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
const BILDER = process.env.AUDIT_BILDER || "";
const NUR = process.env.AUDIT_NUR_MESSEN === "1";
const KONTEXTE = [[390, "light"], [390, "dark"], [1280, "light"], [1280, "dark"]].filter(([w, t]) => !process.env.AUDIT_KONTEXT || process.env.AUDIT_KONTEXT === `${w}-${t}`);   // mise au point : un seul contexte
const COCKPIT = "[data-anker='tagesbericht.netz.cockpit']";
let server, browser, basis;
const fremd = [];
const R = {};

async function klick(p, text, letzter = false) { const l = p.locator(COCKPIT + " button").filter({ hasText: text }); const b = letzter ? l.last() : l.first(); if (await b.count()) { await b.evaluate((e) => e.click()); await p.waitForTimeout(900); return true; } return false; }

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const [w, theme] of KONTEXTE) {
    const k = `${w}-${theme}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin", ...(w < 600 ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage(); const konsole = [];
    p.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 240)); }); p.on("pageerror", (e) => konsole.push("pageerror " + String(e).slice(0, 240)));
    const e = { konsole };
    try {
      await p.goto(basis + "/?dev=dispo");
      // la carte et les réponses AVANT le profil : chaque carte se monte déjà sous la carte de prod (pas de course)
      const setzen = async () => { await p.evaluate(`import("/src/__tests__/m9-audit-netz-1205/carte.js").then((k) => import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank(k.AUDIT_KARTE)))`);
        await p.evaluate(`import("/src/__tests__/m9-audit-netz-1205/browser/app-daten.js").then((m) => m.einspielen())`); };
      await setzen();
      await p.getByText("Geschäftsführung", { exact: true }).first().click();
      await p.waitForSelector("[data-view]", { state: "attached", timeout: 120000 });
      await setzen();
      // l'onglet fige le rôle à son premier montage (AblaufVerwaltung `ichVon` → verlaufAkteur) : on attend l'acteur de la session
      for (let i = 0; i < 120; i++) { const d = await p.evaluate(`import("/src/lib/verlauf.js").then((m) => (m.verlaufAkteur() || {}).drole || "")`); if (d) { e.drole = d; break; } await p.waitForTimeout(500); }
      await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await p.evaluate(() => { const el = document.querySelector('[data-view="tagesberichte_team"]'); if (el) el.click(); });
      await p.waitForSelector("[data-anker='zentrale.tagesbericht.ablauf']", { state: "attached", timeout: 60000 });
      await p.evaluate(() => document.querySelector("[data-anker='zentrale.tagesbericht.ablauf']").click());
      await p.waitForSelector(COCKPIT, { timeout: 60000 });
      // les cartes du bas se lisent après la mesure : on attend la dernière d'entre elles avant de déplier
      for (const t of ["Was wäre, wenn?", "Das Netz lernt", "Entlastung", "Einstellung testen", "Automatik pausieren"])
        await p.locator(COCKPIT).getByText(t).first().waitFor({ timeout: 90000 }).catch(() => {});
      await p.waitForTimeout(1500);
      // les états dépliés : Was wäre (complet), Entlastung, Einstellung testen
      // « Als Entwurf öffnen » d'un rappel (le dernier de « Das Netz lernt ») : « Einstellung testen » s'ouvre sur EskalationKetteTeil
      e.geklickt = [await klick(p, "Jemand fällt aus"), await klick(p, "Durchspielen"), await klick(p, "Als Entwurf öffnen", true)];
      e.kette = await p.locator(COCKPIT + " [data-kette-feld]").count();
      await p.waitForTimeout(1500);
      e.modulKopf = await p.locator(".mod-kopf").evaluateAll((l) => l.map((x) => x.getAttribute("data-anker") || "?").filter((a) => !/zentrale\.kopf$|^zentrale\./.test(a)));
      await p.setViewportSize({ width: w, height: 9000 }); await p.waitForTimeout(600);
      e.karten = await p.evaluate(MESSEN, COCKPIT);
      if (process.env.AUDIT_SONDE) e.sonde = await p.evaluate((sel) => { const x = document.querySelector(sel); if (!x) return null; const c = getComputedStyle(x); const out = { color: c.color, bg: c.backgroundColor, akzent: c.getPropertyValue("--akzent"), tinte: c.getPropertyValue("--akzent-tinte"), regeln: [] };
        for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; } const walk = (l) => { for (const r of l) { if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; } if (!r.selectorText || !r.style) continue; const t = r.style.cssText; if (!/color|background|--akzent/.test(t)) continue; let m = false; try { m = x.matches(r.selectorText); } catch { /* */ } if (!m) { try { m = [...document.querySelectorAll(r.selectorText)].some((y) => y.contains(x)) && /--akzent/.test(t); } catch { /* */ } } if (m) out.regeln.push(r.selectorText.slice(0, 220) + " => " + t.slice(0, 260)); } }; walk(rs); } return out; }, process.env.AUDIT_SONDE);
      if (BILDER) {
        fs.mkdirSync(BILDER, { recursive: true });
        const n = await p.locator(COCKPIT + " > *").count();
        for (let i = 0; i < n; i++) { const loc = p.locator(COCKPIT + " > *").nth(i); const bb = await loc.boundingBox(); if (!bb || bb.height < 4) continue;
          await p.screenshot({ path: path.join(BILDER, `${String(i).padStart(2, "0")}-${k}.png`), clip: { x: Math.max(0, bb.x - 8), y: Math.max(0, bb.y - 8), width: Math.min(w - Math.max(0, bb.x - 8), bb.width + 16), height: bb.height + 16 }, animations: "disabled" }).catch(() => {}); }
      }
    } catch (x) { e.abbruch = String((x && x.message) || x).slice(0, 400); }
    R[k] = e;
    await ctx.close();
  }
  // « Meine Ablauf-Schritte » (Einsatzleitung) et le Cockpit pour tous, en lecture : scène des vrais composants (browser/meine-schritte.html)
  for (const [w, theme] of KONTEXTE) {
    const k = `el-${w}-${theme}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 9000 }, locale: "de-DE", timezoneId: "Europe/Berlin", ...(w < 600 ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage(); const konsole = [];
    p.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 240)); }); p.on("pageerror", (x) => konsole.push("pageerror " + String(x).slice(0, 240)));
    const e = { konsole };
    try {
      await p.goto(`${basis}/src/__tests__/m9-audit-netz-1205/browser/meine-schritte.html?theme=${theme}`);
      await p.waitForSelector("[data-anker='tagesbericht.ablauf.meine']", { timeout: 120000 });
      await p.waitForSelector(COCKPIT, { timeout: 60000 }).catch(() => {});
      await p.waitForTimeout(2500);
      e.meine = (await p.evaluate(MESSEN, "[data-anker='m9.audit.el']")).slice(0, 1);
      e.karten = await p.evaluate(MESSEN, COCKPIT);
      e.cockpit = await p.locator(COCKPIT).count();
      if (BILDER) { const loc = p.locator("[data-anker='tagesbericht.ablauf.meine']"); const bb = await loc.boundingBox();
        if (bb) await p.screenshot({ path: path.join(BILDER, `meine-${w}-${theme}.png`), clip: { x: 0, y: Math.max(0, bb.y - 8), width: w, height: bb.height + 16 }, animations: "disabled" }).catch(() => {});
        const c = p.locator(COCKPIT); const cb = await c.boundingBox();
        if (cb) await p.screenshot({ path: path.join(BILDER, `el-cockpit-${w}-${theme}.png`), clip: { x: 0, y: Math.max(0, cb.y - 8), width: w, height: Math.min(cb.height + 16, 8900) }, animations: "disabled" }).catch(() => {}); }
    } catch (x) { e.abbruch = String((x && x.message) || x).slice(0, 400); }
    R[k] = e;
    await ctx.close();
  }
  if (BILDER) fs.writeFileSync(path.join(BILDER, "audit.json"), JSON.stringify(R, null, 1));
}, 1800000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe.each(KONTEXTE.map(([w, t]) => `${w}-${t}`))("Netz › Abläufe %s", (k) => {
  it("l'écran s'ouvre, toutes les cartes dépliées, sans ModulKopf", () => {
    expect(R[k].abbruch || "", R[k].abbruch).toBe("");
    expect(R[k].geklickt).toEqual([true, true, true]);
    expect(R[k].kette, "EskalationKetteTeil n'est pas ouvert").toBeGreaterThan(0);
    expect(R[k].modulKopf).toEqual([]);
  });
  it("aucune erreur de console", () => { if (!NUR) expect(R[k].konsole).toEqual([]); });
  it("aucun défaut dans les cartes", () => {
    const d = (R[k].karten || []).flatMap((c) => c.defekte.filter((x) => x.art !== "emoji").map((x) => `${c.karte} · ${x.art} · ${x.wo} · ${x.wert}`));
    if (!NUR) expect(d).toEqual([]);
  });
});
describe.each(KONTEXTE.map(([w, t]) => `el-${w}-${t}`))("Einsatzleitung › Meine Ablauf-Schritte + Cockpit en lecture %s", (k) => {
  it("la scène s'ouvre sans erreur", () => { expect(R[k].abbruch || "", R[k].abbruch).toBe(""); if (!NUR) expect(R[k].konsole).toEqual([]); });
  it("aucun défaut", () => {
    const d = [...(R[k].meine || []), ...(R[k].karten || [])].flatMap((c) => c.defekte.filter((x) => x.art !== "emoji").map((x) => `${c.karte} · ${x.art} · ${x.wo} · ${x.wert}`));
    if (!NUR) expect(d).toEqual([]);
  });
});

describe("réseau", () => { it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); }); });
