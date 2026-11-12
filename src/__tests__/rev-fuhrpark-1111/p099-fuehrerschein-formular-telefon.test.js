// REPRIS (rev-fuhrpark 11.11.2026, vert) — à l origine banc rouge du parcours 099
// ROUGE VOULU : au téléphone, ✎ d'un Mitarbeiter en bas de la Führerschein-Datenbank ouvre le formulaire HORS de l'écran, sans dire pour qui ; et « Speichern » avec « Führerschein-Nr. * » vide enregistre — à verdir par la correction dans src/modules/fuhrpark/components/FuhrparkBereich.jsx:969 (et repository.js:1079)
//
// Parcours 099 (Administrator, 390×844, 11.11.2026) : Fuhrpark › Führerscheine, cinq Mitarbeiter en cartes ;
// ✎ sur la 5e carte (Timon) → rien ne bouge à l'écran : le formulaire est rendu au-dessus du tableau,
// mesuré top = -287 px, bottom = 76 px (sous la barre du haut), et il ne nomme personne.
// Banc de comportement dans un vrai navigateur : FuhrparkBereich (vue fzfuehrerschein) empaqueté
// par rolldown comme au build, magasin en mémoire (setDemo), rendu par react-dom dans Chromium.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { FAUX_URL, FAUX_KEY, istFalscheAdresse } from "../../../scripts/lib/banc-ohne-prod.mjs";

const W = process.cwd();
// 12.11.2026 (M1.ba-14, garde navigateur, modèle p047) : plus de Chromium COMPLET (chemin de lancement explicite) — le headless-shell par défaut de Playwright ;
// WebSocket coupés (routeWebSocket) ; le paquet ne reçoit AUCUNE valeur VITE_SUPABASE_* (adresses MORTES de scripts/lib/banc-ohne-prod.mjs, jamais undefined : src/supabase.js retomberait sur la prod écrite en dur).
const SUPA_LEER = Object.fromEntries([...new Set(["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION",
  ...Object.keys(process.env).filter((k) => /^VITE_SUPABASE_/.test(k))])].map((k) => ["import.meta.env." + k, JSON.stringify(/_URL/.test(k) ? FAUX_URL : FAUX_KEY)]));
let buendel = "";
// une équipe réelle (le banc n'a pas la feuille de style de l'app : il faut assez de lignes pour dépasser 844 px)
const MA = [...Array.from({ length: 36 }, (_, i) => `P099 Person ${String(i + 1).padStart(2, "0")}`), "Emil Probe", "Lea Probe"].map((n) => ({ id: n.toLowerCase().replaceAll(" ", "-"), name: n }));
let browser = null, page = null, grund = "";

beforeAll(async () => {
  try {
    const dir = mkdtempSync(path.join(os.tmpdir(), "p099-fs-"));
    const imp = (p) => JSON.stringify(path.join(W, p));
    writeFileSync(path.join(dir, "e.jsx"), `import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query"; import { queryClient } from ${imp("src/data/queryClient.js")};
import { setDemo, MEM } from ${imp("src/lib/storage.js")}; import F from ${imp("src/modules/fuhrpark/components/FuhrparkBereich.jsx")};
window.__start = (ma) => { setDemo(true); createRoot(document.getElementById("w")).render(h(QueryClientProvider, { client: queryClient }, h(F, { view: "fzfuehrerschein", mitarbeiter: ma, data: {}, drole: "master", toast: (t, a) => window.__toasts.push([t, a || "ok"]) }))); };
window.__toasts = []; window.__MEM = MEM;`);
    const { build } = await import("rolldown");
    await build({ input: path.join(dir, "e.jsx"), cwd: W, platform: "browser", logLevel: "silent", resolve: { modules: [path.join(W, "node_modules"), "node_modules"] },
      transform: { define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production"), ...SUPA_LEER } },   // rolldown 1.x : `define` se range sous `transform` (au premier niveau il était ignoré)
      moduleTypes: { ".js": "jsx" },
      // les imports de Vite (?worker, ?url, ?raw) n'ont pas de sens ici : un module vide
      plugins: [{ name: "vite-suffixe", resolveId: (id) => (/\?(worker|url|raw|inline)$/.test(id) ? "\0leer:" + id : null), load: (id) => (id.startsWith("\0leer:") ? "export default function Leer() {}" : null) }],
      output: { file: path.join(dir, "b.js"), format: "iife", inlineDynamicImports: true } });
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort()); await ctx.routeWebSocket(/.*/, (ws) => ws.close());
    page = await ctx.newPage(); const fe = []; page.on("pageerror", (e) => fe.push(String(e).slice(0, 200)));
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0"><div style="height:220px">Kopf</div><div id="w"></div></body></html>`);
    buendel = readFileSync(path.join(dir, "b.js"), "utf8"); await page.addScriptTag({ content: buendel });
    await page.waitForTimeout(300); if (fe.length) throw new Error("Bündel: " + fe.join(" | "));
    await page.evaluate((m) => window.__start(m), MA);
    await page.waitForSelector("[data-anker=fuhrpark-fuehrerschein-datenbank]", { timeout: 20000 });
    if (fe.length) throw new Error("Seite: " + fe.join(" | "));
  } catch (e) { grund = String((e && e.message) || e).slice(0, 1500); }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); });

