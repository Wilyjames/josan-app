// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : en tête de la colonne de gauche de Team, le geste « ⤢ Vollbild » / « ⤡ Zurück » est posé SUR la rangée du
// titre, 8 px devant lui, en texte nu (ni bord ni fond) — « + Vollbild Aufgaben » se lit comme un seul titre — à verdir par
// le §55 « point 4 » de M1.t-dispoteam (kommRahmen.css : bord + fond + 12 px d'air ; wagon rendu à A pour le train 31).
// ============================================================
//  HOTFIX-TEAM-CSS-4 (le propriétaire, 11.11.2026 : « 4 "+ Vollbild" collé au titre ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/vollbild.jsx (sortie réelle + rubrique réelle, feuilles réelles, aucun réseau).
//  Vu dans l'app bâtie (monde de banc, Einsatzleitung, les 4 tailles, plein écran ET après « Zurück »), AVANT correction :
//  bord droit du geste → bord gauche du titre = 8 px partout (1900 : 423 → 431 ; 1440 : 413 → 421 ; 390 et 360 : 113 → 121),
//  et le geste n'a ni bord ni fond (kommRahmen.css:1362 les lui retire) : rien ne le distingue d'un mot du titre.
//
//  LA RÈGLE JUGÉE — « un geste n'est pas collé au titre » — est tenue de DEUX façons dans la maison, et le banc accepte les deux :
//    · le geste est AU-DESSUS du titre (sa propre rangée) — ce que la maison écrit déjà pour les colonnes étroites
//      (kommRahmen.css, commentaire de la l. 446 : « le titre garde toute la largeur, rien ne se chevauche ») ;
//    · OU il reste sur la rangée du titre mais s'en détache : au moins 12 px d'air (--sp-3) ET un bord ou un fond,
//      de sorte qu'il se lise comme un geste — c'est la réponse de M1.t-dispoteam au §55, retenue pour le train 31.
//  UNE SEULE correction par point : celle de M1 est au train, je ne lui en oppose pas une seconde ; ce banc garde la porte.
//
//  CE QUE CE BANC NE JUGE PAS, et qui reste vrai : avec la réponse du §55, le titre démarre encore à 101–111 px du bord de sa
//  colonne au lieu de ~20 px — il ne s'aligne pas sur le texte qui le suit. C'est noté dans HOTFIX-TEAM-CSS/RAPPORT.md comme
//  observation mesurée, pas comme rouge : le « collé » de l'ordre de le propriétaire est levé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/vollbild.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height, voll) {
  const tel = width < 700;
  const page = await browser.newPage({ viewport: { width, height }, ...(tel ? { isMobile: true, hasTouch: true } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + (voll ? "" : "?voll=aus"));
  await page.waitForSelector('[data-anker="team.vollbild"] .km-voll-knopf', { timeout: 90000 });
  await page.waitForSelector("#left .lh h1", { timeout: 90000 });
  await page.waitForTimeout(200);   // le ResizeObserver de KommVollbild pose --team-voll-breite
  const m = await page.evaluate(() => {
    // Le bord gauche du TEXTE, pas de la boîte : `.rq-lead` porte son retrait en padding, le titre le reçoit de `.lh`.
    const r = (e) => { const b = e.getBoundingClientRect(); const pl = parseFloat(getComputedStyle(e).paddingLeft) || 0;
      return { l: Math.round(b.left + pl), kasten: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
    const knopf = document.querySelector('[data-anker="team.vollbild"] .km-voll-knopf');
    const titel = document.querySelector("#left .lh h1");
    const lead = document.querySelector("#left .rq-lead");   // le texte de la colonne, juste sous le titre : le bord gauche de référence
    const c = getComputedStyle(knopf);
    const durchsichtig = (f) => !f || f === "transparent" || /^rgba\(0, 0, 0, 0\)$/.test(f);
    const sichtbar = !durchsichtig(c.backgroundColor) || c.backgroundImage !== "none"
      || (parseFloat(c.borderTopWidth) > 0 && !durchsichtig(c.borderTopColor))
      || (c.boxShadow && c.boxShadow !== "none");
    return { knopf: r(knopf), titel: r(titel), lead: r(lead), wort: knopf.innerText.trim(), anker: knopf.getAttribute("data-anker") || "", eigeneFlaeche: sichtbar,
      spalte: r(document.getElementById("left")), zeile: r(document.querySelector("#left .list .row")) };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-4 · Team : la sortie du plein écran n'est pas collée au titre de la colonne", () => {
  for (const [w, h, zeuge] of [[1900, 980, false], [1440, 900, false], [1100, 900, true], [390, 844, false], [360, 740, false]]) {
    for (const voll of [true, false]) {
      it(`${w}×${h}${voll ? " (plein écran)" : " (après Zurück)"}${zeuge ? " — TÉMOIN : la maison y met déjà le geste sur sa propre rangée" : ""} : le geste du plein écran ne se lit pas comme un mot du titre`, async () => {
        const m = await messen(w, h, voll);
        expect(m.wort, "le geste est bien celui du plein écran").toMatch(/Vollbild|Zurück/);
        expect(m.anker, "l'ancre du geste doit se lire (c'est elle qui dit entrée ou sortie)").toMatch(/^team\.vollbild\.(an|zurueck)$/);
        expect(m.lead.w, "témoin : la colonne porte bien son texte").toBeGreaterThan(100);
        const eigeneZeile = m.knopf.b <= m.titel.t;
        const luft = m.titel.l - m.knopf.r;
        // DEUX GESTES, DEUX RÈGLES — et la différence est écrite dans la feuille, pas choisie pour obtenir du vert :
        //  · « ⤢ Vollbild » (hors plein écran) est CE QUE LE PROPRIÉTAIRE A MONTRÉ : en texte nu, 8 px devant le titre, il se lit
        //    comme un mot du titre. Il doit être au-dessus du titre OU détaché avec une surface à lui (≥ 12 px d'air ET un
        //    bord ou un fond) — c'est la réponse du §55 de M1.t-dispoteam, retenue pour le train 31.
        //  · « ⤡ Zurück zum Menü » (en plein écran) : la l. 1356 écrit que « la sortie du plein écran reste lisible, SANS
        //    pastille grise ». Lui imposer un bord ou un fond serait renverser une décision du propriétaire — ce que je ne
        //    fais nulle part ailleurs (filtres à 32 px, pastilles de type à 30 px). On exige donc l'air, pas la surface :
        //    au-dessus du titre (c'est le cas au téléphone depuis la faute 10, bande de 44 px) OU ≥ 12 px d'air dans la
        //    zone qui lui est réservée (c'est le cas au bureau depuis la faute 11, --sp-2 → --sp-3).
        // l'ancre tranche, pas le libellé : « team.vollbild.an » est l'entrée, « team.vollbild.zurueck » la sortie.
        const eintritt = m.anker === "team.vollbild.an";
        const abgesetzt = luft >= 12 && (m.eigeneFlaeche || !eintritt);
        expect(eigeneZeile || abgesetzt,
          `le geste « ${m.wort} » est collé au titre : ni au-dessus de lui (bas du geste ${m.knopf.b}, haut du titre ${m.titel.t}), `
          + `ni détaché sur sa rangée (air ${luft} px, attendu ≥ 12`
          + (eintritt ? ` ; bord ou fond attendu pour le geste d'entrée : ${m.eigeneFlaeche ? "oui" : "NON"}` : " ; pas de surface exigée pour la sortie, la maison la veut sans pastille")
          + ")").toBe(true);
        expect(fremd).toEqual([]);
      }, 120000);
    }
  }
});
