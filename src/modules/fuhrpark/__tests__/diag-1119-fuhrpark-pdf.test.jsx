// ------------------------------------------------------------
//  DIAG 19.11.2026 — TICKET FUHRPARK-PDF (sous `fuhrpark:protokoll_josan_formular`).
//  Données inventées.
//   ① le pied du PDF Josan : « … · Übergabeprotokoll » et l'identifiant de la
//      pièce (« <id> · i/n ») ne se chevauchent pas. Mesure faite comme jsPDF
//      les pose : x, alignement, largeur au corps courant (getTextWidth).
//   ② l'écran du protocole (ProtokollAnsicht) lit la clé Josan AVANT de choisir
//      josanPdfLaden : AUS = l'ancien PDF même si la pièce porte `formular` ;
//      AN = le PDF Josan. Vrai composant, vrai clic, vrai PDF, dans Chromium.
//   ③ l'écran ne déborde pas à 390 et 1280 px, AUS et AN.
// ------------------------------------------------------------
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const AUFRUFE = vi.hoisted(() => []);
vi.mock("jspdf", async (orig) => {
  const m = await orig();
  class Spion extends m.jsPDF {
    constructor(...a) {
      super(...a);
      const text = this.text.bind(this);
      this.text = (t, x, y, opt, ...rest) => {
        if (typeof t === "string") AUFRUFE.push({ t, x, y, align: (opt && opt.align) || "left", w: this.getTextWidth(t), seite: this.getCurrentPageInfo().pageNumber });
        return text(t, x, y, opt, ...rest);
      };
    }
  }
  return { ...m, jsPDF: Spion, default: Spion };
});

import { josanPdfBauen } from "../josanPdf.js";
import { FUSS } from "../josanFormular.js";

const ID = "3f2b8c1e-9a4d-4c7b-8e21-6d5f0a9b7c34";   // la forme réelle : crypto.randomUUID()
const P = { id: ID, art: "uebernahme", kennzeichen: "XX-TE 1", maName: "Testfahrer", wer: "Fuhrpark-Manager", km: 12000, tank: "voll", ts: "2026-11-18T10:00:00.000Z",
  formular: { version: "josan-uep-2026-11", bestaetigt: { fuehrerschein: true, sauberkeit: true, haftung: true }, bestaetigtUm: "2026-11-18T10:00:00.000Z" } };
const kante = (a) => (a.align === "center" ? [a.x - a.w / 2, a.x + a.w / 2] : a.align === "right" ? [a.x - a.w, a.x] : [a.x, a.x + a.w]);

describe("① pied du PDF Wily : les deux textes ne se chevauchent pas", () => {
  for (const id of [ID, `${ID}-${ID.slice(0, 8)}`]) {
    it(`id de ${id.length} signes`, async () => {
      AUFRUFE.length = 0;
      await josanPdfBauen({ ...P, id }, { name: "Testwagen" }, {});
      const fuss = AUFRUFE.filter((a) => a.t === FUSS);
      const kennung = AUFRUFE.filter((a) => a.t.startsWith(`${id} · `));
      expect(fuss.length, "un pied par page").toBeGreaterThan(0);
      expect(kennung.length).toBe(fuss.length);
      fuss.forEach((f, i) => {
        const k = kennung[i];
        expect(k.seite).toBe(f.seite); expect(k.y).toBe(f.y);   // même ligne : le chevauchement est possible, il faut l'exclure
        const [fl, fr] = kante(f), [kl, kr] = kante(k);
        expect(fl, "le pied reste dans la marge gauche").toBeGreaterThanOrEqual(14 - 0.01);
        expect(kr, "l'identifiant reste dans la marge droite").toBeLessThanOrEqual(196 + 0.01);
        expect(fr + 2, `pied [${fl.toFixed(1)}–${fr.toFixed(1)}] / id [${kl.toFixed(1)}–${kr.toFixed(1)}] mm`).toBeLessThanOrEqual(kl);
      });
    });
  }
});

