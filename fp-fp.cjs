// usage: node fp.cjs <outdir> <port> [theme=light]
const { chromium } = require("playwright");
const [, , OUT, PORT, THEME = "light"] = process.argv;
const steps = [
  ["b5-antraege", "team", [/^\s*Anträge & Belege/]],
  ["b6-abweichung", "heute", [/^\s*Abweichung melden/]],
  ["b7-urlaub", "stunden", [/Urlaub beantragen/]],
  ["b8-tank-senden", "tank", [/^\s*Senden/]],
  ["b9-tank-neu", "tank", [/Neue Anfrage/]],
  ["b4-ln", "plan", ["PREV", /LN hochladen|Leistungsnachweis/]],
];
(async () => {
  const b = await chromium.launch();
  for (const [n, tab, clicks] of steps) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: THEME });
    await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
    await p.route((u) => !/127\.0\.0\.1|localhost/.test(u.host || new URL(u).host), (r) => r.abort());
    await p.goto(`http://localhost:${PORT}/ma/${tab}?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp", { timeout: 60000 });
    if (THEME === "dark") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await p.waitForTimeout(2500);
    const wort = { heute: "Heute", plan: "Plan", stunden: "Stunden", team: "Team", tank: "Tank" }[tab];
    const k = p.locator(".tabbar button, .mx-tabbar button, nav button").filter({ hasText: new RegExp("^\\s*" + wort) }).last();
    if (await k.count()) await k.click();
    await p.waitForTimeout(7000);
    let log = [];
    for (const c of clicks) {
      try {
        if (c === "PREV") { const pv = p.locator('[aria-label*="orherige"], [aria-label*="zurück" i], [data-a*="prev"], button:has-text("‹")').first(); if (await pv.count()) { await pv.click(); log.push("prev ok"); } else log.push("prev ABSENT"); await p.waitForTimeout(1500); continue; }
        const l = p.locator("button, a, [role=button]").filter({ hasText: c, visible: true }).first();
        if (!(await l.count())) { log.push(String(c) + " ABSENT"); continue; }
        await l.scrollIntoViewIfNeeded(); await l.click(); log.push(String(c) + " ok"); await p.waitForTimeout(2000);
      } catch (e) { log.push(String(c) + " ERR " + e.message.slice(0, 80)); }
    }
    const info = await p.evaluate(() => {
      const vis = (e) => e.offsetParent !== null;
      const nat = [...document.querySelectorAll('select, input[type=date], input[type=time]')].filter(vis).map((e) => e.tagName + (e.type ? ":" + e.type : "") + "@" + (e.closest("label")?.textContent.trim().slice(0, 20) || ""));
      const modal = [...document.querySelectorAll(".modal, .modal-h, .kf-entry, .kf-liste, [class*=stepper]")].filter(vis).map((e) => e.className.toString().slice(0, 30)).slice(0, 6);
      const emo = (document.body.innerText.match(/\p{Extended_Pictographic}/gu) || []).join("");
      const btns = [...document.querySelectorAll(".mam-btn")].filter(vis).map((e) => { const s = getComputedStyle(e); return e.textContent.trim().slice(0, 18) + " bg=" + s.backgroundColor + " bd=" + s.borderTopWidth + " " + s.borderTopStyle; });
      const head = document.querySelector(".mx-top h1, .mx-top .mx-t, header h1")?.textContent.trim().slice(0, 40);
      return { nat, modal, emo: emo.slice(0, 40), btns, head };
    });
    console.log(n, JSON.stringify(log), JSON.stringify(info));
    await p.screenshot({ path: `${OUT}/${n}-${THEME}.png`, fullPage: false });
    await p.close();
  }
  await b.close();
})();
