// ============================================================
//  14.11.2026 · P3 P31 (A11Y-TUTO, train 40) — LA SONDE DES 15 FILS
//  Registre : travail/M4/plan/registre/TRAIN-40.txt l.47 —
//  « Sonde "15 fils × 390/820/1440 sans débordement" ».
//
//  POURQUOI AU NAVIGATEUR ET PAS EN JSDOM. jsdom n'a pas de moteur de mise en
//  page : `scrollWidth` et `clientWidth` y valent 0 pour tout élément, à toute
//  largeur. Une sonde de débordement en jsdom serait VERTE PAR CONSTRUCTION,
//  même devant un débordement de 400 px. Il faut un vrai moteur.
//
//  ET POURQUOI LA MESURE N'EST PAS « LA PAGE DÉFILE-T-ELLE ». Mesuré sur cet
//  écran : `html` et `body` portent `overflow-x: clip`. La page ne PEUT donc
//  jamais défiler horizontalement, et `scrollWidth - clientWidth` vaut 0 même
//  quand du contenu sort du cadre — il est coupé, silencieusement. Ce chiffre
//  est gardé ci-dessous (cas ②) parce qu'il doit rester à 0, mais à lui seul il
//  serait un vert gratuit. LA mesure qui dit la vérité est ① : aucune boîte
//  visible du sujet ne dépasse le bord droit de la fenêtre ni ne commence avant
//  son bord gauche.
//
//  LE SUJET EST BORNÉ à l'écran Team (`#komm-maquette`, qui contient #rail,
//  #left la liste, #chat le fil ouvert, #right). Le tiroir latéral de l'app
//  (`aside.side`) est volontairement HORS CADRE à 390 px — c'est un tiroir, pas
//  un fil : le compter rendrait la sonde rouge sur un choix de dessin (mesuré :
//  217 descendants hors cadre à 390 px, 0 à 820 et 1440).
//
//  CE QUI EST EXCLU, ET POURQUOI : un sous-arbre sous un conteneur en
//  `overflow-x: auto|scroll` défile par décision — il n'est pas un débordement.
//  Une ellipse (`overflow:hidden` + `text-overflow`) n'est pas mesurée ici non
//  plus : elle ne sort pas du cadre, elle se coupe dans sa boîte.
//
//  Les 15 fils : 14 dans « Alle » + 1 dans « Archiviert ». Le cas ① EXIGE d'en
//  trouver au moins 15, sinon la sonde serait verte sur trois fils et mentirait
//  sur son propre nom.
//  Tout reste sur 127.0.0.1 : harnais de démo local (`?dev=dispo&welt=komm`),
//  et toute requête sortante fait tomber le banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const LARGEURS = [390, 820, 1440];
const FILS_MIN = 15;
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

const basis = () => "http://127.0.0.1:" + server.httpServer.address().port;

/** Ouvre l'écran Team à la largeur demandée. */
async function teamOeffnen(breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 820 }, reducedMotion: "reduce",
    ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue();
    fremd.push(u.href); return r.abort();
  });
  await page.goto(basis() + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

/** ① ce qui sort du cadre, dans le sujet seul. ② le défilement de la page. */
const messe = (page) => page.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const racine = document.querySelector("#komm-maquette");
  const dehors = [];
  if (racine) {
    for (const e of racine.querySelectorAll("*")) {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === "hidden" || cs.opacity === "0") continue;
      const droite = Math.round(r.right - W), gauche = Math.round(r.left);
      if (droite <= 1 && gauche >= -1) continue;
      let p = e.parentElement, defilant = false;
      while (p && p !== racine.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === "auto" || o === "scroll") { defilant = true; break; }
        p = p.parentElement;
      }
      if (defilant) continue;
      dehors.push({ sel: e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + String(e.className).split(/\s+/).filter(Boolean).slice(0, 2).join("."),
        droite, gauche });
    }
  }
  return { racine: !!racine, dehors: dehors.slice(0, 8), n: dehors.length,
    seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    clip: getComputedStyle(document.documentElement).overflowX + "/" + getComputedStyle(document.body).overflowX };
});

