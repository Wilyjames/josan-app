// P099 (corrigée par rev-unterkunft ; était ROUGE VOULU) : Unterkunft › Entscheidung écrit « Fahrtregel: … (5.5 l/100 km × 2,00 €/l) » — point décimal à côté d'une virgule — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1455
//
// Parcours 099 (Administrator, bureau 1366×768, 11.11.2026) : Fuhrpark › Einstellungen « Auto l/100 km » = « 5,5 »
// (la saisie allemande, acceptée et relue « 5,5 l/100 km (Einstellung) » sur chaque véhicule) ; puis Unterkunft ›
// Entscheidung & Bedarf : la note de règle dit « 5.5 l/100 km × 2,00 €/l ». Attendu : « 5,5 l/100 km × 2,00 €/l ».
// Banc de comportement dans un vrai navigateur : l'écran empaqueté par rolldown, rendu par react-dom (magasin en mémoire).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { FAUX_URL, FAUX_KEY, istFalscheAdresse } from "../../../scripts/lib/banc-ohne-prod.mjs";

const W = process.cwd();
// 12.11.2026 (M1.ba-14, garde navigateur, modèle p047/p099) : plus de Chromium COMPLET (chemin de lancement explicite) — le
// headless-shell par défaut de Playwright ; WebSocket coupés ; le paquet ne reçoit AUCUNE valeur VITE_SUPABASE_* (adresses MORTES de scripts/lib/banc-ohne-prod.mjs, jamais undefined : src/supabase.js retomberait sur la prod écrite en dur).
const SUPA_LEER = Object.fromEntries([...new Set(["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION",
  ...Object.keys(process.env).filter((k) => /^VITE_SUPABASE_/.test(k))])].map((k) => ["import.meta.env." + k, JSON.stringify(/_URL/.test(k) ? FAUX_URL : FAUX_KEY)]));
let buendel = "";
let browser = null, page = null, grund = "";

beforeAll(async () => {
  try {
    const dir = mkdtempSync(path.join(os.tmpdir(), "p099-uk-"));
    const imp = (p) => JSON.stringify(path.join(W, p));
    writeFileSync(path.join(dir, "e.jsx"), `import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query"; import { queryClient } from ${imp("src/data/queryClient.js")};
import { setDemo } from ${imp("src/lib/storage.js")}; import E from ${imp("src/modules/unterkunft/components/UnterkunftEntscheidung.jsx")};
window.__start = () => { setDemo(true); createRoot(document.getElementById("w")).render(h(QueryClientProvider, { client: queryClient }, h(E, { faelle: [], unterkuenfte: [], toast: () => {}, akteur: "banc", kraftstoffWerte: { verbrauchL100: 5.5, preisEurL: 2 } }))); };`);
    const { build } = await import("rolldown");
    await build({ input: path.join(dir, "e.jsx"), cwd: W, platform: "browser", logLevel: "silent", resolve: { modules: [path.join(W, "node_modules"), "node_modules"] },
      transform: { define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production"), ...SUPA_LEER } },   // rolldown 1.x : `define` se range sous `transform` (au premier niveau il était ignoré)
      moduleTypes: { ".js": "jsx" },
      plugins: [{ name: "vite-suffixe", resolveId: (id) => (/\?(worker|url|raw|inline)$/.test(id) ? "\0leer:" + id : null), load: (id) => (id.startsWith("\0leer:") ? "export default function Leer() {}" : null) }],
      output: { file: path.join(dir, "b.js"), format: "iife", inlineDynamicImports: true } });
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort()); await ctx.routeWebSocket(/.*/, (ws) => ws.close());
    page = await ctx.newPage(); const fe = []; page.on("pageerror", (e) => fe.push(String(e).slice(0, 200)));
    await page.setContent(`<!doctype html><html><body><div id="w"></div></body></html>`);
    buendel = readFileSync(path.join(dir, "b.js"), "utf8"); await page.addScriptTag({ content: buendel });
    await page.waitForTimeout(300); if (fe.length) throw new Error("Bündel: " + fe.join(" | "));
    await page.evaluate(() => window.__start());
    await page.waitForSelector("[data-anker='unterkunft-entscheidung.regel-kraftstoff']", { timeout: 20000 });
  } catch (e) { grund = String((e && e.message) || e).slice(0, 1500); }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); });

describe("Parcours 099 · Unterkunft-Entscheidung — la règle de trajet à la virgule", () => {
  it("garde : le paquet ne porte aucune valeur VITE_SUPABASE_* du conteneur", () => {
    const werte = Object.entries(process.env).filter(([k, v]) => /^VITE_SUPABASE_/.test(k) && v && v.length > 3 && v !== FAUX_KEY && !(/_URL/.test(k) && istFalscheAdresse(v))).map(([, v]) => v);   // les valeurs mortes (banc-ohne-prod) ne comptent pas
    expect(buendel.length, "paquet vide").toBeGreaterThan(0);
    expect(werte.filter((v) => buendel.includes(v)).length, "une valeur VITE_SUPABASE_* du conteneur est dans le paquet").toBe(0);
  });
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });
  it("« 5,5 l/100 km », jamais « 5.5 l/100 km »", async () => {
    const t = await page.locator("[data-anker='unterkunft-entscheidung.regel-kraftstoff']").innerText();
    expect(t).toContain("5,5 l/100 km");
    expect(t).not.toContain("5.5 l/100 km");
  });
});
