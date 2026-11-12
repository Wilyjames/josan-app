// Terrain 2 : MA envoie un Sonstiger Antrag (Arbeitskleidung) → la GF le reçoit → réponse → MA la voit
import path from "node:path";
const K = await import(new URL("./kopf.mjs", import.meta.url).href);
const { db, login, klick, zaehle, L, OUT } = K;
const VP = 390; const id = Date.now() % 100000; const G = `BA09-Kleidung-${id}`; const G2 = `BA09-Werkzeug-${id}`;
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `T2-${n}.png`) }).catch(() => {});
const kurz = (a) => a.map((x) => x.slice(0, 110));
async function senden(p, typ, text) {
  await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(1000);
  await p.locator("[data-a='w-sheet'][data-v='menu']").first().click(); await p.waitForTimeout(800);
  await p.locator(`[data-a='w-form'][data-v='${typ}']`).first().click(); await p.waitForTimeout(1000);
  await p.locator("textarea:visible").first().fill(text);
  await p.getByRole("button", { name: /Antrag senden|Senden/ }).first().click(); await p.waitForTimeout(3000);
}
const ma = await login("mitarbeiter", VP); const p = ma.page;
await senden(p, "sonst", G); await shot(p, "1-gesendet");
const n1 = ma.st.schreib.length;
L("T2a 1er : " + JSON.stringify(kurz(ma.st.schreib.filter((x) => !/^200 POST \/rest\/v1\/rpc\/(app_state_eigen_viele_lesen|verlauf_anhaengen|plan_wochen_lesen|team_)/.test(x)).slice(-8))));
await senden(p, "sonst", G2);
L("T2a 2e : " + JSON.stringify(kurz(ma.st.schreib.slice(n1).filter((x) => /sonstige_antraege/.test(x)))));
L("MA konsole " + JSON.stringify(ma.st.konsole));
await ma.ctx.close();
const gf = await login("chefin", VP); const q = gf.page;
const ziel = await q.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((x) => /Anträge/.test(x)));
L("GF boutons Anträge " + JSON.stringify(ziel));
await klick(q, "button", "^Anträge entscheiden"); await q.waitForTimeout(2500);
if (!(await zaehle(q, G))) { await klick(q, "nav.side-nav button, nav button, button", "^Kommunikation$"); await q.waitForTimeout(800); await klick(q, "button", "^Anträge$"); await q.waitForTimeout(2000); }
await shot(q, "2-gf");
const karte = (G) => q.evaluate((G) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(G) && x.querySelectorAll("button").length > 0).pop(); return k ? { text: k.innerText.replace(/\n/g, " ¦ ").slice(0, 300), knoepfe: [...k.querySelectorAll("button")].map((b) => b.innerText.trim()) } : null; }, G);
L("GF voit " + await zaehle(q, G) + " carte " + JSON.stringify(await karte(G)));
await q.evaluate((G) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(G) && x.querySelectorAll("button").length > 0).pop(); const b = k && [...k.querySelectorAll("button")].find((x) => /Genehmigen/.test(x.innerText)); if (b) { b.scrollIntoView(); b.click(); } }, G);
await q.waitForTimeout(1200);
await q.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog], [aria-modal=true]")].pop(); const b = d && [...d.querySelectorAll("button")].filter((x) => /^(Ja, )?genehmigen$/i.test(x.innerText.trim())).pop(); if (b) b.click(); });
await q.waitForTimeout(2500); await shot(q, "3-genehmigt");
L("GF après " + JSON.stringify(await karte(G)) + " fehl " + JSON.stringify(gf.st.fehl) + " konsole " + JSON.stringify(gf.st.konsole));
await gf.ctx.close();
const m2 = await login("mitarbeiter", VP); const r = m2.page;
L("cloche « " + await r.evaluate(() => (document.querySelector("[aria-label*='Benachrichtig' i]") || {}).getAttribute?.("aria-label")) + " »");
await r.evaluate(() => { const b = document.querySelector("[aria-label*='Benachrichtig' i]"); if (b) b.click(); }); await r.waitForTimeout(1500); await klick(r, "button", "^Alle$"); await r.waitForTimeout(800); await shot(r, "4-glocke");
L("MA cloche : " + (await r.evaluate(() => document.body.innerText)).split("\n").filter((x) => /Antrag|genehmigt/i.test(x)).slice(0, 6).join(" ¦ "));
await r.keyboard.press("Escape"); await klick(r, "nav.tabbar button, nav button", "^Team"); await r.waitForTimeout(1000); await klick(r, "button, [role=button]", "^Für dich"); await r.waitForTimeout(1200); await shot(r, "5-fuerdich");
L("MA Für dich : " + (await r.evaluate(() => document.body.innerText)).split("\n").filter((x) => /Antrag|genehmigt/i.test(x)).slice(0, 6).join(" ¦ ") + " konsole " + JSON.stringify(m2.st.konsole));
await K.browser.close(); K.server.close(); process.exit(0);
