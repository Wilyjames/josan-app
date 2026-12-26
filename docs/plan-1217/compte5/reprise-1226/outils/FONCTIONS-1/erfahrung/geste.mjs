// node bild.mjs <arbre> <nom> : une page de banc (monde inventé), photographiée à 1440 et 390
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const [, , baum, name] = process.argv, S = "/tmp/claude-0/s/690000890703/scratchpad";
const H = "/home/user/josan-app";
const { createServer } = await import(pathToFileURL(H + "/node_modules/vite/dist/node/index.js"));
const { default: b } = await import(baum + "/vite.config.js");
const c = typeof b === "function" ? await b({ mode: "development", command: "serve" }) : b;
const srv = await createServer({ ...c, configFile: false, root: baum, cacheDir: S + "/vc-" + name, server: { port: name === "vorher" ? 5191 : 5192, hmr: false, watch: null, fs: { strict: false } }, logLevel: "error" });
await srv.listen();
const { chromium } = createRequire(H + "/package.json")("playwright");
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const [w, prof] of [[1440, "teamleiter"], [390, "teamleiter"], [390, "lohn"]]) {
  const p = await br.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  p.on("pageerror", (e) => console.log("FEHLER", String(e).slice(0, 300)));
  await p.goto(srv.resolvedUrls.local[0] + "_erf/geste.html?p=" + prof, { timeout: 90000 }); await p.waitForSelector("[data-anker='planung.lehren']", { timeout: 60000 }); await p.waitForTimeout(400);
  const z = () => p.$$eval("[data-lehre]", (l) => l.length), offen = async () => (await p.evaluate(() => window.lies())).filter((l) => (l.ereignisse || []).length).map((l) => l.id + ":" + l.ereignisse.map((e) => e.art + "/" + e.grund).join(","));
  const bild = async (n) => (await p.$("[data-anker='planung.lehren']")).screenshot({ path: `${S}/seite/geste-${prof}-${w}-${n}.png` });
  const k = await p.$("[data-lehre='a-ln'] button"); console.log(prof, w, "Zeilen", await z(), "Knopf", !!k, "Breite", await p.evaluate(() => document.documentElement.scrollWidth)); await bild(1);
  if (k) { await k.click(); await p.waitForTimeout(900); console.log(" nach Schließen", await z(), await offen(), await p.evaluate(() => window.gefragt)); await bild(2); await p.click("[data-anker='planung.lehre-zurueck']"); await p.waitForTimeout(900); console.log(" nach Rückgängig", await z(), await offen()); }
}
await br.close(); await srv.close(); process.exit(0);
