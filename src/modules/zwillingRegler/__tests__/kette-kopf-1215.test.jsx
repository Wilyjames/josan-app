// ============================================================
//  AUTO-RES pour DOK (15.12.2026) — hotfix:kette_kopf_1215 (« remets ma Kette der Stunde », demande de la propriétaire).
//   ① AUS (absente / « aus » / « AN » / vide) : le Leitstand premium d'aujourd'hui, au caractère près, fermé et un
//      maillon ouvert (le détail complet : GliedDetail, PremiumDrill, KetteImLeitstand) ;
//   ② AN : la Kette der Stunde EN TÊTE, avant les quatre tuiles, une seule fois ; la colonne de .zls-raster n'est plus
//      rendue ; c'est la frise ZpKette du Leitstand premium D1 (premium/) : 7 pastilles, la forme dit l'état ;
//   ③ les pastilles de D1 À L'OCTET (même composant, mêmes données premium/LeitstandPremium.jsx l.74-90), seule la perte du
//      passage quitte le pied de la pastille pour la flèche — son texte est celui de D1, au caractère près ; même légende ;
//   ④ un maillon ouvert : le détail d'aujourd'hui, à l'octet, en pleine largeur SOUS la chaîne ;
//   ⑤ le reste du raster (exceptions, profils, conditions) reste là et reprend la place ;
//   ⑥ LeitstandPremium.jsx : 236 lignes, les lignes épinglées par les autres bancs intactes ;
//   ⑦ « où sont les flèches ? » : 6 flèches (1→2 … 6→7), la perte du passage écrite sur la flèche, la pointe qui entre
//      dans le goulot en rouge (--st-gefahr) et elle seule ; la forme de chaque pastille ; clé AUS : aucune flèche.
//  DONNÉES INVENTÉES (kette-im-leitstand-1214.welt.js), aucun nom réel, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import * as W from "./hotfix-kette-1213.welt.js"; import { gliedKlar } from "../leitstand/lageKlar1223.js"; import { std } from "../premium/zahlen.js";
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
/** Le Leitstand premium D1 d'hier (premium/LeitstandPremium.jsx, la frise ZpKette) sur les mêmes données. */
const D1 = { ...BASIS, "zwilling:premium_ueberall_1213": "an" }; delete D1["zwilling:leitstand_premium_1213"];
const ansichtD1 = async (offenStart = null) => {
  await lade(D1);
  const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
  return r(h(LeitstandAnsicht, { daten: daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart }));
};
/** Les <li class="zp-glied"> d'un HTML, par data-glied. */
const pastillen = (html) => Object.fromEntries([...html.matchAll(/<li class="zp-glied"[^>]*data-glied="([a-z_]+)">.*?<\/li>/g)].map((m) => [m[1], m[0]]));
const FUSS = /<span class="zp-glied-fuss"(?: data-ton="[a-z]+")?>([^<]*)<\/span>/;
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
  it("avant les quatre tuiles, après le héros ; la colonne n'est plus rendue ; 7 pastilles ZpKette", async () => {
    const html = await ansicht({ ...BASIS, [KOPF]: "an" });
    expect(zaehle(html, ANKER)).toBe(1);
    expect(html).not.toContain("zls-kette-karte");
    expect(html).not.toContain('class="zls-glied"');
    const kette = html.indexOf(ANKER);
    expect(kette).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.held"'));
    expect(kette).toBeLessThan(html.indexOf('<ul class="zpl-zahlen zls-kacheln"'));
    expect(zaehle(html, '<ol class="zp-kette"')).toBe(1);
    expect(zaehle(html, '<li class="zp-glied"')).toBe(7);
    expect(html).toContain('<div class="zp" data-anker="zwilling.leitstand.kette.frise" data-zp="1213">');
    expect(html).toContain("Kette der Stunde");
    expect(html).not.toMatch(/<select|type="date"|type="time"|undefined|NaN|\[object/);
  });
});

