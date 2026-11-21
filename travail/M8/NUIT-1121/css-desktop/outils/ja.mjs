import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const profil = process.argv[2] || "Fuhrpark";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=dispo");
const b = page.getByRole("button").filter({ hasText: new RegExp("^" + profil) }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached" }); await page.waitForTimeout(2000);
for (const v of ["assistent", "lage"]) {
  const ok = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (b) b.click(); return !!b; }, v); await page.waitForTimeout(1500);
  console.log(v, ok, JSON.stringify(await page.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width > 2).map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return `${e.tagName}.${String(e.className).slice(0, 50)} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}] ${c.position} «${(e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 20)}»`; });
    const fab = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.position === "fixed" && r.left > 1150 && r.top > 650 && r.width > 20 && r.width < 120; }).map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName}.${String(e.className).slice(0, 60)} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}] anker=${e.dataset.anker || ""} «${e.getAttribute("aria-label") || ""}»`; });
    const frag = [...document.querySelectorAll("button")].filter((e) => /^Fragen$/.test((e.innerText || "").trim())).map((e) => { const r = e.getBoundingClientRect(); let p = e.parentElement; return `${e.className} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}] parent=${p.tagName}.${p.className} gp=${p.parentElement.tagName}.${p.parentElement.className}`; });
    return { fab, frag }; }), null, 0));
}
await br.close();
