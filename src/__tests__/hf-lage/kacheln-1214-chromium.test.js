// ============================================================
//  HF-TEXTE 15.12.2026 (hotfix:texte_1214) — consigne de la propriétaire : les TUILES CHIFFRÉES du Leitstand › Lage parlent
//  clair et sont CLIQUABLES. Le banc, dans Chromium, le VRAI LeitstandPremiumAnsicht (monde inventé hotfix-regler-1213),
//  clé AN, 390 et 1440, clair et sombre :
//   ① chaque tuile est UN <button> qui remplit la tuile, haut d'au moins --tap, avec un title qui dit où il mène ;
//      une tuile sans cible est désactivée et le dit (« Nichts zu öffnen — … ») ; une tuile active montre « … › » ;
//   ② les mots : ni Lücke, Engpass, Soll, Glied, Bedingungen, Ausnahmen, ni « Std. » ;
//   ③ « Fehlende Stunden » met la carte de la Kette en vue et ouvre le détail du maillon qui coince ;
//   ④ « Hier hängt es gerade » ouvre le module du maillon par onGehZu (GLIED_VIEW) — sans onGehZu : le maillon dans la page ;
//   ⑤ le focus clavier se voit (outline) ; la page ne défile pas en largeur ;
//   ⑥ « Wie schnell es vorangeht » : chaque ligne d'attente et du « Geschätzter Stand » est cliquable en entier (un
//      <button> sur toute la ligne, ≥ --tap) et ouvre la Durchführung ou les Leistungsnachweise (onGehZu) ; sans
//      onGehZu, désactivée et le dit ;
//   ⑦ « Kette der Stunde » : chaque pastille d'étape ouvre le module de l'étape (GLIED_VIEW), l'étape 6 (paie) jamais.
//  Clé AUS : aucune tuile n'est un bouton (la tuile d'hier). Lignes complétées : LeitstandPremium 236, leitstandBausteine 154.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { LeitstandPremiumAnsicht } from "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx";
window.__zeigen = (mitGeh) => {
  const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
    "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
    "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
    "concept:leitstand_kette_reste_1214": "an" };
  if (document.documentElement.hasAttribute("data-hf-texte-1214")) karte["hotfix:texte_1214"] = "an";
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__geh = [];
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(LeitstandPremiumAnsicht, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, jetzt: new Date(KW.JETZT), darf: true,
    porten: { autonomieMelden: () => {} }, onGehZu: mitGeh ? (z) => window.__geh.push(z) : null }));
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-kachel-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 900 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });   // les imports DYNAMIQUES restent hors du paquet (lectures réseau du banc), comme dans stellvertretend-datei-breite-chromium
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"${k.hf ? ' data-hf-texte-1214=""' : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div id="wurzel"></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const MESSEN = () => {
  const tap = (() => { const d = document.createElement("div"); d.style.height = "var(--tap,2.75rem)"; document.body.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return h; })();
  const kacheln = [...document.querySelectorAll(".zls-kacheln > li.zpl-zahl")].map((li) => {
    const b = li.querySelector(":scope > button");
    const br = b ? b.getBoundingClientRect() : null;
    return { anker: li.getAttribute("data-kennzahl"), knopf: !!b, disabled: b ? b.disabled : null, title: b ? b.title : null, text: li.innerText,
      pfeil: b && b.querySelector("i") ? b.querySelector("i").textContent : null, fuellt: br ? Math.max(Math.abs(br.width - li.clientWidth), Math.abs(br.height - li.clientHeight)) : null, h: br ? br.height : null };
  });
  return { tap, kacheln, doc: [document.documentElement.scrollWidth, window.innerWidth] };
};

