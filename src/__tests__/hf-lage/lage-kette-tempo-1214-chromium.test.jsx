// ============================================================
//  HF-TEXTE 14.12.2026 (hotfix:texte_1214, demande de la propriétaire) — LEITSTAND › LAGE, deux cartes.
//  Captures de la propriétaire (clair, ~1440) :
//   A) « Kette der Stunde » : les fonctions coupées par « … » ; le nom du projet plus gros que le titre de section ;
//      LN-Schritte étiré à la hauteur du Soll (un grand vide).
//   B) « Tempo des Regelkreises » : « 1784,7 Std. » à côté de « … Tage » ; gros chiffres dorés ; titre flottant hors carte.
//  Le banc, dans Chromium : les VRAIS composants rendus côté serveur (LeitstandPremiumAnsicht, KetteResteKarte avec la
//  lecture de la StundenKette donnée, TotzeitKlar), leurs propres feuilles, la feuille de la maison ; clé AN,
//  390 / 1440 / 1920, clair et sombre :
//   ① aucun libellé de fonction ni de projet tronqué (ni « … », ni débord), la valeur collée au bord droit de sa ligne ;
//   ② titre de section (« Soll je Projekt und Funktion », « LN-Schritte ») plus grand que le nom du projet ;
import { readFileSync } from "node:fs";
//   ③ aucun bloc de la carte étiré au-delà de son contenu ;
//   ④ une seule unité par ligne d'attente (« 74 Tage », jamais « 1784,7 Std. » à côté de « Tage ») ;
//   ⑤ chiffres de Totzeit et du Beobachter à la taille de valeur du kit (--tbd-t-md), en encre ; l'alerte reste au
//      « über Grenze » ;
//   ⑥ « Tempo des Regelkreises » est une carte alignée sur les autres sections de la Lage (mêmes bords, cadre, fond) ;
//   ⑦ la page ne défile pas en largeur ;
//   ⑧ consigne « des mots compréhensibles dans les tuiles » : ni Glied, Totzeit, Lücke, Regelkreis, Engpass, Quelle, Soll,
//      Median, Beobachter, Lohn, ni « Std. » ; sigles de fonction nommés ; arrondis lisibles (« 74 Tage », pas « 74,4 »).
//  Clé AUS : le HTML d'hier, octet pour octet (absente = « aus » ; et = la base ccb6a8debb, vérifié) ; « 1784,7 Std. » comme
//  hier ; libellés en « … ».
//  Lignes complétées, aucune ajoutée (KetteResteKarte 164, PremiumReste 255, TotzeitKlar 55) ; ni px (sauf 1px).
//  DONNÉES INVENTÉES (hotfix-kette-1213.welt.js, hotfix-regler-1213.welt.js, projet « erfunden »), aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

vi.setConfig({ testTimeout: 120000 });
const ZR = "../../modules/zwillingRegler";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
  "concept:leitstand_kette_reste_1214": "an", "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
};
const HF = "hotfix:texte_1214";
const TZ = [
  { key: "durchfuehrung", label: "Schicht → Durchführung festgestellt", grenzeH: 24, gemessen: false, n: 0, medianH: null, p90H: null, wartend: 6, aeltesteWartendH: 1784.7, beobachter: true },
  { key: "ln", label: "Schicht → Leistungsnachweis eingegangen", grenzeH: 72, gemessen: true, n: 5, medianH: 1.7, p90H: 3, wartend: 12, aeltesteWartendH: 1908, beobachter: true },
  { key: "ruecklauf", label: "Leistungsnachweis → geprüft", grenzeH: 24, gemessen: true, n: 4, medianH: 5.25, p90H: 11, wartend: 0, aeltesteWartendH: null, beobachter: false },
];

