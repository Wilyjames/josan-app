// ============================================================
//  HF-1130-FIX · 30.11.2026 — LE CLAVIER NE CACHE PLUS LE BOUTON D'ENVOI DES FEUILLES ET MODALES COMMUNES (Chromium).
//
//  Le clavier d'iOS Safari et de Chrome Android (≥ 108) ne rétrécit que la fenêtre VISIBLE (window.visualViewport) :
//  la page — et ce qui y est `position:fixed` — garde sa hauteur. Le banc joue exactement cela : la page garde 320×568
//  ou 360×740, la fenêtre visible (visualViewport, doublée) perd la hauteur du clavier, un champ de la feuille a le focus.
//  Pour chaque conteneur commun (.mx-sheet de l'app MA, .modal-bg > .modal, .mc-sheet de MA Heute, .teamapp .modal) :
//   ① TÉMOIN — sans lib/tastaturRand.js, le bouton d'envoi est sous le clavier (le banc voit bien le défaut) ;
//   ② avec le module : le bouton d'envoi (après défilement de SA feuille), le champ touché et le haut de la feuille sont
//      dans la fenêtre visible — aussi quand iOS a fait glisser la fenêtre visible vers le bas (offsetTop > 0) ;
//   ③ sans clavier, avec le module : la feuille est au pixel près où elle était sans lui ; clavier refermé, elle y revient
//      et <html> ne garde ni data-tastatur ni variable.
//  Feuilles de la maison (styles.js, MA Heute) ; contenu de formulaire neutre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { MA_CABLAGE_CSS } from "../../modules/maHeute/stil.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { tastaturMass, oeffnetTastatur, TASTATUR_SCHWELLE } from "../../lib/tastaturRand.js";

const FELDER = Array.from({ length: 7 }, (_, i) => `<label class="mx-fld">Feld ${i + 1}<input data-feld="${i}" type="text"></label>`).join("");
const VORLAGEN = {
  "mx-sheet": `<div class="maapp"><div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" data-blatt>
    <div class="mx-sh-h"><span><b>Neue Kraftstoff-Anfrage</b></span></div>
    <div class="mx-sh-b">${FELDER}</div>
    <div class="mx-sh-f"><button type="button" class="mx-btn gold" data-senden>Senden</button></div></div></div>`,
  // MA-TELEFON 24.12.2026 : titre, destinataires et avis prenaient presque toute la place (« Krankmeldung ») ; le champ touché restait sous le pied
  "mx-sheet mit langem Hinweis": `<div class="maapp"><div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" data-blatt>
    <div class="mx-sh-h" style="height:150px;flex:none"><span><b>Krankmeldung</b></span></div><div class="mx-info" style="height:150px;flex:none">Geht sofort an das Büro.</div>
    <div class="mx-sh-b">${FELDER}</div>
    <div class="mx-sh-f"><button type="button" class="mx-btn gold" data-senden>Senden</button></div></div></div>`,
  // « Abweichung melden » : le geste final est à la fin du formulaire, pas dans un pied ; il colle au bas de la feuille
  "mx-sheet, Knopf im Formular": `<div class="maapp"><div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" data-blatt>
    <div class="mx-sh-h"><span><b>Abweichung melden</b></span></div>
    <div class="mx-sh-b"><div class="mam">${FELDER}<div class="mam-akt"><button type="button" class="mx-btn pri" data-senden>Melden</button></div></div></div></div></div>`,
  // « Tag nachmelden », « Reklamieren » : le bouton est le dernier du corps
  "mx-sheet, Knopf am Ende": `<div class="maapp"><div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" data-blatt>
    <div class="mx-sh-h"><span><b>Tag nachmelden</b></span></div>
    <div class="mx-sh-b">${FELDER}<button type="button" class="mx-btn pri full" data-senden>Zur Prüfung senden</button></div></div></div>`,
  // « Neue Anfrage » (Tank) : « Weiter » est à la fin du corps, le pied ne porte que « Abbrechen »
  "mx-sheet, Knopf im Tank": `<div class="maapp"><div class="mx-scrim on"></div><div class="mx-sheet on" role="dialog" data-blatt>
    <div class="mx-sh-h"><span><b>Neue Kraftstoff-Anfrage</b></span></div>
    <div class="mx-sh-b mxb3-nk"><div class="kfs"><div class="kfs-body">${FELDER}</div><div class="kfs-nav" style="display:flex;min-height:46px"><button type="button" class="btn-prim kfs-weiter" data-senden>Weiter</button></div></div></div>
    <div class="mx-sh-f"><button type="button" class="mx-btn line">Abbrechen</button></div></div></div>`,
  // « Verlust melden » : le bouton colle déjà, le champ touché ne reste pas dessous
  "modal, klebender Knopf": `<div class="modal-bg" role="dialog"><div class="modal" data-blatt><div class="modal-h"><b>Verlust melden</b></div>
    <div class="modal-b">${FELDER}<button type="button" class="btn" style="position:sticky;bottom:0;z-index:2;width:100%;min-height:48px" data-senden>Verlust melden</button></div></div></div>`,
  "modal": `<div class="modal-bg" role="dialog"><div class="modal" data-blatt><div class="modal-h"><b>Material anfragen</b></div>
    <div class="modal-b">${FELDER}<div class="m-actions"><button type="button" class="btn" data-senden>Senden</button></div></div></div></div>`,
  "mc-sheet": `<div class="maapp"><div class="mc-sheet-grund"><div class="mc-sheet" data-blatt><b>Meldung</b>${FELDER}
    <button type="button" class="mc-btn" data-senden>Senden</button></div></div></div>`,
  "teamapp": `<div class="teamapp"><div class="modal"><div class="dialog" data-blatt><div class="dh">Nachricht</div>
    <div class="db" style="overflow:auto;flex:1 1 auto;min-height:0">${FELDER}</div><div class="df"><button type="button" data-senden>Senden</button></div></div></div></div>`,
};
const GERAETE = [
  { name: "320×568 (iPhone SE)", breite: 320, hoehe: 568, tastatur: 253 },
  { name: "360×740 (Android)", breite: 360, hoehe: 740, tastatur: 300 },
];
const RUHE = "*,*::before,*::after{animation:none!important;transition:none!important}";

