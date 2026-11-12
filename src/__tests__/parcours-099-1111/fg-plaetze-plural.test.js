// P099-07 (banc rouge du parcours 099, vert depuis le correctif m2/zero-p099-07) : la carte d'une Fahrt dit « 4 Platz/Plätze frei », « 1 Platz/Plätze frei » — un libellé à barre au lieu de l'allemand — à verdir par la correction dans src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:384
//
// Parcours 099 (Administrator, téléphone 390×844 puis bureau, 11.11.2026) : Fahrgemeinschaften › Fahrten,
// « + Neue Fahrt » 4 places → « 4 Platz/Plätze frei » ; trois Mitfahrer → « 1 Platz/Plätze frei ».
// Attendu : « 4 Plätze frei », « 1 Platz frei » (la maison accorde déjà ses nombres ailleurs).
// Banc de comportement dans un vrai navigateur : l'écran empaqueté par rolldown, rendu par react-dom,
// magasin en mémoire avec deux Fahrten du jour (4 places libres ; 1 place libre).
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
    const dir = mkdtempSync(path.join(os.tmpdir(), "p099-fg-"));
    const imp = (p) => JSON.stringify(path.join(W, p));
    writeFileSync(path.join(dir, "e.jsx"), `import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query"; import { queryClient } from ${imp("src/data/queryClient.js")};
import { setDemo, MEM } from ${imp("src/lib/storage.js")}; import { heuteIso } from ${imp("src/lib/dates.js")}; import E from ${imp("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx")};
window.__start = () => { setDemo(true); const d = heuteIso(); const F = (id, plaetze, mit) => ({ id, datum: d, baustelle: "BÜ Testdorf " + id, abfahrtZeit: "06:30", fahrerName: "Fahrer " + id, plaetze, mitfahrer: mit.map((n) => ({ maId: null, name: n })) });\n  MEM["state:fahrgemeinschaft"] = { fahrten: [F("a", 4, []), F("b", 4, ["Eins", "Zwei", "Drei"])] };\n  createRoot(document.getElementById("w")).render(h(QueryClientProvider, { client: queryClient }, h(E, { toast: () => {}, akteur: "banc", drole: "master", startSeg: "fahrten" }))); };`);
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
    await page.waitForFunction(() => document.body.innerText.includes("Fahrer b"), null, { timeout: 20000 });
  } catch (e) { grund = String((e && e.message) || e).slice(0, 1500); }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); });

describe("Parcours 099 · Fahrgemeinschaft — les places libres en allemand", () => {
  it("garde : le paquet ne porte aucune valeur VITE_SUPABASE_* du conteneur", () => {
    const werte = Object.entries(process.env).filter(([k, v]) => /^VITE_SUPABASE_/.test(k) && v && v.length > 3 && v !== FAUX_KEY && !(/_URL/.test(k) && istFalscheAdresse(v))).map(([, v]) => v);   // les valeurs mortes (banc-ohne-prod) ne comptent pas
    expect(buendel.length, "paquet vide").toBeGreaterThan(0);
    expect(werte.filter((v) => buendel.includes(v)).length, "une valeur VITE_SUPABASE_* du conteneur est dans le paquet").toBe(0);
  });
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });
  it("« 4 Plätze frei » et « 1 Platz frei », jamais « Platz/Plätze »", async () => {
    const t = await page.locator("#w").innerText();
    expect(t).not.toContain("Platz/Plätze");
    expect(t).toContain("4 Plätze frei");
    expect(t).toContain("1 Platz frei");
  });
});
