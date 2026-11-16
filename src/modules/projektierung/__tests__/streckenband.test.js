// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU STRECKENBAND
//
//  ① l'échelle : linéaire ou non, dite, coupure marquée, km descendants ;
//  ② le nombre et la place des éléments pour 1, 2, 3 voies ;
//  ③ les étiquettes ne se chevauchent pas ;
//  ④ le SVG est bien formé et échappe ce qui vient du plan lu ;
//  ⑤ le PDF se recharge, avec le bon nombre de pages.
//  Plans inventés (siplaFixture.js).
// ============================================================
import { describe, it, expect } from "vitest";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";
import { STRECKENBAND_TEXT, ausweichen, seitenTeilen, seitenZahl, skala, streckenband } from "../streckenband.js";
import { streckenbandSvg, svgText } from "../streckenbandSvg.js";
import { SEITE_A3, streckenbandPdf, streckenbandSeiten } from "../streckenbandPdf.js";

const MODELL = siplaModell(schulfall());
const fall = (modell = MODELL, optionen = {}) => ({ modell, plan: planen(modell, optionen) });
const mitGleisen = (n) => ({ ...MODELL, gleise: MODELL.gleise.slice(0, n) });
const lang = (kmBis) => ({ ...MODELL, abschnitte1: MODELL.abschnitte1.map((a) => ({ ...a, kmBis })), gleise: MODELL.gleise.map((g) => ({ ...g, kmBis })) });
const haupt = (band, rolle) => band.elemente.filter((e) => e.haupt && e.rolle === rolle);
const codes = (band) => band.hinweise.map((h) => h.code);

describe("① l'échelle", () => {
  it("linéaire quand l'Arbeitsstelle garde un quart de la largeur", () => {
    const s = skala(11.56, 12.4, 13, 13.84, 0, 1000);
    expect(s.linear).toBe(true);
    expect(s.bruch).toEqual([]);
    expect(s.x(11.56)).toBe(0);
    expect(s.x(13.84)).toBe(1000);
    expect(s.x(12.7)).toBe(500);
  });

  it("non linéaire quand les Annäherungsstrecken écrasent l'Arbeitsstelle : 40 % pour elle, coupure de chaque côté", () => {
    const s = skala(10, 12, 12.06, 14.06, 0, 1000);
    expect(s.linear).toBe(false);
    expect(s.x(12)).toBe(300);
    expect(s.x(12.06)).toBe(700);
    expect(s.bruch).toEqual([11, 13.06]);
    expect(s.abschnitte[1].mProPt).toBeCloseTo(0.15, 5);
    expect(s.abschnitte[0].mProPt).toBeGreaterThan(s.abschnitte[1].mProPt * 10);
  });

  it("km descendants : le grand km est à gauche, l'ordre s'inverse sans autre changement", () => {
    const auf = skala(10, 12, 12.06, 14.06, 0, 1000, false);
    const ab = skala(10, 12, 12.06, 14.06, 0, 1000, true);
    expect(ab.x(14.06)).toBe(0);
    expect(ab.x(10)).toBe(1000);
    expect(ab.x(12)).toBe(1000 - auf.x(12));
  });

  it("le ruban dit son échelle : phrase, Hinweis et coupure marquée", () => {
    const kurz = { ...MODELL, abschnitte1: MODELL.abschnitte1.map((a) => ({ ...a, kmBis: 12.46 })), gleise: MODELL.gleise.map((g) => ({ ...g, kmBis: 12.46 })) };
    const { modell, plan } = fall(kurz);
    const band = streckenband(modell, plan);
    expect(band.skala.linear).toBe(false);
    expect(band.massstabText).toMatch(/^NICHT MASSSTÄBLICH/);
    expect(codes(band)).toContain("streckenband_nicht_massstaeblich");
    expect(haupt(band, "bruch")).toHaveLength(2);
    expect(band.legende.map((l) => l.schluessel)).toContain("bruch");
    // Le cas d'école (600 m de chantier, 2 × 840 m) reste linéaire et le dit.
    const schule = streckenband(MODELL, planen(MODELL));
    expect(schule.skala.linear).toBe(true);
    expect(schule.massstabText).toMatch(/einheitlicher Maßstab/);
    expect(haupt(schule, "bruch")).toHaveLength(0);
  });

  it("km descendants dans le ruban : le Beginn du grand km est à gauche", () => {
    const { modell, plan } = fall(MODELL, { planKmAbsteigend: true });
    const band = streckenband(modell, plan, { planKmAbsteigend: true });
    const punkte = haupt(band, "einschaltpunkt").sort((a, b) => a.x - b.x);
    expect(punkte.map((p) => p.km)).toEqual([13.84, 11.56]);
    expect(band.massstabText).toMatch(/absteigend/);
  });
});

