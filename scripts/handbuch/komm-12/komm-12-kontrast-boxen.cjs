// Relève les boîtes des cibles + la couleur d'encre calculée ; le FOND est lu au pixel sur la capture.
const { chromium } = require("playwright");
const fs = require("fs"); const path = require("path");
const OUT = process.env.KP_OUT || "/tmp/komm-12-kontrast";
fs.mkdirSync(OUT, { recursive: true });
const CIBLES = {
  "chead titre": "#chead .km-min0 b", "chead sous-titre": "#chead .km-min0 small",
  "liste nom": "#clist .row:not([aria-current=\"true\"]) .nm", "liste apercu": "#clist .row:not([aria-current=\"true\"]) .pv",
  "liste heure": "#clist .row:not([aria-current=\"true\"]) .tm", "liste nom ouverte": "#clist .row[aria-current=\"true\"] .nm",
  "filtre actif": "#km-kopf .chip[aria-pressed=\"true\"]", "filtre inactif": "#km-kopf .chip:not([aria-pressed=\"true\"])",
  "rail actif": "#rail .rb[aria-current=\"true\"] .lb", "rail inactif": "#rail .rb:not([aria-current=\"true\"]) .lb",
  "bulle autre": "#msgs .m:not(.me) .bub .txt", "ma bulle": "#msgs .m.me .bub .txt",
  "ma bulle heure": "#msgs .m.me .bub .meta", "separateur jour": "#msgs .daypill",
  "type actif": "#typeRow>button[aria-pressed=\"true\"]", "type inactif": "#typeRow>button:not([aria-pressed=\"true\"])",
};
(async () => {
  const br = await chromium.launch();
  const rapport = {};
  for (const [w, h] of [[1920, 1080], [412, 915]]) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.goto("http://localhost:5231/?dev=dispo&welt=komm");
    await p.waitForTimeout(8000);
    await p.getByText("Geschäftsführung", { exact: true }).first().click();
    await p.waitForTimeout(6000);
    await p.evaluate(() => document.querySelector('.side [data-view="showroom"]').click());
    await p.waitForTimeout(4000);
    await p.evaluate(() => { const r = [...document.querySelectorAll('#clist .row')]; r[0] && r[0].click(); });
    await p.waitForTimeout(2500);
    for (const th of ["light", "dark"]) {
      await p.evaluate((t) => { if (t === "dark") document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, th);
      await p.waitForTimeout(500);
      const k = `${w}-${th}`;
      await p.screenshot({ path: path.join(OUT, k + ".png") });
      // seconde prise, SANS encre : le pixel sous le texte donne le fond réel (dégradés compris)
      await p.addStyleTag({ content: "#komm-maquette *{color:transparent!important;text-shadow:none!important}#komm-maquette svg{visibility:hidden!important}", id: "kp-ohne-tinte" });
      await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(OUT, k + "-fond.png") });
      await p.evaluate(() => { const e = [...document.querySelectorAll("style")].find((x) => x.textContent.includes("kp-ohne-tinte") || x.textContent.includes("color:transparent!important")); if (e) e.remove(); });
      await p.waitForTimeout(250);
      rapport[k] = await p.evaluate((C) => {
        const o = {};
        for (const [n, s] of Object.entries(C)) {
          const e = document.querySelector(s); if (!e) { o[n] = null; continue; }
          const b = e.getBoundingClientRect(); const cs = getComputedStyle(e);
          if (b.width < 2 || b.height < 2) { o[n] = null; continue; }
          o[n] = { box: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], encre: cs.color, fs: parseFloat(cs.fontSize), fw: Number(cs.fontWeight) };
        }
        return o;
      }, CIBLES);
    }
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, "boxen.json"), JSON.stringify(rapport));
  await br.close();
  console.log("ok");
})();
