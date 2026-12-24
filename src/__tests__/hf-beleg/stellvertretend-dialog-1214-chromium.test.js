// ============================================================
//  HF-TEXTE 14.12.2026 (hotfix:texte_1214, suite de la Kontrolle « Stellvertretend hochgeladene Belege ») — le DIALOGUE
//  « Beleg für Mitarbeiter hochladen » : ses styles en ligne étaient encore en px (gap 8, flex 140/100/80 px, retrait 18),
//  et ses deux champs date avaient le défaut de la barre de filtres (« Erhalten am » / « Belegdatum » À CÔTÉ de leur champ,
//  champ plus haut que Betrag et Liter). Le banc, dans Chromium, vrai composant, vraies feuilles, clé AN, 390 / 1440, clair
//  et sombre : ① chaque libellé AU-DESSUS de son champ (même bord gauche) ; ② les champs d'une même rangée ont le même haut
//  et la même hauteur ; ③ rien ne déborde du dialogue. Statique : lignes 96-100 et 104 sans px (sauf 1px).
//  DONNÉES INVENTÉES (noms neutres, UUID fabriqués).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
const HF = fs.readFileSync(path.join(process.cwd(), "src/modules/gemeinsam/hfTexte1214.css"), "utf8");
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = ["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => lesenWennDa(`src/modules/kraftstoff/components/${f}`)).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html : la police de l'application
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce-sombre", breite: 320, hoehe: 800, pouce: true, dunkel: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];
const SHA = "f31b9c" + "0123456789abcdef".repeat(3) + "0123456789";
const LANG = "IMG_20261129_1234567890123456789012345678901234567890_tankbeleg_nachgereicht.jpg";


const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { BelegStellvertretendDialog } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
window.__zeigen = () => {
  const karte = document.documentElement.hasAttribute("data-hf-texte-1214") ? { "hotfix:texte_1214": "an" } : {};
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const a = { id: "an-1", maId: "ma-1", name: "MA Eins", nummer: "K-12", transaktion: { id: "11111111-2222-4333-8444-555555555555", maId: "ma-1", betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" } };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(BelegStellvertretendDialog, { a, optionen: [a], wer: "Büro Zwei", repo: {} }));
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-beleg-dlg-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"${k.hf ? " data-hf-texte-1214=\"\"" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}\n${FEUILLEN}\n${HF}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const MESSEN = () => {
  const dlg = document.querySelector("[data-anker='kraftstoff.beleg-stellvertretend-dialog'] .modal");
  const dr = dlg.getBoundingClientRect();
  const reihe = [...dlg.querySelectorAll("label.lbl")].filter((l) => l.querySelector(".datum-feld, input[inputmode=decimal]"));
  const felder = reihe.map((l) => {
    const ctl = l.querySelector(".datum-feld, input[inputmode=decimal]");
    const c = ctl.getBoundingClientRect();
    const rng = document.createRange(); rng.selectNodeContents(l.firstChild); const t = rng.getBoundingClientRect();
    return { text: l.firstChild.textContent.trim(), tUnten: t.bottom, tLinks: t.left, cOben: c.top, cLinks: c.left, cH: c.height, cRechts: c.right };
  });
  return { felder, dRechts: dr.right, ueber: [...dlg.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > dr.right + 0.5).map((e) => e.className || e.tagName).slice(0, 5) };
};

describe("Dialog stellvertretend · champs date et styles en ligne (hotfix:texte_1214)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, hoehe: breite === 390 ? 844 : 1000, pouce: breite === 390, dunkel, hf: true });
      await page.evaluate(() => window.__zeigen());
      await page.locator("[data-feld=belegBetrag]").waitFor();
      const m = await page.evaluate(MESSEN);
      const fehler = page.fehler.slice();
      await page.context().close();
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(fehler, wo).toEqual([]);
      expect(m.felder.map((f) => f.text)).toEqual(["Erhalten am", "Belegdatum", "Betrag €", "Liter"]);
      for (const f of m.felder) {
        expect(f.cOben, `${wo} : ① « ${f.text} » au-dessus de son champ`).toBeGreaterThanOrEqual(f.tUnten - 0.5);
        expect(Math.abs(f.cLinks - f.tLinks), `${wo} : ① « ${f.text} » même bord gauche`).toBeLessThan(1);
        expect(f.cRechts, `${wo} : ③ « ${f.text} » dans le dialogue`).toBeLessThanOrEqual(m.dRechts + 0.5);
      }
      const reihen = new Map();
      for (const f of m.felder) { const k = Math.round(f.tUnten); (reihen.get(k) || reihen.set(k, []).get(k)).push(f); }
      for (const r of reihen.values()) {
        expect(Math.max(...r.map((f) => f.cOben)) - Math.min(...r.map((f) => f.cOben)), `${wo} : ② même haut`).toBeLessThan(1);
        expect(Math.max(...r.map((f) => f.cH)) - Math.min(...r.map((f) => f.cH)), `${wo} : ② même hauteur`).toBeLessThan(1);
      }
      expect(m.ueber, `${wo} : ③ rien ne déborde`).toEqual([]);
    }, 120000);
  }
  it("lignes 96-100 et 104 : ni px (sauf 1px), ni nombre nu dans gap / paddingLeft", () => {
    const L = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/BelegStellvertretend.jsx"), "utf8").split("\n");
    for (const z of [...L.slice(95, 100), L[103]]) expect(z.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px|gap: \d|paddingLeft: \d/);
  });
});
