import { browser, ouvrir } from "./balai.mjs";
const SEL = [".kf-vt", ".kf-vh", ".kf-bew-b.pos", ".kf-frei", ".kf-pruef-h"];
const { page } = await ouvrir(); page.on("dialog", (d) => d.dismiss().catch(() => {}));
const compte = () => page.evaluate((s) => s.map((x) => x + ":" + [...document.querySelectorAll(x)].filter((e) => e.getBoundingClientRect().width > 0).length).filter((x) => !x.endsWith(":0")).join(" "), SEL);
const btns = () => page.evaluate((process_dlg) => [...document.querySelectorAll("button, [role=button], summary, [role=tab]")].filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[data-anker=ma-tabbar]") && (!process_dlg || e.closest("[role=dialog],.sheet,.mx-blatt,.modal"))).map((e) => (e.getAttribute("aria-label") || e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 30) + (e.dataset.anker ? "[" + e.dataset.anker + "]" : "")).join(" · "), !!process.env.DLG);
await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 }); await page.waitForTimeout(900);
for (const pas of process.argv.slice(3)) { const [typ, v] = pas.split("="); 
  if (typ === "tab") await page.locator(`[data-anker=ma-tab-${v}]`).first().click(); else if (typ === "a") await page.evaluate((v) => document.querySelector(`[data-anker="${v}"]`).click(), v); else await page.evaluate((v) => [...document.querySelectorAll("button, [role=button], summary, a")].filter((e) => e.getBoundingClientRect().width > 0).find((e) => (e.innerText || "").includes(v)).click(), v);
  await page.waitForTimeout(1300); console.log("→", pas, "|", await compte()); }
console.log((await btns()).slice(0, 1800));
if (process.env.DUMP) console.log(await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog],.sheet,.modal")].pop() || document.body; return d.innerText.replace(/\s+/g, " ").slice(0, 900) + " || " + [...d.querySelectorAll("input,select,textarea,button:disabled")].map((e) => e.tagName + ":" + (e.type || "") + ":" + (e.placeholder || e.name || e.innerText || "").slice(0, 25) + (e.disabled ? "(dis)" : "")).join(" · "); }));
await browser.close();
