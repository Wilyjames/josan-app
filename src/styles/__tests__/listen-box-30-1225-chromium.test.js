// COORD, 25.12.2026, d'après deux ordres du Chef (« longues listes dans leur boîte », « tout doit être remis comme avant ») : au téléphone, jusqu'à 30 lignes la liste est entière,
// au-delà elle a sa boîte. Mesuré dans un vrai navigateur, avec la feuille de l'app.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createRequire } from "node:module";
import { css } from "../../styles.js";

const { chromium } = createRequire(import.meta.url)("playwright");
let b; beforeAll(async () => { b = await chromium.launch(); }, 60000); afterAll(async () => { if (b) await b.close(); });
const zeilen = (n, z) => Array.from({ length: n }, (_, i) => z(i)).join("");
const liste = (n) => `<div class="kf-liste" id="l">${zeilen(n, (i) => `<div class="kf-item">Zeile ${i}</div>`)}</div>`;
const tabelle = (n) => `<div class="table-scroll" id="l"><table class="tbl"><tbody>${zeilen(n, (i) => `<tr><td>Zeile ${i}</td><td>1,00 €</td></tr>`)}</tbody></table></div>`;
const messen = async (breite, html) => { const p = await b.newPage({ viewport: { width: breite, height: 844 } }); try {
  await p.setContent(`<!doctype html><style>${css}</style><div class="shell"><div class="main"><div class="content"><div class="sec"><div class="sec-b">${html}</div></div></div></div></div>`);
  return await p.evaluate(() => { const e = document.getElementById("l"); return { zeigt: e.clientHeight, ganz: e.scrollHeight }; }); } finally { await p.close(); } };

describe("au téléphone, une liste jusqu'à 30 lignes est entière", () => {
  for (const breite of [360, 390]) for (const [was, bau] of [["Liste", liste], ["Tabelle", tabelle]]) it(`${was}, ${breite}`, async () => {
    for (const n of [5, 22, 30]) { const m = await messen(breite, bau(n)); expect(m.ganz - m.zeigt, `${n} Zeilen`).toBeLessThanOrEqual(1); }
    for (const n of [31, 400]) { const m = await messen(breite, bau(n)); expect(m.zeigt, `${n} Zeilen`).toBeLessThan(844 * 0.71); expect(m.ganz).toBeGreaterThan(m.zeigt); }
  }, 60000);
});
