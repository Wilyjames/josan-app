// ROUGE VOULU (relevé dans l'app, vite + ?demo=dispo, Kraftstoff › Leitstand, 412×915 / 390×844 / 1440, clair et
// sombre) : l'en-tête de jour / KW / Monat de « Neu von Mitarbeitern » colle en haut de la liste (position:sticky),
// mais son fond se calculait TRANSPARENT (rgba(0,0,0,0)) — `var(--bg-karte, var(--bg))`, deux variables que l'app ne
// définit pas. Au défilement, la carte qui passe dessous (« Beleg zu prüfen », le nom) se lisait À TRAVERS la date.
// À verdir par KraftstoffMaEingang.jsx : fond --flaeche (le fond réel de la carte), ebene 2.
// ============================================================
//  HOTFIX-KRAFT-SCROLL-CSS (ordre du propriétaire, 11.11.2026 : « Hotfix..quand on scrolle pb de css »).
//  Le banc MESURE l'écran rendu (vite + chromium, feuilles réelles), il ne lit pas le source :
//   ① l'en-tête collé a un fond OPAQUE, égal au fond de sa carte, en clair comme en sombre ;
//   ② une carte passe réellement SOUS l'en-tête collé, et elementFromPoint (gauche, centre, droite) rend l'en-tête :
//      rien de la liste ne se dessine au-dessus ;
//   ③ la barre du haut collante (barre KW) reste au-dessus de la liste quand la page défile ;
//   ④ aucun défilement horizontal (390, 412, 1440).
//  Données fictives (browser/scroll.jsx : « Muster N », plaques inventées), aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-kraft-scroll-css-1111/browser/scroll.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const SCHIRME = [["Telefon 412×915", 412, 915, true], ["Telefon 390×844", 390, 844, true], ["Büro 1440×900", 1440, 900, false]];
const ORDNUNGEN = ["tag", "kw", "monat"];

async function messen(width, height, mobile, theme) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  await p.goto(basis + SEITE, { waitUntil: "networkidle" });
  await p.waitForSelector('[data-ordnung="ma-eingang-gruppe"] .lnp-zeile');
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  const r = {};
  for (const ord of ORDNUNGEN) {
    await p.click(`[data-anker="kraftstoff.ma-eingang-ordnung"] .chip-pick[data-wert="${ord}"]`);
    await p.waitForFunction((o) => document.querySelector(`[data-anker="kraftstoff.ma-eingang-ordnung"] .chip-pick[data-wert="${o}"].on`), ord);
    r[ord] = await p.evaluate(() => {
      const leiste = document.querySelector('[data-testid="kw-leiste"]');
      const sek = document.querySelector(".kme");
      const liste = document.querySelector('[data-anker="kraftstoff.ma-eingang-liste"]');
      // la page : le panneau juste sous la barre du haut collante
      // Z1-HF4 (13.12) : html{scroll-behavior:smooth} (styles.js) rend window.scrollTo(x, y) ANIMÉ et asynchrone — la mesure qui suit
      // lisait la page non défilée, ou à mi-course selon la charge (banc instable). behavior:"instant" : la position voulue, tout de suite.
      window.scrollTo({ top: 0, behavior: "instant" });
      window.scrollTo({ top: liste.getBoundingClientRect().top - leiste.getBoundingClientRect().bottom - 8, behavior: "instant" });
      // la liste : la 1re carte du 1er groupe glisse SOUS son en-tête collé
      liste.scrollTop = 0;
      const k0 = liste.querySelector(".kme-tag"), z0 = liste.querySelector(".kme-zeile");
      liste.scrollTop = Math.max(1, z0.offsetTop - k0.offsetTop - Math.round(k0.offsetHeight / 2));
      const lb = liste.getBoundingClientRect();
      const kopf = [...liste.querySelectorAll(".kme-tag")].find((k) => Math.abs(k.getBoundingClientRect().top - lb.top) < 1.5);
      const kb = kopf ? kopf.getBoundingClientRect() : null;
      const darunter = kopf ? [...liste.querySelectorAll(".kme-zeile")].filter((z) => {
        const b = z.getBoundingClientRect(); return b.top < kb.bottom - 2 && b.bottom > kb.top + 2; }).length : 0;
      const punkte = kopf ? [0.1, 0.5, 0.9].map((fx) => {
        const el = document.elementFromPoint(kb.left + kb.width * fx, kb.top + kb.height / 2);
        return { fx, istKopf: !!(el && kopf.contains(el)), el: el ? (el.className || el.tagName) : null };
      }) : [];
      const ck = kopf ? getComputedStyle(kopf) : null;
      const zeilenFond = getComputedStyle(liste.querySelector(".kme-zeile")).backgroundColor;
      // la page défile : la liste passe sous la barre du haut, qui reste dessus
      window.scrollTo({ top: window.scrollY + lb.top - leiste.getBoundingClientRect().top + 10, behavior: "instant" });
      const bb = leiste.getBoundingClientRect();
      const oben = document.elementFromPoint(bb.left + bb.width / 2, bb.top + bb.height / 2);
      const dok = document.documentElement;
      return {
        scrollTop: liste.scrollTop, kopfGefunden: !!kopf, darunter, punkte,
        fond: ck ? ck.backgroundColor : null, karteFond: getComputedStyle(sek).backgroundColor, zeilenFond,
        ebene: ck ? ck.zIndex : null,
        leisteOben: !!(oben && leiste.contains(oben)), leisteEl: oben ? (oben.className || oben.tagName) : null,
        hScroll: dok.scrollWidth - dok.clientWidth,
      };
    });
  }
  await ctx.close();
  return r;
}