describe("Leitstand › Lage · tuiles chiffrées claires et cliquables (hotfix:texte_1214)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel, hf: true });
      await page.evaluate(() => window.__zeigen(true));
      await page.locator(".zls-kacheln .zpl-zahl-knopf").first().waitFor();
      const m = await page.evaluate(MESSEN);
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(m.kacheln.map((k) => k.anker)).toEqual(["luecke", "engpass", "bedingungen", "ausnahmen"]);
      for (const k of m.kacheln) {
        expect(k.knopf, `${wo} : ① ${k.anker} est un bouton`).toBe(true);
        expect(k.fuellt, `${wo} : ① ${k.anker} remplit la tuile`).toBeLessThan(1.5);
        expect(k.h, `${wo} : ① ${k.anker} ≥ --tap`).toBeGreaterThanOrEqual(m.tap - 0.5);
        expect(k.title.length, `${wo} : ① ${k.anker} dit où il mène`).toBeGreaterThan(10);
        if (k.disabled) { expect(k.title).toMatch(/^Nichts zu öffnen — /); expect(k.pfeil).toBe(null); }   // LAGE KLAR 23.12 (d898b1f2907) : sans cible, la raison est dans le title ; plus de « Nichts zu öffnen » écrit sur la tuile
        else expect(k.pfeil).toMatch(/ ›$/);
        expect(k.text, `${wo} : ② ${k.anker} sans jargon`).not.toMatch(/\b(Lücke|Engpass|Soll|Glied|Bedingungen|Ausnahmen|Std\.)(?![\p{L}])/u);
      }
      expect(m.kacheln[0].disabled).toBe(false);
      expect(m.doc[0], `${wo} : ⑤ pas de défilement en largeur`).toBeLessThanOrEqual(m.doc[1]);
      // ④ le maillon qui coince : son module, par le chemin existant
      await page.locator('.zls-kacheln [data-kennzahl="engpass"] button').click();
      const geh = await page.evaluate(() => window.__geh);
      expect(geh, `${wo} : ④`).toEqual([{ view: "ln", anker: null }]);
      // ⑤ le focus clavier se voit
      await page.locator('.zls-kacheln [data-kennzahl="luecke"] button').focus();
      await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { cls: a.className, w: parseFloat(s.outlineWidth), st: s.outlineStyle }; });
      expect(ring.cls).toBe("zpl-zahl-knopf");
      expect(ring.w, `${wo} : ⑤ focus visible`).toBeGreaterThan(0);
      expect(ring.st).not.toBe("none");
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 120000);
  }
  it("③ « Fehlende Stunden » : la Kette en vue, le maillon qui coince ouvert ; sans onGehZu, le maillon dans la page", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: true });
    await page.evaluate(() => window.__zeigen(false));
    await page.locator(".zls-kacheln .zpl-zahl-knopf").first().waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await page.locator('[data-anker="zwilling.leitstand.detail"]').count()).toBe(0);
    await page.locator('.zls-kacheln [data-kennzahl="luecke"] button').click();
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => { const k = document.querySelector('[data-anker="zwilling.leitstand.kette"]').getBoundingClientRect(); return { oben: k.top, unten: k.bottom, h: window.innerHeight }; });
    expect(r.oben, "③ la Kette en vue").toBeLessThan(r.h);
    expect(r.unten).toBeGreaterThan(0);
    expect(await page.locator('[data-anker="zwilling.leitstand.detail"]').count(), "③ le détail du maillon ouvert").toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.zls-kacheln [data-kennzahl="engpass"] button').click();
    expect(await page.evaluate(() => window.__geh)).toEqual([]);
    expect(await page.locator('.zls-kacheln [data-kennzahl="engpass"] button').getAttribute("title")).toMatch(/in der Kette$/);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 120000);
  for (const mitGeh of [true, false]) it(`⑥ les lignes de « Wie schnell es vorangeht » ${mitGeh ? "ouvrent leur module" : "sans menu : désactivées"}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: true });
    await page.evaluate((g) => window.__zeigen(g), mitGeh);
    await page.locator('[data-anker="zwilling.kette.reste"] li[data-totzeit]').first().waitFor();
    const z = await page.evaluate(() => {
      const tap = (() => { const d = document.createElement("div"); d.style.height = "var(--tap,2.75rem)"; document.body.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return h; })();
      return [...document.querySelectorAll('[data-anker="zwilling.kette.reste"] li[data-totzeit], [data-anker="zwilling.kette.reste"] li[data-beobachter-glied]')].map((li) => {
        const b = li.querySelector(":scope > button.hf-zeile-knopf"); const lr = li.getBoundingClientRect(), br = b ? b.getBoundingClientRect() : null;
        return { key: li.getAttribute("data-totzeit") || `b${li.getAttribute("data-beobachter-glied")}`, knopf: !!b, title: b ? b.title : "", disabled: b ? b.disabled : null,
          deckt: br ? Math.max(Math.abs(br.left - lr.left), Math.abs(br.right - lr.right), Math.abs(br.top - lr.top), Math.abs(br.bottom - lr.bottom)) : null, h: br ? br.height : 0, tap };
      });
    });
    expect(z.length).toBeGreaterThan(2);
    for (const r of z) {
      expect(r.knopf, `⑥ ${r.key} est cliquable`).toBe(true);
      expect(r.deckt, `⑥ ${r.key} : le bouton couvre la ligne (bordure 1px exceptée)`).toBeLessThan(1.5);
      expect(r.h).toBeGreaterThanOrEqual(r.tap - 0.5);
      expect(r.title.length).toBeGreaterThan(10);
      if (!mitGeh) expect(r.title).toMatch(/^Nichts zu öffnen — /);
    }
    if (mitGeh) {
      const ln = z.find((r) => r.key === "ln");
      expect(ln.disabled).toBe(false);
      await page.locator('[data-anker="zwilling.kette.reste"] li[data-totzeit="ln"] > button').click();
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "ln", anker: null }]);
      expect(z.find((r) => r.key === "durchfuehrung").title).toMatch(/^Nichts zu öffnen — noch keine Zahlen|^Öffnet die Durchführung/);
    }
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 120000);
  it("⑦ les pastilles « Jeder Schritt im Vergleich zum Ziel » ouvrent le module de l'étape ; l'étape 6 jamais", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: true });
    await page.evaluate(() => window.__zeigen(true));
    await page.locator(".zkr4-feu").first().waitFor();
    const p = await page.evaluate(() => [...document.querySelectorAll(".zkr4-feu")].map((li) => {
      const b = li.querySelector(":scope > button.hf-zeile-knopf");
      return { glied: li.getAttribute("data-glied"), knopf: !!b, disabled: b ? b.disabled : null, title: b ? b.title : "", h: li.getBoundingClientRect().height, bh: b ? b.getBoundingClientRect().height : 0 };
    }));
    expect(p.length).toBeGreaterThan(2);
    for (const x of p) { expect(x.knopf, x.glied).toBe(true); expect(Math.abs(x.bh - x.h)).toBeLessThan(2.5); }
    const frei = p.find((x) => x.glied === "freigegeben");
    if (frei) { expect(frei.disabled).toBe(true); expect(frei.title).toBe("Die Freigabe für den Lohn öffnest du im Lohnmodul."); }
    await page.locator('.zkr4-feu[data-glied="bestaetigt"] > button').click();
    expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "unbest", anker: null }]);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 120000);
  it("clé AUS : la tuile d'hier, aucun bouton", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: false });
    await page.evaluate(() => window.__zeigen(true));
    await page.locator(".zls-kacheln .zpl-zahl").first().waitFor();
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.kacheln.every((k) => !k.knopf)).toBe(true);
    expect(m.kacheln[0].text).toMatch(/Lücke der Woche/);
  }, 120000);
  it("lignes complétées ; imports avant tout « // » ; ni px (sauf 1px) dans le fichier neuf ; jamais la paie", () => {
    const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const n = (s) => (s.endsWith("\n") ? s.split("\n").length - 1 : s.split("\n").length);
    const LP = lies("src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx"), BS = lies("src/modules/zwillingRegler/premium/leitstandBausteine.jsx");
    expect([n(LP), n(BS)]).toEqual([236, 154]);
    for (const z of [LP.split("\n")[235], BS.split("\n")[6]]) { expect(z).toContain("hotfixTexte1214.js"); expect(z).not.toContain("//"); }
    const K = lies("src/modules/zwillingRegler/premium/kachelHf1214.jsx");
    expect(K.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b|#000\b|<select|type="date"/);
    expect(K).toMatch(/eng !== 6/);   // le maillon 6 (lohnmonat) n'est jamais une cible
    expect(K).not.toMatch(/view: "lohn/);
  });
});