describe("② les éléments", () => {
  it("trois voies : une ligne par voie, deux fermées, une avertie avec ses deux Annäherungsstrecken", () => {
    const { modell, plan } = fall();
    const band = streckenband(modell, plan);
    const gleise = haupt(band, "gleis");
    expect(gleise.map((g) => [g.gleis, g.status])).toEqual([["agl1", "gesperrt"], ["ngl1", "gewarnt"], ["ngl2", "gesperrt"]]);
    expect(new Set(gleise.map((g) => g.y1)).size).toBe(3);
    // Rien ne repose sur la couleur : la voie fermée a un autre trait que la voie ouverte.
    expect(gleise[0].strich).toBe("strich");
    expect(gleise[1].strich).toBeUndefined();
    expect(haupt(band, "arbeitsstelle")).toHaveLength(1);
    expect(haupt(band, "arbeitsstelle")[0]).toMatchObject({ kmVon: 12.4, kmBis: 13 });
    expect(haupt(band, "warnbereich")).toHaveLength(1);
    expect(haupt(band, "annaeherung").map((a) => a.meter)).toEqual([840, 840]);
    expect(haupt(band, "einschaltpunkt").map((p) => p.km).sort()).toEqual([11.56, 13.84]);
    // Les points d'enclenchement sont sur la voie avertie.
    expect(new Set(haupt(band, "einschaltpunkt").map((p) => p.punkte[1][1] - 2))).toEqual(new Set([gleise[1].y1]));
    // wandernd, 60 m → punktuelle Warnung : 1 + 1 = 2 Warngeber.
    expect(haupt(band, "warngeber")).toHaveLength(2);
    expect(haupt(band, "zentrale")).toHaveLength(1);
    // Deux voies fermées : deux Sh 2 chacune, à leurs km.
    expect(haupt(band, "sh2").map((s) => s.km).sort()).toEqual([12.35, 12.35, 13.05, 13.05]);
    expect(haupt(band, "richtung")).toHaveLength(2);
    const texte = band.elemente.filter((e) => e.t === "text").map((e) => e.text);
    expect(texte).toContain("Annäherungsstrecke 840 m");
    expect(texte).toContain("Warnbereich 600 m");
    expect(texte).toContain("HFE km 11,560");
    expect(texte.some((t) => /v 110 km\/h \(zul\. 120\)/.test(t))).toBe(true);
    expect(texte.some((t) => /^Arbeitsstelle km 12,400 – 13,000 \(600 m\)/.test(t))).toBe(true);
    expect(texte.some((t) => /^Freie Strecke/.test(t))).toBe(true);
    expect(codes(band)).toEqual(expect.arrayContaining(["streckenband_warngeber_lage_vorschlag", "streckenband_zentrale_lage_vorschlag", "streckenband_fahrtrichtung_nicht_im_plan", "streckenband_bstgrenze_nicht_im_plan"]));
    for (const c of codes(band)) expect(STRECKENBAND_TEXT[c]).toBeTruthy();
  });

  it("les positions suivent l'échelle : Beginn < Arbeitsstelle < Beginn, Warngeber dans le Warnbereich", () => {
    const { modell, plan } = fall();
    const band = streckenband(modell, plan);
    const stelle = haupt(band, "arbeitsstelle")[0];
    const [links, rechts] = haupt(band, "einschaltpunkt").sort((a, b) => a.x - b.x);
    expect(links.x).toBeLessThan(stelle.x);
    expect(rechts.x).toBeGreaterThan(stelle.x + stelle.w);
    for (const w of haupt(band, "warngeber")) { expect(w.km).toBeGreaterThanOrEqual(12.4); expect(w.km).toBeLessThanOrEqual(13); expect(w.x).toBeGreaterThanOrEqual(stelle.x); expect(w.x).toBeLessThanOrEqual(stelle.x + stelle.w); }
    expect(band.hoehe).toBeGreaterThan(200);
  });

  it("une voie (fermée, sans feuille) : une ligne, ses Sh 2, aucune Annäherungsstrecke", () => {
    const { modell, plan } = fall(mitGleisen(1));
    const band = streckenband(modell, plan);
    expect(haupt(band, "gleis")).toHaveLength(1);
    expect(haupt(band, "annaeherung")).toHaveLength(0);
    expect(haupt(band, "warngeber")).toHaveLength(0);
    expect(haupt(band, "sh2")).toHaveLength(2);
    expect(band.legende.map((l) => l.schluessel)).toEqual(expect.arrayContaining(["gleis_gesperrt", "arbeitsstelle", "sh2"]));
    expect(band.legende.map((l) => l.schluessel)).not.toContain("warngeber");
  });

  it("deux voies, puis quatre : autant de lignes que de voies, la hauteur suit", () => {
    const zwei = streckenband(mitGleisen(2), planen(mitGleisen(2)));
    expect(haupt(zwei, "gleis")).toHaveLength(2);
    const vier = { ...MODELL, gleise: [...MODELL.gleise, { ...MODELL.gleise[2], nr: 3, name: "9997-1, von Musterstadt nach Waldau" }] };
    const band = streckenband(vier, planen(vier));
    expect(haupt(band, "gleis")).toHaveLength(4);
    expect(band.hoehe).toBeGreaterThan(zwei.hoehe);
  });

  it("Feste Absperrung, postes et Absperrposten du plan calculé sont dessinés à leurs km", () => {
    const { modell, plan } = fall();
    const voll = {
      ...plan,
      festeAbsperrungen: [{ gleis: "ngl2", kmVon: 12.39, kmBis: 13.01, gesamtM: 620 }],
      weitere: {
        ...plan.weitere,
        absperrposten: [{ gleis: "ngl2", anzahl: 2 }],
        postenplaene: [{ blatt: plan.blaetter[0], posten: [{ funktion: "aussenposten", km: 11.56 }, { funktion: "zwischenposten", km: 11.98, vorschlag: true }, { funktion: "innenposten", km: 12.7, vorschlag: true }] }],
      },
    };
    const band = streckenband(modell, voll);
    expect(haupt(band, "fa")).toHaveLength(1);
    expect(haupt(band, "fa")[0]).toMatchObject({ kmVon: 12.39, kmBis: 13.01 });
    expect(band.elemente.filter((e) => e.rolle === "fa_schraffur").length).toBeGreaterThan(4);
    expect(haupt(band, "posten").map((p) => p.km)).toEqual([11.98, 12.7]);
    expect(haupt(band, "absperrposten")).toHaveLength(1);
    expect(band.legende.map((l) => l.schluessel)).toEqual(expect.arrayContaining(["fa", "posten", "absperrposten"]));
  });

  it("deux Abschnitt 1 de Betriebsstelle différente : la limite est tracée ; sans km : une erreur dite", () => {
    const zwei = { ...MODELL, abschnitte1: [{ ...MODELL.abschnitte1[0], kmBis: 12.7 }, { ...MODELL.abschnitte1[0], kmVon: 12.7, ort: "bahnhof", betriebsstelle: "Musterstadt Hbf" }] };
    const band = streckenband(zwei, planen(zwei));
    expect(haupt(band, "bstgrenze").map((g) => g.km)).toEqual([12.7]);
    expect(haupt(band, "arbeitsstelle")).toHaveLength(2);
    expect(codes(band)).not.toContain("streckenband_bstgrenze_nicht_im_plan");
    const leer = streckenband({ kopf: {}, abschnitte1: [], gleise: [] }, {});
    expect(leer).toMatchObject({ fehler: "km_fehlt", elemente: [], hinweise: [{ code: "streckenband_km_fehlt" }] });
  });
});

