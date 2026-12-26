// montage.mjs <ziel.png> <höhe> <bild…> : mehrere eigene Bilder nebeneinander
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright')
const [, , Z, H, ...B] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 100, height: 100 } })
await p.setContent(`<body style="margin:0;display:inline-flex;gap:16px;background:#777;padding:16px;align-items:flex-start">${B.map((x) => `<img style="height:${H}px" src="data:image/png;base64,${fs.readFileSync(x).toString('base64')}">`).join('')}</body>`)
await p.waitForTimeout(300); const r = await p.evaluate(() => { const x = document.body.getBoundingClientRect(); return [Math.ceil(x.width), Math.ceil(x.height)] }); await p.setViewportSize({ width: r[0], height: r[1] }); await p.screenshot({ path: Z }); console.log(Z, r.join('x')); await b.close()
