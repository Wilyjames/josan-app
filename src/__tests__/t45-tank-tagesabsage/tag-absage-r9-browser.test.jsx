// ============================================================
//  T45.2 (HF3.c) — R9 VISUEL LOCAL, 390 et 1280 px, clé AUS et AN.
//  Les VRAIS écrans, assemblés et posés dans Chromium, mode démo (MEM),
//  feuille réelle (styles.js) ; données inventées.
//   · Kraftstoff-Manager (LeitstandAnfragen) : « Annehmen », on décoche un
//     jour ; AN = un champ « Grund » pour ce jour, AUS = aucun ;
//   · Mitarbeiter (MeineAnfragen) après un vrai `annehmen` joué dans la page :
//     AN = « ✕ Abgesagt: Di 10.11. — Grund: … », AUS = rien de neuf ;
//   · 0 erreur de page ; aucun débordement (document, cartes, champs).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js"; import { dynStatisch } from "../mod-gemeinsam-1111/_dynStatisch.js";   // rouges-1202 : rolldown 1.1.x, voir le fichier

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".t45-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3c : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, dynStatisch(), { name: "leer", resolveId(id) { return /[?&]url(&|$)/.test(id) ? "\0leer-url" : null; }, load(id) { return id === "\0leer-url" || /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { setDemo } from "src/lib/storage.js";
import { kraftstoffRepository as K } from "src/modules/kraftstoff/repository.js";
import { tagAbsageSetzen } from "src/modules/kraftstoff/tagAbsage.js";
import LeitstandAnfragen from "src/modules/kraftstoff/components/LeitstandAnfragen.jsx";
import MeineAnfragen from "src/modules/kraftstoff/components/MeineAnfragen.jsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
const sid = (d) => "09.11-15.11.26_2_" + d + "_0";
const FAHRTEN = [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }];
const MGR = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };
let root;
const zeigen = (el) => { if (root) root.unmount(); root = createRoot(document.getElementById("wurzel")); root.render(h(QueryClientProvider, { client: queryClient }, el)); };
window.__leitstand = async (an) => {
  setDemo(true); tagAbsageSetzen(an);
  await K.einreichen({ maId: "ma-7", name: "Probe MA", zielAdresse: "Speyer Hbf", schichtId: sid(0), betragVorschlag: 13.5, betragJeFahrt: 4.5, fahrten: FAHRTEN });
  const lt = { ...(await K.leitstand()), laedt: false, schreibRechte: null,
    annehmen: (x) => K.annehmen({ ...x, ...MGR }), ablehnen: (x) => K.ablehnen({ ...x, ...MGR }),
    anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} };
  zeigen(h(LeitstandAnfragen, { lt, fahrzeuge: [], toast: () => {}, weeks: [], drole: "master" }));
};
window.__ma = async (an) => {
  setDemo(true); tagAbsageSetzen(an);
  const a = await K.einreichen({ maId: "ma-7", name: "Probe MA", zielAdresse: "Speyer Hbf", schichtId: sid(0), betragVorschlag: 13.5, betragJeFahrt: 4.5, fahrten: FAHRTEN, clientRequestId: "r9-" + an });
  await K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, notiz: "geprüft", fahrtenFreigegeben: [{ schichtId: sid(0), wege: 1 }],
    fahrtenAbgesagt: an ? [{ schichtId: sid(1), grund: "Baustelle ruht an diesem Tag, Fahrgemeinschaft mit dem Kollegen möglich" }] : null, ...MGR });
  zeigen(h(MeineAnfragen, { me: { id: "ma-7", name: "Probe MA" }, toast: () => {} }));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const ueberlauf = (page) => page.evaluate(() => {
  const doc = [document.documentElement.scrollWidth, window.innerWidth];
  const raus = [...document.querySelectorAll("#wurzel *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 0.5 || r.left < -0.5); })
    .map((e) => (e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.className || e.tagName).toString().slice(0, 60));
  return { doc, raus };
});

describe("T45.2 · R9 visuel local", () => {
  for (const breite of [390, 1280]) {
    for (const an of [false, true]) {
      const k = an ? "AN" : "AUS";
      it(`Kraftstoff-Manager, ${breite} px, ${k} : un jour décoché ${an ? "demande son Grund" : "ne demande rien de neuf"}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const page = await c.seite(skript, { breite, hoehe: 900, css });
        await page.evaluate((x) => window.__leitstand(x), an);
        await page.locator('[data-anker="kraftstoff.anfrage.annehmen"]').first().click();
        const form = page.locator('[data-testid="kf-lt-freigabe-fahrten"]').last();
        await form.waitFor();
        await form.locator('input[type="checkbox"]').nth(1).uncheck();
        const feld = page.locator('[data-anker="kraftstoff.anfrage.tag-absage.grund"]');
        expect(await feld.count()).toBe(an ? 1 : 0);
        if (an) {
          await feld.fill("Baustelle ruht an diesem Tag");
          expect(await page.locator('[data-anker="kraftstoff.anfrage.tag-absage"] label.kf-k').first().textContent()).toBe("Di 10.11.");
          const b = await feld.boundingBox();
          expect(b.height, "le champ se touche au doigt").toBeGreaterThanOrEqual(30);
        }
        const m = await ueberlauf(page);
        expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
        expect(m.raus, "rien ne sort de l'écran").toEqual([]);
        expect(page.fehler).toEqual([]);
        await page.context().close();
      }, 90000);
      it(`Mitarbeiter, ${breite} px, ${k} : ${an ? "il lit le jour refusé et son motif" : "rien de neuf"}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const page = await c.seite(skript, { breite, hoehe: 900, css });
        await page.evaluate((x) => window.__ma(x), an);
        await page.getByText("Freigegeben", { exact: false }).first().waitFor();
        const zeile = page.locator('[data-testid="kf-tag-absage"]');
        expect(await zeile.count()).toBe(an ? 1 : 0);
        if (an) expect(await zeile.innerText()).toBe("✕ Abgesagt: Di 10.11. — Grund: Baustelle ruht an diesem Tag, Fahrgemeinschaft mit dem Kollegen möglich");
        const m = await ueberlauf(page);
        expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
        expect(m.raus, "rien ne sort de l'écran").toEqual([]);
        expect(page.fehler).toEqual([]);
        await page.context().close();
      }, 90000);
    }
  }
});
