// ============================================================
//  HF-UNTEN · 30.11.2026 — LA BARRE D'ONGLETS DU BAS RESTE DANS LA PARTIE RÉELLEMENT VISIBLE (Chromium, app de démo).
//
//  Plainte : Samsung Galaxy A55 (Android 15, navigation à 3 boutons, Samsung Internet) — la barre d'onglets MA
//  (.mx-tabbar, `position:fixed;bottom:0`) passe sous les boutons système, seul le haut des icônes dépasse.
//  Il n'y a pas de téléphone ici : le banc joue, dans le VRAI index.html servi par vite (?demo=ma, ?demo=dispo),
//  une page plus haute que la partie visible, de quatre façons que la page peut — ou non — apprendre :
//   · VV   : la fenêtre visible (visualViewport, doublée avant le chargement) est 48 px plus courte que la page
//            (barre d'outils du bas de Samsung Internet, barre système connue du navigateur) ;
//   · ENV  : env(safe-area-inset-bottom) = 48 (CDP Emulation.setSafeAreaInsetsOverride) — déjà tenu avant le correctif ;
//   · MAX  : Android installé (display-mode standalone), env(safe-area-inset-bottom) = 0 mais
//            env(safe-area-max-inset-bottom) = 48 (le navigateur sait que la barre peut couvrir, et ne le dit pas) ;
//   · ÉCRAN: Samsung Internet, page aussi haute que l'écran (screen.height = innerHeight), aucun inset.
//  Juge : les 6 onglets de .mx-tabbar sont ENTIÈREMENT au-dessus des 48 px cachés, et le doigt les atteint
//  (elementFromPoint au centre = l'onglet, le clic le rend courant) ; .mobbar (Dispo, téléphone) de même.
//  Sans recouvrement : rien n'est posé et la barre est au pixel près où elle était (bas = innerHeight, rembourrage 1 px).
//  Clavier ouvert (data-tastatur) : la barre d'onglets ne monte pas au-dessus du clavier, elle se masque.
//  Android : la balise viewport perd viewport-fit=cover ; iPhone : elle le garde.
//  Rouge sur la base (m3/train58 d1b7a5e9be) : VV, MAX, ÉCRAN, clavier, Android-cover, .mobbar VV.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { untenFreiMass, androidOhneCover, NAVLEISTE_3_TASTEN, TASTATUR_SCHWELLE } from "../../lib/tastaturRand.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PFAD = [process.env.CHROME_PATH].find((p) => p && existsSync(p));
const VERDECKT = 48;
const UA_CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
const UA_SAMSUNG = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/31.0 Chrome/148.0.0.0 Mobile Safari/537.36";
const UA_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

// Avant le chargement : la fenêtre visible doublée (comme hf-1130-fix), et, sur demande, display-mode: standalone.
const VORHER = ({ rand, standalone }) => {
  const vv = new EventTarget();
  let kb = 0;
  const h = () => Math.max(0, window.innerHeight - rand - kb);
  Object.defineProperties(vv, {
    width: { get: () => window.innerWidth }, height: { get: h }, offsetTop: { get: () => 0 }, offsetLeft: { get: () => 0 },
    pageTop: { get: () => window.scrollY }, pageLeft: { get: () => 0 }, scale: { get: () => 1 },
  });
  Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
  window.__tastatur = (px) => { kb = px; vv.dispatchEvent(new Event("resize")); };
  window.__vvAnstossen = () => vv.dispatchEvent(new Event("resize"));
  if (standalone) {
    const echt = window.matchMedia.bind(window);
    window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q)
      ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } }
      : echt(q));
  }
};

let server, browser, basis;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen({ breite, hoehe, url = "/?demo=ma&mid=enno-sandmark", rand = 0, standalone = false, ua, insets, schirm }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: true, isMobile: true,
    deviceScaleFactor: 1, ...(ua ? { userAgent: ua } : {}), screen: schirm || { width: breite, height: hoehe + 80 } });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
  await ctx.addInitScript(VORHER, { rand, standalone });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  if (insets) { const s = await ctx.newCDPSession(page); await s.send("Emulation.setSafeAreaInsetsOverride", { insets }); }
  await page.goto(basis + url, { waitUntil: "domcontentloaded", timeout: 120000 });
  page.fehler = fehler;
  return { ctx, page };
}

