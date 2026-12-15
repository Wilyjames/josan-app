// ============================================================
//  AUTO-RES pour DOK (15.12.2026) — hotfix:kette_kopf_1215 (« remets ma Kette der Stunde », demande de la propriétaire).
//   ① AUS (absente / « aus » / « AN » / vide) : le Leitstand premium d'aujourd'hui, au caractère près, fermé et un
//      maillon ouvert (le détail complet : GliedDetail, PremiumDrill, KetteImLeitstand) ;
//   ② AN : la Kette der Stunde EN TÊTE, avant les quatre tuiles, une seule fois ; la colonne de .zls-raster n'est plus
//      rendue ; les 7 maillons en cartes (n°, nom, profil, barre avec repère Soll, valeur, « Soll x % » / « geschätzt » /
//      « nicht gemessen ») ; le goulot marqué ; la perte écrite entre les maillons ;
//   ③ mêmes chiffres que la colonne d'aujourd'hui (aucun calcul neuf) ;
//   ④ un maillon ouvert : le détail d'aujourd'hui, à l'octet, en pleine largeur SOUS la chaîne ;
//   ⑤ le reste du raster (exceptions, profils, conditions) reste là et reprend la place ;
//   ⑥ LeitstandPremium.jsx : 236 lignes, les lignes épinglées par les autres bancs intactes.
//  DONNÉES INVENTÉES (kette-im-leitstand-1214.welt.js), aucun nom réel, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import * as W from "./hotfix-kette-1213.welt.js";
import { PROJEKTE, daten } from "./kette-im-leitstand-1214.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const KOPF = "hotfix:kette_kopf_1215";
const BASIS = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:stundenkette_1213": "an",
  "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "zwilling:q3_konzept_1213": "an",
  "zwilling:concept_reste_1213": "an", "zwilling:leitstand_reste_1214": "an", "concept:kette_im_leitstand_1214": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  (await import("../q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: PROJEKTE(), sd: null }));
}
const ansicht = async (karte, offenStart = null) => {
  await lade(karte);
  const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart }));
};
const rechnung = async (karte) => {
  await lade(karte);
  const { leitstandRechnen, heldSatz } = await import("../leitstandPremium/modell.js");
  const x = leitstandRechnen(daten(), [], W.HEUTE, "woche");
  return { x, basis: heldSatz(x).basis };
};
const ANKER = 'data-anker="zwilling.leitstand.kette"';
const zaehle = (s, t) => s.split(t).length - 1;
/** Le contenu du <li> d'un maillon de la colonne d'aujourd'hui, après son bouton : le détail ouvert. */
const detailAlt = (html, key) => {
  const i = html.indexOf(`<button type="button" class="zls-glied" aria-expanded="true" data-glied="${key}"`); const a = html.indexOf("</button>", i) + 9;
  const ende = [html.indexOf('</li><li><span class="zls-drop"', a), html.indexOf("</li></ol></section>", a)].filter((x) => x > 0);
  return html.slice(a, Math.min(...ende));
};
const detailNeu = (html) => { const i = html.indexOf('class="zkk-detail"'); const a = html.indexOf(">", i) + 1; return html.slice(a, html.indexOf("</div></section>", a)); };

describe("① AUS : le Leitstand premium d'aujourd'hui", () => {
  it("clé absente, « aus », « AN », vide : même HTML, fermé et maillons 3 / 4 / 5 / 7 ouverts", async () => {
    for (const offen of [null, 3, 4, 5, 7]) {
      const a = await ansicht(BASIS, offen);
      for (const v of ["aus", "AN", ""]) expect(await ansicht({ ...BASIS, [KOPF]: v }, offen)).toBe(a);
      expect(a).toContain("zls-kette-karte");
      expect(a).not.toContain("zkk");
      expect(zaehle(a, ANKER)).toBe(1);
    }
  });
});

