// ============================================================
//  M3 · 12.11.2026 — wagon W8-navfaden (correction n° 1 du balayage CSS).
//  Banc NAVIGATEUR (vite + Chromium, monde local ?dev=dispo&welt=komm, arbre gardé
//  par banc-ohne-prod @6dfaaf9adb, aucune requête hors 127.0.0.1).
//
//  CE QU'IL MESURE : le rectangle réel des trois classes du fil d'Ariane
//  (.nav-faden-teil, .nav-faden-stern, .nav-faden-link) à 360/412/768/1180/1280/1920
//  × clair/sombre × DOUX (pointer:coarse) ET SOURIS (pointer:fine).
//
//  ROUGE sur @ed6b4c7ad0 : à la souris les trois classes font 17,8 px de haut
//  (plancher WCAG 2.5.8 : 24 px). Au doigt elles font déjà 44 px
//  (src/styles/bueroEcrans.js, @media (pointer:coarse)) — le banc le vérifie
//  au lieu de le supposer.
//  Correctif : src/modules/navigation/navFadenCibles.css (régime souris seul).
//
//  GARDE-FOU 4b2283d362 : à 360 px l'étoile et « Link kopieren » restent dans
//  l'écran et le fil ne grossit pas. Le banc mesure les deux.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BREITEN = [360, 412, 768, 1180, 1280, 1920];
// 12.11 (reprise audit-dispo) : QUATRE classes, pas trois. Mesuré : à 360 et 412 px la liste
// `.nav-faden-liste` passe en display:none et la commande du fil devient `button.nav-faden-zurueck`
// (« ‹ <parent> », 150×44). Le banc d'origine ne regardait que les trois autres : au téléphone, il ne
// mesurait donc AUCUNE cible de fil d'Ariane et rendait un vert partiel. `.nav-faden-zurueck` est
// conforme (44 px par styles.js, @media max-width:820px) — mais personne ne le vérifiait.
const KLASSEN = ["nav-faden-teil", "nav-faden-stern", "nav-faden-link", "nav-faden-zurueck"];
const TOUJOURS = ["nav-faden-stern", "nav-faden-link"];   // présentes à toutes les largeurs
const REPLI = ["nav-faden-teil", "nav-faden-zurueck"];    // l'une OU l'autre : la liste, ou son repli
const VUE = "abweichungen";          // Qualitätsmanagement › Abweichungen & Maßnahmen : le fil a 2 niveaux
const SOLL_FEIN = 24;                 // WCAG 2.5.8
const SOLL_GROB = 44;                 // cible tactile de la maison (--tap)

let server, browser, basis;
const fremd = [];
const messungen = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);

afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function seite(theme, tactile) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", hasTouch: tactile });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), VUE);
  await page.waitForTimeout(1500);
  await page.waitForSelector(".nav-faden", { state: "attached", timeout: 30000 });
  // GARDE DE VÉRITÉ (1/2) — la feuille est-elle vraiment là ? Si l'import de NavFaden.jsx saute,
  // ou si la feuille ne part pas dans le bundle, les règles ① ② ③ ne s'appliquent plus. Le banc
  // mesurerait alors des cibles conformes par accident et rendrait un VERT vide. On exige de LIRE
  // le marqueur posé par la feuille elle-même, avant toute mesure.
  const marque = await page.evaluate(() => {
    const f = document.querySelector(".nav-faden");
    return f ? getComputedStyle(f).getPropertyValue("--w8-navfaden").trim() : "";
  });
  expect(marque, "navFadenCibles.css n'est pas chargée (marqueur --w8-navfaden absent) : toute mesure serait un VERT vide").toBe("1");
  return page;
}

// Le rectangle QU'UN DOIGT OU UNE SOURIS PEUT ATTEINDRE : la boîte du bouton,
// élargie par une zone ::before/::after positionnée en absolu (c'est ainsi que
// le balayage compte une cible, et c'est le faux positif retenu par le chef).
function messen(klassen) {
  const zone = (el, wo) => {
    const p = getComputedStyle(el, wo);
    if (!p || p.content === "none" || p.position !== "absolute") return null;
    const r = el.getBoundingClientRect();
    const z = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
    // left/top comptent depuis le bord de l'élément (négatif = la zone déborde) ;
    // right/bottom comptent depuis le bord opposé, d'où le signe inverse.
    const l = r.left + z(p.left), t = r.top + z(p.top);
    const re = r.right - z(p.right), b = r.bottom - z(p.bottom);
    return { w: Math.max(r.width, re - l), h: Math.max(r.height, b - t) };
  };
  const out = [];
  for (const k of klassen) {
    for (const el of document.querySelectorAll("." + k)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;         // replié par la feuille : pas une cible
      if (getComputedStyle(el).display === "none") continue;
      let w = r.width, h = r.height;
      for (const wo of ["::before", "::after"]) { const z = zone(el, wo); if (z) { w = Math.max(w, z.w); h = Math.max(h, z.h); } }
      out.push({ k, w: +w.toFixed(1), h: +h.toFixed(1),
        rechts: +r.right.toFixed(1), text: (el.textContent || "").trim().slice(0, 24),
        anker: el.getAttribute("data-anker") || "" });
    }
  }
  const faden = document.querySelector(".nav-faden");
  return { teile: out, fadenHoehe: faden ? +faden.getBoundingClientRect().height.toFixed(1) : 0,
    // marqueur posé par navFadenCibles.css : s'il manque, la feuille n'est pas là
    // et un VERT serait un vert à vide.
    marqueur: faden ? getComputedStyle(faden).getPropertyValue("--w8-navfaden").trim() : "" };
}

