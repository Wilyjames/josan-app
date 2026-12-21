// ============================================================
//  TEL-PREMIUM 1215 · T4 · FACHBEREICHE — le banc visuel, dans Chromium.
//  Les VRAIS écrans métier (rendus serveur, données vides ou inventées,
//  supabase simulé, tout réseau coupé), à 390, clair et sombre :
//   ① AUS : capture identique à l'octet à la base (sans la couche T4) ;
//   ② AN : la page ne défile pas en largeur ; aucun texte ne sort de l'écran
//      hors d'un bloc qui défile ;
//   ③ AN : les boutons des écrans métier font ≥ 2.75rem (hors cellules) ;
//   ④ AN : les notes, titres, états vides et méta de la couche tiennent AA ;
//   ⑤ aucune erreur de page.
//  CAPTURES (facultatif) : T4_BILDER=<dossier> écrit avant/après en JPEG.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

vi.mock("../../../supabase.js", () => { const q = () => new Proxy(() => q(), { get: (t, k) => (k === "then" ? (res) => res({ data: [], error: null }) : q()) }); return { supabase: q() }; });
vi.setConfig({ testTimeout: 240000 });

const T4 = fs.readFileSync(new URL("../t4-fachbereiche.css", import.meta.url), "utf8");
// Les couches de T1 (jetons, composants partagés), quand elles sont là : le rendu combiné, comme en prod.
const T1 = ["../basis.css", "../komponenten.css"].map((f) => new URL(f, import.meta.url)).filter((u) => fs.existsSync(u)).map((u) => fs.readFileSync(u, "utf8")).join("\n");
const BILDER = process.env.T4_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const SCHIRME = {
  "rechte-matrix": "../../rechte/RechteMatrix.jsx",
  "ln-dossier": "../../ln/components/LnDossier.jsx",
  "ln-zentrale": "../../ln/components/LnZentrale.jsx",
  "ln-sakra-suivi": "../../ln/components/SakraLnSuivi.jsx",
  "lexoffice-vorschau": "../../kraftstoff/components/LexofficeVorschauBlatt.jsx",
  "kraftstoff-einstellungen": "../../kraftstoff/components/KraftstoffEinstellungen.jsx",
  "material-woche": "../../material/components/MaterialWocheRecap.jsx",
  "material-lage": "../../material/components/MaterialLage.jsx",
  "unterkunft-parameter": "../../unterkunft/components/UnterkunftParameterEditor.jsx",
  "unterkunft-bedarf": "../../unterkunft/components/UnterkunftBedarf.jsx",
  "unterkunft-vertraege": "../../unterkunft/components/UnterkunftVertraege.jsx",
  "einsatz-kasten": "../../einsatzsteuerung/components/KastenAuftrag.jsx",
  "einsatz-nachweis": "../../einsatzsteuerung/components/NachweisPanel.jsx",
  "projektierung-lf1": "../../projektierung/components/LfAbschnitt1.jsx",
  "projekte-ln-versand": "../../projekte/lnVersand/LnVersandVorschauVoll.jsx",
  "verwaltung-plansperre": "../../verwaltung/components/PlansperreJeFunktion.jsx",
  "fg-statistik": "../../fahrgemeinschaft/components/FgStatistik.jsx",
  "fuhrpark-bedarf": "../../fuhrpark/components/FahrzeugBedarf.jsx",
  "arbeitsunfall": "../../arbeitsunfall/components/ArbeitsunfallMelden.jsx",
};
const BILD_AUSWAHL = new Set(["ln-dossier", "einsatz-kasten"]);

const HTML = {};
let c;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  for (const [name, pfad] of Object.entries(SCHIRME)) HTML[name] = r(h((await import(pfad)).default, {}));
  vi.useRealTimers();
  c = await chromiumOeffnen();
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(html, { an, mitT4, theme }) {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 900 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${theme}"${an ? " data-tel-premium" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style><style>${T1}</style>${mitT4 ? `<style>${T4}</style>` : ""}</head><body><div class="app-bg"><div class="shell"><main class="main"><div class="content" id="z-buehne">${html}</div></main></div></div></body></html>`);
  page.fehler = fehler;
  return page;
}

