// ROUGE VOULU (relevé sur l'app bâtie, 412×915, téléphone, compte bureau — outils/mess.mjs, avant) :
//  ① deux dispositions pour une même liste : la rangée « titre + pastille » se replie, donc la pastille flotte au bout
//     de la ligne quand le titre est court (x=271) et tombe sous le titre quand il est long (x=34) ;
//  ② 4 px entre deux groupes de jour, 0 px entre l'en-tête du jour et sa première carte ;
//  ③ l'en-tête du jour plus GROS et plus LOURD que le nom des cartes (16 px / 800, encre pleine) ;
//  ④ (déjà juste avant le hotfix, gardien) l'écart des cartes d'un même jour : 8 px, régulier ;
//  ⑤ les puces Tag / KW / Monat à 44 px de haut (hauteur de touche entière) à côté d'un libellé de 13 px.
// À verdir par src/modules/kraftstoff/ma-eingang.css (feuille bornée à .kme) + les classes .kme-* du composant.
// ============================================================
//  HOTFIX-KRAFT-CSS (ordre du propriétaire, 11.11.2026 : « hotfix css grossier dans le module Kraftstoff ») — le
//  panneau « Neu von Mitarbeitern » du Leitstand Kraftstoff, mesuré dans l'app bâtie (vite + chromium), aux DEUX
//  largeurs de la livraison : 412×915 au doigt (la capture) et 1920×1080 à la souris (aucune régression).
//  Le banc ne lit pas la feuille : il MESURE la géométrie rendue. Les données de la scène sont fictives
//  (browser/ma-eingang.jsx : Muster / Beispielsen / Vorlagenberg, plaques inventées), aucune personne réelle.
//  CE QUE LE BANC TIENT AUSSI : le défilement interne de la liste (hotfix bureau ② : « ici on doit pouvoir
//  scrollen ») — au téléphone la liste reste bornée et défile DANS le panneau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.html";
let server, browser, basis;
const gemessen = {};

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height, mobile) {
  const schluessel = `${width}x${height}`;
  if (gemessen[schluessel]) return gemessen[schluessel];
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  await p.goto(basis + SEITE, { waitUntil: "networkidle" });
  await p.waitForSelector('[data-ordnung="ma-eingang-gruppe"] .lnp-zeile');
  const r = await p.evaluate(() => {
    const q = (s, root = document) => [...root.querySelectorAll(s)];
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, unten: b.bottom, rechts: b.right }; };
    const gruppen = q('[data-ordnung="ma-eingang-gruppe"]').map((g) => {
      const kopf = g.querySelector(".lnp-g-kopf"), b = kopf.querySelector("b"), zahl = kopf.querySelector(".lnp-zahl");
      const cb = getComputedStyle(b), cz = getComputedStyle(zahl.querySelector("b") || zahl);
      return {
        schluessel: g.dataset.gruppe, gruppe: box(g),
        tag: { ...box(b), fs: parseFloat(cb.fontSize), fw: +cb.fontWeight, farbe: cb.color },
        zahl: { ...box(zahl), fs: parseFloat(cz.fontSize), farbe: cz.color },
        zeilen: q(".lnp-zeile", g).map((z) => {
          const t = z.querySelector(".lnp-titel"), chip = z.querySelector(".wchip"), meta = z.querySelector(".lnp-meta");
          const ct = getComputedStyle(t);
          const nm = t.querySelector(".kme-name"), kz = t.querySelector(".kme-kz");
          const cn = nm ? getComputedStyle(nm) : ct;
          return { id: z.dataset.id, zeile: box(z), metaFarbe: meta ? getComputedStyle(meta).color : "",
            titel: { ...box(t), fs: parseFloat(ct.fontSize), fw: +ct.fontWeight, ws: ct.whiteSpace, ov: ct.textOverflow,
              lh: parseFloat(ct.lineHeight) || parseFloat(ct.fontSize) * 1.3, rollW: t.scrollWidth, sichtW: t.clientWidth },
            // ② le NOM se coupe, la PLAQUE reste entière : les deux morceaux sont mesurés à part.
            name: nm ? { ...box(nm), ws: cn.whiteSpace, ov: cn.textOverflow, rollW: nm.scrollWidth, sichtW: nm.clientWidth } : null,
            kz: kz ? { ...box(kz), rollW: kz.scrollWidth, sichtW: kz.clientWidth, text: kz.textContent } : null,
            chip: chip ? box(chip) : null, meta: meta ? box(meta) : null,
            kopfRichtung: getComputedStyle(z.querySelector(".lnp-kopf")).flexDirection };
        }),
      };
    });
    const liste = document.querySelector('[data-anker="kraftstoff.ma-eingang-liste"]');
    const lcs = getComputedStyle(liste);
    const chips = q('[data-anker="kraftstoff.ma-eingang-ordnung"] .chip-pick').map((c) => {
      const b = c.getBoundingClientRect();
      // La PILULE PEINTE : le ::before du hotfix, ou, sans lui (avant la correction), la boîte elle-même.
      const vb = getComputedStyle(c, "::before");
      const pille = vb.content && vb.content !== "none" && vb.position === "absolute" ? parseFloat(vb.height) : b.height;
      return { wert: c.dataset.wert, ...box(c), pille };
    });
    return { gruppen, chips,
      liste: { ...box(liste), overflowY: lcs.overflowY, rollH: liste.scrollHeight, sichtH: liste.clientHeight } };
  });
  await ctx.close();
  gemessen[schluessel] = r;
  return r;
}