// ---------- ② ③ le vrai écran dans Chromium ----------
const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { ProtokollAnsicht } from "src/modules/fuhrpark/protokollAnsicht.jsx";
import { josanFormularSetzen } from "src/modules/fuhrpark/josanFormular.js";
import { fahrzeugAkteStil } from "src/modules/fuhrpark/components/fahrzeugAkteStil.js";
window.__toasts = [];
window.__zeigen = (an) => {
  josanFormularSetzen(an);
  try { fahrzeugAkteStil(); } catch { /* feuille absente : le banc le verra */ }
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(ProtokollAnsicht, { p: ${JSON.stringify(P)}, fahrzeug: { id: "fz1", name: "Testwagen", kennzeichen: "XX-TE 1" }, onClose: () => {}, toast: (m, k) => window.__toasts.push([m, k || "ok"]) }));
};
`;

// L'assembleur de mod-gemeinsam-1111, plus les imports « ?url » (pdfjs, par DateiVorschau) rendus vides.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".diag-1119-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3c : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, imp, o) { return /[?&]url(&|$)/.test(id) || urlaubVerrouDyn(id, imp, o) ? "\0leer-url" : null; }, load(id) { return id === "\0leer-url" || /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],   // M9 (01.12) : rolldown 1.1.5 refuse l'IIFE (« code-splitting build ») depuis 1e415d5a45 — urlaubMonatZu.js importe dynamiquement abschluss/repository.js, qui l'importe statiquement ; cet import (lecture du verrou sous lohn:urlaub_mois_clos_fige_1128, jamais allumée ici) est rendu vide comme les « ?url » (hier : seuls « ?url » et .css)
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function pdfNachKlick(an, breite) {
  const page = await c.seite(skript, { breite, hoehe: 900, css });
  await page.evaluate((x) => window.__zeigen(x), an);
  const knopf = page.locator('[data-anker="fp.akte-pdf"]');
  await knopf.waitFor();
  const masse = await page.evaluate(() => ({
    doc: [document.documentElement.scrollWidth, window.innerWidth],
    modal: [...document.querySelectorAll(".modal")].map((m) => [m.scrollWidth, m.clientWidth]),
  }));
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), knopf.click()]);
  const pfad = await dl.path();
  const roh = readFileSync(pfad, "latin1");
  const fehler = page.fehler.slice();
  await page.context().close();
  return { roh, masse, fehler, name: dl.suggestedFilename() };
}

describe("② ProtokollAnsicht lit la clé Wily avant josanPdfLaden ; ③ 390/1280 sans débordement", () => {
  for (const breite of [390, 1280]) {
    it(`AUS, ${breite} px : la pièce porte formular, et pourtant l'ancien PDF (l'écran d'aujourd'hui)`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const r = await pdfNachKlick(false, breite);
      expect(r.fehler).toEqual([]);
      expect(r.roh.startsWith("%PDF")).toBe(true);
      expect(r.roh.includes("Fahrzeugverwaltung"), "AUS : pas le pied Wily").toBe(false);
      expect(r.masse.doc[0]).toBeLessThanOrEqual(r.masse.doc[1]);
      for (const [sw, cw] of r.masse.modal) expect(sw).toBeLessThanOrEqual(cw);
    }, 60000);
    it(`AN, ${breite} px : le PDF Wily`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const r = await pdfNachKlick(true, breite);
      expect(r.fehler).toEqual([]);
      expect(r.roh.includes("Fahrzeugverwaltung"), "AN : le pied Wily").toBe(true);
      expect(r.masse.doc[0]).toBeLessThanOrEqual(r.masse.doc[1]);
      for (const [sw, cw] of r.masse.modal) expect(sw).toBeLessThanOrEqual(cw);
    }, 60000);
  }
});

// M9 (01.12) : le seul import dynamique qui coupe l'IIFE (cycle abschluss/repository.js ↔ verwaltung/urlaubMonatZu.js, 1e415d5a45) ; le PDF du Fuhrpark ne le joue jamais.
function urlaubVerrouDyn(id, imp, o) { return !!(o && o.kind === "dynamic-import" && /verwaltung\/urlaubMonatZu\.js$/.test(String(imp || "")) && /abschluss\/repository(\.js)?$/.test(id)); }
