// ============================================================
//  18.11.2026 · HOTFIX (captures du propriétaire 05:2xZ, téléphone ~390) — MA › Plan › fiche de la Schicht du jour,
//  vue du Sakra (palette maDesign2/plan/Plan.jsx) :
//  ① « Zeiterfassung — mein Team » (sakraTeil, MaPlan.jsx:355, [data-anker="ma-sakra-zeit"]) écrasée à ~28 px sous
//     « PSA & Sicherheit » : titre rogné, contenu invisible, « Problem auf dieser Baustelle melden » posé dessus.
//     Cause : la règle de la PAGE (styles.js : max-height clamp(240px,44vh,480px) ; overflow-y:auto) dans la colonne
//     flex de la fiche (.mx-sh-b) → la carte rétrécit (flex-shrink 1, overflow ≠ visible = min-height 0) ;
//  ② « Team melden (Sakra) » : anwesend / abwesend dans une grille de TROIS colonnes (.mx-pres) → ~49 px chacun,
//     texte qui déborde, pastille au-dessus du mot.
//  Le banc ouvre l'app ENTIÈRE en démo locale (`/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge fixée au 09.11.2026
//  07:30, MA-13 = Sakra de BS-014 ce jour-là — la sonde ma-sakra-zeitfeld), ouvre la fiche du jour et MESURE,
//  à 390 et 360 (toucher) et 1280 :
//    ① la carte n'est pas coupée (hauteur ≥ son contenu), son titre est dans la carte, rien ne la recouvre ;
//    ② chaque bouton anwesend / abwesend montre tout son texte (scrollWidth ≤ clientWidth), pastille et mot sur
//       une ligne, et rien ne dépasse la fiche.
//  Rouge sur f42bf423ec (28 px ; boutons de 49 px), vert avec. Rien ne sort de 127.0.0.1.
//  ③ (18.11 suite R9, M6 06:02Z) : dans la carte, AUCUN défilement vertical imbriqué — la table (.ze-tbl-wrap, plafond
//     .tbl-wrap min(64vh,600px)) défilait dans la fiche qui défile. Rouge sur 22589ef242 (hf/1129d), vert avec.
//  ④ (18.11 HOTFIX DESIGN, ordre du propriétaire 08:30Z) : la carte parle le langage des fiches / Team MA —
//     a) tout élément cliquable de la carte (bouton, champ) fait ≥ 44 px de haut ET a l'air d'un bouton : un fond
//        ou un contour (box-shadow / bordure), jamais du texte nu sur la carte ;
//     b) aucun texte « gris » sur un élément cliquable ACTIF : contraste texte / fond effectif ≥ 4,5:1 ;
//     c) les quatre compteurs sont des rangées (≥ 44 px, toute la largeur) avec une pastille, or quand > 0 ;
//     d) « Monat abschließen » est le bouton principal (fond sombre, toute la largeur du bloc d'actions).
//     Rouge sur e7399cbf58 (asm/hf-1129f-cand1), vert avec.
//     e) (M6 08:52Z) « Speichern » ACTIVÉ par une saisie Ist : opacité 1, texte ≥ 4,5:1, contour ≥ 3:1 (WCAG 1.4.11).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function blattOeffnen(breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, timezoneId: "Europe/Berlin", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13");
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
  for (let i = 0; i < Math.min(await karten.count(), 5); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); if (await p.locator('[data-anker="ma-sakra-zeit"]').count()) break; }
  return { ctx, p };
}

