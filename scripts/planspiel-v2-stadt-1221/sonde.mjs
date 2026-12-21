// K-PS-STADT (L15) — sonde de débogage du banc (même serveur que carte-390.mjs) : l'état de la couche dans l'hôte.
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const q = process.argv[2] || "p=chefin&alle=1&stand=banc&an=planspiel:v2_stadt_echt_1221";
const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const log = [];
page.on("pageerror", (e) => log.push("ERR " + e.message.slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") log.push(m.type() + " " + m.text().slice(0, 300)); });
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(`${basis}/scripts/planspiel-v2-stadt-1221/szene/carte.html?${q}`, { timeout: 180000 });
await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
await page.click('[data-geste="planspiel-reiter-planspiel"]');
await page.waitForTimeout(15000);
const info = await page.evaluate(() => ({ text: (document.querySelector('[data-anker="v2.stadt.echt"]')?.innerText || "").slice(0, 400),
  tor: !!document.querySelector(".ps1215-tor"), kinder: [...(document.querySelector(".ps1215-tor")?.children || [])].map((e) => e.className + "|" + (e.getAttribute("data-anker") || "")),
  echt: document.querySelectorAll('[data-anker="v2.stadt.echt"]').length, alt: document.querySelectorAll('[data-anker="v2.stadt"]').length,
}));
const leser = await page.evaluate(async () => { const S = await import("/src/modules/v2/anschluss/sicht.js"); const V = await import("/src/lib/verlauf.js"); const R = await import("/src/lib/rechteSpeicher.js"); const L = S.aktuellerLeser(); return { akteur: V.verlaufAkteur(), profil: L.profil, gelesen: L.gelesen, plan: L.darf && L.darf.plan, rexp: Object.keys(R).filter((k) => /zeilen|stand|gelesen/i.test(k)) }; });
console.log(JSON.stringify({ leser, info, log: log.filter((l) => !/realtime/.test(l)).slice(0, 15) }, null, 1));
await browser.close(); await server.close();
