// ============================================================
//  M11 · PROJEKT-FORMAT-1204 (hotfix 04.12, « tableaux très très mal formatés ») — MESURÉ dans Chromium : le VRAI
//  écran Projekte › détail d'un projet, sous la VRAIE feuille, données INVENTÉES (scène browser/projekt-format.jsx,
//  jeu T51), aucun réseau. 390 et 1280 px, clair ET sombre.
//   ① SOLL : les cases d'une même fonction ont les MÊMES bornes (gauche/droite) sur Soll, Preis et Ist ; l'en-tête est
//      centré au-dessus ; toutes les cases à 44 px ; les libellés de ligne tiennent sur UNE ligne ; aucun « — » ni « · »
//      en filigrane ; la ligne de champs (Budget … bis) a une seule hauteur ; à 390, une carte par fonction.
//   ② NACHTRÄGE : le registre n'a aucun défilement horizontal, aucun en-tête coupé, les chiffres à droite ; les filtres
//      sont au-dessus du détail ; un projet sans Nachtrag montre UN seul état vide, sans en-têtes nus.
//   ③ LISTE : Baustellen-Register (lignes compactes, chevron, recherche pleine largeur, 2 graisses) ; Preiskatalog
//      (titre et champ alignés, colonnes centrées) ; partout : aucun débordement horizontal de la page.
//  Captures : M11_CAPTURES=<dossier> (sinon aucune image écrite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-format.html";
const JETZT = new Date("2026-12-04T11:00:00+01:00");
const BILDER = process.env.M11_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const TITEL = { "p-t51": "Maßnahme T51 (erfunden)", "p-leer": "Projekt ohne Nachträge (erfunden)" };

const projektOeffnen = async (page, p) => {
  await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: TITEL[p] }).filter({ visible: true }).first().click();
  await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 });
};
const reiter = async (page, label) => { await page.locator("[data-pj-zentrale] button", { hasText: label }).filter({ visible: true }).first().click(); await page.waitForTimeout(250); };

