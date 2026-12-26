#!/bin/bash
# zeig.sh <port> <drole> <breite> <seite> <css-selector|y-zahl> <datei> [dark] [hoehe]
S=/tmp/claude-0/s/690000890703/scratchpad
cat > $S/g/_z_$$.js <<JS
const s = S["z$2$3"] || await neu("z$2$3", "$2", $3); await s.geh("/$4"); await s.page.waitForTimeout(${WARTE:-3500}); await s.ruhig(10000);
await s.page.evaluate((t) => { document.documentElement.dataset.theme = t; }, "${7:-light}");
const r = await s.page.evaluate(async (sel) => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 900) { scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); } scrollTo(0,0); await new Promise(r => setTimeout(r, 300)); if (/^\d+$/.test(sel)) return { y: +sel, t: "y" }; const e = document.querySelector(sel); if (!e) return { y: 0, t: "nicht gefunden: " + sel }; const r = e.getBoundingClientRect(); return { y: Math.max(0, Math.round(r.top + scrollY) - 60), t: sel + " " + Math.round(r.width) + "x" + Math.round(r.height) + " @" + Math.round(r.top + scrollY) }; }, \`$5\`);
const H = await s.page.evaluate(() => document.documentElement.scrollHeight);
await s.page.screenshot({ path: "$6", type: "jpeg", quality: 72, fullPage: true, clip: { x: 0, y: r.y, width: $3, height: Math.min(${8:-900}, H - r.y) } }); log(r.t + " H=" + H);
JS
curl -s -m 150 --data-binary @$S/g/_z_$$.js http://127.0.0.1:$1/; rm -f $S/g/_z_$$.js