/** Rend la Lage (vraie vue), y met la vraie carte « Kette der Stunde » lue et les vraies lignes Totzeit du cas relu. */
async function lageRendern(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const KW = await import(`${ZR}/__tests__/hotfix-kette-1213.welt.js`);
  const RW = await import(`${ZR}/__tests__/hotfix-regler-1213.welt.js`);
  const { LeitstandPremiumAnsicht } = await import(`${ZR}/leitstandPremium/LeitstandPremium.jsx`);
  const { leitstandRechnen } = await import(`${ZR}/leitstandPremium/modell.js`);
  const { default: Karte } = await import(`${ZR}/ketteReste1214/KetteResteKarte.jsx`);
  const { TotzeitKlar } = await import(`${ZR}/leitstandPremium/TotzeitKlar.jsx`);
  const daten = RW.leitstand(KW.HEUTE);
  const jetzt = new Date(KW.JETZT);
  const lage = r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt, darf: true, porten: { autonomieMelden: () => {} } }));
  const woche = await import("../../lib/woche.js");   // la Lage d'abord (sa Totzeit lit la Durchführung du jour), puis la mesure de la StundenKette
  woche.setBestaetigungsTor(KW.bestaetigungsTor()); woche.setDurchfuehrung({});
  const PA = { id: "pa", titel: "Projekt Nordkopf (erfunden)", baustellen: [KW.BAUSTELLEN.A], zeitraum: { von: "2026-11-30", bis: "2026-12-11" }, nachtragModell: true, sollStunden: {},
    lose: [{ positionen: [
      { nr: "01.01.0010", einheit: "h", mengeLV: 260, preis: 50, kurztext: "Sicherungsposten Gleisbau Tag und Nacht (erfunden)" },
      { nr: "01.02.0010", einheit: "h", mengeLV: 180, preis: 55, kurztext: "Sicherungspersonal für Bahnübergänge und Weichen (erfunden)" },
    ] }] };
  const sk = { weeks: KW.wochen(), lnState: KW.lnState(), soll: null, stand: KW.JETZT, ...KW.erfasst(), zukunft: KW.zukunft(), projekte: [PA], lnStufen: { sids: {}, dokumente: 4, stand: "2026-12-13T07:00:00.000Z" } };
  const rr = leitstandRechnen(daten, [], KW.HEUTE, "woche");
  const kette = r(h(Karte, { daten, faelle: KW.faelle(), heute: KW.HEUTE, jetzt, kette: rr.kette, soll: rr.soll, sk }));
  const zeilen = TZ.map((t) => r(h(TotzeitKlar, { t }))).join("");
  const a = lage.indexOf('<section class="zpl-karte zkr4"');
  const e = lage.indexOf("</section>", a) + "</section>".length;
  let html = a >= 0 ? lage.slice(0, a) + kette + lage.slice(e) : lage;
  html = html.replace(/(<ul class="zcp-tz"[^>]*>)[\s\S]*?(<\/ul>)/, `$1${zeilen}$2`);
  vi.unstubAllGlobals();
  return { html, lage, kette, zeilen };
}

const MASSE = readFileSync(new URL("../../../public/fonts/josan-1.css", import.meta.url), "utf8");   // --jo-… : index.html lädt sie vor allem anderen
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
let c;
const RENDER = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  RENDER.an = await lageRendern({ ...BASIS, [HF]: "an" });
  RENDER.aus = await lageRendern(BASIS);
  RENDER.ausWort = await lageRendern({ ...BASIS, [HF]: "aus" });
}, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k, html) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 1000 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"${k.hf ? ' data-hf-texte-1214=""' : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${MASSE}\n${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${html}</div></main></div></body></html>`);
  page.fehler = fehler;
  return page;
}