async function ruhen(page) {
  await page.evaluate(() => new Promise((r) => { window.__vvAnstossen(); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 120); }));
}

/** Les boutons de la barre, leur boîte, et ce que le doigt touche en leur centre. */
async function leiste(page, sel) {
  return page.evaluate((sel) => {
    const bar = document.querySelector(sel.bar);
    const btns = [...document.querySelectorAll(sel.knopf)].filter((b) => b.getBoundingClientRect().width > 0);
    const h = document.documentElement, cs = bar && getComputedStyle(bar);
    return {
      innerHeight, frei: h.style.getPropertyValue("--unten-frei"), attr: h.hasAttribute("data-unten-frei"),
      sichtbar: cs ? cs.visibility : null, polster: cs ? cs.paddingBottom : null,
      barUnten: bar ? bar.getBoundingClientRect().bottom : null, barOben: bar ? bar.getBoundingClientRect().top : null,
      flott: [...document.querySelectorAll(".jd-knopf, .chat-fab, .mx-team-fab")].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e);
        return r.width > 0 && c.position === "fixed" && c.visibility !== "hidden" && c.display !== "none"; }).map((e) => ({ k: e.className, bottom: e.getBoundingClientRect().bottom })),
      viewport: (document.querySelector('meta[name="viewport"]') || {}).content,
      knoepfe: btns.map((b) => {
        const r = b.getBoundingClientRect();
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { anker: b.getAttribute("data-anker") || b.getAttribute("data-view") || b.textContent.trim().slice(0, 12), top: r.top, bottom: r.bottom, getroffen: !!(t && (t === b || b.contains(t))) };
      }),
    };
  }, sel);
}
const MA = { bar: ".maapp .mx-tabbar", knopf: ".maapp .mx-tabbar button" };
const MOB = { bar: "nav.mobbar", knopf: "nav.mobbar button, nav.mobbar a" };

function ganzSichtbar(l, verdeckt, msg) {
  expect(l.knoepfe.length, msg).toBeGreaterThan(0);
  for (const k of l.knoepfe) {
    expect(k.top, `${msg} ${k.anker} haut`).toBeGreaterThanOrEqual(0);
    expect(k.bottom, `${msg} ${k.anker} bas (${verdeckt} px cachés) ${JSON.stringify(l)}`).toBeLessThanOrEqual(l.innerHeight - verdeckt + 0.5);
    expect(k.getroffen, `${msg} ${k.anker} atteint au doigt`).toBe(true);
  }
}

async function alleAntippen(page, sel) {
  const n = await page.locator(sel.knopf).count();
  for (let i = n - 1; i >= 0; i--) {
    const b = page.locator(sel.knopf).nth(i);
    const box = await b.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    // l'onglet devient courant au clic ; l'écran qu'il ouvre peut se charger plus tard (import paresseux du serveur de dev)
    await expect.poll(() => b.getAttribute("aria-current"), { message: `onglet ${i} devenu courant`, timeout: 10000 }).toBe("page");
  }
}

