// perf:nav_sofort_1223 — dans un vrai Chromium : un clic dans la navigation est marqué et peint avant que l'app travaille ; un seul clic arrive.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import { navSofortAn, NAV_SOFORT_SCHALTER } from "../navSofort1223.js";

const QUELLE = readFileSync(new URL("../navSofort1223.js", import.meta.url), "utf8");
const MODUL = QUELLE.replace(/^import .*$/gm, "").replace(/^export /gm, "").replace(/if \(typeof window !== "undefined"[\s\S]*$/, "") + "\nwindow.__an = true; const schalterAn = () => window.__an; window.__weg = navSofortEinsetzen(window);";
let b, p;
beforeAll(async () => { b = await chromium.launch(existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] } : { args: ["--no-sandbox"] }); }, 60000);
afterAll(async () => { if (b) await b.close(); });
beforeEach(async () => {
  if (p) await p.close(); p = await b.newPage();
  await p.setContent(`<nav class="side-nav"><button data-view="lage" class="on">L</button><button data-view="plan"><i>P</i></button><button data-view="fuel">F</button></nav>
    <aside data-anker="ma-tabbar"><nav><button id="h" aria-current="page">H</button><button id="s">S</button></nav></aside><button id="frei">x</button>`);
  // l'« app » : 300 ms de travail à chaque clic ; `peint` = ce que montrait la dernière image avant qu'elle commence
  await p.evaluate(() => { window.K = []; const bild = () => { window.peint = [...document.querySelectorAll(".on,[aria-current]")].map((x) => x.dataset.view || x.id).join(); requestAnimationFrame(bild); }; bild();
    document.body.addEventListener("click", (e) => { const z = e.target.closest("button"); window.K.push([z.dataset.view || z.id, e.detail, window.peint, [...document.querySelectorAll(".on,[aria-current]")].map((x) => x.dataset.view || x.id).join()]); const t = performance.now(); while (performance.now() - t < 300); }); });
  await p.addScriptTag({ content: `{${MODUL}}` });
});
const K = async () => { await p.waitForTimeout(700); return p.evaluate(() => window.K); };

describe("navSofort", () => {
  it("AN : l'entrée est peinte ouverte AVANT que l'app travaille ; le clic arrive une fois, avec l'état de React rendu", async () => {
    await p.click("[data-view=plan] i");
    expect(await K()).toEqual([["plan", 1, "plan,h", "lage,h"]]);
    expect(await p.evaluate(() => document.documentElement.hasAttribute("data-nav-laeuft"))).toBe(false);
  });
  it("deux touches dans la même image : la dernière gagne", async () => {
    await p.evaluate(() => { for (const v of ["plan", "fuel"]) document.querySelector(`[data-view=${v}]`).click(); });
    expect((await K()).map((x) => x[0])).toEqual(["fuel"]);
  });
  it("sans image (rAF muet), le clic part quand même", async () => {
    await p.evaluate(() => { window.requestAnimationFrame = () => 0; document.querySelector("[data-view=plan]").click(); });
    expect((await K()).length).toBe(1);
  });
  it("l'app du Mitarbeiter : aria-current ; au clavier, detail 0 est gardé", async () => {
    await p.focus("#s"); await p.keyboard.press("Enter");
    expect(await K()).toEqual([["s", 0, "lage,s", "lage,h"]]);
  });
  it("AUS, un autre bouton, ou Ctrl : le clic passe tel quel, sans marque", async () => {
    await p.click("#frei"); await p.click("[data-view=plan]", { modifiers: ["Control"] }); await p.evaluate(() => { window.__an = false; }); await p.click("[data-view=plan]");
    expect((await K()).map((x) => [x[0], x[2]])).toEqual([["frei", "lage,h"], ["plan", "lage,h"], ["plan", "lage,h"]]);
  });
  it("la ligne qui court est peinte pendant que l'app travaille, aussi avec les animations réduites", async () => {
    const css = readFileSync(new URL("../navSofort1223.css", import.meta.url), "utf8");
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const c = await b.newContext({ reducedMotion, viewport: { width: 200, height: 100 } }), s = await c.newPage(), d = await c.newCDPSession(s), bilder = []; let seit = Infinity;
      await s.setContent(`<style>:root{--gold:#f00}${css}</style><body style="margin:0;background:#fff">`);
      d.on("Page.screencastFrame", (f) => { if (Date.now() > seit) bilder.push(f.data); d.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => 0); });
      await d.send("Page.startScreencast", { format: "png" }); await s.waitForTimeout(200); seit = Date.now();
      await s.evaluate(() => new Promise((r) => { document.documentElement.setAttribute("data-nav-laeuft", ""); requestAnimationFrame(() => setTimeout(() => { const t = performance.now(); while (performance.now() - t < 900); r(); }, 0)); })); seit = Infinity;
      const rot = await s.evaluate(async (l) => { let n = 0; for (const x of l) { const i = new Image(); i.src = "data:image/png;base64," + x; await i.decode(); const k = document.createElement("canvas"); k.width = i.width; k.height = 1; const g = k.getContext("2d"); g.drawImage(i, 0, 0); const q = g.getImageData(0, 0, i.width, 1).data; let r = 0; for (let j = 0; j < q.length; j += 4) if (q[j + 1] < 120) r++; if (r > 20) n++; } return n; }, bilder);
      expect([reducedMotion, rot > 0]).toEqual([reducedMotion, true]); await c.close();
    }
  }, 20000);
  it("éteinte sans la clé, branchée au démarrage", () => {
    expect(NAV_SOFORT_SCHALTER).toBe("perf:nav_sofort_1223"); expect(navSofortAn()).toBe(false);
    expect(readFileSync(new URL("../../main.jsx", import.meta.url), "utf8")).toContain('import "./lib/navSofort1223.js";');
  });
});
