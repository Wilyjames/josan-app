// Contrôle de la vue d'ouverture 2D (couche « essenz ») : joue chaque interaction de chaque Blickwinkel en 390 et en 1440,
// répond « Ja » aux étapes qui l'attendent, ouvre le schéma d'un élément, compte les erreurs. Serveur attendu : http://localhost:8799/
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [n, vw, vh] of [["m", 390, 844], ["d", 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 }); const errs = [];
    p.on("pageerror", (e) => errs.push("PE " + e.message + " " + (e.stack || "").split("\n").slice(1, 3).join("|"))); p.on("console", (m) => { if (m.type() === "error" || /essenz|angehalten/.test(m.text())) errs.push(m.text()); });
    await p.goto("http://localhost:8799/index.html"); await p.waitForTimeout(6000);
    const el = await p.$(".zw-buehne"); await el.screenshot({ path: `/tmp/essenz-${n}0.png` });
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    let schritte = 0, ja = 0, laeufe = 0;
    for (const tab of ["stunden", "stoerung", "ablauf", "zwilling", "regelkreis"]) {
      await p.evaluate((t) => document.querySelector(`.es-bw button[data-bw=${t}]`).click(), tab);
      const sel = ".es-liste button[data-ev],.es-liste button[data-abl],.es-liste button[data-kette],.es-liste button[data-stunden],.es-liste button[data-rk]";
      const n2 = await p.evaluate((s) => document.querySelectorAll(s).length, sel);
      for (let i = 0; i < n2; i += 1) {
        await p.evaluate(([s, i2]) => document.querySelectorAll(s)[i2].click(), [sel, i]); laeufe += 1;
        for (let k = 0; k < 60; k += 1) { schritte += 1; const w = await p.evaluate(() => { const j = document.querySelector(".es-spiel button[data-sp=ja]"); if (j) { j.click(); return "ja"; } const x = document.querySelector(".es-spiel button[data-sp=weiter]"); if (x && !x.disabled) { x.click(); return "w"; } return ""; }); if (w === "ja") ja += 1; if (!w) break; }
        if (n === "d" && i === 0) { await p.waitForTimeout(1500); await el.screenshot({ path: `/tmp/essenz-${tab}.png` }); }
        await p.evaluate(() => document.querySelector(".es-spiel button[data-sp=zu]").click());
      }
    }
    await p.evaluate(() => document.querySelector(".es-bw button[data-bw=stunden]").click());
    await p.evaluate(() => document.querySelector('.e2n[data-e="g3"]').dispatchEvent(new MouseEvent("click", { bubbles: true }))); await p.waitForTimeout(700);
    const innen = await p.evaluate(() => { const x = document.querySelector(".e2-innen"); return x ? x.querySelectorAll(".e2n").length : -1; }); await el.screenshot({ path: `/tmp/essenz-${n}i.png` });
    await p.evaluate(() => document.querySelector(".e2-innen button[data-k]").click()); await p.waitForTimeout(600);
    const karte = await p.evaluate(() => { const k = document.querySelector("#zs-karte"); return k && !k.hidden ? k.querySelector("h3").textContent : null; });
    console.log(n, "Läufe", laeufe, "Schritte", schritte, "Ja", ja, "Fehler", errs.length, "Überlauf", ov, "Schema-Elemente", innen, "Fenster", karte); errs.slice(0, 5).forEach((e) => console.log("  ", e.slice(0, 260))); await p.close();
  }
  await b.close();
})();
