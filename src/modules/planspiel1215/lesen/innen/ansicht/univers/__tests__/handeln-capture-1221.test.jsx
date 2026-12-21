// C2-INTERIEURS-COMPLETS · 21.12.2026 — CAPTURES de « In der App erledigen » (clé fix:planspiel_innen_handeln_1221 AN) dans le
// chromium de Playwright, 390 et 1280 : la fiche d'un objet LU de chaque intérieur du paquet (données inventées et neutres,
// lues par le lecteur réel). Vérifie : pas de défilement horizontal, chaque geste est un lien vers une adresse de l'app.
// PNG écrits seulement avec HANDELN_CAPTURE=1, dans docs/captures/interieurs-1221/.
import React from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { HANDELN_SCHALTER, HANDELN_DOMAENEN, handelnFuer, baustelleAblaufId } from "../../../../../../../lib/fixPlanspielInnenHandeln1221.js";
import { universModell } from "../universModell.js";
import { UniversSeite, UNIVERS_CSS } from "../UniversAnsicht.jsx";
import { NUR_BILD_CSS } from "../nurBild.jsx";
import { ALLE } from "./_nurBildFaelle.js";

const ZIEL = path.resolve(__dirname, "../../../../../../../../docs/captures/interieurs-1221");
const SCHREIBEN = process.env.HANDELN_CAPTURE === "1";
// le paquet de chaque intérieur (nom du PNG) : p1 = W2 ; p2 = W1 ; p3 = W3 ; p4 = W4 et le reste
const PAKET = { kraftstoff: "p1", fuhrpark: "p1", material: "p1", unterkunft: "p1", baustelle: "p2", wochenplan: "p2", berichte: "p2",
  antraege: "p3", finanzen: "p3", kommunikation: "p3", verwaltung: "p3" };
const seite = (koerper) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}</style></head>
<body><div class="ps1215">${koerper}</div></body></html>`;

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });
afterEach(() => schalterLeserSetzen(null));

describe("captures « In der App erledigen » (390 et 1280)", () => {
  for (const F of ALLE.filter((x) => HANDELN_DOMAENEN.includes(x.domaene))) {
    for (const breite of [390, 1280]) {
      it(`${F.titel} · ${breite}`, async () => {
        schalterLeserSetzen(() => ({ [HANDELN_SCHALTER]: "an" }));
        const I = F.lesen(F.voll());
        const M = universModell(I, { domaene: F.domaene, alle: true });
        const alle = M.gruppen.flatMap((g) => g.objekte);
        const item = alle.find((x) => { const h = handelnFuer(I, F.domaene === "baustelle" ? baustelleAblaufId(I, x.o.id) : x.o.id); return Array.isArray(h.gesten) && h.gesten.length; }) || alle[0];
        const html = `<style>${UNIVERS_CSS}${NUR_BILD_CSS}</style>${renderToStaticMarkup(<UniversSeite modell={M} innen={I} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: F.titel }]}
          onZiel={() => {}} onZurueck={() => {}} thema="dunkel" nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} ablaufZiel={(id) => `ablauf:${id}`} />)}`;
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 2 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const m = await page.evaluate(() => ({
          ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          block: !!document.querySelector(".pu-handeln"),
          links: [...document.querySelectorAll(".pu-handeln a")].map((a) => a.getAttribute("href")),
        }));
        expect(m.ueber).toBeLessThanOrEqual(0);
        expect(m.block).toBe(true);
        for (const l of m.links) expect(l.startsWith("/")).toBe(true);
        if (SCHREIBEN) { fs.mkdirSync(ZIEL, { recursive: true }); await page.locator(".pu-fiche").screenshot({ path: path.join(ZIEL, `${PAKET[F.domaene] || "p4"}-${F.domaene}-fiche-${breite}.png`) }); }
        await page.close();
      }, 60000);
    }
  }
});
