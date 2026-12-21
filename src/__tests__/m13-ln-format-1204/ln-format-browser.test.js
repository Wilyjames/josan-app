// ============================================================
//  M13 · 04.12.2026 · FORMAT LN — bancs d'alignement du cahier M3 (travail/M3/DESIGN-PROJEKTE-LN-1204.md, « Preuve exigée »).
//  Vrai navigateur : vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator, réseau bloqué hors 127.0.0.1,
//  nouvelle structure LN forcée par sa porte de banc (lnStrukturSetzen(true), le module même que l'app charge).
//  Ce qui est mesuré :
//   ① RE setzen (1280) : une ligne n'est jamais plus grosse ni plus grasse que le titre de sa section ; toutes les lignes
//     commencent et finissent au même x (bornes de colonne égales) ; les sous-onglets ne sont pas étalés sur toute la largeur.
//   ② Fehlend et RE setzen (390, clair et sombre) : aucun débordement horizontal ; les puces « Tage ohne LN » restent dans
//     leur carte.
//   ③ Fehlend (1280) : au plus deux graisses par carte (.ln-card), et pas d'italique.
//   ④ Archiv › Postfach (1280) : chaque case à cocher est sur la même ligne que son libellé, et le libellé est cliquable.
//   ⑤ la barre d'onglets LN (« ln-card mod-bereich », de M9) : le libellé de chaque onglet (.ln-card-t) ≥ 4,5:1, clair et sombre.
//      (Le sous-titre gris .mod-bereich-unter des onglets inactifs mesure 2,28:1 en clair DÉJÀ sur la base 5a569445de :
//      barre de M9, hors format LN, signalé à M3 — pas mesuré ici.)
//   ⑥ (relecture M3 13:20Z) Fehlend, 390 et 1280, sombre : puces à --t-klein ; une seule liste de jours visible par box ;
//      Akzeptieren n'est pas un bouton clair plein ; l'encart Vorschlag n'a pas de bord moutarde ; la phrase d'aide n'est pas coupée.
//   ⑦ (M3 13:17Z, refus de la propriétaire) sous la carte des clés de PROD, aucun écran LN (7 écrans, 390 et 1280) ne rend un
//      bloc-titre : ni header.mod-kopf, ni .ln-kopf-titel, ni la barre .mod-bereich ; les zones LN sont dans la bande du Ressort.
//  ①–④ et ⑥ tournent sous la carte de PROD ; ⑤ hors bande (sa barre n'existe que là).
//   ⑧ (tour 2) Archiv › Postfach, 1280, carte de PROD : TÉMOIN — par carte, les MÊMES boutons (ancre, libellé, désactivé, title)
//      que sur 06114eb323 (fixtures/postfach-06114eb323.json, relevée par ce même code : M13_ZEUGE_SCHREIBEN=<fichier>) ;
//      la rangée d'actions montre le premier bouton ACTIF de l'ordre d'hier puis la Zuordnung (hotfix : jamais derrière « … »),
//      les autres suivent dans leur ordre ; une rangée
//      de puces essentielles (≤ 3) ; aucun emoji de source (🦺 👷 🗂 ✍) ; pas de carte dans la carte (.lnp sans cadre).
//   ⑨ (tour 2) Zu prüfen, Fehlend, RE setzen, Rechnungen, Archiv, 1280 sombre : chaque tuile de titre (.sec-n) est une icône au
//      trait (svg, aucun nombre ni texte) ; aucun titre de section (.sec-t) en MAJUSCULES ; les compteurs des sous-onglets
//      ne sont pas rouges (aucun ne dit un retard).
//  DONNÉES INVENTÉES (monde komm).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// M3 (13:17Z) : la carte des clés de PROD — ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an —
// posée par-dessus la carte de la scène (même procédé que travail/M3/revue-int15-1204). Tous les bancs la prennent, sauf ⑤
// (la barre ModulBereiche n'existe que hors bande).
const PROD_KARTE = ["ui:entete_alle_1123", "ui:entete_modell_1123", "ln:struktur_1203", "ui:zentrale_kopf"];
async function ln(breite, dunkel, wege, prod = true) {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, ...(mobil ? { hasTouch: true, isMobile: true } : {}),
    reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) {
    const p = page.getByText("Administrator", { exact: true }).first();
    if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  await page.waitForSelector(".side [data-view=ln]", { state: "attached", timeout: 10000 });
  await page.evaluate('import("/src/modules/ln/lnStruktur.js").then((m) => m.lnStrukturSetzen(true))');   // en chaîne : vitest réécrirait un import() écrit en fonction
  if (prod) {
    const karte = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { const k = ${JSON.stringify(PROD_KARTE)};
      m._readFromFuerBank({ ...(m.konfigZuletzt() || {}), ...Object.fromEntries(k.map((x) => [x, "an"])) }); return k.filter((x) => m.schalterAn(x) !== true); })`);
    expect(karte, "clés de prod non posées").toEqual([]);
  }
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector(".side [data-view=ln]").click());
  for (const re of wege) {
    await page.waitForFunction((q) => [...document.querySelectorAll("button")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
    await page.evaluate((q) => [...document.querySelectorAll("button")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
    await page.waitForTimeout(1200);
  }
  return { ctx, page };
}

describe("M13 · format LN — alignement mesuré au navigateur", () => {
  it("① RE setzen, 1280 : ligne ≤ titre de section, bornes de colonne égales, sous-onglets non étalés", async () => {
    const { ctx, page } = await ln(1280, false, ["^Abrechnung", "^RE setzen"]);
    await page.waitForSelector("[data-anker='ln.struktur.re'] .ln-struktur-zeile", { timeout: 60000 });
    const m = await page.evaluate(() => {
      const px = (e, p) => parseFloat(getComputedStyle(e)[p]);
      const t = document.querySelector("[data-anker='ln.struktur.re'] .sec-t");
      const zeilen = [...document.querySelectorAll("[data-anker='ln.struktur.re'] .ln-struktur-zeile")];
      const titel = zeilen.map((z) => z.querySelector("summary>b"));
      const leiste = [...document.querySelectorAll("button")].find((b) => /^RE setzen/.test(b.textContent.trim())).parentElement;
      return {
        secFs: px(t, "fontSize"), secFw: px(t, "fontWeight"),
        zeileFs: Math.max(...titel.map((b) => px(b, "fontSize"))), zeileFw: Math.max(...titel.map((b) => px(b, "fontWeight"))),
        links: [...new Set(zeilen.map((z) => Math.round(z.getBoundingClientRect().left)))],
        rechts: [...new Set(zeilen.map((z) => Math.round(z.getBoundingClientRect().right)))],
        n: zeilen.length,
        reiter: [...leiste.children].filter((b) => b.tagName === "BUTTON").map((b) => b.getBoundingClientRect().width), leisteB: leiste.getBoundingClientRect().width,
      };
    });
    await ctx.close();
    expect(m.n, "le monde komm a des jours sans RE").toBeGreaterThan(3);
    expect(m.zeileFs, "titre de ligne vs titre de section (px)").toBeLessThan(m.secFs);
    expect(m.zeileFw, "graisse de ligne vs titre de section").toBeLessThan(m.secFw);
    expect(m.links, "bord gauche des lignes").toHaveLength(1);
    expect(m.rechts, "bord droit des lignes").toHaveLength(1);
    for (const w of m.reiter) expect(w, "un sous-onglet ne prend pas un tiers de la barre").toBeLessThan(m.leisteB / 4);
  }, 300000);

  for (const dunkel of [false, true]) {
    for (const [name, wege, karte] of [["Fehlend", ["^Fehlend"], ".ln-struktur-box"], ["RE setzen", ["^Abrechnung", "^RE setzen"], ".ln-struktur-zeile"]]) {
      it(`② ${name}, 390 ${dunkel ? "sombre" : "clair"} : aucun débordement horizontal, les puces restent dans leur carte`, async () => {
        const { ctx, page } = await ln(390, dunkel, wege);
        await page.waitForSelector(karte, { timeout: 60000 });
        const m = await page.evaluate((sel) => {
          const raus = [];
          for (const k of document.querySelectorAll(sel)) {
            const r = k.getBoundingClientRect();
            for (const c of k.querySelectorAll(".wchip,button,.btn-mini,.linkbtn")) {
              const q = c.getBoundingClientRect();
              if (q.width && (q.left < r.left - 1 || q.right > r.right + 1)) raus.push(c.textContent.trim().slice(0, 30));
            }
          }
          return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, raus, n: document.querySelectorAll(sel).length };
        }, karte);
        await ctx.close();
        expect(m.n).toBeGreaterThan(0);
        expect(m.sw, "largeur du document à 390 px").toBeLessThanOrEqual(m.iw);
        expect(m.raus, "éléments qui sortent de leur carte").toEqual([]);
      }, 300000);
    }
  }

  it("③ Fehlend, 1280 : au plus deux graisses par carte, aucune italique", async () => {
    const { ctx, page } = await ln(1280, false, ["^Fehlend"]);
    await page.waitForSelector(".ln-struktur-box .ln-card", { timeout: 60000 });
    const karten = await page.evaluate(() => [...document.querySelectorAll(".ln-struktur-box .ln-card")].map((k) => {
      const gewichte = new Set(); const kursiv = [];
      const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!n.textContent.trim()) continue;
        const e = n.parentElement; if (!e.offsetParent && getComputedStyle(e).position !== "fixed") continue;
        const s = getComputedStyle(e); gewichte.add(s.fontWeight); if (s.fontStyle === "italic") kursiv.push(n.textContent.trim().slice(0, 30));
      }
      return { gewichte: [...gewichte], kursiv };
    }));
    await ctx.close();
    expect(karten.length).toBeGreaterThan(0);
    for (const k of karten) {
      expect(k.gewichte.length, `graisses ${k.gewichte.join("/")}`).toBeLessThanOrEqual(2);
      expect(k.kursiv).toEqual([]);
    }
  }, 300000);

  it("④ Archiv › Postfach, 1280 : case à cocher et libellé sur la même ligne, libellé cliquable", async () => {
    const { ctx, page } = await ln(1280, false, ["^Archiv"]);
    await page.waitForSelector(".lnp-nur input[type=checkbox]", { timeout: 60000 });
    const paare = await page.evaluate(() => [...document.querySelectorAll("input[type=checkbox]")].filter((i) => i.offsetParent && i.closest(".ln-mgmt")).map((i) => {
      const l = i.closest("label"); const r = i.getBoundingClientRect();
      const t = l ? [...l.childNodes].find((n) => n !== i && n.textContent.trim()) : null;
      const tr = t ? (t.nodeType === 3 ? (() => { const g = document.createRange(); g.selectNodeContents(t); return g.getClientRects()[0]; })() : t.getBoundingClientRect()) : null;
      return { label: !!l, text: t ? t.textContent.trim().slice(0, 30) : "", dy: tr ? Math.abs((r.top + r.bottom) / 2 - (tr.top + tr.top + Math.min(tr.height, 24)) / 2) : null };
    }));
    await ctx.close();
    expect(paare.length).toBeGreaterThan(0);
    for (const p of paare) {
      expect(p.label, `« ${p.text} » : la case est dans son <label>`).toBe(true);
      expect(p.dy, `« ${p.text} » : écart vertical case / première ligne du libellé (px)`).toBeLessThanOrEqual(6);
    }
  }, 300000);

  // ⑤ (M9 / M3, 04.12) : la barre d'onglets LN (ModulBereiche, « ln-card mod-bereich ») n'est pas une carte de travail —
  //    le format ne la touche pas. Chaque onglet, actif ou non, se lit (AA ≥ 4,5:1), en clair et en sombre.
  for (const dunkel of [false, true]) {
    it(`⑤ barre d'onglets LN, 1280 ${dunkel ? "sombre" : "clair"} : chaque onglet ≥ 4,5:1`, async () => {
      const { ctx, page } = await ln(1280, dunkel, ["^Fehlend"], false);
      await page.waitForSelector(".mod-bereich", { timeout: 60000 });
      const r = await page.evaluate(() => {
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
        const lum = ([a, b, c]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(a) + 0.7152 * f(b) + 0.0722 * f(c); };
        const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
        const out = [];
        for (const b of document.querySelectorAll(".mod-bereich")) {
          for (const e of b.querySelectorAll(".ln-card-t")) {
            const n = e, f = rgb(getComputedStyle(e).color).slice(0, 3), g = fond(e);
            out.push({ text: n.textContent.trim().slice(0, 20), an: b.classList.contains("an"), ratio: Math.round(((Math.max(lum(f), lum(g)) + 0.05) / (Math.min(lum(f), lum(g)) + 0.05)) * 100) / 100 });
          }
        }
        return { theme: document.documentElement.getAttribute("data-theme"), out };
      });
      await ctx.close();
      if (dunkel) expect(r.theme).toBe("dark");
      expect(r.out.length, "les onglets Zu prüfen, Fehlend, Abrechnung, Woche, Archiv").toBeGreaterThanOrEqual(5);
      expect(r.out.filter((o) => !o.an).length, "des onglets inactifs").toBeGreaterThan(0);
      for (const o of r.out) expect(o.ratio, `« ${o.text} »${o.an ? " (actif)" : ""}`).toBeGreaterThanOrEqual(4.5);
    }, 300000);
  }

  for (const breite of [390, 1280]) {
    it(`⑥ Fehlend, ${breite} sombre : puces --t-klein, une liste de jours, Akzeptieren et Vorschlag sobres, aide non coupée`, async () => {
      const { ctx, page } = await ln(breite, true, ["^Fehlend"]);
      await page.waitForSelector(".ln-struktur-box", { timeout: 60000 });
      const r = await page.evaluate(() => {
        const sicht = (e) => !!e && e.getClientRects().length > 0;
        const klein = getComputedStyle(document.querySelector(".ln-mgmt")).getPropertyValue("--t-klein").trim();
        const probe = document.createElement("span"); probe.style.fontSize = klein; document.querySelector(".ln-mgmt").appendChild(probe);
        const kleinPx = getComputedStyle(probe).fontSize; probe.remove();
        const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
        const boxen = [...document.querySelectorAll(".ln-struktur-box")];
        return {
          kleinPx,
          chips: [...document.querySelectorAll(".ln-struktur-box .wchip")].filter(sicht).map((e) => [e.textContent.trim().slice(0, 15), getComputedStyle(e).fontSize]),
          zweiListen: boxen.filter((b) => sicht(b.querySelector(".ln-struktur-tage")) && sicht(b.querySelector(".ln-card-tage"))).length,
          akz: [...document.querySelectorAll('[data-anker="lnb-box-akzeptieren"]')].map((a) => lum(getComputedStyle(a).backgroundColor)),
          rand: [...document.querySelectorAll(".ln-struktur-vorschlag")].map((v) => getComputedStyle(v).borderTopColor),
          gold: getComputedStyle(document.documentElement).getPropertyValue("--akzent").trim(),
          gekappt: [...document.querySelectorAll(".ln-mgmt .ln-struktur-sub-kurz")].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
          boxen: boxen.length,
        };
      });
      await ctx.close();
      expect(r.boxen, "des boxes Fehlend").toBeGreaterThan(0);
      expect(r.chips.length).toBeGreaterThan(0);
      // tour 2 (M3 14:12Z) : 13 px dans les deux largeurs (--t-klein au téléphone, --fs-md au-delà de 640 px)
      for (const [t, fs] of r.chips) expect(fs, `puce « ${t} »`).toBe("13px");
      expect(r.zweiListen, "box avec puces jour ET pied « Tage ohne LN »").toBe(0);
      expect(r.akz.length).toBeGreaterThan(0);
      for (const l of r.akz) expect(l, "Akzeptieren : fond clair plein en sombre").toBeLessThan(0.5);
      for (const c of r.rand) expect(c, "bord moutarde de l'encart Vorschlag").not.toBe("rgb(201, 164, 76)");
      expect(r.gekappt, "phrase d'aide coupée par une ellipse").toBe(0);
    }, 300000);
  }

  for (const breite of [390, 1280]) {
    it(`⑦ carte de PROD, ${breite} : aucun bloc-titre dans LN (mod-kopf, ln-kopf-titel, mod-bereich) sur les 7 écrans`, async () => {
      const SCHIRME = [["^Zu prüfen"], ["^Fehlend"], ["^Abrechnung", "^RE setzen"], ["^Abrechnung", "^Rechnungen"], ["^Abrechnung", "^Tankbelege"], ["^Archiv"], ["^Woche"]];   // Woche en dernier : le planificateur ouvert, la barre ne revient pas sans retour
      const { ctx, page } = await ln(breite, false, []);
      await page.waitForSelector(".ln-mgmt", { timeout: 60000 });
      const funde = [];
      for (const wege of SCHIRME) {
        for (const re of wege) {
          await page.waitForFunction((q) => [...document.querySelectorAll("button,[role=tab]")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 })
            .catch((e) => { throw new Error(`${wege.join(" › ")} : « ${re} » introuvable — ${e.message.slice(0, 80)}`); });
          await page.evaluate((q) => [...document.querySelectorAll("button,[role=tab]")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
          await page.waitForTimeout(1200);
        }
        const r = await page.evaluate(() => ({
          kopf: [...document.querySelectorAll("header.mod-kopf, .ln-kopf-titel, .mod-bereich")].filter((e) => e.getClientRects().length).map((e) => e.className),
          lnDa: !!document.querySelector(".ln-mgmt"),
        }));
        funde.push([wege.join(" › "), r]);
      }
      await ctx.close();
      for (const [w, r] of funde) {
        if (w !== "^Woche") expect(r.lnDa, `${w} : la vue LN`).toBe(true);   // « Woche » ouvre le Wochenplan (Disposition) : hors LN, sans bloc-titre non plus
        expect(r.kopf, `${w} : bloc-titre rendu sous la carte de prod`).toEqual([]);
      }
    }, 300000);
  }

  it("⑧ Archiv › Postfach, 1280 : mêmes boutons qu'hier, visibles la première action active et la Zuordnung, puces essentielles, sans cadre double", async () => {
    const { ctx, page } = await ln(1280, false, ["^Archiv"]);
    await page.waitForSelector(".lnp-zeile", { timeout: 60000 });
    // la liste arrive par morceaux : on lit quand le nombre de cartes n'a plus bougé depuis 2 s (sous charge, la 8e venait après)
    await page.waitForFunction(() => { const n = document.querySelectorAll(".lnp-zeile").length, w = window;
      if (w.__m13n !== n) { w.__m13n = n; w.__m13t = Date.now(); return false; } return Date.now() - w.__m13t > 2000; }, null, { timeout: 60000, polling: 250 });
    const r = await page.evaluate(() => {
      const BILD = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}]/gu;
      const lab = (b) => b.textContent.replace(BILD, "").replace(/\s+/g, " ").trim();
      const knopf = (b) => `${b.getAttribute("data-anker") || ""} | ${lab(b)} | ${b.disabled ? "aus" : "an"} | ${b.getAttribute("title") || ""}`;
      const lnp = document.querySelector(".lnp"), ls = getComputedStyle(lnp);
      return {
        rahmen: [ls.borderTopWidth, ls.backgroundColor],
        karten: [...document.querySelectorAll(".lnp-zeile")].map((z) => {
          const akt = z.querySelector(".lnp-akt");
          const kern = z.querySelector(".lnp-kern");
          return {
            titel: lab(z.querySelector(".lnp-titel")),
            akt: [...akt.querySelectorAll("button")].map(knopf),
            sonst: [...z.querySelectorAll("button")].filter((b) => !akt.contains(b)).map(knopf),
            sichtbar: [...akt.querySelectorAll("button")].filter((b) => b.checkVisibility()).map(knopf),   // checkVisibility : le contenu d'un <details> fermé n'est pas visible
            kern: kern ? [...kern.querySelectorAll(".wchip")].filter((c) => c.getClientRects().length).length : -1,
            emoji: /[🦺👷🗂✍]/u.test(z.textContent),
            prio: [...z.querySelectorAll("[data-anker='ln-postfach.prio']")].map((b) => b.checkVisibility()),   // revue train 17 : la tâche ouverte reste visible, hors de « Details »
          };
        }),
      };
    });
    await ctx.close();
    expect(r.karten.some((k) => k.prio.length), "le monde komm a une carte avec une tâche ouverte").toBe(true);
    if (process.env.M13_ZEUGE_SCHREIBEN) { writeFileSync(process.env.M13_ZEUGE_SCHREIBEN, JSON.stringify(r.karten.map(({ titel, akt, sonst }) => ({ titel, akt, sonst })), null, 1)); return; }
    const basis = JSON.parse(readFileSync(path.join(WURZEL, "src/__tests__/m13-ln-format-1204/fixtures/postfach-06114eb323.json"), "utf8"));
    expect(r.karten.map((k) => k.titel), "mêmes cartes, même ordre").toEqual(basis.map((k) => k.titel));
    expect(r.rahmen[0], "pas de carte dans la carte : .lnp sans bordure").toBe("0px");
    r.karten.forEach((k, i) => {
      const b = basis[i], erst = b.akt.find((x) => / \| an \| /.test(x));
      // HOTFIX Zuordnung (M3 16:48Z) : la Zuordnung n'est jamais derrière « … » — visible juste après la première action active
      const zu = b.akt.filter((x) => x !== erst && x.startsWith("ln-postfach.zuordnen |"));
      const soll = [...(erst ? [erst] : []), ...zu, ...b.akt.filter((x) => x !== erst && !zu.includes(x))];
      expect(k.akt, `${k.titel} : la première action active d'abord, puis la Zuordnung, les autres dans leur ordre`).toEqual(soll);
      expect(k.sonst, `${k.titel} : les autres boutons de la carte`).toEqual(b.sonst);
      expect(k.sichtbar, `${k.titel} : visibles = la première action active et la Zuordnung`).toEqual([...(erst ? [erst] : []), ...zu]);
      expect(k.kern, `${k.titel} : une rangée de puces essentielles`).toBeGreaterThan(0);
      expect(k.kern).toBeLessThanOrEqual(3);
      expect(k.emoji, `${k.titel} : emoji de source`).toBe(false);
      expect(k.prio.every(Boolean), `${k.titel} : « Priorität ändern » visible sans déplier « Details »`).toBe(true);
    });
  }, 300000);

  it("⑨ titres, tuiles et compteurs, 1280 sombre : icônes au trait, casse normale, compteurs neutres", async () => {
    const SCHIRME = [["^Zu prüfen"], ["^Fehlend"], ["^Abrechnung", "^RE setzen"], ["^Abrechnung", "^Rechnungen"], ["^Archiv"]];
    const { ctx, page } = await ln(1280, true, []);
    await page.waitForSelector(".ln-mgmt", { timeout: 60000 });
    const funde = [];
    for (const wege of SCHIRME) {
      for (const re of wege) {
        await page.waitForFunction((q) => [...document.querySelectorAll("button,[role=tab]")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
        await page.evaluate((q) => [...document.querySelectorAll("button,[role=tab]")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
        await page.waitForTimeout(1200);
      }
      funde.push([wege.join(" › "), await page.evaluate(() => {
        const m = document.querySelector(".ln-mgmt"), sicht = (e) => e.getClientRects().length > 0;
        const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
        return {
          kacheln: [...m.querySelectorAll(".sec-n")].filter(sicht).filter((n) => !n.querySelector("svg") || n.textContent.trim()).map((n) => n.textContent.trim() || "(vide)"),
          gross: [...m.querySelectorAll(".sec-t")].filter(sicht).map((t) => t.textContent.trim()).filter((t) => /[A-ZÄÖÜ]{2}/.test(t) && t === t.toUpperCase()),
          rot: [...m.querySelectorAll(".seg2 .seg-badge")].filter(sicht).filter((b) => { const [r, g, bl] = rgb(getComputedStyle(b).backgroundColor); return r > 110 && r > g * 1.6 && r > bl * 1.6; }).map((b) => b.textContent.trim()),
        };
      })]);
    }
    await ctx.close();
    for (const [w, r] of funde) {
      expect(r.kacheln, `${w} : tuile de titre en nombre ou en texte`).toEqual([]);
      expect(r.gross, `${w} : titre en MAJUSCULES`).toEqual([]);
      expect(r.rot, `${w} : compteur rouge`).toEqual([]);
    }
  }, 300000);

  // ⑩ (M10 C, V-C2-6) : « au plus deux graisses par carte », mesuré carte par carte sur les 6 écrans LN, 1280 clair, clés de PROD.
  //    Carte = le bloc le plus extérieur parmi les sélecteurs ci-dessous ; graisse = font-weight calculé de chaque élément visible
  //    qui porte du texte en propre. Rouge sur 6e93260ea5 : Rechnungen, les 8 lignes « Ohne Rechnung im Register » (.drow : 400 · 600 · 800).
  it("⑩ six écrans LN, 1280 : au plus deux graisses par carte", async () => {
    const SCHIRME = [["^Zu prüfen"], ["^Fehlend"], ["^Abrechnung", "^RE setzen"], ["^Abrechnung", "^Rechnungen"], ["^Abrechnung", "^Tankbelege"], ["^Archiv"]];
    const { ctx, page } = await ln(1280, false, []);
    await page.waitForSelector(".ln-mgmt", { timeout: 60000 });
    const funde = [];
    for (const wege of SCHIRME) {
      for (const re of wege) {
        await page.waitForFunction((q) => [...document.querySelectorAll("button,[role=tab]")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
        await page.evaluate((q) => [...document.querySelectorAll("button,[role=tab]")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
        await page.waitForTimeout(1200);
      }
      funde.push([wege.join(" › "), await page.evaluate(() => {
        const KARTE = ".ln-card:not(.mod-bereich),.ln-struktur-box,.ln-struktur-zeile,.lnp-zeile,.kf-item,.ln-done,.ln-panel,.rg-g,.okrow,.drow";
        const m = document.querySelector(".ln-mgmt");
        const karten = [...m.querySelectorAll(KARTE)].filter((k) => k.checkVisibility() && !k.parentElement.closest(KARTE));
        return { n: karten.length, zuviel: karten.map((k) => {
          const g = new Set([k, ...k.querySelectorAll("*")].filter((e) => e.checkVisibility()
            && [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim())).map((e) => getComputedStyle(e).fontWeight));
          return g.size > 2 ? `${k.textContent.replace(/\s+/g, " ").trim().slice(0, 30)} : ${[...g].sort().join(" · ")}` : "";
        }).filter(Boolean) };
      })]);
    }
    await ctx.close();
    for (const [w, r] of funde) {
      expect(r.n, `${w} : des cartes mesurées`).toBeGreaterThan(0);
      expect(r.zuviel, `${w} : plus de deux graisses dans une carte`).toEqual([]);
    }
  }, 300000);

  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