describe("untenFreiMass (pur)", () => {
  const basisZ = { innerHeight: 780, innerWidth: 360, screenW: 360, screenH: 860, vv: { height: 780, offsetTop: 0, scale: 1 }, envUnten: 0, envMax: 0, android: true, standalone: false };
  it("rien sans signal", () => {
    expect(untenFreiMass(basisZ)).toBe(0);
    expect(untenFreiMass({ ...basisZ, android: false })).toBe(0);
    expect(untenFreiMass(null)).toBe(0);
  });
  it("recouvrement de la fenêtre visible ; ni zoom, ni clavier, ni arrondi", () => {
    expect(untenFreiMass({ ...basisZ, vv: { height: 732, offsetTop: 0, scale: 1 } })).toBe(48);
    expect(untenFreiMass({ ...basisZ, vv: { height: 700, offsetTop: 32, scale: 1 } })).toBe(48);
    expect(untenFreiMass({ ...basisZ, vv: { height: 779.4, offsetTop: 0, scale: 1 } })).toBe(0);
    expect(untenFreiMass({ ...basisZ, vv: { height: 300, offsetTop: 0, scale: 2 } })).toBe(0);
    expect(untenFreiMass({ ...basisZ, vv: { height: 780 - TASTATUR_SCHWELLE, offsetTop: 0, scale: 1 } })).toBe(0);
  });
  it("repli système : standalone + max-inset, ou page aussi haute que l'écran", () => {
    expect(untenFreiMass({ ...basisZ, standalone: true, envMax: 48 })).toBe(48);
    expect(untenFreiMass({ ...basisZ, standalone: false, envMax: 48 })).toBe(0);           // onglet : le menton est là
    expect(untenFreiMass({ ...basisZ, standalone: true, envMax: 48, envUnten: 48 })).toBe(0); // la page sait déjà
    expect(untenFreiMass({ ...basisZ, screenH: 780 })).toBe(NAVLEISTE_3_TASTEN);
    expect(untenFreiMass({ ...basisZ, screenH: 780, vollbild: true })).toBe(0);
    expect(untenFreiMass({ ...basisZ, screenH: 780, android: false })).toBe(0);
    expect(untenFreiMass({ ...basisZ, screenH: 780, envUnten: 24 })).toBe(0);
    expect(untenFreiMass({ ...basisZ, innerWidth: 900, screenW: 900, screenH: 780 })).toBe(0);  // paysage
  });
  it("androidOhneCover : Android oui, iPhone non", () => {
    const fake = (ua) => { const m = { c: "width=device-width, initial-scale=1, viewport-fit=cover", getAttribute() { return this.c; }, setAttribute(_, v) { this.c = v; } };
      return { m, win: { navigator: { userAgent: ua }, document: { querySelector: () => m } } }; };
    const a = fake(UA_SAMSUNG); expect(androidOhneCover(a.win)).toBe(true); expect(a.m.c).toBe("width=device-width, initial-scale=1");
    const i = fake(UA_IPHONE); expect(androidOhneCover(i.win)).toBe(false); expect(i.m.c).toMatch(/viewport-fit=cover/);
    expect(androidOhneCover(null)).toBe(false);
  });
});