/** Ouvre les fils un par un et rend une mesure par fil (y compris l'archivé). */
async function filsDurchgehen(page, breite) {
  const zurueck = async () => {
    if (breite >= 820) return;
    await page.evaluate(() => {
      const z = document.querySelector('[data-anker="team.vollbild.zurueck"]') || document.querySelector("#left .ib.back");
      if (z) z.click();
    });
    await page.waitForTimeout(400);
  };
  const resultate = [];
  const lauf = async (etikett) => {
    const n = await page.evaluate(() => document.querySelectorAll("#komm-maquette #left .row").length);
    for (let i = 0; i < n; i++) {
      const nom = await page.evaluate((i) => {
        const r = document.querySelectorAll("#komm-maquette #left .row")[i];
        const t = (r.textContent || "").trim().replace(/\s+/g, " ").slice(0, 26);
        r.click(); return t;
      }, i);
      await page.waitForTimeout(650);
      resultate.push({ fil: etikett + nom, ...(await messe(page)) });
      await zurueck();
    }
    return n;
  };
  const alle = await lauf("");
  await page.evaluate(() => { const a = document.querySelector('[data-anker="team.archiviert"]'); if (a) a.click(); });
  await page.waitForTimeout(1200);
  const arch = await lauf("archivé: ");
  return { resultate, alle, arch };
}

describe("P31 · sonde : 15 fils × 390/820/1440, rien ne sort du cadre", () => {
  for (const breite of LARGEURS) {
    it(`① ${breite} px : les 15 fils s'ouvrent et aucune boîte ne sort du cadre`, async () => {
      const { ctx, page } = await teamOeffnen(breite);
      try {
        const { resultate, alle, arch } = await filsDurchgehen(page, breite);
        expect(alle + arch, `moins de ${FILS_MIN} fils ouverts (${alle} dans « Alle » + ${arch} archivés) — la sonde ne porterait pas son nom`)
          .toBeGreaterThanOrEqual(FILS_MIN);
        for (const r of resultate) expect(r.racine, "l'écran Team (#komm-maquette) n'est pas là").toBe(true);
        const fautes = resultate.filter((r) => r.n > 0)
          .map((r) => `${breite}px · ${r.fil} → ${r.n} boîte(s) hors cadre : ` +
            r.dehors.map((d) => `${d.sel} (droite +${d.droite}, gauche ${d.gauche})`).join(" ; "));
        expect(fautes, "débordement horizontal mesuré").toEqual([]);
      } finally { await ctx.close(); }
    }, 900000);

    it(`② ${breite} px : la page ne défile pas horizontalement (chiffre gardé, insuffisant seul)`, async () => {
      const { ctx, page } = await teamOeffnen(breite);
      try {
        const m = await messe(page);
        // `clip` est le fait qui rend ce cas insuffisant : il est noté ici pour qu'on le relise.
        expect(m.clip, "html/body ne sont plus en overflow-x: clip — alors ce chiffre redevient parlant, et ① reste la vraie mesure")
          .toBe("clip/clip");
        expect(m.seite, "la page défile horizontalement").toBe(0);
      } finally { await ctx.close(); }
    }, 300000);
  }

  // ③ LA CONTRE-ÉPREUVE : sans elle, on ne saurait pas si ① mord. On pose une boîte
  // large dans le fil ouvert ; ① doit tomber, et ② doit rester à 0 — ce qui prouve
  // du même coup que ② seul laisserait passer le défaut.
  it("③ une boîte trop large dans le fil fait tomber ①, et ② n'en dit rien", async () => {
    const { ctx, page } = await teamOeffnen(1440);
    try {
      await page.evaluate(() => document.querySelectorAll("#komm-maquette #left .row")[0].click());
      await page.waitForTimeout(800);
      const avant = await messe(page);
      expect(avant.n, "le fil déborde déjà avant l'injection").toBe(0);
      await page.evaluate(() => {
        const hote = document.querySelector("#komm-maquette #chat") || document.querySelector("#komm-maquette");
        const d = document.createElement("div");
        d.id = "p31-contre-epreuve";
        d.setAttribute("style", "width:3000px;height:12px;background:red");
        hote.appendChild(d);
      });
      await page.waitForTimeout(300);
      const apres = await messe(page);
      expect(apres.n, "① ne mord pas : la sonde serait verte par construction").toBeGreaterThan(0);
      expect(apres.dehors.some((d) => d.sel.includes("p31-contre-epreuve")), "① ne nomme pas la boîte fautive").toBe(true);
      expect(apres.seite, "② reste à 0 : le clip cache le débordement, d'où ①").toBe(0);
    } finally { await ctx.close(); }
  }, 300000);
});
