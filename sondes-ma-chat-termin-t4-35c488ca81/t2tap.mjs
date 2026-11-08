import { chromium } from "playwright";
const PORT = +process.argv[2]; const b = await chromium.launch();
for (const [w, h] of (process.env.G || "320x568,568x320,360x640,375x667,667x375,390x844,844x390,414x896,896x414,768x1024,1024x768,1280x800,1440x900,1920x1080").split(",").map((s) => s.split("x").map(Number))) {
const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
await p.goto(`http://127.0.0.1:${PORT}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1000);
await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(2000);
const vorher = await p.locator(".chat-bubble, .bubble, [class*=bubble]").count();
await p.locator("textarea.chat-ta").evaluate((e) => { const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set; set.call(e, "Tapprobe"); e.dispatchEvent(new Event("input", { bubbles: true })); });
await p.waitForTimeout(300);
const r = await p.locator(".chat-send-row .sendbtn").boundingBox();
await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(1200);
const st = await p.evaluate(() => ({ ta: document.querySelector("textarea.chat-ta")?.value, josanOffen: !!document.querySelector(".jd-panel, [data-anker^='josan-dialog'], [role=dialog]") }));
console.log(`${w}x${h}`, st.ta === "" ? "ENVOYÉ" : "PAS ENVOYÉ", JSON.stringify(st));
if (w === 390) await p.screenshot({ path: process.env.S + `/resp/t5/tap-${PORT}-${w}.png` });
await p.context().close(); }
await b.close();
