// MA-TELEFON · 24.12.2026 — le téléphone du Mitarbeiter : une longue liste défile dans sa boîte. Mesuré dans un vrai Chromium à 360 × 780, données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createRequire } from "node:module";
import { css } from "../../styles.js";

const { chromium } = createRequire(import.meta.url)("playwright"); let b, p;
beforeAll(async () => { b = await chromium.launch(); p = await b.newPage({ viewport: { width: 360, height: 780 } }); });
afterAll(async () => { if (b) await b.close(); });
const hoehe = async (klasse, n, tag = "div") => { await p.setContent(`<style>${css}</style><div class="maapp"><${tag} class="${klasse}" id="l">${Array.from({ length: n }, (_, i) => `<${tag === "ul" ? "li" : "div"} style="height:120px">Zeile ${i}</${tag === "ul" ? "li" : "div"}>`).join("")}</${tag}></div>`);
  return p.evaluate(() => { const l = document.querySelector("#l"); return { h: l.clientHeight, innen: l.scrollHeight, zeile: l.firstElementChild.offsetHeight }; }); };

describe("les longues listes du Mitarbeiter", () => {
  for (const [klasse, tag] of [["mx-tkl"], ["mx-pfs-liste"], ["zwma-liste", "ul"], ["kf-liste"]]) it(`${klasse} : soixante lignes tiennent dans moins d'un écran, aucune ne s'écrase ; quatre lignes restent sans boîte`, async () => {
    const lang = await hoehe(klasse, 60, tag); expect(lang.h).toBeLessThan(500); expect(lang.innen).toBeGreaterThan(7000); expect(lang.zeile).toBe(120);
    const kurz = await hoehe(klasse, 4, tag); expect(kurz.h).toBe(kurz.innen); expect(kurz.h).toBeGreaterThanOrEqual(480);
  });
});
