const { chromium } = require("playwright"), fs = require("node:fs"); (async () => {
const L = process.argv.slice(3), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1800, height: 900 } });
await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:8px;background:#888">${L.map((f) => `<img style="height:880px" src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}">`).join("")}</body>`); await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close(); })();
