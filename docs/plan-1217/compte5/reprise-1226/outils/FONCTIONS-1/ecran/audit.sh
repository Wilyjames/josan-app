#!/bin/bash
# audit.sh <port> <drole> <breite> <seiten,komma> <aus.jsonl>
S=/tmp/claude-0/s/690000890703/scratchpad
{ cat <<JS
const fs = await import("node:fs"); 
JS
cat $S/g/audit-fn.js
cat <<JS
const s = await neu("au$2$3", "$2", $3); const p = s.page; const out = [];
for (const seite of "$4".split(",")) { try { await s.geh("/" + seite); await p.waitForTimeout(2500); await s.ruhig(15000);
  await p.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 800) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); }); await p.waitForTimeout(500);
  const ort = await p.evaluate(() => location.pathname); const hell = await p.evaluate(AUDIT, "hell");
  await p.evaluate(() => { const st = document.createElement("style"); st.id = "au-ruhe"; st.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}"; document.head.appendChild(st); document.documentElement.dataset.theme = "dark"; }); await p.waitForTimeout(700); const dunkel = (await p.evaluate(AUDIT, "dunkel")).filter((x) => x[0] === "kontrast");
  await p.evaluate(() => { document.documentElement.dataset.theme = "light"; const st = document.getElementById("au-ruhe"); if (st) st.remove(); });
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  fs.appendFileSync("$5", JSON.stringify({ p: "$2", b: $3, seite, ort, h, hell, dunkel }) + "\n"); out.push(seite + " " + ort + " h=" + h + " hell=" + hell.length + " dunkel=" + dunkel.length);
 } catch (e) { out.push(seite + " FEHLER " + String(e.message).slice(0, 120)); } }
await s.zu(); delete S["au$2$3"]; log(out.join("\n"));
JS
} > $S/g/_au_$$.js
curl -s --max-time 900 --data-binary @$S/g/_au_$$.js http://127.0.0.1:$1/; rm -f $S/g/_au_$$.js
