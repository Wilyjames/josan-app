import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const [, , baum, name] = process.argv, S = "/tmp/claude-0/s/690000890703/scratchpad", H = "/home/user/josan-app";
const { createServer } = await import(pathToFileURL(H + "/node_modules/vite/dist/node/index.js")), { default: b } = await import(baum + "/vite.config.js");
const c = typeof b === "function" ? await b({ mode: "development", command: "serve" }) : b;
const srv = await createServer({ ...c, configFile: false, root: baum, cacheDir: S + "/vc-" + name, server: { port: name === "vorher" ? 5193 : 5194, hmr: false, watch: null, fs: { strict: false } }, logLevel: "error" }); await srv.listen();
const br = await createRequire(H + "/package.json")("playwright").chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }), p = await br.newPage({ viewport: { width: 390, height: 844 } });
const u = srv.resolvedUrls.local[0]; await p.goto(u + "robots.txt").catch(() => {});
await p.evaluate(async ([w, q]) => { window.W = await import(w); window.Q = await import(q); }, ["/@fs" + H + "/src/__tests__/erfahrung-1226/welt.js", "/src/modules/erfahrung/lageQuellen.js"]);
const cdp = await p.context().newCDPSession(p);
for (const r of [1, 4]) { await cdp.send("Emulation.setCPUThrottlingRate", { rate: r });
  console.log(name, "÷" + r, await p.evaluate(() => { const l = window.W.GROSS.lehren.map((x) => ({ ...x })), z = []; for (let i = 0; i < 7; i++) { const t = performance.now(); window.Q.lektionenFuerLage(l, { baustellen: window.Q.baustellenDerWoche(window.W.GROSS.week) }); z.push(Math.round((performance.now() - t) * 10) / 10); } return "erstes Mal " + z[0] + " ms, danach " + z.slice(1).sort((a, b) => a - b)[3] + " ms"; })); }
await br.close(); await srv.close(); process.exit(0);
