// MA-TELEFON 24.12.2026 (ordre du Chef, 13:19) — Josan au téléphone : le micro reste atteignable, clavier ouvert ou fermé ; pendant l'écoute, on voit l'écoute et la phrase entière.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as el } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import JosanHoert, { ladeWort } from "../components/JosanHoert.jsx";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { css } from "../../../styles.js";
const SATZ = "Alba Testmann ist heute krank und kann nicht zur Baustelle Musterstadt kommen, bitte such mir einen Ersatz mit Führerschein";
const BUEHNE = `import { tastaturInstallieren } from "src/lib/tastaturRand.js"; const vv = new EventTarget(); Object.assign(vv, { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0, pageTop: 0, scale: 1 }); Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
window.__start = (h) => { document.getElementById("wurzel").innerHTML = h; tastaturInstallieren(window); };
window.__tast = async (px) => { const f = document.querySelector("input"); if (px) f.focus({ preventScroll: true }); else f.blur(); vv.height = innerHeight - px; vv.dispatchEvent(new Event("resize")); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };
window.__lage = () => Object.fromEntries(["mikro", "hoert"].map((k) => { const e = document.querySelector("[data-anker='assistent." + k + "']"); if (!e) return [k, null]; const r = e.getBoundingClientRect(), o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [k, { top: r.top, bottom: r.bottom, frei: !!o && (e.contains(o) || o.contains(e)) }]; }));`;
const seite = (ma, hoert) => { const ja = `<section class="card ja${ma ? "" : " ja-gross"}"><div class="ja-faden"><div class="ja-wechsel" style="height:1400px">Antwort</div><span></span></div><div class="ja-eingabe">${hoert ? renderToStaticMarkup(el(JosanHoert, { an: true, text: SATZ })) : ""}<input class="inp ja-inp"><button class="ja-ic ja-ic-gross" data-anker="assistent.mikro">M</button><button class="ja-btn">Fragen</button></div><p class="ja-fuss">Fuß</p></section>`;
  return ma ? `<div class="maapp"><div class="macontent">${ja}</div><nav class="mx-tabbar"><button>Heute</button></nav></div>` : `<div class="shell"><div class="content">${ja}</div></div><nav class="mobbar" style="position:fixed;bottom:0;left:0;right:0;height:64px">x</nav>`; };
let c, skript; beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { skript = await buendeln(BUEHNE); } }, 120000); afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("Josan au téléphone", () => {
  it("n'écoute pas : rien ; écoute : l'état et la phrase entière", () => {
    expect(renderToStaticMarkup(el(JosanHoert, { an: false, text: SATZ }))).toBe("");
    const h = renderToStaticMarkup(el(JosanHoert, { an: true, text: SATZ })); expect(h).toContain("Ich höre zu"); expect(h).toContain(SATZ); expect(h).toContain('role="status"');
    expect(renderToStaticMarkup(el(JosanHoert, { an: true, text: "" }))).not.toContain("<span>");
  });
  it("premier appui : la langue se charge, on voit le pourcentage, jamais « Ich höre zu » avant l'heure", () => {
    const h = renderToStaticMarkup(el(JosanHoert, { an: true, laedt: 0.25, text: "" })); expect(h).toContain("Sprache wird geladen"); expect(h).toContain("25 %"); expect(h).toContain("<progress"); expect(h).not.toContain("Ich höre zu …");
    const n = renderToStaticMarkup(el(JosanHoert, { an: true, laedt: 0, text: "" })); expect(n).toContain("Einen Moment"); expect(n).not.toContain("<progress");
    expect(renderToStaticMarkup(el(JosanHoert, { an: false, laedt: 0.25 }))).toBe(""); expect(ladeWort(0.25)).toBe("Sprache wird geladen … 25 %"); expect(ladeWort(1)).toBe("Einen Moment …");
  });
  for (const breite of [360, 390]) for (const [wer, ma] of [["Mitarbeiter", true], ["Büro", false]]) for (const hoert of [false, true]) it(`${breite} · ${wer} · ${hoert ? "Josan écoute" : "au repos"}`, async (ctx) => {
    if (!c.browser) { ctx.skip(); return; }
    const page = await c.seite(skript, { breite, hoehe: 780, css, touch: true }); await page.evaluate((h) => window.__start(h), seite(ma, hoert));
    for (const px of [0, 340]) { await page.evaluate((p) => window.__tast(p), px); const l = await page.evaluate(() => window.__lage()), msg = `clavier ${px} ${JSON.stringify(l)}`;
      expect(l.mikro.frei, msg).toBe(true); expect(l.mikro.top, msg).toBeGreaterThan(0); expect(l.mikro.bottom, msg).toBeLessThanOrEqual(780 - (px || 54));
      if (hoert) { expect(l.hoert.frei, msg).toBe(true); expect(l.hoert.top, msg).toBeGreaterThan(0); expect(l.hoert.bottom, msg).toBeLessThanOrEqual(l.mikro.top); } }
    await page.context().close();
  }, 60000);
});
