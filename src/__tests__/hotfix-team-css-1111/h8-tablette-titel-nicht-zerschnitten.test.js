// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU AVANT CORRECTION : à 744×1133 (iPad mini en portrait), le titre de la liste « Chats » est coupé en plusieurs
// lignes — 34×57 en plein écran, 15×142 hors plein écran (une lettre par ligne) — à verdir par HOTFIX-TEAM-CSS-8.
// ============================================================
//  HOTFIX-TEAM-CSS-8 (T2 rendu par A.hotfix-bureau, bus az51, sur l'ordre de le propriétaire ~10:20Z : « vérifie que l'application
//  s'adapte bien à tous les écrans et est responsive, notamment même pour les tablettes et les iPad ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/team.jsx (l'écran Team RÉEL, feuilles réelles, aucun réseau).
//
//  LA CAUSE — un désaccord entre deux bornes de la maison, pas une valeur à retoucher :
//    · la mise en page passe à UNE colonne à (max-width:720px),(max-height:520px) and (max-width:1000px) — kommRahmen.css
//      l. 800 et 822 ;
//    · la barre de sortie « téléphone » (posée SUR la rangée du titre, qui paie son rembourrage, --team-voll-breite + 8 px)
//      courait jusqu'à (max-width:760px),(max-height:599px) — la même borne que BUREAU dans KommVollbild.jsx (min-width:761px).
//  Dans la bande 721–760 px de large il y a donc DEUX colonnes ET la barre téléphone : la colonne de gauche fait 320 px, la
//  barre en prend 105, les deux ronds de la tête 88 — il reste 15 px au titre. Aucun téléphone ne mesure 721–760 px de large :
//  seul l'iPad mini en portrait tombe dans ce trou.
//
//  LA RÈGLE JUGÉE : le titre de la liste tient sur UNE ligne. C'est la règle que la maison s'est déjà donnée pour le titre du
//  fil à 360 px (kommRahmen.css l. 452-456 : « le titre passe à la ligne au lieu d'être coupé », l'avatar s'effaçant pour lui
//  rendre ~48 px) ; ici, à l'inverse, la place lui est reprise par une barre qui n'a rien à faire sur sa rangée à cette taille.
//  Le banc mesure la hauteur rendue du titre contre son interligne : plus d'une ligne = la place manque.
//
//  LES TAILLES : celles que A a demandées pour l'express 31b (744×1133, 820×1180, 1024×768, 1180×820) et, en TÉMOIN, les deux
//  tailles de téléphone de l'ordre de le propriétaire — là, la barre sur la rangée du titre est voulue et ne doit PAS changer.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
// LA SCÈNE SUIT L'APP : sous 1000 px la coque du Dispo n'a pas de barre latérale (l'app bâtie à 744 donne un cadre de 716 px
// sur 744) — c'est `team.html`. Au-dessus, la barre latérale est là et Team n'a que le reste : c'est `rechts.html`, qui la
// porte (280 px). Sans ce choix, `team.html` à 1024 laisse .shell poser le .main dans sa colonne étroite de 280 px et le banc
// accuserait la feuille d'une faute qui n'est que celle de la scène. Chaque cas vérifie d'ailleurs qu'il est représentatif.
const SEITE = (w) => "/src/__tests__/hotfix-team-css-1111/browser/" + (w >= 1000 ? "rechts.html" : "team.html");
let server, browser, basis;
const fremd = [];

const TAILLEN = [
  { nom: "iPad mini portrait", w: 744, h: 1133, zwei: true },
  { nom: "iPad Air portrait", w: 820, h: 1180, zwei: true },
  { nom: "iPad paysage", w: 1024, h: 768, zwei: true },
  { nom: "iPad Air paysage", w: 1180, h: 820, zwei: true },
  { nom: "téléphone 390 — TÉMOIN", w: 390, h: 844, zwei: false },
  { nom: "téléphone 360 — TÉMOIN", w: 360, h: 740, zwei: false },
];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height) {
  // Au doigt partout : une tablette et un téléphone sont tactiles. `isMobile` reste faux au-dessus de 700 px, comme dans
  // l'instrument des écrans (HOTFIX-TEAM-CSS/outils/ecrans.mjs) : une tablette n'est pas un téléphone.
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, ...(width < 700 ? { isMobile: true } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE(width));
  await page.waitForSelector("#komm-maquette.teamapp #left .lh h1, #komm-maquette.teamapp #left h1", { timeout: 90000 });
  await page.waitForTimeout(250);   // le ResizeObserver de KommVollbild pose --team-voll-breite
  const m = await page.evaluate(() => {
    const kasten = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), x: Math.round(b.left) }; };
    const titel = document.querySelector("#left .lh h1, #left h1");
    const c = titel ? getComputedStyle(titel) : null;
    const zeile = c ? (c.lineHeight === "normal" ? Math.round(parseFloat(c.fontSize) * 1.2) : Math.round(parseFloat(c.lineHeight))) : 0;
    return { titel: kasten(titel), text: titel ? titel.innerText.trim() : null, zeile,
      left: kasten(document.querySelector("#komm-maquette #left")), chat: kasten(document.querySelector("#komm-maquette #chat")),
      voll: kasten(document.querySelector("#komm-maquette .km-voll")), telefon: !!document.querySelector("#komm-maquette .km-voll[data-telefon]") };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-8 · Team : le titre de la liste tient sur une ligne, tablettes comprises", () => {
  for (const t of TAILLEN) {
    it(`${t.w}×${t.h} · ${t.nom} : le titre de la liste n'est pas coupé en plusieurs lignes`, async () => {
      const m = await messen(t.w, t.h);
      expect(m.titel, "le titre de la liste doit exister").not.toBeNull();
      expect(m.zeile, "l'interligne du titre doit se lire").toBeGreaterThan(0);
      // La scène doit ressembler à l'app : à ces tailles la mise en page est à DEUX colonnes (le fil est là), au téléphone à UNE.
      if (t.zwei) {
        expect(m.chat && m.chat.w > 0, `scène non représentative : #chat ${JSON.stringify(m.chat)} (deux colonnes attendues)`).toBe(true);
        // la colonne de la liste doit faire au moins les 320 px que la maison lui donne (l. 446) ; sinon la scène n'est pas l'app
        expect(m.left && m.left.w >= 300, `scène non représentative : #left ${m.left && m.left.w} px (≥ 300 attendus)`).toBe(true);
      }
      const zeilen = m.titel.h / m.zeile;
      expect(zeilen,
        `titre « ${m.text} » ${m.titel.w}×${m.titel.h} pour un interligne de ${m.zeile} px = ${zeilen.toFixed(1)} lignes`
        + ` — colonne #left ${m.left && m.left.w} px, barre de sortie ${m.voll && m.voll.w}×${m.voll && m.voll.h}`
        + ` (data-telefon ${m.telefon ? "posé" : "absent"})`).toBeLessThanOrEqual(1.6);
    }, 180000);
  }
  it("aucune requête hors 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
