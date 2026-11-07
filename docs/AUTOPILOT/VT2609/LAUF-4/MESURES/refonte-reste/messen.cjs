// Mesure refonte-reste : ce qui colle se pose sous l'en-tête ; l'en-tête reste cliquable ;
// le champ de date vide a la boîte d'un champ rempli. node rr-mess.cjs <port> <sortie.json>
const { chromium } = require("playwright");
const fs = require("fs");
const PORT = process.argv[2]; const OUT = process.argv[3];
const BREITEN = (process.argv[4] || "1440").split(",").map(Number);
(async () => {
  const br = await chromium.launch();
  const res = [];
  for (const w of BREITEN) {
    const p = await br.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(`http://localhost:${PORT}/?dev=dispo`);
    await p.waitForTimeout(9000);
    await p.getByText("Geschäftsführung", { exact: true }).first().click();
    await p.waitForTimeout(7000);
    const views = await p.evaluate(() => [...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")));
    for (const v of [...new Set(views)]) {
      await p.evaluate((x) => document.querySelector(`.side [data-view="${x}"]`)?.click(), v);
      await p.waitForTimeout(1800);
      for (const th of ["s2", "s3"]) {
        await p.evaluate((t) => { const l = document.querySelector(".main>.mainbar+.nav-faden .nav-faden-liste"); if (!l) return; l.querySelectorAll("li[data-sim]").forEach((x) => x.remove()); if (t === "s3") { while (l.children.length < 3) { const c = l.lastElementChild.cloneNode(true); c.setAttribute("data-sim", "1"); l.appendChild(c); } } }, th);
        await p.waitForTimeout(150);
        for (const scroll of [0, 700]) {
          const r = await p.evaluate((sc) => {
            const sc_el = [document.scrollingElement, ...document.querySelectorAll(".main,.content")].find((e) => e && e.scrollHeight > e.clientHeight + 50);
            if (sc_el) sc_el.scrollTop = sc;
            window.scrollTo(0, sc);
            return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
              const main = document.querySelector(".shell .main");
              const mb = main && main.querySelector(":scope>.mainbar");
              const nf = main && main.querySelector(":scope>.mainbar+.nav-faden");
              if (!mb || !nf) return ok({ fil: false });
              const unten = Math.max(mb.getBoundingClientRect().bottom, ...[...nf.children].map((c) => c.getBoundingClientRect().bottom));
              const stufen = nf.querySelectorAll(".nav-faden-liste>li").length;
              const fehler = [];
              //  (a) un collant de la page posé (collé) au-dessus du bas de l'en-tête
              for (const el of main.querySelectorAll(".content *")) {
                const cs = getComputedStyle(el);
                if (cs.position !== "sticky") continue;
                const b = el.getBoundingClientRect();
                if (b.height < 2 || b.bottom <= 0 || cs.display === "none" || cs.visibility === "hidden") continue;
                if (el.closest(".modal")) continue;
                const top = parseFloat(cs.top) || 0;
                const geklebt = Math.abs(b.top - top) < 1.5;     // il est à sa position de collage
                if (geklebt && b.top < unten - 1) fehler.push(`colle sous l'en-tête: .${[...el.classList].join(".")} top=${b.top.toFixed(0)} < ${unten.toFixed(0)}`);
              }
              //  (b) fil, cloche, loupe : le point appartient à l'en-tête
              const ziele = [...nf.querySelectorAll(".nav-faden-teil,.nav-faden-stern,.nav-faden-link"), ...mb.querySelectorAll("button")];
              for (const z of ziele) {
                const b = z.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
                const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                if (h && !z.contains(h) && !h.contains(z) && !(mb.contains(h) || nf.contains(h)))
                  fehler.push(`recouvert: ${(z.className || z.tagName).toString().slice(0, 40)} par .${h.className && h.className.toString().slice(0, 40)}`);
              }
              //  (c) champ de date vide = rempli (même conteneur .wis / .amp)
              for (const cont of document.querySelectorAll(".wis,.amp")) {
                const leer = cont.querySelector(".datum-feld.leer"), voll = cont.querySelector(".datum-feld:not(.leer)");
                if (!leer || !voll) continue;
                const a = getComputedStyle(leer), c = getComputedStyle(voll);
                for (const k of ["paddingLeft", "fontSize", "borderTopWidth", "height"]) if (a[k] !== c[k]) fehler.push(`date vide ${cont.className.split(" ")[0]} ${k}: ${a[k]} ≠ ${c[k]}`);
              }
              ok({ fil: true, stufen, unten, fehler });
            })));
          }, scroll);
          res.push({ w, v, th, scroll, ...r });
        }
      }
      await p.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    }
    await p.close();
  }
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  const mitFil = res.filter((x) => x.fil);
  const fails = mitFil.flatMap((x) => x.fehler.map((f) => `${x.w} ${x.v} ${x.th} s${x.scroll}: ${f}`));
  console.log(`messungen=${res.length} mit_fil=${mitFil.length} stufen3=${mitFil.filter((x) => x.stufen >= 3).length} FAIL=${fails.length}`);
  for (const f of [...new Set(fails.map((x) => x.replace(/^\d+ \S+ \S+ s\d+: /, "")))].slice(0, 40)) console.log("  ", f);
  await br.close();
})();
