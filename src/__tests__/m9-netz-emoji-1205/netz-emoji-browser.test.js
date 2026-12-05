// ============================================================
//  M9 · 05.12.2026 — LOT E de l'audit Netz (décision M3) : les emoji d'affichage du Netz deviennent les icônes au trait de
//  la maison (LinienIcon), sous la clé client netz:audit_bild_1205 (src/modules/tagesbericht/netzLinien.jsx).
//  Même chemin que le banc d'audit (m9-audit-netz-1205) : l'APP RÉELLE (vite, ?dev=dispo, Geschäftsführung), Tagesberichte ·
//  Team › Abläufe, cartes dépliées (Was wäre complet, Entlastung, Einstellung testen › EskalationKetteTeil), puis la scène
//  de l'Einsatzleitung (Meine Ablauf-Schritte + Cockpit en lecture). Carte des clés : ./karte.js (prod EXACTE 0801 +
//  qe_saisie aus + zurueck_garde an = 22f8e8bba995, + l'allumage de train20 : glocke_lot2 an, ressort_zwilling an). 390 / 1280 × clair / sombre. Aucun réseau hors 127.0.0.1.
//   AVANT (clé absente, la carte de prod telle quelle) : les emoji sont là (témoin : le banc sait les voir).
//   APRÈS (clé « an ») : AUCUN emoji visible dans le Cockpit, des icônes au trait à leur place, les mêmes textes sans l'emoji
//   (sauf les deux du hotfix « So entscheidet das Netz », exactement),
//   et aucun autre défaut de l'audit (débordement, coupe, contraste, graisses, bouton hors carte) ; aucune erreur de console.
//  EMOJI_BILDER=<dossier> : captures avant/ et apres/ par carte, et mesures.json.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { MESSEN } from "../m9-audit-netz-1205/audit-netz-messen.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
const BILDER = process.env.EMOJI_BILDER || "";
const KONTEXTE = [[390, "light"], [390, "dark"], [1280, "light"], [1280, "dark"]];
const COCKPIT = "[data-anker='tagesbericht.netz.cockpit']";
const PHASEN = [["avant", false], ["apres", true]];
let server, browser, basis;
const fremd = [];
const R = {};

async function klick(p, text, letzter = false) { const l = p.locator(COCKPIT + " button").filter({ hasText: text }); const b = letzter ? l.last() : l.first(); if (await b.count()) { await b.evaluate((e) => e.click()); await p.waitForTimeout(900); return true; } return false; }
/** Texte visible du Cockpit : emoji, icônes au trait, et le texte sans emoji (pour comparer avant / après). */
const LESEN = (sel) => { const c = document.querySelector(sel); if (!c) return null; const t = c.innerText || "";
  return { emoji: [...new Set(t.match(/\p{Extended_Pictographic}/gu) || [])], linien: c.querySelectorAll("svg.linien-icon").length, netzIc: c.querySelectorAll("svg.tb-netz-ic").length,
    text: t.replace(/[\p{Extended_Pictographic}️]/gu, "").replace(/\s+/g, " ").trim() }; };
