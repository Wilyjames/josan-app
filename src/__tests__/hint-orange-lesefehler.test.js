// ============================================================
//  M9 hint-orange (29.11.2026) — les bandeaux « Konnte nicht gelesen werden » d'App.jsx en `hint orange`.
//  Couche HINTORANGE (docs/tagesbericht/HINTORANGE-APP-PATCH.md), posée par la coordination : App.jsx l.12201
//  (`.dispo-plan`, plan.lesefehler) et l.15039 (`.rf-kraft`, fuel.lesefehler). `.hint.warn` n'existe nulle part
//  (ni styles.js ni la refonte) : le bandeau se rendait comme une note grise pointillée. `.hint.orange` est
//  l'avertissement de la maison (styles.js l.5241-5242, refonte material.js l.132) : aucune couleur nouvelle.
//  ROUGE tant que la couche n'est pas posée, VERT une fois posée.
//  Paie : AbwesenheitenView, UrlaubArbeitHinweis, LohnabzuegeTab (et les dossiers lohn, abwesenheit, zeitbefund)
//  sont écartés par leur chemin, SANS être lus.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { existsSync, readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const lies = (...t) => readFileSync(path.join(ROOT, ...t), "utf8");
const APP = lies("src", "legacy", "App.jsx").split("\n");
const DOC = lies("docs", "tagesbericht", "HINTORANGE-APP-PATCH.md");

const ZEILEN = [
  { n: 12201, wurzel: 'className="dispo-plan"', anker: "plan.lesefehler" },
  { n: 15039, wurzel: 'className="rf-kraft"', anker: "fuel.lesefehler" },
];
const nachher = (anker) => `<div className="hint orange" role="alert" data-anker="${anker}">`;
const vorher = (anker) => `<div className="hint warn" role="alert" data-anker="${anker}">`;

// Paie : écartés par leur chemin, jamais ouverts.
const PAIE_DATEIEN = ["AbwesenheitenView", "UrlaubArbeitHinweis", "LohnabzuegeTab"];
const PAIE_ORDNER = ["src/modules/lohn/", "src/modules/abwesenheit/", "src/modules/zeitbefund/"];
// Hors de cette couche (pas App.jsx) : relevé par le constat, à traiter par une branche à part.
const AUSSER_SCHICHT = ["src/modules/stammdaten/FicheLueckenHinweis.jsx"];

function quellen(dir, out = []) {
  for (const e of readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name === "__tests__" || e.name === "node_modules" || PAIE_ORDNER.includes(rel + "/")) continue;
      quellen(rel, out);
    } else if (/\.(jsx?|tsx?|css)$/.test(e.name) && !/\.test\./.test(e.name)
      && !PAIE_DATEIEN.some((p) => e.name.startsWith(p + ".")) && !AUSSER_SCHICHT.includes(rel)) out.push(rel);
  }
  return out;
}

describe("HINTORANGE · la source", () => {
  it("le doc donne, pour chaque ligne, un extrait « avant » et « après » où seul `hint warn` devient `hint orange`", () => {
    const teile = DOC.split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean);
    expect(teile.map((m) => Number(m[1]))).toEqual(ZEILEN.map((z) => z.n));
    teile.forEach((m, i) => {
      expect(m[2]).toBe(vorher(ZEILEN[i].anker));
      expect(m[3]).toBe(nachher(ZEILEN[i].anker));
      expect(m[3]).toBe(m[2].replace("hint warn", "hint orange"));
    });
  });

  for (const z of ZEILEN) {
    it(`App.jsx:${z.n} (${z.anker}) porte \`hint orange\`, une fois, dans sa racine — et plus \`hint warn\``, () => {
      const l = APP[z.n - 1];
      expect(l, `App.jsx:${z.n} : la racine`).toContain(z.wurzel);
      expect(l.split(`data-anker="${z.anker}"`).length - 1, `App.jsx:${z.n} : le bandeau`).toBe(1);
      expect(l.includes(vorher(z.anker)), `App.jsx:${z.n} : HINTORANGE non posée (encore « hint warn »)`).toBe(false);
      expect(l.split(nachher(z.anker)).length - 1, `App.jsx:${z.n} : « hint orange »`).toBe(1);
      expect(l.indexOf(z.wurzel)).toBeLessThan(l.indexOf(nachher(z.anker)));
    });
  }

  it("plus aucun `hint warn` dans src/ (hors paie, hors tests, hors FicheLueckenHinweis : autre couche)", () => {
    const dateien = quellen("src");
    expect(dateien).toContain("src/legacy/App.jsx");
    expect(dateien.some((d) => PAIE_DATEIEN.some((p) => d.includes(p)) || PAIE_ORDNER.some((o) => d.startsWith(o)))).toBe(false);
    const treffer = dateien.flatMap((d) => lies(...d.split("/")).split("\n").map((l, i) => (/\bhint warn\b/.test(l) ? `${d}:${i + 1}` : null)).filter(Boolean));
    expect(treffer).toEqual([]);
  });

  it("`.hint.orange` est définie dans styles.js (clair + sombre) et reprise par la refonte sous `.rf-kraft` ; `.hint.warn` nulle part", () => {
    const st = lies("src", "styles.js");
    expect(st).toContain(".hint.orange{background:${C.amberSoft};color:${C.amber};border-left:3px solid ${C.amber}}");
    expect(st).toContain("[data-theme=dark] .hint.orange{background:#2E2213;color:#D9A05B}");
    const mat = lies("src", "styles", "refonte", "material.js");
    expect(mat).toContain('${alle(".hint.orange", "border-style:solid;border-color:var(--rfm-warn-fl);background:var(--rfm-warn-fl);color:var(--rfm-warn)")}');
    expect(mat).toContain('".shell .rf-kraft"');
    for (const d of quellen("src").filter((x) => x.startsWith("src/styles"))) expect(lies(...d.split("/")), d).not.toMatch(/\.hint\.warn\b/);
  });
});

