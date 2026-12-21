// C2-INTERIEURS-2 · 21.12.2026 — CAPTURES du chemin affiché (clés fix:planspiel_innen_bild_quellen_1221 et
// fix:planspiel_innen_handeln_1221 AN), chromium de Playwright, 390 et 1280 : Baustelle (matériel des Schichten), Mitarbeiter (LN),
// profils Geschäftsführung et Einsatzleitung (objets de leurs domaines), et la fiche d'une Schicht (« Kasten im Wochenplan öffnen »).
// Vérifie : pas de défilement horizontal. PNG écrits seulement avec HANDELN_CAPTURE=1, dans docs/captures/interieurs-1221/.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { BILD_QUELLEN_SCHALTER } from "../../../../lib/fixPlanspielInnenBild1221.js";
import { HANDELN_SCHALTER } from "../../../../lib/fixPlanspielInnenHandeln1221.js";
import { UNIVERS_CSS } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import { NUR_BILD_CSS } from "../../lesen/innen/ansicht/univers/nurBild.jsx";
import { szene } from "./_angezeigtSzene1221.jsx";

const ZIEL = path.resolve(__dirname, "../../../../../docs/captures/interieurs-1221");
const SCHREIBEN = process.env.HANDELN_CAPTURE === "1";
const seite = (k) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}${UNIVERS_CSS}${NUR_BILD_CSS}</style></head><body><div class="ps1215">${k}</div></body></html>`;

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });
afterEach(() => schalterLeserSetzen(null));

const FAELLE = [
  ["p2-baustelle-material", (S) => S.zeigen("baustelle", S.quellen.baustellen[0].id).then((x) => x.html)],
  ["p2-baustelle-schicht-fiche", async (S) => { const x = await S.zeigen("baustelle", S.quellen.baustellen[0].id); return S.fiche(x.m, "baustelle", (it) => it.o.art === "schicht"); }],
  ["p4-mitarbeiter-ln", (S) => S.zeigen("mitarbeiter", "m1").then((x) => x.html)],
  ["p4-profil-chefin", (S) => S.zeigen("profil", "chefin").then((x) => x.html)],
  ["p4-profil-einsatzleiter", (S) => S.zeigen("profil", "einsatzleiter").then((x) => x.html)],
];

describe("captures du chemin affiché (390 et 1280)", () => {
  for (const [name, bauen] of FAELLE) {
    for (const breite of [390, 1280]) {
      it(`${name} · ${breite}`, async () => {
        const S = await szene([BILD_QUELLEN_SCHALTER, HANDELN_SCHALTER]);
        const html = await bauen(S);
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 2 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const ueber = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(ueber).toBeLessThanOrEqual(0);
        if (SCHREIBEN) { fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${name}-${breite}.png`), fullPage: true }); }
        await page.close();
      }, 60000);
    }
  }
});