const BUEHNE = `
import { tastaturInstallieren } from "src/lib/tastaturRand.js";
const vv = new EventTarget();
Object.assign(vv, { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0, pageTop: 0, scale: 1 });
Object.defineProperty(window, "visualViewport", { configurable: true, get: () => vv });
const zwei = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
window.__zeigen = (html) => { document.getElementById("wurzel").innerHTML = html; };
window.__modul = () => { tastaturInstallieren(window); };
window.__tastatur = async (hoch, oben = 0) => {
  const feld = document.querySelector("[data-feld='5']");
  if (hoch > 0) feld.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur();
  vv.height = innerHeight - hoch; vv.offsetTop = hoch > 0 ? oben : 0;
  vv.dispatchEvent(new Event("resize"));
  await zwei();
};
window.__lage = () => {
  const blatt = document.querySelector("[data-blatt]"), knopf = document.querySelector("[data-senden]");
  const feld = document.querySelector("[data-feld='5']");
  const rb = blatt.getBoundingClientRect();
  knopf.scrollIntoView({ block: "nearest" });   // ce que fait le doigt : faire défiler SA feuille jusqu'au bouton
  const rk = knopf.getBoundingClientRect();
  feld.scrollIntoView({ block: "nearest" });
  const rf = feld.getBoundingClientRect();
  const h = document.documentElement;
  return { sichtOben: vv.offsetTop, sichtUnten: vv.offsetTop + vv.height,
    blatt: { top: rb.top, bottom: rb.bottom, left: rb.left, right: rb.right }, knopf: { top: rk.top, bottom: rk.bottom },
    feld: { top: rf.top, bottom: rf.bottom }, attr: h.hasAttribute("data-tastatur"), vars: h.getAttribute("style") || "" };
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("tastaturMass (pur)", () => {
  it("rien sans champ, sans clavier ou sous zoom ; sinon la part couverte", () => {
    expect(tastaturMass({ height: 400, offsetTop: 0, scale: 1 }, 740, false)).toBe(null);
    expect(tastaturMass({ height: 740 - TASTATUR_SCHWELLE + 1, offsetTop: 0, scale: 1 }, 740, true)).toBe(null);
    expect(tastaturMass({ height: 300, offsetTop: 0, scale: 2 }, 740, true)).toBe(null);
    expect(tastaturMass({ height: 440, offsetTop: 0, scale: 1 }, 740, true)).toEqual({ unten: 300, sicht: 440, oben: 0 });
    expect(tastaturMass({ height: 440, offsetTop: 120, scale: 1 }, 740, true)).toEqual({ unten: 180, sicht: 440, oben: 120 });
  });
  it("oeffnetTastatur : texte oui, bouton/case non", () => {
    const el = (tagName, type = "") => ({ nodeType: 1, tagName, type, isContentEditable: false });
    expect(oeffnetTastatur(el("INPUT", "text"))).toBe(true);
    expect(oeffnetTastatur(el("INPUT", ""))).toBe(true);
    expect(oeffnetTastatur(el("TEXTAREA"))).toBe(true);
    expect(oeffnetTastatur(el("INPUT", "checkbox"))).toBe(false);
    expect(oeffnetTastatur(el("BUTTON"))).toBe(false);
    expect(oeffnetTastatur(null)).toBe(false);
  });
});

describe("Chromium · clavier simulé (fenêtre visible réduite), 320 et 360 px", () => {
  for (const g of GERAETE) for (const [name, html] of Object.entries(VORLAGEN)) {
    it(`${g.name} · ${name}`, async (ctx) => {
      if (!c.browser) { ctx.skip(); return; }
      const page = await c.seite(skript, { breite: g.breite, hoehe: g.hoehe, css: `${css}\n${MA_CABLAGE_CSS}\n${RUHE}`, touch: true });
      await page.evaluate((h) => window.__zeigen(h), html);
      const ohne = await page.evaluate(() => window.__lage());

      // ① témoin : sans le module, « Senden » est sous le clavier
      await page.evaluate((k) => window.__tastatur(k), g.tastatur);
      const zeuge = await page.evaluate(() => window.__lage());
      expect(zeuge.knopf.bottom, "témoin : le bouton devrait être sous le clavier sans le module").toBeGreaterThan(zeuge.sichtUnten + 1);
      await page.evaluate(() => window.__tastatur(0));

      // ③ module posé, sans clavier : rien ne bouge
      await page.evaluate(() => window.__modul());
      const ruhig = await page.evaluate(() => window.__lage());
      expect(ruhig.blatt).toEqual(ohne.blatt);
      expect(ruhig.attr).toBe(false);

      // ② clavier ouvert (fenêtre visible en haut, puis glissée vers le bas comme le fait iOS)
      for (const oben of [0, Math.round(g.tastatur / 2)]) {
        await page.evaluate(([k, o]) => window.__tastatur(k, o), [g.tastatur, oben]);
        const l = await page.evaluate(() => window.__lage());
        const msg = `${g.name} ${name} oben=${oben} ${JSON.stringify(l)}`;
        expect(l.attr, msg).toBe(true);
        expect(l.knopf.bottom, msg).toBeLessThanOrEqual(l.sichtUnten + 0.5);
        expect(l.knopf.top, msg).toBeGreaterThanOrEqual(l.sichtOben - 0.5);
        expect(l.feld.bottom, msg).toBeLessThanOrEqual(l.sichtUnten + 0.5);
        expect(l.feld.top, msg).toBeGreaterThanOrEqual(l.sichtOben - 0.5);
        expect(await page.evaluate(() => { const f = document.querySelector("[data-feld='5']"), r = f.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === f; }), "le champ touché n'est pas sous le pied " + msg).toBe(true);
        expect(l.blatt.top, msg).toBeGreaterThanOrEqual(l.sichtOben - 0.5);
        expect(l.blatt.bottom, msg).toBeLessThanOrEqual(l.sichtUnten + 0.5);
        await page.evaluate(() => window.__tastatur(0));
      }

      // ② bis : sans que le doigt fasse défiler, le champ touché n'est pas caché sous le bouton collé
      if (/Knopf/.test(name)) {
        await page.evaluate((k) => window.__tastatur(k, 0), g.tastatur);
        const frei = await page.evaluate(() => { const f = document.querySelector("[data-feld='5']").getBoundingClientRect(), k = document.querySelector("[data-senden]").getBoundingClientRect(); return { feld: f.bottom, knopf: k.top, unten: k.bottom, sicht: window.visualViewport.height }; });
        expect(frei.feld, JSON.stringify(frei)).toBeLessThanOrEqual(frei.knopf + 0.5); expect(frei.unten, JSON.stringify(frei)).toBeLessThanOrEqual(frei.sicht + 0.5);
        await page.evaluate(() => window.__tastatur(0));
      }

      // ③ clavier refermé : la feuille revient où elle était, <html> est propre
      const zurueck = await page.evaluate(() => window.__lage());
      expect(zurueck.blatt).toEqual(ohne.blatt);
      expect(zurueck.attr).toBe(false);
      expect(zurueck.vars).not.toMatch(/--tastatur|--sicht/);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