// ---- rendu Chromium, montage commun ----
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const HTML_BODY = readFileSync("index.html", "utf8").match(/html,body\{[^}]*\}/)[0];
const INTER = lies("public", "fonts", "inter.css").replace(/url\('\/fonts\/([\w-]+\.woff2)'\)/g,
  (_, f) => `url(data:font/woff2;base64,${readFileSync(path.join(ROOT, "public", "fonts", f)).toString("base64")})`);
const klasse = (n, anker) => (new RegExp(`<div className="([^"]+)" role="alert" data-anker="${anker.replace(".", "\\.")}">`).exec(APP[n - 1]) || [])[1];
const TEXT = "⚠ Konnte nicht gelesen werden: Fahrgemeinschaften · Tankbeleg-Zuordnung — Konflikte und Zuordnungen sind unvollständig.";
const MONTAGE = (innen) => `<div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${innen}</div></main></div></div>`;
let browser = null, page = null, grund = "", css = "";

beforeAll(async () => {
  try {
    ({ css } = await import("../styles.js"));
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).slice(0, 120); }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("HINTORANGE · le rendu (Chromium, montage commun, Inter)", () => {
  for (const theme of ["light", "dark"]) {
    it(`${theme} : le bandeau de la ligne vivante se rend comme le témoin \`.hint.orange\` (sous .rf-kraft et sous .dispo-plan)`, async () => {
      if (!page) { console.warn("[hint-orange] kein Chromium — Banc übersprungen: " + grund); return; }
      const kf = klasse(15039, "fuel.lesefehler"), pl = klasse(12201, "plan.lesefehler");
      expect([kf, pl]).toEqual([expect.any(String), expect.any(String)]);
      const innen = `<div data-anker="fuel" class="rf-kraft"><div class="${kf}" role="alert" data-x="live">${TEXT}</div><div class="hint orange" data-x="zeuge">${TEXT}</div></div>`
        + `<div class="dispo-plan" data-anker="plan"><div class="${pl}" role="alert" data-x="live">${TEXT}</div><div class="hint orange" data-x="zeuge">${TEXT}</div></div>`
        + `<p data-x="inter" style="font:600 16px var(--jf)">Inter</p>`;
      await page.setContent(`<!doctype html><html data-theme="${theme}"><head><style>${INTER}${HTML_BODY}${css}</style></head><body>${MONTAGE(innen)}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const s = (el) => { const c = getComputedStyle(el); return { color: c.color, bg: c.backgroundColor, bs: c.borderTopStyle, bc: c.borderTopColor, bl: c.borderLeftStyle }; };
        const paar = (wurzel) => ({ live: s(document.querySelector(`${wurzel} [data-x=live]`)), zeuge: s(document.querySelector(`${wurzel} [data-x=zeuge]`)) });
        return { inter: document.fonts.check("600 16px Inter"), fam: getComputedStyle(document.body).fontFamily, kraft: paar(".rf-kraft"), plan: paar(".dispo-plan") };
      });
      if (process.env.HINTORANGE_SHOTS) await page.screenshot({ path: path.join(process.env.HINTORANGE_SHOTS, `hint-orange-${theme}-390.png`), fullPage: true, animations: "disabled" });   // capture avant/après, hors du verdict
      expect(r.inter, "témoin Inter chargée").toBe(true);
      expect(r.fam).toMatch(/^"?Inter/);
      expect(r.kraft.live, `.rf-kraft (${kf})`).toEqual(r.kraft.zeuge);
      expect(r.plan.live, `.dispo-plan (${pl})`).toEqual(r.plan.zeuge);
      expect(r.kraft.zeuge.bs).toBe("solid");   // le témoin n'est pas la note pointillée
      expect([r.kraft.live.color, r.kraft.live.bg], ".rf-kraft : l'orange de la refonte (material.js:132, 0,4,0, bat la note de la l.131, 0,3,0)").toEqual(theme === "dark" ? ["rgb(227, 199, 122)", "rgb(58, 47, 20)"] : ["rgb(122, 90, 18)", "rgb(248, 239, 216)"]);   // M9 (29.11) : réponse bq9q — .shell .rf-kraft .hint n'écrase pas .hint.orange
    }, 60000);
  }
});