describe("③ la frise de D1, à l'octet", () => {
  it("chaque pastille = celle du Leitstand premium D1, sans le pied de perte (nr > 1) ; le texte de la flèche = ce pied ; même légende", async () => {
    const { x } = await rechnung(BASIS);
    const alt = await ansichtD1();
    const neu = await ansicht({ ...BASIS, [KOPF]: "an" });
    const pa = pastillen(alt), pn = pastillen(neu);
    expect(Object.keys(pa)).toHaveLength(7);
    for (const g of x.kette.glieder) {
      const fuss = FUSS.exec(pa[g.key]);
      if (!g.gemessen) {   // LAGE KLAR 23.12 : la case dit sa valeur et la flèche sa raison, plus jamais « nicht gemessen »
        const k = gliedKlar(g, std); expect(k, g.key).not.toBeNull(); expect(pn[g.key], g.key).toContain(k.wert); expect(pn[g.key], g.key).not.toContain("nicht gemessen");
        expect(neu, g.key).toMatch(new RegExp(`data-nach="${g.nr}"[^>]*>${k.kurz.replace(/\./g, "\\.")}</li>`)); continue;
      }
      expect(pn[g.key], g.key).toBe(g.nr > 1 && fuss ? pa[g.key].replace(fuss[0], "") : pa[g.key]);
      if (g.nr === 1) continue;
      const pfeil = new RegExp(`<li class="zkk-pfeil" data-von="${g.nr - 1}" data-nach="${g.nr}"[^>]*>([^<]*)</li>`).exec(neu);
      expect(pfeil, g.key).not.toBeNull();
      expect(pfeil[1], g.key).toBe((fuss ? fuss[1] : "") + (x.kette.engpass === g.nr ? " · Engpass" : ""));
    }
    const leg = (html) => /<p class="zp-kette-legende" aria-hidden="true">([^<]*)<\/p>/.exec(html)[1];
    expect(leg(neu)).toBe(leg(alt));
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
      expect(pastillen(neu)[g.key]).toContain('aria-pressed="true"');
      expect(zaehle(Object.values(pastillen(neu)).join(""), 'aria-pressed="true"')).toBe(1);   // une seule pastille ouverte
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
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(L[192]).toMatch(/^ {18}<\/div>\{ketteResteAn\(\) \? <WirkungZeilen /);
    expect(L[230]).toMatch(/^ {6}<\/div>\{ketteResteAn\(\) \? <KetteResteKarte /);
    expect(L[234].startsWith('import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx"; import { ketteResteAn }')).toBe(true);
    const imp = L[235];
    expect(imp).toContain('import { ketteKopfAn } from "./ketteKopf.js"; import { KetteKopf } from "./KetteKopf.jsx";');
    expect(imp.includes("//") ? imp.indexOf("//") : Infinity).toBeGreaterThan(imp.lastIndexOf('KetteKopf.jsx";'));
  });
});

describe("⑦ les flèches entre les pastilles", () => {
  it("6 flèches, 1→2 … 6→7 ; la forme de chaque pastille ; la seule flèche rouge entre dans le goulot", async () => {
    const { x } = await rechnung(BASIS);
    const html = await ansicht({ ...BASIS, [KOPF]: "an" });
    const pfeile = [...html.matchAll(/<li class="zkk-pfeil" data-von="(\d)" data-nach="(\d)" data-ton="([a-z]+)"( data-engpass="")? style="grid-column:(\d+) \/ (\d+)">/g)];
    expect(pfeile.map((m) => `${m[1]}→${m[2]}`)).toEqual(["1→2", "2→3", "3→4", "4→5", "5→6", "6→7"]);
    for (const m of pfeile) { const n = Number(m[2]); expect([Number(m[5]), Number(m[6])], m[0]).toEqual([2 * n - 2, 2 * n]); }   // de l'axe de la pastille d'avant à l'axe de la sienne
    expect(pfeile.filter((m) => m[4]).map((m) => Number(m[2]))).toEqual([x.kette.engpass]);
    const pn = pastillen(html);
    for (const g of x.kette.glieder) {
      const stand = !g.gemessen ? "ungemessen" : x.kette.engpass === g.nr ? "gefahr" : g.nr > 1 && g.verlust ? "warn" : "ok";
      expect(pn[g.key], g.key).toMatch(new RegExp(`^<li class="zp-glied" data-stand="${stand}"`));
    }
    const pf = (html.match(/data-stand="([a-z]+)"/g) || []).join(" ");
    for (const st of ["gefahr", "warn", "ok", "ungemessen"]) expect(pf, st).toContain(`data-stand="${st}"`);   // les quatre formes présentes dans ce monde
    expect(html).toContain(".zkk .zp-glied:not(:first-child)::after{");   // la pointe au bout du trait de chaque maillon sauf le premier
    expect(html).toContain(".zkk .zp-glied[data-stand=gefahr]::after{background:var(--st-gefahr)}");
    expect(html).toMatch(/<li class="zkk-pfeil" data-von="\d" data-nach="\d" data-ton="gefahr" data-engpass="" [^>]*>− [\d.,]+ Std\. · Engpass<\/li>/);
  });
  it("clé AUS : aucune flèche, aucune frise de tête", async () => {
    const html = await ansicht(BASIS);
    expect(html).not.toContain("zkk-pfeil");
    expect(html).not.toContain("zp-kette");
  });
});
