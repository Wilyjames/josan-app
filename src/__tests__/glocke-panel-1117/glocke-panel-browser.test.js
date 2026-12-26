// ============================================================
//  HOTFIX CLOCHE (M6, ordre du propriétaire, 17.11.2026) — BANC NAVIGATEUR du panneau neuf.
//  Vite + Chromium, monde local ?dev=dispo&welt=komm (aucune requête hors 127.0.0.1).
//  La clé glocke:panel_v2 s'allume DANS la page par le lecteur pur (lib/schalterKarte.js).
//  Mesuré à 390 / 820 / 1440 px, clair et sombre :
//   (3) le panneau est un portail sur <body>, rien ne le recouvre (grille de points
//       elementFromPoint), il tient dans l'écran, son corps défile seul ;
//   (1) une seule famille de boutons : ≥ 40 px, même hauteur sur une rangée, marge interne ≥ 12 px,
//       UNE action principale par carte (scène : la kritisch de la capture) ;
//   (2) aucun émoji dans un bouton ; « Erinnerung » et « 24 h » forment une commande groupée, alignée ;
//   (4) toutes les cartes : même marge, même écart ; la priorité se voit : bord gauche de 4 px au téléphone,
//       point de couleur dès 768 (refonte du 23.12., ordre du Chef : une ligne, jamais une boîte par ligne).
//  TÉMOIN (clé AUS) : le panneau reste dans la barre ; depuis le kleid premium, rien ne le recouvre non plus.
//  Captures floutées (titres) si GLOCKE_CAPTURES est posé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CAPTURES = process.env.GLOCKE_CAPTURES || null;
const FAELLE = [[390, 844, "hell"], [390, 844, "dunkel"], [820, 1180, "hell"], [1440, 900, "hell"], [1440, 900, "dunkel"]];
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function seite(w, h, theme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", hasTouch: w < 1200 });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector('[data-anker="schale-glocke-knopf"]', { state: "attached", timeout: 180000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
// Chaînes, pas des fonctions : vitest réécrit `import()` dans le source du banc (__vite_ssr_dynamic_import__).
const schalter = (page, an) => page.evaluate(`import("/src/lib/schalterKarte.js").then((m) => m.schalterLeserSetzen(${an ? '() => ({ "glocke:panel_v2": "an" })' : "null"}))`);
async function oeffnen(page) {
  await page.click('[data-anker="schale-glocke-knopf"]');
  await page.waitForSelector('[data-anker="schale-glocke-panel"]', { timeout: 30000 });
  await page.locator('.nc-filter button:has-text("Woche")').first().click().catch(() => {});
  await page.waitForTimeout(800);
}
async function capture(page, name) {
  if (!CAPTURES) return;
  fs.mkdirSync(CAPTURES, { recursive: true });
  await page.addStyleTag({ content: ".nc-t>span,.nc-gruppe-h b{filter:blur(5px)}" });
  await page.screenshot({ path: path.join(CAPTURES, name + ".png") });
}

// mesure DANS la page : le panneau `sel`
function messen(sel) {
  const p = document.querySelector(sel); const r = p.getBoundingClientRect();
  let verdeckt = 0, punkte = 0;
  // seit dem Premium-Kleid ist das Panel rund : ein Punkt außerhalb seiner Rundung gehört nicht zum Panel
  const cr = getComputedStyle(p), rund = (n) => parseFloat(cr[`border${n}Radius`]) || 0;
  const ausserhalb = (x, y) => [["TopLeft", r.left, r.top, 1, 1], ["TopRight", r.right, r.top, -1, 1], ["BottomLeft", r.left, r.bottom, 1, -1], ["BottomRight", r.right, r.bottom, -1, -1]]
    .some(([n, ex, ey, sx, sy]) => { const q = rund(n), dx = q - (x - ex) * sx, dy = q - (y - ey) * sy; return dx > 0 && dy > 0 && Math.hypot(dx, dy) > q; });
  for (let y = Math.max(0, r.top) + 4; y < Math.min(innerHeight, r.bottom) - 2; y += 12)
    for (let x = Math.max(0, r.left) + 4; x < Math.min(innerWidth, r.right) - 2; x += 24) { if (ausserhalb(x, y)) continue; punkte++; const e = document.elementFromPoint(x, y); if (!e || !p.contains(e)) verdeckt++; }
  const body = p.querySelector(".nc-body");
  const sichtbar = (e) => !!e.offsetParent;
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  const karten = [...p.querySelectorAll(".nc-item")].filter(sichtbar).map((c) => {
    const cs = getComputedStyle(c);
    const knoepfe = [...c.querySelectorAll(".nc-aktionen .nc-akt")].filter(sichtbar).map((b) => {
      const q = b.getBoundingClientRect(); const bs = getComputedStyle(b);
      return { text: b.textContent.trim(), h: q.height, mitte: q.top + q.height / 2, pl: parseFloat(bs.paddingLeft), bg: bs.backgroundColor, img: bs.backgroundImage, fg: bs.color,
        emoji: EMOJI.test(b.textContent), inGruppe: !!b.closest('.nc-aktionen > [role="group"]'), anker: b.getAttribute("data-anker") };
    });
    const q = c.getBoundingClientRect(), punkt = c.querySelector(":scope > .nc-dot"), qp = punkt ? punkt.getBoundingClientRect() : null;
    return { innenL: q.left + parseFloat(cs.paddingLeft) - r.left, innenR: r.right - q.right + parseFloat(cs.paddingRight), punkt: qp && qp.width >= 6 && qp.height >= 6 ? getComputedStyle(punkt).backgroundColor : null, prio: (c.className.match(/p-(\w+)/) || [])[1] || null,
      pl: cs.paddingLeft, pr: cs.paddingRight, pt: cs.paddingTop, bl: cs.borderLeftWidth, mb: cs.marginBottom, knoepfe, hoch: !!c.querySelector('[data-testid="glocke.hochgeholt"]') };
  });
  return { verdeckt, punkte, oben: r.top, unten: r.bottom, vh: innerHeight, links: r.left, rechts: r.right, vw: innerWidth,
    portal: p.parentElement === document.body, imWrap: !!p.closest(".nbell-wrap"),
    bodyOverflow: body ? getComputedStyle(body).overflowY : null, bodyRollt: body ? body.scrollHeight > body.clientHeight : false, karten };
}

const lum = (rgb) => { const f = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const zahlen = (s) => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const kontrast = (a, b) => { const x = lum(zahlen(a)), y = lum(zahlen(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

describe("TÉMOIN — clé AUS (la prod d'aujourd'hui), 390 px", () => {
  it("le panneau reste dans la barre du haut, et rien ne le recouvre", async () => {
    const { ctx, page } = await seite(390, 844, "hell");
    try {
      await oeffnen(page);
      const m = await page.evaluate(messen, '[data-anker="schale-glocke-panel"]');
      expect(m.portal).toBe(false);
      expect(m.imWrap).toBe(true);
      expect(m.verdeckt, `rien ne recouvre le panneau (${m.verdeckt}/${m.punkte})`).toBe(0);
      expect(m.karten.flatMap((k) => k.knoepfe).some((b) => b.emoji), "émojis dans les boutons").toBe(true);
      await capture(page, "avant-390-hell");
    } finally { await ctx.close(); }
  }, 300000);
});

describe("clé EIN — le panneau neuf, dans l'app", () => {
  it.each(FAELLE)("%i×%i %s : au-dessus de tout, dans l'écran, une seule famille de boutons", async (w, h, theme) => {
    const { ctx, page } = await seite(w, h, theme);
    try {
      await schalter(page, true);
      await oeffnen(page);
      const m = await page.evaluate(messen, '[data-anker="schale-glocke-panel"]');
      // (3)
      expect(m.portal, "portail sur <body>").toBe(true);
      expect(m.verdeckt, `rien ne recouvre le panneau (${m.verdeckt}/${m.punkte})`).toBe(0);
      expect(m.unten).toBeLessThanOrEqual(m.vh);
      expect(m.links).toBeGreaterThanOrEqual(0);
      expect(m.rechts).toBeLessThanOrEqual(m.vw);
      expect(m.bodyOverflow).toBe("auto");
      expect(m.bodyRollt, "le corps défile seul (13 infos)").toBe(true);
      // (4)
      expect(m.karten.length).toBeGreaterThan(2);
      for (const k of m.karten) {
        if (w < 768) {
          expect(k.bl).toBe("4px");
          expect(parseFloat(k.pl)).toBeGreaterThanOrEqual(12);
          expect(parseFloat(k.pr)).toBeGreaterThanOrEqual(12);
        } else {
          expect(k.bl, "une ligne, pas une boîte").toBe("0px");
          expect(k.innenL, "marge jusqu'au bord du panneau").toBeGreaterThanOrEqual(12);
          expect(k.innenR, "marge jusqu'au bord du panneau").toBeGreaterThanOrEqual(12);
          expect(k.punkt, "le point de priorité se voit").not.toMatch(/, 0\)$/);
          expect(k.punkt).toBe(m.karten.find((x) => x.prio === k.prio).punkt);
        }
        expect([k.pl, k.pr, k.pt, k.mb]).toEqual([m.karten[0].pl, m.karten[0].pr, m.karten[0].pt, m.karten[0].mb]);
      }
      if (w >= 768) { const jePrio = new Map(m.karten.map((k) => [k.prio, k.punkt])); expect(new Set(jePrio.values()).size, "une couleur par priorité").toBe(jePrio.size); }
      // (1) (2)
      const alle = m.karten.flatMap((k) => k.knoepfe);
      expect(alle.length).toBeGreaterThan(0);
      for (const b of alle) {
        expect(b.h, b.text).toBeGreaterThanOrEqual(w <= 820 ? 44 : 40);
        expect(b.pl, b.text).toBeGreaterThanOrEqual(12);
        expect(b.emoji, "émoji : " + b.text).toBe(false);
      }
      for (const k of m.karten) {
        const hoehen = new Set(k.knoepfe.map((b) => Math.round(b.h)));
        expect(hoehen.size, "une seule hauteur de bouton par carte").toBeLessThanOrEqual(1);
        const snooze = k.knoepfe.filter((b) => (b.anker || "").startsWith("glocke.aktion-snooze"));
        if (snooze.length) {
          expect(snooze.length).toBe(2);
          expect(snooze.every((b) => b.inGruppe), "Erinnerung et 24 h dans la même commande").toBe(true);
          expect(Math.abs(snooze[0].mitte - snooze[1].mitte), "alignés").toBeLessThan(1);
        }
      }
      await capture(page, `apres-${w}-${theme}`);
    } finally { await ctx.close(); }
  }, 300000);
});

describe("clé EIN — la carte de la capture (scène : kritisch, 10 jours sans quittung)", () => {
  it.each([[390, 844, "hell"], [390, 844, "dunkel"], [1440, 900, "hell"]])("%i×%i %s : UNE action principale, contrastes ≥ 4,5:1", async (w, h, theme) => {
    const { ctx, page } = await seite(w, h, theme);
    try {
      await page.evaluate('import("/src/__tests__/glocke-panel-1117/buehne.jsx").then((m) => m.zeigen(true))');
      await page.waitForSelector('[data-anker="buehne-panel"] .nc-item', { timeout: 30000 });
      await page.waitForTimeout(500);
      const m = await page.evaluate(messen, '[data-anker="buehne-panel"]');
      const krit = m.karten.find((k) => k.hoch);
      expect(krit, "la kritisch de 10 jours dit « Seit … Tagen ohne Quittung »").toBeTruthy();
      const texte = krit.knoepfe.map((b) => b.text);
      expect(texte.join("|")).toMatch(/Zur Kenntnis genommen/);
      expect(texte.join("|")).toMatch(/Öffnen/);
      const prim = krit.knoepfe[0].bg;
      expect(krit.knoepfe[0].text).toMatch(/Zur Kenntnis genommen/);
      expect(krit.knoepfe.filter((b) => b.bg === prim).length, "une seule action principale").toBe(1);
      expect(new Set(krit.knoepfe.map((b) => Math.round(b.h))).size).toBe(1);
      for (const b of m.karten.flatMap((k) => k.knoepfe)) {
        expect(b.img, "aucun dégradé").toBe("none");
        const bg = /rgba\(\d+, \d+, \d+, 0\)/.test(b.bg) ? null : b.bg;
        if (bg) expect(kontrast(b.fg, bg), b.text).toBeGreaterThanOrEqual(4.5);
      }
      await capture(page, `karte-${w}-${theme}`);
    } finally { await ctx.close(); }
  }, 300000);
});
