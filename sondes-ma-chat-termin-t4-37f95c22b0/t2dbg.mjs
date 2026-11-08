import { chromium } from "playwright";
const PORT = +process.argv[2]; const b = await chromium.launch();
for (const [w, h] of [[390, 844], [320, 568]]) {
const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
await p.goto(`http://127.0.0.1:${PORT}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1000);
await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(2000);
console.log(w, JSON.stringify(await p.evaluate(() => { const e = document.querySelector(".chat-send-row .sendbtn"); const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
 const tb = document.querySelector("[data-anker=ma-tabbar]").getBoundingClientRect();
 return { send: [r.left, r.top, r.right, r.bottom].map(Math.round), tabbar: [Math.round(tb.top), Math.round(tb.bottom)], hit: hit.outerHTML.slice(0, 160), hitParent: hit.closest("button,[data-anker]")?.outerHTML.slice(0, 200), sendHtml: e.outerHTML.slice(0, 200), inner: innerHeight, jd: (()=>{const j=document.querySelector("[data-anker=josan-knopf]"); if(!j) return null; const q=j.getBoundingClientRect(); return [q.left,q.top,q.right,q.bottom].map(Math.round).concat(getComputedStyle(j).position, getComputedStyle(j).zIndex);})() }; })));
await p.screenshot({ path: process.env.S + `/resp/t2fix/dbg-${PORT}-${w}.png` });
await p.context().close(); }
await b.close();