async function szene(p, breite, dunkel, messen, schritte = projektOeffnen) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(`${basis}${SEITE}?p=${p}&dark=${dunkel ? 1 : 0}`);
  await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
  await schritte(page, p);
  await page.waitForTimeout(300);
  const m = await page.evaluate(messen);
  if (BILDER && schritte === projektOeffnen) {
    const name = `m11-format-${p}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    for (const [teil, anker] of [["soll", "projekte.soll"], ["nachtraege", "projekte.nachtraege"]])
      await page.locator(`[data-anker="${anker}"]`).locator("xpath=ancestor::section[1]").screenshot({ path: path.join(BILDER, `${name}-${teil}.png`) });
  }
  await page.close();
  return { ...m, fehler };
}

const sollMessen = () => {
  const r = (e) => e.getBoundingClientRect();
  const spalten = [...document.querySelectorAll(".pj-sm .pj-sm-spalte[data-fn]")];
  const zeilen = ["soll", "preis", "ist"];
  const abw = [];
  const hoehen = [];
  let kopfMitte = 0;
  for (const s of spalten) {
    const boxen = zeilen.map((z) => r(s.querySelector(`[data-zeile=${z}] input`)));
    for (const b of boxen) { abw.push(Math.abs(b.left - boxen[0].left), Math.abs(b.right - boxen[0].right)); hoehen.push(Math.round(b.height)); }
    const k = r(s.querySelector(".pj-sm-kopf"));
    kopfMitte = Math.max(kopfMitte, Math.abs((k.left + k.right) / 2 - (boxen[0].left + boxen[0].right) / 2));
  }
  const legende = document.querySelector(".pj-sm-legende");
  const sichtbar = legende && getComputedStyle(legende).display !== "none";
  const lblZeilen = sichtbar ? [...legende.querySelectorAll(".pj-sm-lbl")].map((l) => { const tops = []; const tw = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const x of rg.getClientRects()) tops.push(Math.round(x.top)); } return new Set(tops).size; }) : [];   // 04.12 (M11) : le ✎ devient l'icône « stift » (SVG) — on compte les lignes du TEXTE, pas le haut de l'icône
  // la ligne d'une fonction (desktop) : les trois cases d'une RANGÉE ont le même haut d'une fonction à l'autre
  const rangHaut = zeilen.map((z) => new Set(spalten.map((s) => Math.round(r(s.querySelector(`[data-zeile=${z}] input`)).top))).size);
  const platzhalter = [...document.querySelectorAll(".pj-sm input")].map((i) => i.placeholder).filter((x) => x === "—" || x === "·");
  const felder = [...document.querySelectorAll(".pj-soll-felder .inp, .pj-soll-felder .datum-feld")].filter((e) => !e.closest(".datum-feld") || e.classList.contains("datum-feld")).map((e) => Math.round(r(e).height));
  const pjsm = document.querySelector(".pj-sm");
  const sec = document.querySelector('[data-anker="projekte.soll"]').closest("section");
  return {
    spalten: spalten.length, abw: Math.max(0, ...abw), hoehen: [...new Set(hoehen)], kopfMitte, lblZeilen, rangHaut, platzhalter,
    felder: [...new Set(felder)], legende: sichtbar,
    ueberlauf: Math.max(pjsm.scrollWidth - pjsm.clientWidth, sec.scrollWidth - sec.clientWidth),
    seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

const ntMessen = () => {
  const sec = document.querySelector('[data-anker="projekte.nachtraege"]').closest("section");
  const reg = sec.querySelector("[data-tracker=register]");
  const breit = (e) => e.scrollWidth - e.clientWidth;
  const res = { reg: !!reg, hints: [...sec.querySelectorAll(".hint")].map((h) => h.textContent.trim().slice(0, 40)),
    nackteKoepfe: [...sec.querySelectorAll("table")].filter((t) => t.querySelector("thead") && !t.querySelector("tbody tr")).length,
    seite: document.documentElement.scrollWidth - document.documentElement.clientWidth, ueberlauf: breit(sec) };
  if (!reg) return res;
  res.wraps = Math.max(...[...reg.querySelectorAll(".tbl-wrap")].map(breit));
  res.gewichte = [...new Set([...reg.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().height > 0
    && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight))];
  const sichtbarTh = [...reg.querySelectorAll("thead th")].filter((t) => t.getBoundingClientRect().width > 0);
  res.gekappt = sichtbarTh.filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.textContent);
  const ue = reg.querySelector("[data-tracker=uebersicht]");
  const ueTabelle = getComputedStyle(ue.querySelector("thead")).display !== "none";
  res.ueRechts = ueTabelle ? [...ue.querySelectorAll("tbody td:not(:first-child)")].every((td) => getComputedStyle(td).textAlign === "right") : null;
  const zt = reg.querySelector("[data-tracker=zeilen]");
  res.zeilenTabelle = getComputedStyle(zt.querySelector("thead")).display !== "none";
  res.zeilenRechts = res.zeilenTabelle ? [5, 6, 7, 10, 12].every((n) => [...zt.querySelectorAll(`tbody td:nth-child(${n})`)].every((td) => getComputedStyle(td).textAlign === "right")) : null;
  res.karteEtikett = !res.zeilenTabelle ? getComputedStyle(zt.querySelector("tbody td:nth-child(2)"), "::before").content : null;
  const filter = reg.querySelector(".pj-reg-filter").getBoundingClientRect(), detail = zt.getBoundingClientRect(), ueb = ue.getBoundingClientRect();
  res.filterOrt = filter.top > ueb.bottom && filter.bottom <= detail.top + 1;
  res.filterHoehen = [...new Set([...reg.querySelectorAll(".pj-reg-filter .inp")].map((e) => Math.round(e.getBoundingClientRect().height)))];
  const cb = reg.querySelector(".pj-reg-check input").getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(reg.querySelector(".pj-reg-check")); const tx = [...rg.getClientRects()].filter((x) => x.width > 20)[0];
  res.checkZeile = !!tx && Math.abs((cb.top + cb.bottom) / 2 - (tx.top + tx.bottom) / 2) <= 4;
  return res;
};

// les graisses VISIBLES d'une carte (texte direct de chaque élément)
const GRAISSES = `(karte) => [...new Set([...karte.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().height > 0
  && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight))]`;
const listeMessen = new Function(`
  const graisses = ${GRAISSES};
  const rg = document.querySelector(".pj-rg"), kat = document.querySelector(".pj-kat");
  const res = { seite: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  if (rg && rg.getBoundingClientRect().height > 0) {
    const koepfe = [...rg.querySelectorAll(".pj-rg-kopf")];
    const chev = rg.querySelector(".pj-rg-chev").getBoundingClientRect();
    const suche = rg.querySelector(".pj-rg-suche .inp").getBoundingClientRect(), liste = rg.querySelector(".pj-rg-liste").getBoundingClientRect();
    const zu = koepfe.filter((k) => k.getAttribute("aria-expanded") === "false").map((k) => k.closest(".pj-rg-gruppe").getBoundingClientRect().height);
    res.rg = { gruppen: koepfe.length, hoeheMax: Math.max(...zu), chev: Math.round(chev.width), suche: Math.round(suche.width), liste: Math.round(liste.width),
      gewichte: graisses(rg), zahlFarbe: getComputedStyle(rg.querySelector(".pj-rg-zahl")).color, nameFarbe: getComputedStyle(rg.querySelector(".pj-rg-name")).color,
      ueberlauf: Math.max(0, ...[...rg.querySelectorAll(".table-scroll")].map((e) => e.scrollWidth - e.clientWidth)) };
  }
  if (kat && kat.getBoundingClientRect().height > 0) {
    const titel = kat.querySelector(".kf-item-h").getBoundingClientRect(), feld = kat.querySelector(".pj-kat-kunde").getBoundingClientRect();
    const spalten = [...kat.querySelectorAll(".pj-sm-spalte[data-fn]")];
    const abw = spalten.map((sp) => { const k = sp.querySelector(".pj-sm-kopf").getBoundingClientRect(), i = sp.querySelector("input").getBoundingClientRect(); return Math.abs((k.left + k.right) / 2 - (i.left + i.right) / 2); });
    res.kat = { linksAbw: Math.abs(titel.left - feld.left), feldUnterTitel: feld.top >= titel.bottom - 1, spalten: spalten.length,
      legende: getComputedStyle(kat.querySelector(".pj-sm-legende")).display !== "none", kopfMitte: Math.max(0, ...abw),
      hoehen: [...new Set(spalten.map((sp) => Math.round(sp.querySelector("input").getBoundingClientRect().height)))], gewichte: graisses(kat),
      ueberlauf: kat.scrollWidth - kat.clientWidth };
  }
  return res;`);
const registerZeigen = async (page) => {
  await reiter(page, "Baustellen-Register");
  await page.locator('.pj-rg-kopf', { hasText: "Kunde FW (erfunden)" }).first().click();
};
const katalogZeigen = async (page) => {
  await reiter(page, "Preiskatalog");
  await page.locator(".pj-kat-kunde input").fill("Kunde X (erfunden)");
};

for (const dunkel of [false, true]) {
  const th = dunkel ? "sombre" : "clair";
  describe(`③ LISTE (${th})`, () => {
    for (const breite of [1280, 390]) {
      it(`${breite} : Baustellen-Register compact — lignes ≤ 52 px, chevron lisible, recherche pleine largeur, 2 graisses, compteurs discrets`, async () => {
        const m = await szene("p-t51", breite, dunkel, listeMessen, registerZeigen);
        expect(m.fehler).toEqual([]);
        expect(m.rg.gruppen).toBeGreaterThanOrEqual(5);
        expect(m.rg.hoeheMax, "une ligne de groupe repliée : hauteur normale (avant : ~60-75 px)").toBeLessThanOrEqual(breite === 390 ? 64 : 52);
        expect(m.rg.chev, "le chevron a une taille normale").toBeGreaterThanOrEqual(7);
        expect(m.rg.suche, "la recherche en pleine largeur").toBe(m.rg.liste);
        expect(m.rg.gewichte.length, `au plus 2 graisses : ${m.rg.gewichte}`).toBeLessThanOrEqual(2);
        expect(m.rg.zahlFarbe, "les compteurs en couleur discrète, pas celle du nom").not.toBe(m.rg.nameFarbe);
        expect(m.rg.ueberlauf, "le détail d'un Kunde ne défile pas").toBeLessThanOrEqual(0);
        expect(m.seite).toBeLessThanOrEqual(0);
      }, 120000);
      it(`${breite} : Preiskatalog — titre et champ alignés, colonnes centrées, 44 px, 2 graisses`, async () => {
        const m = await szene("p-t51", breite, dunkel, listeMessen, katalogZeigen);
        expect(m.fehler).toEqual([]);
        expect(m.kat.linksAbw, "le champ Kunde aligné sur le titre").toBeLessThanOrEqual(1);
        expect(m.kat.feldUnterTitel).toBe(true);
        expect(m.kat.spalten).toBeGreaterThanOrEqual(10);
        if (breite === 1280) { expect(m.kat.legende).toBe(true); expect(m.kat.kopfMitte, "en-tête centré au-dessus de sa case").toBeLessThanOrEqual(1); }
        expect(m.kat.hoehen).toEqual([44]);
        expect(m.kat.gewichte.length, `au plus 2 graisses : ${m.kat.gewichte}`).toBeLessThanOrEqual(2);
        expect(m.kat.ueberlauf).toBeLessThanOrEqual(0);
        expect(m.seite).toBeLessThanOrEqual(0);
      }, 120000);
    }
  });
}

for (const dunkel of [false, true]) {
  const th = dunkel ? "sombre" : "clair";
  describe(`① SOLL (${th})`, () => {
    it("1280 : colonnes alignées entre Soll / Preis / Ist, en-tête centré, 44 px, libellés sur une ligne, pas de défilement", async () => {
      const m = await szene("p-t51", 1280, dunkel, sollMessen);
      expect(m.fehler).toEqual([]);
      expect(m.spalten).toBeGreaterThanOrEqual(10);
      expect(m.legende, "1280 : la grille en colonnes, avec sa légende").toBe(true);
      expect(m.abw, "bornes gauche/droite des cases d'une fonction identiques sur les 3 lignes").toBeLessThanOrEqual(0.5);
      expect(m.rangHaut, "chaque ligne (Soll, Preis, Ist) au même haut d'une fonction à l'autre").toEqual([1, 1, 1]);
      expect(m.kopfMitte, "en-tête centré au-dessus de sa colonne").toBeLessThanOrEqual(1);
      expect(m.hoehen).toEqual([44]);
      expect(m.lblZeilen, "« Soll (h) », « Preis €/h », « Ist (h) » + icône sur une ligne").toEqual([1, 1, 1]);
      expect(m.platzhalter, "aucun « — » ni « · » en filigrane").toEqual([]);
      expect(m.felder, "Budget, Personal, Anforderungen, von, bis : une seule hauteur").toEqual([44]);
      expect(m.ueberlauf, "aucun défilement horizontal dans le bloc").toBeLessThanOrEqual(0);
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
    it("390 : une carte par fonction, ses trois cases alignées, aucun débordement", async () => {
      const m = await szene("p-t51", 390, dunkel, sollMessen);
      expect(m.fehler).toEqual([]);
      expect(m.legende, "390 : la légende cède la place aux étiquettes des cartes").toBe(false);
      expect(m.abw).toBeLessThanOrEqual(0.5);
      expect(m.hoehen).toEqual([44]);
      expect(m.platzhalter).toEqual([]);
      expect(m.felder).toEqual([44]);
      expect(m.ueberlauf).toBeLessThanOrEqual(0);
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
  });

  describe(`② NACHTRÄGE (${th})`, () => {
    for (const breite of [1280, 390]) {
      it(`${breite} : registre sans défilement horizontal ni en-tête coupé, chiffres à droite, filtres au-dessus du détail`, async () => {
        const m = await szene("p-t51", breite, dunkel, ntMessen);
        expect(m.fehler).toEqual([]);
        expect(m.reg).toBe(true);
        expect(m.wraps, "aucun défilement horizontal dans le registre").toBeLessThanOrEqual(0);
        expect(m.gekappt, "aucun en-tête coupé").toEqual([]);
        expect(m.nackteKoepfe, "aucune table réduite à son en-tête").toBe(0);
        if (breite === 1280) expect(m.ueRechts, "Übersicht je Los : chiffres à droite").toBe(true);
        if (m.zeilenTabelle) expect(m.zeilenRechts, "détail : chiffres à droite").toBe(true);
        else expect(m.karteEtikett, "détail en cartes : chaque valeur porte son étiquette").toBe('"NT-Nr."');
        expect(m.filterOrt, "les filtres entre la synthèse et le détail, collés au détail").toBe(true);
        expect(m.filterHoehen).toEqual([44]);
        expect(m.checkZeile, "la case « stornierte zeigen » sur la ligne de son libellé").toBe(true);
        expect(m.gewichte.length, `registre : au plus 2 graisses (${m.gewichte})`).toBeLessThanOrEqual(2);
        expect(m.ueberlauf).toBeLessThanOrEqual(0);
        expect(m.seite).toBeLessThanOrEqual(0);
      }, 120000);
    }
    it("projet sans Nachtrag : UN seul état vide, pas de registre, pas d'en-têtes nus", async () => {
      const m = await szene("p-leer", 1280, dunkel, ntMessen);
      expect(m.fehler).toEqual([]);
      expect(m.reg).toBe(false);
      expect(m.nackteKoepfe).toBe(0);
      expect(m.hints).toEqual(["Noch keiner erfasst."]);
    }, 120000);
  });
}
