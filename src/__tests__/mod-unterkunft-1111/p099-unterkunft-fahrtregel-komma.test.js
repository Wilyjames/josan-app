// P099 (corrigée par rev-unterkunft ; était ROUGE VOULU) : Unterkunft › Entscheidung écrit « Fahrtregel: … (5.5 l/100 km × 2,00 €/l) » — point décimal à côté d'une virgule — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1455
//
// Parcours 099 (Administrator, bureau 1366×768, 11.11.2026) : Fuhrpark › Einstellungen « Auto l/100 km » = « 5,5 »
// (la saisie allemande, acceptée et relue « 5,5 l/100 km (Einstellung) » sur chaque véhicule) ; puis Unterkunft ›
// Entscheidung & Bedarf : la note de règle dit « 5.5 l/100 km × 2,00 €/l ». Attendu : « 5,5 l/100 km × 2,00 €/l ».
// Banc de comportement dans un vrai navigateur : l'écran empaqueté par rolldown, rendu par react-dom (magasin en mémoire).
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
      define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production"), "import.meta.env.VITE_SUPABASE_URL": "undefined", "import.meta.env.VITE_SUPABASE_KEY": "undefined" },
      moduleTypes: { ".js": "jsx" },
      plugins: [{ name: "vite-suffixe", transform: (code, id) => (/ma-design[\\/]seedPalette\.js$/.test(id) ? code.replace("? await (async", "? (async") : null), resolveId: (id) => (/\?(worker|url|raw|inline)$|\.css$/.test(id) ? "\0leer:" + id.replace(/\.css$/, "_css") : null), load: (id) => (id.startsWith("\0leer:") ? "export default function Leer() {}" : null) }],
      output: { dir: path.join(dir, "o"), format: "es", entryFileNames: "b.js" } });
    const HTML = `<!doctype html><html><body><div id="w"></div><script type="module" src="/b.js"></script></body></html>`;
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    await ctx.route(/^http:\/\/banc\.local\//, (r) => { const p = new URL(r.request().url()).pathname; return p === "/" ? r.fulfill({ contentType: "text/html", body: HTML }) : r.fulfill({ path: path.join(dir, "o", p), contentType: "text/javascript" }); });
    page = await ctx.newPage(); const fe = []; page.on("pageerror", (e) => fe.push(String(e).slice(0, 200)));
    await page.goto("http://banc.local/"); await page.waitForFunction(() => typeof window.__start === "function", null, { timeout: 20000 });
    await page.waitForTimeout(300); if (fe.length) throw new Error("Bündel: " + fe.join(" | "));
    await page.evaluate(() => window.__start());
    await page.waitForSelector("[data-anker='unterkunft-entscheidung.regel-kraftstoff']", { timeout: 20000 });
  } catch (e) { grund = String((e && e.message) || e).slice(0, 1500); }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); });

describe("Parcours 099 · Unterkunft-Entscheidung — la règle de trajet à la virgule", () => {
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });
  it("« 5,5 l/100 km », jamais « 5.5 l/100 km »", async () => {
    const t = await page.locator("[data-anker='unterkunft-entscheidung.regel-kraftstoff']").innerText();
    expect(t).toContain("5,5 l/100 km");
    expect(t).not.toContain("5.5 l/100 km");
  });
});