describe("③ les étiquettes", () => {
  it("ausweichen : des étiquettes au même endroit prennent des rangées différentes, puis sont poussées", () => {
    const aus = ausweichen([{ x: 100, breite: 60 }, { x: 110, breite: 60 }, { x: 120, breite: 60 }, { x: 400, breite: 60 }], { bahnen: 2 });
    expect(aus.map((e) => e.bahn)).toEqual([0, 1, 0, 0]);
    expect(aus[2].x).toBeGreaterThan(aus[0].x + 60);
    expect(aus[3].x).toBe(400);
  });

  it("dans le ruban, aucune étiquette n'en recouvre une autre sur sa rangée", () => {
    for (const m of [MODELL, mitGleisen(1), lang(12.43), lang(18)]) {
      const band = streckenband(m, planen(m));
      const et = band.elemente.filter((e) => e.etikett);
      expect(et.length).toBeGreaterThan(3);
      for (const a of et) for (const b of et) {
        if (a === b || a.zeile !== b.zeile || a.y !== b.y) continue;
        expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual((a.breite + b.breite) / 2);
      }
    }
  });
});

describe("④ le SVG", () => {
  it("est bien formé : une racine, des balises fermées, des nombres finis", () => {
    const { modell, plan } = fall();
    const band = streckenband(modell, plan);
    const svg = streckenbandSvg(band, { titel: "Streckenband" });
    expect(svg.startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\"")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    const offen = (svg.match(/<text[ >]/g) || []).length;
    expect(offen).toBe((svg.match(/<\/text>/g) || []).length);
    expect(offen).toBe(band.elemente.filter((e) => e.t === "text").length);
    expect((svg.match(/<line /g) || []).length).toBe(band.elemente.filter((e) => e.t === "linie").length);
    // Hors des textes et du titre, toute balise est fermée sur place.
    const ohneText = svg.replace(/<text[^>]*>[^<]*<\/text>/g, "").replace(/<title>[^<]*<\/title>/, "").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    expect(ohneText.replace(/<(line|rect|polygon|circle)[^<>]*\/>/g, "")).toBe("");
    expect(svg).toContain("stroke-dasharray");
  });

  it("échappe ce qui vient du plan lu, et rend un SVG vide mais valable sur une erreur", () => {
    const boese = { ...MODELL, gleise: MODELL.gleise.map((g, i) => (i ? g : { ...g, name: "<script>&\"1\"</script>" })) };
    const svg = streckenbandSvg(streckenband(boese, planen(boese)));
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;&amp;");
    expect(svgText("a<b>&\"'")).toBe("a&lt;b&gt;&amp;&quot;&#39;");
    expect(streckenbandSvg(streckenband({}, {}))).toMatch(/^<svg [^>]*>.*<\/svg>$/);
  });
});