describe("W8-navfaden — le fil d'Ariane offre une vraie cible", () => {
  for (const theme of ["hell", "dunkel"]) {
    for (const tactile of [false, true]) {
      const regime = tactile ? "doigt" : "souris";
      const soll = tactile ? SOLL_GROB : SOLL_FEIN;
      it(`${regime} · ${theme} — les 3 classes font au moins ${soll} px aux 6 largeurs`, async () => {
        const page = await seite(theme, tactile);
        const zuKlein = [];
        for (const breite of BREITEN) {
          await page.setViewportSize({ width: breite, height: breite < 500 ? 780 : 900 });
          await page.waitForTimeout(500);
          const m = await page.evaluate(messen, KLASSEN);
          // GARDE DE VÉRITÉ (2/2) — a-t-on vraiment mesuré quelque chose ? `zuKlein` reste vide
          // aussi bien quand tout est conforme que quand RIEN n'a été trouvé.
          // Le marqueur est revérifié À CHAQUE LARGEUR : apport de la version de gf, et il est
          // meilleur que mon contrôle unique à l'ouverture, qui ne verrait pas une feuille perdue
          // après un re-rendu. Les deux sont gardés : celui de `seite()` échoue plus tôt et plus clair.
          expect(m.marqueur, `${regime}/${theme}/${breite}px · navFadenCibles.css absente de .nav-faden`).toBe("1");
          expect(m.teile.length, `${regime}/${theme}/${breite}px · aucune cible mesurée`).toBeGreaterThan(0);
          const vues = new Set(m.teile.map((t) => t.k));
          const nonMesurees = TOUJOURS.filter((k) => !vues.has(k));
          expect(nonMesurees, `${regime}/${theme}/${breite}px · classes non mesurées — un VERT ici serait vide`).toEqual([]);
          // gf écrivait « si largeur >= 768, exiger .nav-faden-teil », ce qui laissait le téléphone
          // SANS aucune cible de fil surveillée. Mesuré : sous 768 la commande existe toujours, c'est
          // `.nav-faden-zurueck` (150×44). On exige donc EXACTEMENT UNE des deux, à toutes les
          // largeurs : ni zéro (vert vide), ni deux (double commande de fil, qui serait un défaut).
          const replis = REPLI.filter((k) => vues.has(k));
          expect(replis.length, `${regime}/${theme}/${breite}px · commande du fil mesurée : ${replis.join("+") || "AUCUNE"} — il en faut exactement une`).toBe(1);
          for (const t of m.teile) {
            messungen.push({ regime, theme, breite, ...t, fadenHoehe: m.fadenHoehe });
            if (t.h < soll || t.w < soll) zuKlein.push(`${regime}/${theme}/${breite}px · .${t.k} « ${t.text} » ${t.w}×${t.h}`);
          }
          // garde-fou 4b2283d362 : rien ne sort de l'écran
          for (const t of m.teile) {
            expect(t.rechts, `${regime}/${theme}/${breite}px · .${t.k} dépasse le bord droit`).toBeLessThanOrEqual(breite + 0.5);
          }
        }
        await page.context().close();
        expect(zuKlein, `cibles sous ${soll} px`).toEqual([]);
      }, 300000);
    }
  }

  it("le fil ne grossit pas au téléphone (360 px) — garde-fou 4b2283d362", () => {
    const au360 = messungen.filter((m) => m.breite === 360);
    expect(au360.length, "des mesures à 360 px").toBeGreaterThan(0);
    const hoch = [...new Set(au360.map((m) => m.fadenHoehe))];
    for (const h of hoch) expect(h, `hauteur du fil à 360 px : ${hoch.join(" / ")}`).toBeLessThanOrEqual(64);
  });

  it("relevé", () => {
    const parRegime = {};
    for (const m of messungen) {
      const c = (parRegime[m.regime] ||= {});
      const e = (c[m.k] ||= { min: Infinity, max: 0 });
      e.min = Math.min(e.min, m.h); e.max = Math.max(e.max, m.h);
    }
    const releve = "RELEVÉ W8-navfaden (hauteur min…max par classe et par régime) :\n" +
      Object.entries(parRegime).map(([r, c]) => "  " + r + " : " + Object.entries(c)
        .map(([k, e]) => `.${k} ${e.min}…${e.max} px`).join(" · ")).join("\n") +
      `\n  mesures : ${messungen.length}`;
    console.log(releve);
    // table complète : une ligne par régime × largeur, hauteur de chaque classe (— = classe absente de l'écran)
    const lignes = [];
    for (const regime of ["souris", "doigt"]) for (const breite of BREITEN) {
      const sel = messungen.filter((m) => m.regime === regime && m.breite === breite && m.theme === "hell");
      lignes.push(`  ${regime.padEnd(6)} ${String(breite).padStart(4)}px  ` + KLASSEN
        .map((k) => { const v = sel.filter((m) => m.k === k).map((m) => m.h); return `.${k}=${v.length ? Math.min(...v) : "—"}`; }).join("  ") +
        `  | fil ${sel.length ? sel[0].fadenHoehe : "—"}`);
    }
    const table = "TABLE W8-navfaden (thème clair ; hauteur la plus petite de chaque classe) :\n" + lignes.join("\n");
    console.log(table);
    // vitest avale la console d'un test VERT : sans ce fichier, la table du banc n'est lisible
    // qu'en cas d'échec — c'est-à-dire jamais quand on en a besoin pour un RENDU.
    if (process.env.W8_RELEVE) fs.writeFileSync(process.env.W8_RELEVE, releve + "\n" + table + "\n");
    expect(messungen.length).toBeGreaterThan(0);
  });
});
