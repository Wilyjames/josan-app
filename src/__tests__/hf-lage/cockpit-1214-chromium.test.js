// ============================================================
//  HF-TEXTE 15.12.2026 (hotfix:texte_1214) — consigne de la propriétaire : les compteurs du COCKPIT (Abläufe · Netz) sont
//  CLIQUABLES. Le banc, dans Chromium, les VRAIS composants : la Lage « Abläufe · Netz » (digzwLage#ablaufLage → LageAus /
//  ZwLage / ZpZahl), la carte Autopilot (AutopilotKarte) et un chiffre du bandeau du NetzCockpit (CockpitZahl), au-dessus
//  des sections que le NetzCockpit rend (data-cockpit="warten" | "laufen" | "probleme", data-cockpit-autopilot) ; clé AN,
//  390 et 1440, clair et sombre :
//   ① chaque compteur porte un vrai <button> sur toute la tuile (≥ --tap), avec un title qui dit où il mène ;
//      sans cible (0, ou « Heute erledigt » qui n'a pas de liste) : désactivé, « Nichts zu öffnen — … » ;
//   ② « wartet auf dich » / « Probleme » / « laufende Abläufe » / « Einspruch läuft » mettent LEUR section en vue (focus) ;
//   ③ rien sur la paie dans la carte Autopilot ; « Std. » écrit « Stunden ».
//  Clé AUS : aucun bouton (les tuiles d'hier). Les sections visées existent bien dans NetzCockpit.jsx / netzCockpit.js.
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
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageAus } from "src/modules/tagesbericht/components/DigZwLage.jsx";
import { ablaufLage } from "src/modules/tagesbericht/digzwLage.js";
import AutopilotKarte from "src/modules/tagesbericht/components/AutopilotKarte.jsx";
import { Zp } from "src/modules/zwillingRegler/premium/Teile.jsx";
import { CockpitZahl, cockpitZiel } from "src/modules/zwillingRegler/premium/kachelKnopf1214.jsx";
window.__zeigen = () => {
  const karte = document.documentElement.hasAttribute("data-hf-texte-1214") ? { "hotfix:texte_1214": "an" } : {};
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const lage = ablaufLage({ modelle: [], laufend: [{ id: "l1" }, { id: "l2" }], netz: { warten: 2, probleme: 1, erledigt: 5 } });
  const abschnitt = (d, titel, extra = {}) => h("div", { "data-cockpit": d, style: { minHeight: "60vh", padding: "1rem" } }, h("h3", null, titel),
    extra.autopilot ? h("li", { "data-cockpit-autopilot": "einspruch" }, "Einspruch möglich (erfunden)") : null);
  const seite = h(Zp, null,
    h("div", { "data-digzw": "premium", "data-panel": "ablauf" },
      h(LageAus, { lage }),
      h("section", { "data-anker": "tagesbericht.netz.cockpit" },   // le NetzCockpit monté dans la Lage premium (AutopilotKarte y est, NetzCockpit.jsx l.514)
      h(AutopilotKarte, { autopilot: { automatisch: 7, warten: 2, einspruch: 1, stunden: 24 } }),
      h("div", { "data-cockpit": "zahlen", style: { display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(3,minmax(0,1fr))" } },
        h(CockpitZahl, { wert: 5, text: "Heute erledigt", S: {}, ziel: cockpitZiel("erledigt", 5, '[data-digzw="premium"][data-panel="ablauf"]') }),
        h(CockpitZahl, { wert: 2, text: "Wartet auf dich", S: {}, ziel: cockpitZiel("warten", 2, '[data-digzw="premium"][data-panel="ablauf"]') }),
        h(CockpitZahl, { wert: 0, text: "Probleme", S: {}, ziel: cockpitZiel("probleme", 0, '[data-digzw="premium"][data-panel="ablauf"]') })),
      abschnitt("warten", "Wartet auf dich", { autopilot: true }), abschnitt("laufen", "Läuft gerade"), abschnitt("probleme", "Probleme"))));
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(seite);
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-cockpit-"));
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
  const lage = [...document.querySelectorAll("[data-anker='digzw.lage.ablauf'] li.zp-zahl, [data-cockpit='autopilot'] li.zp-zahl")].map((li) => {
    const b = li.querySelector(":scope > button.hf-zeile-knopf"); const lr = li.getBoundingClientRect(), br = b ? b.getBoundingClientRect() : null;
    return { label: li.querySelector("span").textContent, knopf: !!b, disabled: b ? b.disabled : null, title: b ? b.title : "", h: br ? br.height : 0,
      deckt: br ? Math.max(Math.abs(br.left - lr.left), Math.abs(br.right - lr.right), Math.abs(br.top - lr.top), Math.abs(br.bottom - lr.bottom)) : null };
  });
  const band = [...document.querySelectorAll("[data-cockpit='zahlen'] button.hf-cockpit-zahl")].map((b) => ({ text: b.innerText, disabled: b.disabled, title: b.title, h: b.getBoundingClientRect().height }));
  return { tap, lage, band, auto: document.querySelector("[data-cockpit='autopilot']") ? document.querySelector("[data-cockpit='autopilot']").innerText : "", doc: [document.documentElement.scrollWidth, window.innerWidth] };
};
const imBlick = async (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { sichtbar: r.top < window.innerHeight && r.bottom > 0, fokus: document.activeElement === el }; }, sel);

describe("Cockpit (Abläufe · Netz) · compteurs cliquables (hotfix:texte_1214)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel, hf: true });
      await page.evaluate(() => window.__zeigen());
      await page.locator("[data-anker='digzw.lage.ablauf'] li.zp-zahl").first().waitFor();
      const m = await page.evaluate(MESSEN);
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(m.lage.length, wo).toBe(6);
      for (const k of m.lage) {
        expect(k.knopf, `${wo} : ① « ${k.label} » cliquable`).toBe(true);
        expect(k.deckt, `${wo} : ① « ${k.label} » sur toute la tuile (bordure 1px exceptée)`).toBeLessThan(1.5);
        expect(k.h).toBeGreaterThanOrEqual(m.tap - 0.5);
        expect(k.title.length).toBeGreaterThan(10);
      }
      const erl = m.lage.find((k) => k.label === "heute erledigt");
      expect(erl.disabled).toBe(true); expect(erl.title).toMatch(/^Nichts zu öffnen — /);
      expect(m.band.map((b) => b.disabled)).toEqual([true, false, true]);
      for (const b of m.band) { expect(b.h).toBeGreaterThanOrEqual(m.tap - 0.5); expect(b.title.length).toBeGreaterThan(10); }
      expect(m.auto, `${wo} : ③ rien sur la paie`).not.toMatch(/Lohn/);
      expect(m.auto).toMatch(/nach 24 Stunden selbst/);
      expect(m.doc[0], wo).toBeLessThanOrEqual(m.doc[1]);
      for (const [label, ziel] of [["wartet auf dich", "[data-cockpit='warten']"], ["Probleme", "[data-cockpit='probleme']"], ["laufende Abläufe", "[data-cockpit='laufen']"]]) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.locator(`[data-anker='digzw.lage.ablauf'] li.zp-zahl:has(> span:text-is("${label}")) > button`).click();
        await page.waitForTimeout(700);
        const r = await imBlick(page, ziel);
        expect(r.sichtbar, `${wo} : ② « ${label} » → ${ziel} en vue`).toBe(true);
        expect(r.fokus, `${wo} : ② « ${label} » → ${ziel} a le focus`).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator("[data-cockpit='autopilot'] li.zp-zahl[data-anker='autopilot-einspruch'] > button").click();
      await page.waitForTimeout(700);
      expect((await imBlick(page, "[data-cockpit-autopilot='einspruch']")).fokus, `${wo} : ② Einspruch`).toBe(true);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 120000);
  }
  it("clé AUS : aucun bouton, la carte Autopilot d'hier", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: false });
    await page.evaluate(() => window.__zeigen());
    await page.locator("[data-anker='digzw.lage.ablauf'] li.zp-zahl").first().waitFor();
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.lage.every((k) => !k.knopf)).toBe(true);
    expect(m.auto).toMatch(/nach 24 Std\. selbst/);
  }, 120000);
  it("les sections visées existent dans le NetzCockpit ; lignes complétées ; ni px (sauf 1px)", () => {
    const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const NC = lies("src/modules/tagesbericht/components/NetzCockpit.jsx");
    for (const d of ["warten", "laufen", "probleme"]) expect(NC).toContain(`data-cockpit="${d}"`);
    expect(NC).toContain("data-cockpit-autopilot={k.autopilotGrund}");
    expect(lies("src/modules/tagesbericht/netzCockpit.js")).toMatch(/einspruch: "Einspruch möglich/);
    const n = (s) => (s.endsWith("\n") ? s.split("\n").length - 1 : s.split("\n").length);
    expect([n(NC), n(lies("src/modules/tagesbericht/components/AutopilotKarte.jsx")), n(lies("src/modules/tagesbericht/digzwLage.js"))]).toEqual([716, 27, 310]);
    const K = lies("src/modules/zwillingRegler/premium/kachelKnopf1214.jsx");
    expect(K.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b|#000\b|<select|type="date"/);
  });
});