describe("② AN : la chaîne en tête, horizontale, une seule fois", () => {
  it("avant les quatre tuiles, après le héros ; la colonne n'est plus rendue", async () => {
    const html = await ansicht({ ...BASIS, [KOPF]: "an" });
    expect(zaehle(html, ANKER)).toBe(1);
    expect(html).not.toContain("zls-kette-karte");
    expect(html).not.toContain('class="zls-glied"');
    const kette = html.indexOf(ANKER);
    expect(kette).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.held"'));
    expect(kette).toBeLessThan(html.indexOf('<ul class="zpl-zahlen zls-kacheln"'));
    expect(zaehle(html, 'class="zkk-glied"')).toBe(7);
    expect(html).toContain("Kette der Stunde");
    expect(html).not.toMatch(/<select|type="date"|type="time"|undefined|NaN|\[object/);
  });
  it("chaque maillon : n°, nom, profil, barre (repère Soll), valeur, Soll / nicht gemessen ; goulot marqué ; pertes entre maillons", async () => {
    const { x } = await rechnung(BASIS);
    const html = await ansicht({ ...BASIS, [KOPF]: "an" });
    const { DROLE_LABEL } = await import("../../../lib/roles.js");
    for (const g of x.kette.glieder) {
      const i = html.indexOf(`<button type="button" class="zkk-glied" aria-expanded="false" data-glied="${g.key}"`);
      expect(i, g.key).toBeGreaterThan(-1);
      const karte = html.slice(i, html.indexOf("</button>", i));
      expect(karte).toContain(`<span class="zkk-nr" aria-hidden="true">${g.nr}</span>`);
      expect(karte).toContain(g.label);
      expect(karte).toContain(DROLE_LABEL[g.profil] || g.profil);
      expect(karte).toContain("zpl-balken");
      if (!g.gemessen) expect(karte).toContain("nicht gemessen");
      if (g.gemessen && g.nr > 1 && x.soll[g.nr]) { expect(karte).toMatch(/Soll \d/); expect(karte).toContain('class="zpl-soll"'); }
      if (x.kette.engpass === g.nr) expect(karte).toContain("data-engpass");
    }
    expect(html.match(/class="zkk-glied" aria-expanded="false" data-glied="[a-z_]+" data-engpass=""/g)).toHaveLength(1);
    expect(html).toContain("ohne Verlust");
    expect(html).toMatch(/class="zkk-drop" data-ton="engpass">− [\d.,]+ Std\. · Engpass/);
  });
});

describe("③ mêmes chiffres que la colonne d'aujourd'hui", () => {
  it("valeur, sous-titre et pertes : le texte de chaque maillon de la colonne se retrouve dans sa carte", async () => {
    const alt = await ansicht(BASIS);
    const neu = await ansicht({ ...BASIS, [KOPF]: "an" });
    const { x } = await rechnung(BASIS);
    const texte = (html, cls) => [...html.matchAll(new RegExp(`class="${cls}"[^>]*>([^<]*)<`, "g"))].map((m) => m[1]).filter(Boolean);
    expect(texte(neu, "zkk-drop")).toEqual(texte(alt, "zls-drop"));
    for (const g of x.kette.glieder) {
      const a = alt.slice(alt.indexOf(`data-glied="${g.key}"`)); const zahl = /<span class="zls-zahl"><b>([^<]*)<\/b><small>([^<]*)<\/small>/.exec(a);
      const n = neu.slice(neu.indexOf(`class="zkk-glied" aria-expanded="false" data-glied="${g.key}"`));
      if (g.gemessen) expect(n).toMatch(new RegExp(`<span class="zkk-ist">${zahl[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</span>`));
      expect(n).toContain(`<span class="zkk-unter">${zahl[2]}</span>`);
    }
  });
});

describe("④ un maillon ouvert : le détail d'aujourd'hui, sous la chaîne", () => {
  it("maillons 3, 4, 5, 7 : le même HTML de détail, en pleine largeur après la liste", async () => {
    const { x } = await rechnung(BASIS);
    for (const nr of [3, 4, 5, 7]) {
      const g = x.kette.glieder.find((y) => y.nr === nr);
      const alt = await ansicht(BASIS, nr);
      const neu = await ansicht({ ...BASIS, [KOPF]: "an" }, nr);
      const d = detailAlt(alt, g.key);
      expect(d).toContain('data-anker="zwilling.leitstand.detail"');
      expect(detailNeu(neu)).toBe(d);
      expect(neu.indexOf('class="zkk-detail"')).toBeGreaterThan(neu.indexOf("</ol>", neu.indexOf(ANKER)));
      expect(neu).toContain(`aria-expanded="true" data-glied="${g.key}"`);
      expect(zaehle(neu, 'aria-expanded="true"')).toBe(1);
    }
  });
});

describe("⑤ le reste du raster", () => {
  it("exceptions, profils, conditions présents ; le raster porte data-kopf", async () => {
    const html = await ansicht({ ...BASIS, [KOPF]: "an" });
    expect(html).toContain('<div class="zls-raster" data-kopf="">');
    for (const a of ["zwilling.leitstand.ausnahmen", "zwilling.leitstand.gewichte", "zwilling.leitstand.bedingungen"]) expect(html).toContain(`data-anker="${a}"`);
  });
});

describe("⑥ LeitstandPremium.jsx : aucune ligne ajoutée", () => {
  it("236 lignes ; lignes épinglées (193, 231, 235) intactes ; imports jamais derrière un « // »", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx"), "utf8");
    const L = src.split("\n");
    expect(src.endsWith("\n") ? L.length - 1 : L.length).toBe(236);
    expect(L[192]).toMatch(/^ {18}<\/div>\{ketteResteAn\(\) \? <WirkungZeilen /);
    expect(L[230]).toMatch(/^ {6}<\/div>\{ketteResteAn\(\) \? <KetteResteKarte /);
    expect(L[234].startsWith('import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx"; import { ketteResteAn }')).toBe(true);
    const imp = L[235];
    expect(imp).toContain('import { ketteKopfAn } from "./ketteKopf.js"; import { KetteKopf } from "./KetteKopf.jsx";');
    expect(imp.includes("//") ? imp.indexOf("//") : Infinity).toBeGreaterThan(imp.lastIndexOf('KetteKopf.jsx";'));
  });
});