const TEL = [412, 915, true], BUERO = [1920, 1080, false];
const BREITEN = [["téléphone 412×915", TEL], ["bureau 1920×1080", BUERO]];

describe("HOTFIX-KRAFT-CSS · « Neu von Mitarbeitern » (Leitstand Kraftstoff)", () => {
  it("la scène montre bien les trois jours et les cinq lignes de la capture", async () => {
    const m = await messen(...TEL);
    expect(m.gruppen.map((g) => g.schluessel)).toEqual(["2026-11-09", "2026-11-10", "2026-11-11"]);
    expect(m.gruppen.reduce((s, g) => s + g.zeilen.length, 0)).toBe(5);
    // Le titre LONG de la capture est bien plus large que sa carte : c'est lui qui passait sur deux lignes.
    const lang = m.gruppen[0].zeilen[0];
    expect(lang.name.rollW, "le nom long est bien coupé").toBeGreaterThan(lang.name.sichtW);
    // …et c'est le NOM qui paie la coupe : la plaque, elle, est écrite en entier.
    expect(lang.kz.text.trim()).toBe("· DA-AB 7010");
    expect(lang.kz.rollW).toBeLessThanOrEqual(lang.kz.sichtW + 1);
  }, 180000);

  for (const [nom, taille] of BREITEN) {
    it(`① une SEULE disposition de carte — ${nom}`, async () => {
      const m = await messen(...taille);
      const zeilen = m.gruppen.flatMap((g) => g.zeilen);
      const chipX = new Set();
      for (const z of zeilen) {
        const wo = `${nom} · ${z.id}`;
        // le titre tient sur UNE ligne, coupé par ellipsis
        expect(z.kopfRichtung, wo).toBe("column");
        expect(z.titel.ws, wo).toBe("nowrap");
        expect(z.name, wo).toBeTruthy();
        expect(z.name.ws, wo).toBe("nowrap");
        expect(z.name.ov, wo).toBe("ellipsis");
        expect(z.titel.h, wo).toBeLessThanOrEqual(z.titel.lh * 1.35);
        // la PLAQUE n'est jamais rognée : elle tient entière, dans la boîte du titre.
        expect(z.kz, wo).toBeTruthy();
        expect(z.kz.rollW, `${wo} · plaque entière`).toBeLessThanOrEqual(z.kz.sichtW + 1);
        expect(z.kz.rechts, `${wo} · plaque dans le titre`).toBeLessThanOrEqual(z.titel.rechts + 1);
        // la pastille TOUJOURS sous le titre, alignée à gauche sur lui
        expect(z.chip, wo).toBeTruthy();
        expect(z.chip.y, wo).toBeGreaterThanOrEqual(z.titel.unten - 1);
        expect(Math.abs(z.chip.x - z.titel.x), wo).toBeLessThanOrEqual(1);
        // puis la méta (date · lieu · montant, puis « Tankbeleg eingereicht »)
        expect(z.meta.y, wo).toBeGreaterThanOrEqual(z.chip.unten - 1);
        chipX.add(Math.round(z.chip.x));
      }
      // UNE place pour la pastille, la même sur les cinq cartes — c'était là le défaut.
      expect([...chipX], nom).toHaveLength(1);
    }, 180000);

    it(`② l'air avant chaque groupe de jour, et sous son en-tête — ${nom}`, async () => {
      const m = await messen(...taille);
      for (let i = 1; i < m.gruppen.length; i++) {
        const abstand = m.gruppen[i].gruppe.y - m.gruppen[i - 1].gruppe.unten;
        expect(abstand, `${nom} · avant ${m.gruppen[i].schluessel}`).toBeGreaterThanOrEqual(16);
        expect(abstand, `${nom} · avant ${m.gruppen[i].schluessel}`).toBeLessThanOrEqual(20);
      }
      for (const g of m.gruppen) {
        const sous = g.zeilen[0].zeile.y - g.tag.unten;
        expect(sous, `${nom} · sous l'en-tête ${g.schluessel}`).toBeGreaterThanOrEqual(4);
        expect(sous, `${nom} · sous l'en-tête ${g.schluessel}`).toBeLessThanOrEqual(10);
      }
    }, 180000);

    it(`③ l'en-tête de jour est discret, et sur la ligne de base de son compteur — ${nom}`, async () => {
      const m = await messen(...taille);
      const titelFs = Math.max(...m.gruppen.flatMap((g) => g.zeilen.map((z) => z.titel.fs)));
      for (const g of m.gruppen) {
        const wo = `${nom} · ${g.schluessel}`;
        expect(g.tag.fs, wo).toBeLessThan(titelFs);        // plus petit que les noms des cartes
        expect(g.tag.fs, wo).toBe(g.zahl.fs);              // la taille du compteur « n Einträge »
        expect(g.tag.fw, wo).toBeGreaterThanOrEqual(500);  // semi-gras
        expect(g.tag.fw, wo).toBeLessThanOrEqual(600);     // et plus le gras 800
        // couleur SECONDAIRE : celle de la ligne de méta (var(--tx-muted)), et plus l'encre pleine des noms.
        expect(g.tag.farbe, wo).toBe(g.zeilen[0].metaFarbe);
        expect(g.tag.farbe, wo).not.toBe(g.zahl.farbe);
        expect(Math.abs(g.tag.unten - g.zahl.unten), wo).toBeLessThanOrEqual(1); // même ligne de base
      }
    }, 180000);

    it(`④ l'écart des cartes d'un même jour est régulier, 8 à 10 px — ${nom}`, async () => {
      const m = await messen(...taille);
      const ecarts = new Set();
      for (const g of m.gruppen) for (let i = 1; i < g.zeilen.length; i++) {
        const e = Math.round(g.zeilen[i].zeile.y - g.zeilen[i - 1].zeile.unten);
        expect(e, `${nom} · ${g.schluessel}`).toBeGreaterThanOrEqual(8);
        expect(e, `${nom} · ${g.schluessel}`).toBeLessThanOrEqual(10);
        ecarts.add(e);
      }
      expect([...ecarts], nom).toHaveLength(1);
    }, 180000);

    it(`⑤ les puces Tag / KW / Monat : pilule de 36 à 40 px, cible au doigt gardée à 44 px — ${nom}`, async () => {
      const m = await messen(...taille);
      expect(m.chips.map((c) => c.wert)).toEqual(["tag", "kw", "monat"]);
      for (const c of m.chips) {
        // ce qu'on VOIT : la pilule peinte, plus basse que le libellé ne l'imposait.
        expect(c.pille, `${nom} · ${c.wert} · pilule`).toBeGreaterThanOrEqual(36);
        expect(c.pille, `${nom} · ${c.wert} · pilule`).toBeLessThanOrEqual(40);
        // ce qu'on TOUCHE : la boîte du bouton, à la hauteur de touche de la maison (--tap : 44 px).
        expect(c.h, `${nom} · ${c.wert} · cible`).toBeGreaterThanOrEqual(44);
      }
    }, 180000);
  }

  it("le défilement interne de la liste RESTE (hotfix bureau ② : « ici on doit pouvoir scrollen »)", async () => {
    const tel = await messen(...TEL);
    expect(tel.liste.overflowY).toBe("auto");
    expect(tel.liste.rollH).toBeGreaterThan(tel.liste.sichtH);   // au téléphone, les 5 lignes passent la borne : ça défile DEDANS
    expect(tel.liste.h).toBeLessThanOrEqual(915 * 0.56);         // et reste bornée (MA_EINGANG_HOEHE : min(55vh, 560px))
    const bureau = await messen(...BUERO);
    expect(bureau.liste.overflowY).toBe("auto");
    expect(bureau.liste.h).toBeLessThanOrEqual(560);
  }, 180000);
});