describe("⑤ les pages et le PDF", () => {
  it("un chantier long se découpe : une page par 2 km d'Arbeitsstelle, la colonne des voies sur chacune", () => {
    expect(seitenZahl(MODELL)).toBe(1);
    expect(seitenZahl(lang(18))).toBe(3);
    expect(seitenZahl(lang(18), { meterJeSeite: 1000 })).toBe(6);
    const m = lang(18);
    const band = streckenband(m, planen(m), { seiten: 3 });
    const seiten = seitenTeilen(band);
    expect(seiten).toHaveLength(3);
    for (const s of seiten) {
      expect(s.elemente.filter((e) => e.rolle === "gleisname")).toHaveLength(3);
      expect(s.elemente.filter((e) => e.rolle === "gleis" && e.haupt)).toHaveLength(3);
      expect(s.elemente.some((e) => e.rolle === "seite" && e.text === `Seite ${s.nr} von 3`)).toBe(true);
      for (const e of s.elemente) if (e.t === "linie") { expect(Math.max(e.x1, e.x2)).toBeLessThanOrEqual(s.breite + 0.01); expect(Math.min(e.x1, e.x2)).toBeGreaterThanOrEqual(0); }
    }
    // Chaque point d'enclenchement est sur une seule page : le petit km sur la première, le grand sur la dernière.
    const wo = (km) => seiten.filter((s) => s.elemente.some((e) => e.rolle === "einschaltpunkt" && e.haupt && e.km === km)).map((s) => s.nr);
    const [a, b] = haupt(band, "einschaltpunkt").map((p) => p.km).sort((x, y) => x - y);
    expect(wo(a)).toEqual([1]);
    expect(wo(b)).toEqual([3]);
    expect(band.hinweise).toContainEqual({ code: "streckenband_mehrere_seiten", seiten: 3, laengeM: 5600 });
    expect(STRECKENBAND_TEXT.streckenband_mehrere_seiten({ seiten: 3, laengeM: 5600 })).toMatch(/3 Seiten/);
  });

  it("le PDF se recharge : une page A3 paysage pour le cas d'école", async () => {
    const { modell, plan } = fall();
    const r = await streckenbandPdf(pdfLib, modell, plan, { status: "entwurf" });
    expect(r.anzahl).toBe(1);
    const doc = await pdfLib.PDFDocument.load(r.bytes);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(width).toBeCloseTo(SEITE_A3.breite, 1);
    expect(height).toBeCloseTo(SEITE_A3.hoehe, 1);
    expect(width).toBeGreaterThan(height);
  });

  it("le PDF d'un chantier long a trois pages ; un nom hors WinAnsi ne le fait pas échouer", async () => {
    const m = lang(18);
    const fremd = { ...m, gleise: m.gleise.map((g, i) => (i ? g : { ...g, name: "9999-1 → Ωmega ✓ Łódź" })) };
    const r = await streckenbandPdf(pdfLib, fremd, planen(fremd), {});
    expect(r.anzahl).toBe(3);
    expect((await pdfLib.PDFDocument.load(r.bytes)).getPageCount()).toBe(3);
  });

  it("streckenbandSeiten ajoute ses pages à un document déjà ouvert (dossier PDF complet)", async () => {
    const { modell, plan } = fall();
    const doc = await pdfLib.PDFDocument.create();
    doc.addPage([595, 842]);
    const r = await streckenbandSeiten(pdfLib, modell, plan, { doc, planKmAbsteigend: false });
    expect(r.doc).toBe(doc);
    expect(r.anzahl).toBe(1);
    expect(r.seiten).toHaveLength(1);
    expect(r.hinweise.length).toBeGreaterThan(0);
    const neu = await pdfLib.PDFDocument.load(await doc.save());
    expect(neu.getPageCount()).toBe(2);
    const leer = await streckenbandPdf(pdfLib, { gleise: [], abschnitte1: [] }, {}, {});
    expect(leer).toMatchObject({ bytes: null, anzahl: 0, fehler: "km_fehlt" });
  });
});