const messe = (p) => p.evaluate(() => {
  const k = document.querySelector('[data-anker="ma-sakra-zeit"]');
  if (!k) return { karte: null };
  const kr = k.getBoundingClientRect(), titel = k.querySelector("h2"), tr = titel && titel.getBoundingClientRect();
  const links = document.querySelector(".mx-sd-links"), lr = links && links.getBoundingClientRect();
  const blatt = k.closest(".mx-sh-b"), br = blatt.getBoundingClientRect();
  const knoepfe = [...document.querySelectorAll('[data-anker="mitarbeiter-sakra-team"] .mx-pres button')].map((b) => {
    const r = b.getBoundingClientRect(), emo = b.firstElementChild, er = emo && emo.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(b); const zeilen = new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top + x.height / 2) >> 3));
    return { text: b.textContent.trim(), voll: b.scrollWidth <= b.clientWidth + 1, eineZeile: zeilen.size === 1, drin: r.left >= br.left - 1 && r.right <= br.right + 1, breite: Math.round(r.width), emo: !!er };
  });
  const verschachtelt = [...k.querySelectorAll("*")].filter((e) => { const o = getComputedStyle(e).overflowY; return (o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 1; })
    .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(/\s+/).filter(Boolean).join(".")} ${e.clientHeight}/${e.scrollHeight}`);
  const lum = (c) => { const m = String(c).match(/[\d.]+/g); if (!m) return 1; const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const alpha = (c) => { const m = String(c).match(/rgba\([^)]*,\s*([\d.]+)\)/); return m ? +m[1] : 1; };
  const grundVon = (e) => { let x = e; while (x) { const c = getComputedStyle(x).backgroundColor; if (alpha(c) > 0.5) return c; x = x.parentElement; } return "rgb(255, 255, 255)"; };
  const kontrast = (a, b) => { const [h, d] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (d + 0.05); };
  const klickbar = [...k.querySelectorAll("button, select, .jw-knopf")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").map((e) => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect(), eigen = alpha(c.backgroundColor) > 0.05 && c.backgroundColor !== grundVon(e.parentElement);
    const rand = c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0;
    return { was: `${(e.getAttribute("data-anker") || e.className || e.tagName)} « ${(e.textContent || "").trim().slice(0, 30)} »`, hoehe: Math.round(r.height), sichtbarAlsKnopf: eigen || rand, aktiv: !e.disabled, kontrast: Math.round(kontrast(c.color, grundVon(e)) * 10) / 10 };
  });
  const zaehler = [...k.querySelectorAll('[data-anker^="ze-filter-"].ze-f')].map((e) => { const z = e.querySelector(".ze-f-z"), zc = z && getComputedStyle(z); const n = Number((z && z.textContent) || "0");
    return { was: e.getAttribute("data-anker"), hoehe: Math.round(e.getBoundingClientRect().height), breit: Math.round(e.getBoundingClientRect().width) >= Math.round(e.parentElement.getBoundingClientRect().width) - 2, pille: !!z && parseFloat(zc.borderTopLeftRadius) >= 8, gold: !!z && n > 0 ? z.hasAttribute("data-voll") && lum(zc.backgroundColor) < 0.6 && lum(zc.backgroundColor) > 0.15 : true }; });
  const ab = k.querySelector('[data-anker="ze-abschluss"]'), abc = ab && getComputedStyle(ab), akt = k.querySelector(".ze-akt");
  const abschluss = ab ? { dunkel: lum(abc.backgroundColor) < 0.1 && alpha(abc.backgroundColor) > 0.5, breit: Math.round(ab.getBoundingClientRect().width) >= Math.round(akt.getBoundingClientRect().width) - 2 } : null;
  return { klickbar, zaehler, abschluss, verschachtelt, karte: { hoehe: Math.round(kr.height), inhalt: k.scrollHeight, client: k.clientHeight, titelDrin: !!tr && tr.top >= kr.top - 1 && tr.bottom <= kr.bottom + 1, ueberdeckt: !!lr && lr.top < kr.bottom - 1 }, knoepfe };
});

describe("MA › Plan › fiche du Sakra : la Zeiterfassung de l'équipe se lit en entier, anwesend / abwesend aussi", () => {
  for (const breite of [390, 360, 1280]) {
    it(`${breite} px : ① carte entière, titre dedans, rien dessus ; ③ pas de défilement imbriqué ; ④ design (≥ 44, boutons, contraste, compteurs) ; ② boutons lisibles, pastille et mot sur une ligne`, async () => {
      const { ctx, p } = await blattOeffnen(breite);
      try {
        const m = await messe(p);
        expect(m.karte, "la carte « Zeiterfassung — mein Team » est dans la fiche (Sakra du jour)").not.toBeNull();
        expect(m.karte.client, `① pas coupée : ${m.karte.client} px visibles pour ${m.karte.inhalt} px de contenu`).toBeGreaterThanOrEqual(m.karte.inhalt - 2);
        expect(m.karte.titelDrin, "① le titre est dans la carte").toBe(true);
        expect(m.karte.ueberdeckt, "① « Problem auf dieser Baustelle melden » ne se pose pas sur la carte").toBe(false);
        expect(m.verschachtelt, "③ aucun défilement vertical imbriqué dans la carte (la fiche défile seule)").toEqual([]);
        expect(m.klickbar.length, "④ la carte a des éléments cliquables").toBeGreaterThan(10);
        expect(m.klickbar.filter((x) => x.hoehe < 44).map((x) => `${x.was} : ${x.hoehe} px`), "④a aucun cliquable < 44 px").toEqual([]);
        expect(m.klickbar.filter((x) => !x.sichtbarAlsKnopf).map((x) => x.was), "④a chaque cliquable a l'air d'un bouton (fond ou contour)").toEqual([]);
        expect(m.klickbar.filter((x) => x.aktiv && x.kontrast < 4.5).map((x) => `${x.was} : ${x.kontrast}:1`), "④b aucun texte gris sur un cliquable actif").toEqual([]);
        expect(m.zaehler.length, "④c les quatre compteurs").toBe(4);
        expect(m.zaehler.filter((z) => !(z.hoehe >= 44 && z.breit && z.pille && z.gold)).map((z) => JSON.stringify(z)), "④c rangées pleine largeur ≥ 44, pastille, or si > 0").toEqual([]);
        expect(m.abschluss, "④d « Monat abschließen » : principal, sombre, toute la largeur").toEqual({ dunkel: true, breit: true });
        // ④e (M6 08:52Z) : un bouton ACTIF n'est jamais pâle. Les boutons pâles du harnais sont DÉSACTIVÉS (rôle Sakra :
        //     export / clôture routés vers Lohn-Monat, Kasten réservé) ; on ACTIVE donc « Speichern » en saisissant une
        //     heure Ist, puis on mesure : opacité 1, texte ≥ 4,5:1, contour ≥ 3:1 sur son fond (WCAG 1.4.11).
        await p.locator('[data-anker="ze-ist-von"]').first().fill("07:00");
        await p.locator('[data-anker="ze-ist-bis"]').first().fill("15:30");
        await p.waitForTimeout(300);
        const sp = await p.evaluate(() => {
          const lum = (c) => { const m = String(c).match(/[\d.]+/g); const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const kon = (a, b) => { const [h, d] = [lum(a), lum(b)].sort((x, y) => y - x); return Math.round(((h + 0.05) / (d + 0.05)) * 100) / 100; };
          const e = [...document.querySelectorAll('[data-anker="ma-sakra-zeit"] [data-anker="ze-ist-speichern"]')].find((x) => !x.disabled);
          if (!e) return null;
          const c = getComputedStyle(e), rand = (c.boxShadow.match(/rgba?\([^)]*\)/) || [c.borderTopColor])[0];
          return { opazitaet: +c.opacity, text: kon(c.color, c.backgroundColor) >= 4.5, kontur: kon(rand, c.backgroundColor) >= 3 };
        });
        expect(sp, "④e « Speichern » actif après saisie Ist : net (opacité 1, texte ≥ 4,5:1, contour ≥ 3:1)").toEqual({ opazitaet: 1, text: true, kontur: true });
        expect(m.knoepfe.length, "② au moins une personne à annoncer").toBeGreaterThanOrEqual(2);
        for (const b of m.knoepfe) {
          expect(b.voll, `② « ${b.text} » (${b.breite} px) montre tout son texte`).toBe(true);
          expect(b.eineZeile, `② « ${b.text} » : pastille et mot sur une ligne`).toBe(true);
          expect(b.drin, `② « ${b.text} » reste dans la fiche`).toBe(true);
        }
      } finally { await ctx.close(); }
    }, 400000);
  }
});