const GERAETE = [[360, 780], [412, 915]];
describe("Chromium · ?demo=ma · les 6 onglets restent visibles et atteignables", () => {
  for (const [breite, hoehe] of GERAETE) {
    it(`${breite}×${hoehe} · sans recouvrement : rien n'est posé, la barre est au pixel près`, async () => {
      const { ctx, page } = await oeffnen({ breite, hoehe });
      await page.waitForSelector(MA.knopf, { timeout: 120000 }); await ruhen(page);
      const l = await leiste(page, MA);
      expect(l.knoepfe.length).toBe(6);
      expect(l.attr).toBe(false); expect(l.frei).toBe("");
      expect(l.barUnten).toBe(l.innerHeight); expect(l.polster).toBe("1px");
      expect(l.viewport).toMatch(/viewport-fit=cover/);   // UA de bureau : la balise ne change pas
      ganzSichtbar(l, 0, "ruhig");
      for (const f of l.flott) expect(f.bottom, `bouton flottant ${f.k} au-dessus de la barre`).toBeLessThanOrEqual(l.barOben + 0.5);
      expect(page.fehler).toEqual([]);
      await ctx.close();
    }, 180000);

    for (const [name, opt] of [
      ["VV : fenêtre visible 48 px plus courte (Samsung Internet)", { rand: VERDECKT, ua: UA_SAMSUNG }],
      ["ENV : safe-area-inset-bottom 48", { insets: { bottom: VERDECKT, bottomMax: VERDECKT } }],
      ["MAX : Android installé, inset 0, max-inset 48", { ua: UA_CHROME_ANDROID, standalone: true, insets: { bottom: 0, bottomMax: VERDECKT } }],
      ["ÉCRAN : Samsung Internet, page aussi haute que l'écran, aucun inset", { ua: UA_SAMSUNG, schirm: { width: breite, height: hoehe } }],
    ]) {
      it(`${breite}×${hoehe} · ${name}`, async () => {
        const { ctx, page } = await oeffnen({ breite, hoehe, ...opt });
        await page.waitForSelector(MA.knopf, { timeout: 120000 }); await ruhen(page);
        const l = await leiste(page, MA);
        expect(l.knoepfe.length).toBe(6);
        ganzSichtbar(l, VERDECKT, name);
        expect(l.barUnten, "la barre descend jusqu'au bas de la page : aucun contenu ne passe dessous").toBe(l.innerHeight);
        for (const f of l.flott) expect(f.bottom, `bouton flottant ${f.k} au-dessus de la barre`).toBeLessThanOrEqual(l.barOben + 0.5);
        await alleAntippen(page, MA);
        if (opt.ua) expect(l.viewport, "Android : plus de viewport-fit=cover").not.toMatch(/viewport-fit/);
        expect(page.fehler).toEqual([]);
        await ctx.close();
      }, 180000);
    }

    it(`${breite}×${hoehe} · clavier ouvert : la barre d'onglets ne monte pas, elle se masque ; refermé, elle revient`, async () => {
      const { ctx, page } = await oeffnen({ breite, hoehe, rand: VERDECKT, ua: UA_SAMSUNG });
      await page.waitForSelector(MA.knopf, { timeout: 120000 }); await ruhen(page);
      const vorher = await leiste(page, MA);
      await page.evaluate(() => { const i = document.createElement("input"); i.id = "hf-feld"; i.type = "text"; (document.querySelector(".macontent") || document.body).prepend(i); i.focus({ preventScroll: true }); });
      await page.evaluate(() => window.__tastatur(300)); await page.waitForTimeout(150);
      const offen = await leiste(page, MA);
      expect(await page.evaluate(() => document.documentElement.hasAttribute("data-tastatur"))).toBe(true);
      expect(offen.sichtbar).toBe("hidden");
      expect(offen.frei, "--unten-frei garde sa valeur d'avant le clavier").toBe(vorher.frei);
      expect(offen.barUnten).toBe(vorher.barUnten);
      await page.evaluate(() => { document.getElementById("hf-feld").blur(); window.__tastatur(0); });
      await page.waitForTimeout(900); await ruhen(page);
      const zu = await leiste(page, MA);
      expect(zu.sichtbar).toBe("visible");
      ganzSichtbar(zu, VERDECKT, "clavier refermé");
      await ctx.close();
    }, 180000);
  }

  it("iPhone : la balise viewport garde viewport-fit=cover, rien n'est posé", async () => {
    const { ctx, page } = await oeffnen({ breite: 390, hoehe: 844, ua: UA_IPHONE, schirm: { width: 390, height: 844 } });
    await page.waitForSelector(MA.knopf, { timeout: 120000 }); await ruhen(page);
    const l = await leiste(page, MA);
    expect(l.viewport).toMatch(/viewport-fit=cover/);
    expect(l.attr).toBe(false); expect(l.polster).toBe("1px");
    await ctx.close();
  }, 180000);
});

describe("Chromium · ?demo=dispo · la barre du bas du bureau (.mobbar) au téléphone", () => {
  for (const [breite, hoehe] of [[412, 915], [600, 900]]) {
    for (const [name, opt, verdeckt] of [["sans recouvrement", {}, 0], ["VV : 48 px cachés (Samsung Internet)", { rand: VERDECKT, ua: UA_SAMSUNG }, VERDECKT]]) {
      it(`${breite}×${hoehe} · ${name}`, async () => {
        const { ctx, page } = await oeffnen({ breite, hoehe, url: "/?demo=dispo", ...opt });
        await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
        await page.waitForSelector(MOB.knopf, { timeout: 120000 }); await ruhen(page);
        const l = await leiste(page, MOB);
        if (!verdeckt) { expect(l.attr).toBe(false); expect(l.barUnten).toBe(l.innerHeight); }
        ganzSichtbar(l, verdeckt, `mobbar ${name}`);
        expect(l.barUnten).toBe(l.innerHeight);
        await ctx.close();
      }, 180000);
    }
  }
});