const alpha = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return 0; const t = m[1].split(",").map((x) => x.trim()); return t.length === 4 ? +t[3] : 1; };

describe("HOTFIX-KRAFT-SCROLL-CSS · en-tête collant de « Neu von Mitarbeitern » (Leitstand Kraftstoff)", () => {
  for (const [nom, w, h, mob] of SCHIRME) for (const theme of ["light", "dark"]) {
    it(`${nom} · ${theme} — Tag / KW / Monat : fond opaque, rien ne passe à travers, barre du haut dessus, pas de défilement horizontal`, async () => {
      const r = await messen(w, h, mob, theme);
      for (const ord of ORDNUNGEN) {
        const m = r[ord], wo = `${nom} ${theme} ${ord}`;
        expect(m.scrollTop, `${wo} : la liste défile`).toBeGreaterThan(0);
        expect(m.kopfGefunden, `${wo} : un en-tête est collé en haut de la liste`).toBe(true);
        expect(m.darunter, `${wo} : une carte passe sous l'en-tête collé`).toBeGreaterThan(0);
        // ① fond opaque = fond de la carte
        expect(alpha(m.fond), `${wo} : fond de l'en-tête ${m.fond}`).toBe(1);
        expect(m.fond, `${wo} : fond de l'en-tête = fond de la carte`).toBe(m.karteFond);
        // ② rien de la liste au-dessus de l'en-tête
        for (const pt of m.punkte) expect(pt.istKopf, `${wo} : elementFromPoint à ${pt.fx} = ${pt.el}`).toBe(true);
        // ③ la barre du haut reste au-dessus
        expect(m.leisteOben, `${wo} : au centre de la barre du haut : ${m.leisteEl}`).toBe(true);
        // ④ pas de défilement horizontal
        expect(m.hScroll, `${wo} : défilement horizontal`).toBeLessThanOrEqual(0);
      }
      if (theme === "light") expect(r.tag.karteFond).toBe("rgb(255, 255, 255)");
      else expect(r.tag.karteFond).not.toBe("rgb(255, 255, 255)");
    }, 120000);
  }
});
