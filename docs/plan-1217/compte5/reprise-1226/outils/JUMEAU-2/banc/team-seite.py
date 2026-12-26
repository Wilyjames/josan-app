S='/tmp/claude-0/s/419036702540/scratchpad/b/'
t=open(S+'team-bank.mjs').read()
i=t.index('const ma = (await f.evaluate')
t=t[:i]+r'''
const W = [["person", "haus:ma.0"], ["baustelle", "haus:bs.0"], ["fuhrpark", "haus:fuhrpark"], ["lohn", "haus:lohn"]];
const team = async () => (await stadt()).evaluate(() => ({ da: TEAMS.da(), k: [...document.querySelectorAll("#seite .teamk,#fenster .teamk")].filter((e) => e.getClientRects().length).map((e) => [e.innerText.trim(), e.dataset.do, ...["left", "top", "width", "height"].map((q) => Math.round(e.getBoundingClientRect()[q]))]) }));
for (const [n, h] of W) { await (await stadt()).evaluate((x) => { const d = document.getElementById("fenster"); if (d.open) d.close(); oeffnen(x.slice(5)); }, h); await p.waitForTimeout(1200); console.log(n, JSON.stringify(await team())); await p.screenshot({ path: `${S}/ts-${n}-${N}.png` });
  const k = (await stadt()).locator("#seite .teamk").first(); if (await k.count()) { await k.click({ timeout: 8000 }).catch((e) => console.log("klick", e.message.slice(0, 160))); await p.waitForTimeout(1200); await s.ruhig(6000); console.log("  auf", JSON.stringify(await lage()).slice(0, 330)); await p.screenshot({ path: `${S}/ts-${n}-auf-${N}.png` }); await p.click('[data-geste="team-stadt-zu"]', { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(500); } }
console.log("Ursachen", JSON.stringify(await (await stadt()).evaluate(() => Object.keys(HAUS).filter((h) => (STAU.haus(h) || { u: [] }).u.length).map((h) => [h, STAU.haus(h).u.map((x) => x.u + x.l.length).join()]).slice(0, 25))));
console.log("Konsole", s.konsole.slice(0, 12), s.http4.slice(0, 12)); await s.zu(); await bank.zu(); process.exit(0);
'''
open(S+'team-seite.mjs','w').write(t)