// Mesures dans la page : débordement, cibles, contraste.
const MESSEN = () => {
  const vw = window.innerWidth;
  const rollt = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if ((s.overflowX === "auto" || s.overflowX === "scroll") && p.scrollWidth > p.clientWidth) return true; if (s.overflowX === "hidden" || s.overflowX === "clip") return true; } return false; };
  const sichtbar = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const raus = [];
  for (const el of document.querySelectorAll("#z-buehne *")) {
    if (!sichtbar(el) || !el.childNodes.length) continue;
    const b = el.getBoundingClientRect();
    if (b.right > vw + 1 && !rollt(el)) raus.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} → ${Math.round(b.right)}`);
  }
  const ZONE = ":is(.abv,.apk,.ckl,.eim,.fd,.fnl,.glv,.iv,.kflx,.kfs,.kfv,.khf,.kme,.kst,.kt2,.kvb,.lnd,.lnp,.lnp13,.lnsig,.lnst,.lnv,.lnvv,.lnwb,.lnwv,.lnz,.mbk,.mlv,.mvb,.nwahl,.pd,.pj,.pkx,.pwb,.sd,.tpr,.ukb,.uke,.upe,.w4a,.wis)";
  const klein = [];
  for (const el of document.querySelectorAll(`${ZONE} :is(button,[role=button],a.btn,.linkbtn)`)) {
    if (el.closest("td") || !sichtbar(el)) continue;
    const b = el.getBoundingClientRect();
    if (b.height < 43.5) klein.push(`${(el.textContent || "").trim().slice(0, 30)} (${Math.round(b.height)})`);
  }
  const rgb = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const grund = (el) => { const schicht = []; for (let p = el; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c && c.a > 0) { schicht.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255 }; for (const c of schicht.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) }; return base; };
  const schwach = [];
  const TEXT = "[class$='-hinweis'],[class$='-leer'],[class$='-titel'],[class$='-meta'],[class$='-quelle'],[class$='-klein'],[class$='-satz'],[class*='-hinweis '],[class*='-leer '],[class*='-titel '],[class*='-meta '],[class*='-satz ']";
  for (const el of document.querySelectorAll(TEXT)) {
    if (!sichtbar(el) || !(el.textContent || "").trim()) continue;
    const s = getComputedStyle(el); const fg = rgb(s.color); const bg = grund(el); if (!fg || !bg) continue;
    const L1 = lum(fg), L2 = lum(bg); const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const gross = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    if (k < (gross ? 3 : 4.5)) schwach.push(`${String(el.className).split(" ")[0]} ${k.toFixed(2)}`);
  }
  return { doc: [document.documentElement.scrollWidth, vw], raus, klein, schwach };
};

async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.locator("#z-buehne").first().screenshot({ path: path.join(BILDER, `${name}.jpg`), type: "jpeg", quality: 55, animations: "disabled" });
}

describe("TEL-PREMIUM 1215 · T4 · Chromium 390 (clair / sombre, AUS / AN)", () => {
  for (const theme of ["light", "dark"]) {
    it(`${theme} · ① AUS identique à la base, octet pour octet`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, html] of Object.entries(HTML)) {
        let a = await seite(html, { an: false, mitT4: false, theme });
        let b = await seite(html, { an: false, mitT4: true, theme });
        // Polices prêtes, puis capture ; un seul nouvel essai si le rendu de Chromium a bougé entre deux poses (bruit, pas CSS).
        const foto = async (p) => { await p.evaluate(() => document.fonts.ready); return p.screenshot({ fullPage: true, animations: "disabled" }); };
        let [x, y] = [await foto(a), await foto(b)];
        if (Buffer.compare(x, y) !== 0) [x, y] = [await foto(a), await foto(b)];
        // C2-ROUGES-SUITE (21.12) : le bruit de Chromium peut tenir à la PAGE (anticrénelage ±1 d'un coin arrondi, material-woche,
        // relevé aussi entre deux pages SANS T4) : deux nouveaux essais au plus sur des pages NEUVES ; l'égalité à l'octet reste.
        for (let n = 0; n < 2 && Buffer.compare(x, y) !== 0; n++) {
          await a.context().close(); await b.context().close();
          a = await seite(html, { an: false, mitT4: false, theme }); b = await seite(html, { an: false, mitT4: true, theme });
          [x, y] = [await foto(a), await foto(b)];
        }
        expect(Buffer.compare(x, y), `${theme} ${name} : AUS ≠ base`).toBe(0);
        if (BILD_AUSWAHL.has(name)) await bild(a, `${name}-390-${theme}-avant`);
        await a.context().close(); await b.context().close();
      }
    });
    it(`${theme} · ②③④⑤ AN : pas de débordement, cibles, contraste, aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const bericht = {};
      for (const [name, html] of Object.entries(HTML)) {
        const vor = await seite(html, { an: false, mitT4: true, theme });
        const m0 = await vor.evaluate(MESSEN); await vor.context().close();
        const page = await seite(html, { an: true, mitT4: true, theme });
        const m = await page.evaluate(MESSEN);
        if (BILD_AUSWAHL.has(name)) await bild(page, `${name}-390-${theme}-apres`);
        bericht[name] = { avant: { doc: m0.doc[0], raus: m0.raus.length, klein: m0.klein.length, schwach: m0.schwach.length }, apres: { doc: m.doc[0], raus: m.raus.length, klein: m.klein.length, schwach: m.schwach.length } };
        expect(m.doc[0], `${theme} ${name} : ② la page défile en largeur`).toBeLessThanOrEqual(m.doc[1]);
        expect(m.raus, `${theme} ${name} : ② texte hors écran`).toEqual([]);
        expect(m.klein, `${theme} ${name} : ③ cibles < 2.75rem`).toEqual([]);
        expect(m.schwach, `${theme} ${name} : ④ contraste < AA`).toEqual([]);
        expect(page.fehler, `${theme} ${name} : ⑤`).toEqual([]);
        await page.context().close();
      }
      if (process.env.T4_BERICHT) fs.writeFileSync(`${process.env.T4_BERICHT}-${theme}.json`, JSON.stringify(bericht, null, 1));
    });
  }
});