const MESSEN = () => {
  const zpl = document.querySelector(".zpl");
  const probe = (decl) => { const d = document.createElement("div"); d.setAttribute("style", decl); d.textContent = "x"; zpl.appendChild(d); const s = getComputedStyle(d); const o = { fs: parseFloat(s.fontSize), farbe: s.color }; d.remove(); return o; };
  const fs = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
  const K = document.querySelector('[data-anker="zwilling.leitstand.kette-reste"]');
  const T = document.querySelector('[data-anker="zwilling.kette.reste"]');
  const labels = [...K.querySelectorAll(".kvl-kopf>span, .kvl-posten li>span")].map((s) => {
    const li = s.parentElement, b = li.querySelector(":scope>b");
    const st = getComputedStyle(s);
    return { text: s.textContent, ellipse: st.textOverflow === "ellipsis" && st.whiteSpace === "nowrap", ueber: s.scrollWidth - s.clientWidth,
      bRechts: b ? li.getBoundingClientRect().right - b.getBoundingClientRect().right : null,
      bLinks: b ? b.getBoundingClientRect().left - li.getBoundingClientRect().left : null, bUnter: b ? b.getBoundingClientRect().top - s.getBoundingClientRect().bottom : null };
  });
  const bloecke = [...K.querySelectorAll(".zkr4-block")].map((b) => {
    const st = getComputedStyle(b), last = b.lastElementChild;
    return { anker: b.getAttribute("data-anker"), h: b.getBoundingClientRect().height,
      leer: b.getBoundingClientRect().bottom - (last ? last.getBoundingClientRect().bottom : 0) - parseFloat(st.paddingBottom) - parseFloat(st.borderBottomWidth) };
  });
  const tz = [...T.querySelectorAll("li[data-totzeit]")].map((li) => {
    const strong = li.querySelector("strong"), em = li.querySelector("em");
    const t = `${strong ? strong.textContent : ""} ${li.querySelector("small") ? li.querySelector("small").textContent : ""}`;
    return { key: li.getAttribute("data-totzeit"), wert: strong ? strong.textContent : null, einheiten: [...new Set([...t.matchAll(/\d (Std\.|Stunden|Stunde|Tage|Tag)(?![\p{L}])/gu)].map((m) => (m[1].startsWith("St") ? "Std." : "Tage")))],
      fs: fs(strong), farbe: strong ? getComputedStyle(strong).color : null, emFarbe: em ? getComputedStyle(em).color : null, ueber: li.hasAttribute("data-beobachter") };
  });
  const bo = [...T.querySelectorAll(".zbo li strong")].map((s) => ({ fs: fs(s), farbe: getComputedStyle(s).color, leer: s.hasAttribute("data-leer") }));
  const ref = K.getBoundingClientRect(), tr = T.getBoundingClientRect();
  const ks = getComputedStyle(K), ts = getComputedStyle(T);
  return {
    md: probe("font-size:var(--tbd-t-md)").fs, ink: probe("color:var(--tbd-ink)").farbe, warn: probe("color:var(--tbd-warn)").farbe,
    labels, bloecke, tz, bo,
    fsSektion: fs(K.querySelector(".kvl h4")), fsLn: fs(K.querySelector('[data-anker="zwilling.leitstand.ln-schritte"] h4')), fsProjekt: fs(K.querySelector(".kvl-kopf>span")),
    karte: { l: ref.left, r: ref.right, rad: ks.borderTopLeftRadius, bg: ks.backgroundColor, pad: ks.paddingLeft, rand: ks.borderTopWidth },
    tempo: { l: tr.left, r: tr.right, rad: ts.borderTopLeftRadius, bg: ts.backgroundColor, pad: ts.paddingLeft, rand: ts.borderTopWidth, titelInnen: T.querySelector(":scope>h3").getBoundingClientRect().left - tr.left },
    doc: [document.documentElement.scrollWidth, window.innerWidth],
    textKette: K.innerText, textTempo: T.querySelector(":scope>h3").innerText + "\n" + [...T.children].filter((x) => x.tagName !== "STYLE" && x.tagName !== "H3").map((x) => x.innerText).join("\n"),
  };
};

