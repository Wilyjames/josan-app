// REPRIS (rev-fuhrpark 11.11.2026, vert) — à l origine banc rouge du parcours 099
// ROUGE VOULU : un Führerschein posé par l'écran est enregistré sans QUI a contrôlé le papier (geprueftVon: null ; le serveur écrit « Fuhrpark ») — à verdir par la correction dans src/modules/fuhrpark/components/FuhrparkBereich.jsx:956 (pas à :2226, que deux bancs S45 lisent à la lettre)
//
// Parcours 099 (Administrator, 11.11.2026) : Fuhrpark › Führerscheine › ✎ → Nr. « D-4711 », Gültig bis 30.06.2030 → Speichern.
// La RPC part avec `p_geprueft_von: null` ; la ligne de Verlauf « fuehrerschein_gesetzt » porte geprueftVon: null.
// Or repository.js:1094-1098 : « la date d'avant, celle d'après et QUI a contrôlé le papier doivent rester lisibles »,
// et le banc fuhrpark agenten-fuhrpark-stille-schreibungen ③ l'exige du dépôt — l'écran ne le lui donne jamais.
// Attendu : geprueftVon = la personne connectée (verlaufAkteur), sauf si l'appel le donne lui-même.
// Banc de comportement dans un vrai navigateur (FuhrparkBereich empaqueté, magasin en mémoire).
// M13, 04.12 : depuis 1e415d5a45 (abschluss/repository → verwaltung/urlaubMonatZu), le graphe de
// l'écran contient un cycle atteint par import() ; rolldown 1.1 garde alors une 2e chunk même avec
// inlineDynamicImports / codeSplitting:false, et le format IIFE (un seul fichier) est refusé.
// Le banc empaquette donc en ES (chunks, comme le vrai build) et les sert sous http://banc.local/.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import path from "node:path";

const W = process.cwd();
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
// une équipe réelle (le banc n'a pas la feuille de style de l'app : il faut assez de lignes pour dépasser 844 px)
const MA = [...Array.from({ length: 36 }, (_, i) => `P099 Person ${String(i + 1).padStart(2, "0")}`), "Emil Probe", "Lea Probe"].map((n) => ({ id: n.toLowerCase().replaceAll(" ", "-"), name: n }));
let browser = null, page = null, grund = "";

beforeAll(async () => {
  try {
    const dir = mkdtempSync(path.join(os.tmpdir(), "p099-fsw-"));
    const imp = (p) => JSON.stringify(path.join(W, p));
    writeFileSync(path.join(dir, "e.jsx"), `import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query"; import { queryClient } from ${imp("src/data/queryClient.js")};
import { setDemo, MEM } from ${imp("src/lib/storage.js")}; import { setVerlaufAkteur } from ${imp("src/lib/verlauf.js")}; import F from ${imp("src/modules/fuhrpark/components/FuhrparkBereich.jsx")};
window.__start = (ma) => { setDemo(true); setVerlaufAkteur({ name: "Prüfer Probe", rolle: "Administrator" }); createRoot(document.getElementById("w")).render(h(QueryClientProvider, { client: queryClient }, h(F, { view: "fzfuehrerschein", mitarbeiter: ma, data: {}, drole: "master", toast: (t, a) => window.__toasts.push([t, a || "ok"]) }))); };
window.__toasts = []; window.__MEM = MEM;`);
    const { build } = await import("rolldown");
    await build({ input: path.join(dir, "e.jsx"), cwd: W, platform: "browser", logLevel: "silent", resolve: { modules: [path.join(W, "node_modules"), "node_modules"] },
      define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production"), "import.meta.env.VITE_SUPABASE_URL": "undefined", "import.meta.env.VITE_SUPABASE_KEY": "undefined" },
      moduleTypes: { ".js": "jsx" },
      // les imports de Vite (?worker, ?url, ?raw) n'ont pas de sens ici : un module vide
      plugins: [{ name: "vite-suffixe", transform: (code, id) => (/ma-design[\\/]seedPalette\.js$/.test(id) ? code.replace("? await (async", "? (async") : null), resolveId: (id) => (/\?(worker|url|raw|inline)$|\.css$/.test(id) ? "\0leer:" + id.replace(/\.css$/, "_css") : null), load: (id) => (id.startsWith("\0leer:") ? "export default function Leer() {}" : null) }],
      output: { dir: path.join(dir, "o"), format: "es", entryFileNames: "b.js" } });
    const HTML = `<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0"><div style="height:220px">Kopf</div><div id="w"></div><script type="module" src="/b.js"></script></body></html>`;
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    await ctx.route(/^http:\/\/banc\.local\//, (r) => { const p = new URL(r.request().url()).pathname; return p === "/" ? r.fulfill({ contentType: "text/html", body: HTML }) : r.fulfill({ path: path.join(dir, "o", p), contentType: "text/javascript" }); });
    page = await ctx.newPage(); const fe = []; page.on("pageerror", (e) => fe.push(String(e).slice(0, 200)));
    await page.goto("http://banc.local/"); await page.waitForFunction(() => typeof window.__start === "function", null, { timeout: 20000 });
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

describe("Parcours 099 · Führerschein — qui a contrôlé le papier", () => {
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });
  it("le permis posé à l'écran porte le nom de qui l'a contrôlé", async () => {
    await bearbeiten("emil-probe");
    await page.locator(".rf-fuhrpark-form label:has-text('Führerschein-Nr') input").fill("D-4711");
    await page.locator(".rf-fuhrpark-form input[type=date]").fill("2030-06-30");
    await page.locator(".rf-fuhrpark-form .btn-prim").tap(); await page.waitForTimeout(500);
    const fs = await page.evaluate(() => { const s = window.__MEM["state:fuhrpark"]; const v = typeof s === "string" ? JSON.parse(s) : s; return ((v && v.fuehrerscheine) || {})["emil-probe"] || null; });
    expect(fs, "aucun permis écrit").not.toBe(null);
    expect(fs.geprueftVon).toBe("Prüfer Probe");
  });
});