/** ✎ de la ligne `id`, tapé comme au téléphone (la ligne amenée à l'écran). */
async function bearbeiten(id) {
  const knopf = page.locator(`[data-anker=fuhrpark-fuehrerschein-datenbank][data-id="${id}"] button`);
  await knopf.scrollIntoViewIfNeeded(); await knopf.tap(); await page.waitForTimeout(1200);   // le défilement de la maison est animé (smooth)
  return page.evaluate(() => { const f = document.querySelector(".rf-fuhrpark-form"); if (!f) return null;
    const r = f.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, text: f.innerText }; });
}

describe("Parcours 099 · Führerschein-Datenbank au téléphone", () => {
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });
  it("garde : le paquet ne porte aucune valeur VITE_SUPABASE_* du conteneur", () => {
    const werte = Object.entries(process.env).filter(([k, v]) => /^VITE_SUPABASE_/.test(k) && v && v.length > 3 && v !== FAUX_KEY && !(/_URL/.test(k) && istFalscheAdresse(v))).map(([, v]) => v);   // les valeurs mortes (banc-ohne-prod) ne comptent pas
    expect(buendel.length, "paquet vide").toBeGreaterThan(0);
    expect(werte.filter((v) => buendel.includes(v)).length, "une valeur VITE_SUPABASE_* du conteneur est dans le paquet").toBe(0);
  });

  it("✎ sur le dernier Mitarbeiter : le formulaire s'ouvre À L'ÉCRAN et dit pour qui", async () => {
    const f = await bearbeiten("lea-probe");
    expect(f, "aucun formulaire").not.toBe(null);
    expect(f.top >= 0 && f.top < f.vh, `formulaire hors de l'écran : ${JSON.stringify({ ...f, text: undefined })}`).toBe(true);
    expect(f.text, "le formulaire ne nomme pas le Mitarbeiter").toContain("Lea Probe");
  });

  it("« Führerschein-Nr. * » vide : refus visible, rien d'enregistré", async () => {
    await bearbeiten("emil-probe");
    await page.locator(".rf-fuhrpark-form input[type=date]").fill("2031-05-31");
    const vorher = await page.evaluate(() => window.__toasts.length);
    await page.locator(".rf-fuhrpark-form .btn-prim").tap(); await page.waitForTimeout(400);
    const t = await page.evaluate((n) => window.__toasts.slice(n), vorher);
    const fs = await page.evaluate(() => { const s = window.__MEM["state:fuhrpark"]; const v = typeof s === "string" ? JSON.parse(s) : s; return ((v && v.fuehrerscheine) || {})["emil-probe"] || null; });
    expect(t.some(([, a]) => a === "err"), "aucun refus : " + JSON.stringify(t)).toBe(true);
    expect(fs, "un permis sans numéro a été écrit").toBe(null);
  });
});
