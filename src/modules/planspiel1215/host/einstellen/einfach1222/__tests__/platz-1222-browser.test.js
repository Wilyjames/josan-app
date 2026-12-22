// La ville redessine le panneau à chaque lecture (innerHTML) : la place dans la page, le focus et le repli ouvert restent ;
// un panneau fermé ou un autre lieu commence en haut ; la barre touche le bas du panneau. Chromium, données inventées (_probe.js).
import { it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { probePorten } from "src/modules/planspiel1215/host/einstellen/einfach1222/_probe.js";
import { einfachAnlegen } from "src/modules/planspiel1215/host/einstellen/einfach1222/montage.js";
window.PL_SEITE = { stand: () => ({ karte: window.ort }) }; window.PL = { kat: () => [] };
document.body.innerHTML = '<div class="ps1215"><div class="pl-in-app"><div class="pl-seite"></div></div></div>';
const s = document.createElement("style"); s.textContent = ".pl-blatt-i{height:12rem;overflow:auto;padding:2rem}"; document.head.append(s);
window.malen = (ort) => { window.ort = ort; document.querySelector(".pl-seite").innerHTML = ort ? '<div class="pl-blatt"><div class="pl-blatt-i" tabindex="0"><div class="pl-o5"></div></div></div>' : ""; };
window.malen("g3"); einfachAnlegen({ reglerPorten: probePorten(), einstellen: { ja: 1 } });
`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

it("redessiné : même place, même focus, même repli ; fermé puis rouvert : en haut ; la barre touche le bas", async (ctx) => {
  if (C.grund) return ctx.skip();
  const p = await C.seite(skript); await p.waitForSelector(".e22-ort button");
  const lesen = () => p.evaluate(() => { const b = document.querySelector(".pl-blatt-i"), l = document.querySelector(".e22-leiste"); return { oben: b.scrollTop, fokus: document.activeElement === window.knopf, auf: document.querySelector("details.e22-alle").open, luecke: l ? Math.round(b.getBoundingClientRect().bottom - l.getBoundingClientRect().bottom) : null }; });
  await p.evaluate(() => { window.knopf = document.querySelector('.e22-ort button[aria-label="mehr"]'); window.knopf.focus(); window.knopf.click(); }); await p.waitForSelector(".e22-leiste");
  expect((await lesen()).luecke).toBe(0);
  await p.evaluate(() => { document.querySelector("details.e22-alle").open = true; document.querySelector(".pl-blatt-i").scrollTop = 90; }); await p.waitForTimeout(150);
  await p.evaluate(() => window.malen("g3")); await p.waitForTimeout(150);
  expect(await lesen()).toMatchObject({ oben: 90, fokus: true, auf: true });
  await p.evaluate(() => window.malen(null)); await p.waitForTimeout(100); await p.evaluate(() => window.malen("g3")); await p.waitForTimeout(150);
  expect(await lesen()).toMatchObject({ oben: 0, auf: false });
  await p.evaluate(() => { document.querySelector(".pl-blatt-i").scrollTop = 60; }); await p.waitForTimeout(150);
  await p.evaluate(() => window.malen("g5")); await p.waitForTimeout(150);
  expect((await lesen()).oben).toBe(0);
  await p.close();
}, 120000);
