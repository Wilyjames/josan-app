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
for (const w of [1440, 390]) {
  const p = await br.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  p.on("pageerror", (e) => console.log("FEHLER", String(e).slice(0, 300)));
  await p.goto(srv.resolvedUrls.local[0] + "_erf/index.html", { timeout: 90000 });
  await p.waitForSelector("[data-dimension=erfahrung]", { timeout: 90000 });
  await p.click("[data-dimension=erfahrung] summary");
  await p.waitForTimeout(500);
  await (await p.$("[data-anker='lage.dimensionen']")).screenshot({ path: `${S}/seite/lage-${name}-${w}.png` });
  const l = await p.$("[data-anker='planung.lehren']");
  if (l) await l.screenshot({ path: `${S}/seite/plan-${name}-${w}.png` });
  const k = await p.$$("[data-dimension=erfahrung] .lgn-reihe");
  if (k[0]) await k[0].click();
  console.log(name, w, "Zeilen", k.length, JSON.stringify(await p.evaluate(() => window.geklickt)), "Breite", await p.evaluate(() => document.documentElement.scrollWidth));
}
await br.close(); await srv.close(); process.exit(0);