describe("Leitstand › Lage · Kette der Stunde et Tempo des Regelkreises (hotfix:texte_1214)", () => {
  it("clé AUS : le HTML d'hier, octet pour octet ; aucune feuille neuve ; la ligne d'hier « 1784,7 Std. »", () => {
    expect(RENDER.ausWort.html).toBe(RENDER.aus.html);
    expect(RENDER.aus.html).not.toContain("data-hf-texte-1214");
    expect(RENDER.aus.zeilen).toContain("<strong data-wartet=\"\">1784,7 Std.</strong>");
    expect(RENDER.an.zeilen).toContain("<strong data-wartet=\"\">74 Tage</strong>");
    expect(RENDER.an.zeilen).toContain("Die älteste wartet schon 74 Tage — erlaubt: 1 Tag");
    expect(RENDER.an.zeilen).toContain("Wartezeit, bis eine Schicht als erledigt bestätigt ist");
  });
  it("une seule unité par ligne : Tage dès qu'une durée de la ligne atteint 48 Std.", async () => {
    vi.resetModules();
    const karte = { [HF]: "an" };
    (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
    (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
    const { totzeitKlartext } = await import(`${ZR}/leitstandPremium/TotzeitKlar.jsx`);
    const { einheitZeile } = await import(`${ZR}/leitstandPremium/lageHf1214.js`);
    expect(totzeitKlartext(TZ[0])).toEqual({ wert: "74 Tage", urteil: "Die älteste wartet schon 74 Tage — erlaubt: 1 Tag", ok: false, details: ["noch keine erledigt", "6 warten noch"] });
    expect(totzeitKlartext(TZ[2])).toEqual({ wert: "5,3 Stunden", urteil: "Im Rahmen — erlaubt: 24 Stunden", ok: true, details: ["üblich 5,3 Stunden · 9 von 10 nach höchstens 11 Stunden · 4 erledigt"] });
    expect(totzeitKlartext(TZ[1]).wert).toBe("80 Tage");
    expect(einheitZeile({ grenzeH: 24, gemessen: true, medianH: 10, p90H: 48 })).toBe("tage");
    expect(einheitZeile({ grenzeH: 24, gemessen: true, medianH: 10, p90H: 47.9 })).toBe("std");
    expect(einheitZeile({ grenzeH: 72 })).toBe("tage");
    expect(einheitZeile(null)).toBe("std");
  });
  for (const breite of [390, 1440, 1920]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel, hf: true }, RENDER.an.html);
      const m = await page.evaluate(MESSEN);
      const fehler = page.fehler.slice();
      await page.context().close();
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(fehler, wo).toEqual([]);
      expect(m.labels.some((l) => /^Pool 01\.02 /.test(l.text)), `${wo} : le pool à long libellé est là`).toBe(true);
      for (const l of m.labels) {
        expect(l.ellipse, `${wo} : ① « ${l.text} » jamais en « … »`).toBe(false);
        expect(l.ueber, `${wo} : ① « ${l.text} » ne déborde pas`).toBeLessThanOrEqual(1);
        if (l.bRechts == null) continue;
        if (breite > 640) { expect(Math.abs(l.bRechts), `${wo} : ① la valeur de « ${l.text} » au bord droit`).toBeLessThan(1); continue; }
        // téléphone (MA-TELEFON 24.12, langeTexte1223.js ⑰) : la valeur SOUS son nom, au même bord gauche, et entière dans la ligne
        expect(Math.abs(l.bLinks), `${wo} : ① la valeur de « ${l.text} » au bord gauche, comme son nom`).toBeLessThan(1);
        expect(l.bUnter, `${wo} : ① la valeur de « ${l.text} » sous son nom`).toBeGreaterThanOrEqual(0);
        expect(l.bRechts, `${wo} : ① la valeur de « ${l.text} » ne déborde pas`).toBeGreaterThanOrEqual(-1);
      }
      expect(m.fsSektion, `${wo} : ② section > projet`).toBeGreaterThan(m.fsProjekt);
      expect(m.fsLn, `${wo} : ② LN-Schritte au même rang que le Soll`).toBe(m.fsSektion);
      for (const b of m.bloecke) expect(b.leer, `${wo} : ③ bloc ${b.anker} pas étiré`).toBeLessThanOrEqual(1);
      expect(m.tz.map((t) => t.key)).toEqual(["durchfuehrung", "ln", "ruecklauf"]);
      for (const t of m.tz) {
        expect(t.einheiten.length, `${wo} : ④ une unité dans la ligne ${t.key} (${t.einheiten})`).toBeLessThanOrEqual(1);
        expect(t.fs, `${wo} : ⑤ chiffre ${t.key} à la taille de valeur du kit`).toBe(m.md);
        expect(t.farbe, `${wo} : ⑤ chiffre ${t.key} en encre`).toBe(m.ink);
        if (t.ueber) expect(t.emFarbe, `${wo} : ⑤ « über Grenze » garde l'alerte`).toBe(m.warn);
      }
      expect(m.tz[0].wert).toBe("74 Tage");
      for (const [wo2, text] of [["Kette", m.textKette], ["Tempo", m.textTempo]]) {
        expect(text, `${wo} : ⑧ ${wo2} sans jargon`).not.toMatch(/\b(Glied|Glieder|Totzeit|Lücke|Regelkreis(es)?|Engpass|Quelle|Soll|Median|Beobachter|Lohn|Std\.)(?![\p{L}])/u);
        expect(text, `${wo} : ⑧ ${wo2} sigles de fonction nommés`).not.toMatch(/\b\d{3} [A-ZÄÖÜ]{2,}\b/u);
        expect(text, `${wo} : ⑧ ${wo2} arrondis lisibles`).not.toMatch(/\b\d{2,}(\.\d{3})*,\d (Stunden|Tage)/u);
      }
      for (const s of m.bo.filter((x) => !x.leer)) { expect(s.fs, `${wo} : ⑤ Beobachter`).toBe(m.md); expect(s.farbe).toBe(m.ink); }
      expect(Math.abs(m.tempo.l - m.karte.l), `${wo} : ⑥ même bord gauche que les cartes`).toBeLessThan(1);
      expect(Math.abs(m.tempo.r - m.karte.r), `${wo} : ⑥ même bord droit`).toBeLessThan(1);
      expect([m.tempo.rad, m.tempo.bg, m.tempo.pad, m.tempo.rand], `${wo} : ⑥ cadre de carte`).toEqual([m.karte.rad, m.karte.bg, m.karte.pad, m.karte.rand]);
      // téléphone (25.12, Chef : « premium même au tél ») : la carte sans filet, coins de 16 ; au bureau le filet d'hier
      expect([m.karte.rad, m.karte.rand], `${wo} : ⑥ une seule sorte de carte`).toEqual(breite <= 640 ? ["16px", "0px"] : [m.tempo.rad, "1px"]);
      expect(m.tempo.titelInnen, `${wo} : ⑥ le titre dans la carte`).toBeGreaterThan(1);
      expect(m.doc[0], `${wo} : ⑦ pas de défilement en largeur`).toBeLessThanOrEqual(m.doc[1]);
    }, 120000);
  }
  it("clé AUS dans Chromium : les libellés d'hier en « … », la ligne d'hier", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: false }, RENDER.aus.html);
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.labels.some((l) => l.ellipse)).toBe(true);
    expect(m.tz[0].wert).toBe("1784,7 Std.");
    expect(m.textTempo).toContain("Tempo des Regelkreises");
  }, 120000);
  it("lignes complétées, aucune ajoutée ; imports avant tout « // » ; ni px (sauf 1px) dans la feuille neuve", () => {
    const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const n = (s) => (s.endsWith("\n") ? s.split("\n").length - 1 : s.split("\n").length);
    const K = lies("src/modules/zwillingRegler/ketteReste1214/KetteResteKarte.jsx");
    const P = lies("src/modules/zwillingRegler/conceptReste/PremiumReste.jsx");
    const T = lies("src/modules/zwillingRegler/leitstandPremium/TotzeitKlar.jsx");
    expect([n(K), n(P), n(T)]).toEqual([164, 255, 55]);
    for (const z of [K.split("\n")[13], P.split("\n")[254], T.split("\n")[10]]) { expect(z).toContain("hotfixTexte1214.js"); expect(z).not.toContain("//"); }
    const N = lies("src/modules/zwillingRegler/leitstandPremium/lageHf1214.js");
    expect(N.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b|#000\b|<select|type="date"/);
    for (const regel of [...N.matchAll(/_CSS = `([\s\S]*?)`;/g)].flatMap((m) => m[1].split("\n").filter(Boolean))) expect(regel, "toute règle sous html[data-hf-texte-1214]").toMatch(/^(@[a-z]+ [^{]+\{)?\$\{(H|K|T)\}/);
  });
});
