// S6-PLANEN — LA VITESSE sur un téléphone lent (Chromium, processeur freiné ×4) : 200 personnes, 25 Baustellen, « Fülle die offenen Posten am Montag ».
// Compte la plus longue tâche qui bloque l'écran. PS_TEMPO=1 : exige moins de 200 ms (une machine chargée fausse la mesure, d'où l'option) ; sinon seulement mesuré.
import { it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
const BUEHNE = `
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { v2WerkzeugeSetzen } from "src/modules/v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "src/modules/fuhrpark/logic.js";
import { sitzplaetze } from "src/modules/fahrgemeinschaft/logic.js";
import { planungsKontext } from "src/modules/einsatzsteuerung/logic.js";
import { inRuhe } from "src/lib/planung/inRuhe.js";
import { vorschlagLauf } from "src/lib/planung/wochenVorschlag.js";
import { richterBauen } from "src/modules/planenSmart/planung/richter.js";
import { gross } from "src/modules/planenSmart/planung/__tests__/_gross.js";
window.__lauf = async () => {
  _readFromFuerBank({}); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze });
  const { stand, week } = gross(), tuerKontext = planungsKontext({ stammdaten: stand.sd, antraege: [], verfuegbarkeit: stand.verf, qualis: stand.qualis });
  const ctxFuer = () => ({ stammdaten: stand.sd, sd: stand.sd, qualis: stand.qualis, monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "plus", tuerKontext });
  const messe = async (lauf) => { let max = 0, ab = performance.now(); const t0 = ab; const pause = () => { max = Math.max(max, performance.now() - ab); return new Promise((ok) => setTimeout(() => { ab = performance.now(); ok(); }, 0)); }; const r = await inRuhe(lauf, { pause }); max = Math.max(max, performance.now() - ab); return { max: Math.round(max), gesamt: Math.round(performance.now() - t0), r }; };
  const r = richterBauen({ stand, matrix: {} }), lesen = await messe(r.schritte(week)), fuellen = await messe(vorschlagLauf({ week, ctxFuer, tage: [0], richter: r })), ohne = await messe(vorschlagLauf({ week, ctxFuer, tage: [0] }));
  return { lesen: { max: lesen.max, gesamt: lesen.gesamt }, fuellen: { max: fuellen.max, gesamt: fuellen.gesamt, zahl: fuellen.r.zahl }, ohneRichter: { max: ohne.max, gesamt: ohne.gesamt } };
};
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
it("la plus longue tâche, processeur ×4", async (ctx) => {
  if (!c.browser) return ctx.skip(c.grund);
  const page = await c.browser.newPage(); await page.setContent("<!doctype html><body></body>"); await page.addScriptTag({ content: skript });
  const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const m = await page.evaluate(() => window.__lauf()); process.stdout.write(`[S6-TEMPO] ${JSON.stringify(m)}\n`); await page.close();
  expect(m.fuellen.zahl.offen).toBeGreaterThan(0);
  if (process.env.PS_TEMPO) expect(Math.max(m.lesen.max, m.fuellen.max)).toBeLessThan(200);
}, 90000);
