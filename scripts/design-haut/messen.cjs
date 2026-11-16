// ============================================================
//  03.11.2026 · DESIGN-HAUT — Messbank (Fotos + berechnete Stile).
//  Aufruf : node scripts/design-haut/messen.cjs <ausgabeordner> [port]
//  Fotografiert 15 Schirme der Dispo (Profil Geschäftsführung) hell und
//  dunkel, bei 1440 und 390, und schreibt die BERECHNETEN Stile der
//  gemeinsamen Grundbausteine (.sec, .kpi, .tbl th/td, .btn-*, .inp, .seg2,
//  .wchip, .okrow) nach stile.json : so sieht man, ob eine Regel wirklich
//  greift, statt es anzunehmen.
// ============================================================
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2] || "/tmp/design-haut";
const PORT = process.argv[3] || "5204";
const NUR = process.argv[4] ? process.argv[4].split(",") : null;
const VIEWS = [
  ["lage", "Lage"], ["plan", "Wochenplan"], ["bilanz", "Wochenbilanz"], ["datencenter", "Datencenter"],
  ["ln", "Leistungsnachweise"], ["material", "Material"], ["fuel", "Kraftstoff"], ["lohnmonat", "Lohn-Monat"],
  ["rentab", "Rentabilitaet"], ["fzliste", "Fahrzeugliste"], ["unterkunft", "Unterkunft"], ["qmcockpit", "QM"],
  ["koord", "Koordination"], ["stamm", "Stammdaten"], ["msgs", "Mitteilungen"],
];
const PROBEN = [".sec", ".sec-h", ".sec-b", ".kpi", ".kpi .kv", ".kpi .kl", ".tbl th", ".tbl td", ".btn-prim", ".btn-dark", ".btn-ghost", ".btn-mini", ".linkbtn", ".inp", ".seg2", ".seg2>button.on", ".seg", ".wchip", ".chip-pick", ".okrow", ".nav-faden", ".toast"];
const EIG = ["fontSize", "fontWeight", "letterSpacing", "lineHeight", "fontVariantNumeric", "borderRadius", "boxShadow", "backgroundColor", "color", "borderTopColor", "padding"];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const br = await chromium.launch();
  const stile = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await br.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
    await p.goto(`http://localhost:${PORT}/?dev=dispo`);
    await p.waitForTimeout(9000);
    await p.getByText("Geschäftsführung", { exact: true }).first().click();
    await p.waitForTimeout(7000);
    for (const [view, name] of VIEWS) {
      if (NUR && !NUR.includes(view)) continue;
      const ok = await p.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
      if (!ok) { console.log("fehlt", view); continue; }
      await p.waitForTimeout(3500);
      if (w < 600) await p.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); });
      for (const th of ["light", "dark"]) {
        await p.evaluate((t) => { if (t === "dark") document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, th);
        await p.waitForTimeout(400);
        await p.screenshot({ path: path.join(OUT, `${view}-${th}-${w}.png`) });
        if (w === 1440) {
          stile[`${view}-${th}`] = await p.evaluate(([pr, eig]) => {
            const o = {};
            for (const s of pr) { const el = document.querySelector(`.content ${s}`) || document.querySelector(s); if (!el) continue; const cs = getComputedStyle(el); o[s] = Object.fromEntries(eig.map((k) => [k, cs[k]])); }
            return o;
          }, [PROBEN, EIG]);
        }
      }
      await p.evaluate(() => document.documentElement.removeAttribute("data-theme"));
      console.log("ok", view, w);
    }
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, "stile.json"), JSON.stringify(stile, null, 1));
  await br.close();
})();
