#!/bin/bash
# shot.sh <port> <drole> <breite> <seite> <datei.jpg> [dunkel]
S=/tmp/claude-0/s/690000890703/scratchpad
cat > $S/g/_shot_$$.js <<JS
const s = await neu("x$3", "$2", $3, { dunkel: ${6:-false} }); await s.geh("/$4"); await s.page.waitForTimeout(${WARTE:-5000});
await s.page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); }); await s.page.waitForTimeout(800);
await s.bild("$5", { fullPage: true }); log(await s.page.evaluate(() => location.pathname + " h=" + document.documentElement.scrollHeight + " w=" + document.documentElement.scrollWidth));
JS
curl -s --data-binary @$S/g/_shot_$$.js http://127.0.0.1:$1/; rm -f $S/g/_shot_$$.js