const knipsen = async (p, ordner, k) => {
  if (!BILDER) return;
  const d = path.join(BILDER, ordner); fs.mkdirSync(d, { recursive: true });
  const n = await p.locator(COCKPIT + " > *").count();
  for (let i = 0; i < n; i++) { const bb = await p.locator(COCKPIT + " > *").nth(i).boundingBox(); if (!bb || bb.height < 4) continue;
    const w = p.viewportSize().width;
    await p.screenshot({ path: path.join(d, `${String(i).padStart(2, "0")}-${k}.png`), clip: { x: Math.max(0, bb.x - 8), y: Math.max(0, bb.y - 8), width: Math.min(w - Math.max(0, bb.x - 8), bb.width + 16), height: bb.height + 16 }, animations: "disabled" }).catch(() => {}); }
};

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const [phase, an] of PHASEN) for (const [w, theme] of KONTEXTE) {
    const k = `${w}-${theme}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin", ...(w < 600 ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage(); const konsole = [];
    p.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 240)); }); p.on("pageerror", (e) => konsole.push("pageerror " + String(e).slice(0, 240)));
    const e = { konsole };
    try {
      await p.goto(basis + "/?dev=dispo");
      const setzen = async () => { await p.evaluate(`import("/src/__tests__/m9-netz-emoji-1205/karte.js").then((k) => import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank(k.karte(${an}))))`);
        await p.evaluate(`import("/src/__tests__/m9-audit-netz-1205/browser/app-daten.js").then((m) => m.einspielen())`); };
      await setzen();
      await p.getByText("Geschäftsführung", { exact: true }).first().click();
      await p.waitForSelector("[data-view]", { state: "attached", timeout: 120000 });
      await setzen();
      for (let i = 0; i < 120; i++) { const d = await p.evaluate(`import("/src/lib/verlauf.js").then((m) => (m.verlaufAkteur() || {}).drole || "")`); if (d) break; await p.waitForTimeout(500); }
      await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await p.evaluate(() => { const el = document.querySelector('[data-view="tagesberichte_team"]'); if (el) el.click(); });
      await p.waitForSelector("[data-anker='zentrale.tagesbericht.ablauf']", { state: "attached", timeout: 60000 });
      await p.evaluate(() => document.querySelector("[data-anker='zentrale.tagesbericht.ablauf']").click());
      await p.waitForSelector(COCKPIT, { timeout: 60000 });
      for (const t of ["Was wäre, wenn?", "Das Netz lernt", "Entlastung", "Einstellung testen", "Automatik pausieren"])
        await p.locator(COCKPIT).getByText(t).first().waitFor({ timeout: 90000 }).catch(() => {});
      await p.waitForTimeout(1500);
      e.geklickt = [await klick(p, "Jemand fällt aus"), await klick(p, "Durchspielen"), await klick(p, "Als Entwurf öffnen", true)];
      await p.waitForTimeout(1500);
      await p.setViewportSize({ width: w, height: 9000 }); await p.waitForTimeout(600);
      e.karten = await p.evaluate(MESSEN, COCKPIT);
      e.lesen = await p.evaluate(LESEN, COCKPIT);
      await knipsen(p, phase, k);
    } catch (x) { e.abbruch = String((x && x.message) || x).slice(0, 400); }
    R[`${phase}-${k}`] = e;
    await ctx.close();
  }
  for (const [phase, an] of PHASEN) for (const [w, theme] of KONTEXTE) {
    const k = `el-${w}-${theme}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 9000 }, locale: "de-DE", timezoneId: "Europe/Berlin", ...(w < 600 ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage(); const konsole = [];
    p.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 240)); }); p.on("pageerror", (x) => konsole.push("pageerror " + String(x).slice(0, 240)));
    const e = { konsole };
    try {
      await p.goto(`${basis}/src/__tests__/m9-netz-emoji-1205/browser/szene.html?theme=${theme}&an=${an ? 1 : 0}`);
      await p.waitForSelector("[data-anker='tagesbericht.ablauf.meine']", { timeout: 120000 });
      await p.waitForSelector(COCKPIT, { timeout: 60000 }).catch(() => {});
      await p.waitForTimeout(2500);
      e.karten = await p.evaluate(MESSEN, COCKPIT);
      e.lesen = await p.evaluate(LESEN, COCKPIT);
      if (BILDER) { const d = path.join(BILDER, phase); fs.mkdirSync(d, { recursive: true }); const cb = await p.locator(COCKPIT).boundingBox();
        if (cb) await p.screenshot({ path: path.join(d, `el-cockpit-${w}-${theme}.png`), clip: { x: 0, y: Math.max(0, cb.y - 8), width: w, height: Math.min(cb.height + 16, 8900) }, animations: "disabled" }).catch(() => {}); }
    } catch (x) { e.abbruch = String((x && x.message) || x).slice(0, 400); }
    R[`${phase}-${k}`] = e;
    await ctx.close();
  }
  if (BILDER) fs.writeFileSync(path.join(BILDER, "mesures.json"), JSON.stringify(R, null, 1));
}, 1800000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const ALLE = [...KONTEXTE.map(([w, t]) => `${w}-${t}`), ...KONTEXTE.map(([w, t]) => `el-${w}-${t}`)];
describe.each(ALLE)("Netz › Abläufe %s", (k) => {
  it("avant (clé absente, carte de prod) : l'écran s'ouvre ; les emoji sont là (témoin)", () => {
    const a = R[`avant-${k}`];
    expect(a.abbruch || "", a.abbruch).toBe("");
    if (!k.startsWith("el-")) expect(a.geklickt).toEqual([true, true, true]);
    expect(a.lesen.emoji.length, "le banc ne voit plus les emoji d'hier").toBeGreaterThan(3);
    expect(a.lesen.netzIc).toBe(0);
  });
  it("après (netz:audit_bild_1205 = an) : aucun emoji visible, des icônes au trait à leur place, le même texte", () => {
    const a = R[`avant-${k}`]; const n = R[`apres-${k}`];
    expect(n.abbruch || "", n.abbruch).toBe("");
    if (!k.startsWith("el-")) expect(n.geklickt).toEqual([true, true, true]);
    expect(n.lesen.emoji).toEqual([]);
    expect(n.lesen.netzIc).toBeGreaterThan(3);
    expect(n.lesen.linien).toBeGreaterThan(a.lesen.linien);
    // hotfix de la propriétaire (05.12, « So entscheidet das Netz », même clé) : les DEUX seules différences de texte voulues
    const avantHotfix = a.lesen.text.replace(" Nur Lohn: immer du Alles mit Geld/Lohn bestätigst du selbst", "").replace("Fragt dich vorher z. B. alles mit Lohn oder Geld", "Fragt dich vorher z. B. Krankmeldung weitergeben");
    expect(avantHotfix).not.toBe(a.lesen.text);
    expect(n.lesen.text).toBe(avantHotfix);
  });
  it("après : aucun défaut de l'audit (emoji compris), aucune erreur de console", () => {
    const n = R[`apres-${k}`];
    expect(n.konsole).toEqual([]);
    expect((n.karten || []).flatMap((c) => c.defekte.map((x) => `${c.karte} · ${x.art} · ${x.wo} · ${x.wert}`))).toEqual([]);
  });
});
describe("réseau", () => { it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); }); });
