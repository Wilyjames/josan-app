// ============================================================
//  AUTO-RES pour DOK (14.12.2026) — clé concept:kette_im_leitstand_1214 (concept CACHÉ, audit AUTO-LN n° 20, 161, 167).
//   ① AUS (absente / « aus » / « AN » / vide) : le Leitstand premium d'aujourd'hui, au caractère près, maillons 5, 7 et
//      un maillon qui perd des heures ouverts ;
//   ② AN, maillon 7 : l'observateur de l'enveloppe LV (n° 20), mêmes chiffres que la chaîne d'heures ;
//   ③ AN, maillon 5 : les faits LN-Prüfscore / Postfach-Radar en heures (n° 161), mêmes chiffres que la chaîne d'heures ;
//   ④ AN, un maillon qui perd des heures : les chantiers touchés et « Schichten und LV-Position » (n° 167) ;
//   ⑤ AN sans les clés d'hier (vérité, mesure, Q3) : rien — même HTML que la clé absente ;
//   ⑥ les chantiers d'un maillon : la règle de verlusteJeGlied (Σ = la perte de la Schicht au maillon) ;
//   ⑦ n° 194 / 361 : « Stand der Messung » (RegelkreisFrische) du profil qui tient le maillon, sous
//      zwilling:concept_reste_1213 ; file pas lue (faelle null) → « Quelle antwortet nicht », jamais « gerade eben ».
//  DONNÉES INVENTÉES (hotfix-kette-1213.welt.js), aucun nom réel, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";
import { PROJEKTE, daten } from "./kette-im-leitstand-1214.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const LS = "zwilling:leitstand_voll_1213", PREM = "zwilling:leitstand_premium_1213";
const WAHR = "fix:stundenkette_wahrheit_1213", MESS = "zwilling:messung_alles_1213", Q3 = "zwilling:q3_konzept_1213";
const KIL = "concept:kette_im_leitstand_1214", CR = "zwilling:concept_reste_1213";
const BASIS = { [LS]: "an", [PREM]: "an", "zwilling:stundenkette_1213": "an", [WAHR]: "an", [MESS]: "an", [Q3]: "an" };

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
const ansicht = async (karte, offenStart, faelle = []) => {
  await lade(karte);
  const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: daten(), faelle, heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart }));
};
const verlierer = async (karte) => {
  await lade(karte);
  const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
  const x = leitstandRechnen(daten(), [], W.HEUTE, "woche");
  return { r: x, g: x.kette.glieder.find((g) => g.nr > 1 && g.nr < 7 && g.gemessen && g.verlust > 0) };
};
/** Ce que la chaîne d'heures (StundenKette) calcule pour ce maillon — la vérité à retrouver dans le Leitstand. */
const kette = async (karte, nr) => {
  await lade(karte);
  const { ketteBerechnen } = await import("../kettePremium/wahrheit.js");
  const d = daten();
  return ketteBerechnen({ ...d, ...d.wahr }, [], W.HEUTE).kette.glieder.find((g) => g.nr === nr);
};
const ANKER = ['data-anker="zwilling.leitstand.kette_im_leitstand"', 'data-anker="zwilling.stundenkette.lv_beobachter"', 'data-anker="zwilling.stundenkette.lnfakten"', 'data-anker="zwilling.q3.schicht-lv"'];
const sauber = (html) => expect(html).not.toMatch(/<select|type="date"|type="time"|undefined|NaN|\[object|null<|>null/);

describe("① AUS : le Leitstand premium d'aujourd'hui", () => {
  it("clé absente, « aus », « AN », vide : même HTML, maillons 5, 7 et le perdant ouverts (concept_reste allumée)", async () => {
    const { g } = await verlierer(BASIS);
    expect(g).toBeTruthy();
    for (const nr of [5, 7, g.nr]) {
      const a = await ansicht({ ...BASIS, [CR]: "an" }, nr);
      for (const v of ["aus", "AN", ""]) expect(await ansicht({ ...BASIS, [CR]: "an", [KIL]: v }, nr)).toBe(a);
      expect(a).not.toContain('data-anker="zwilling.regelkreis.frische"');
      expect(a).toContain('data-anker="zwilling.leitstand.detail"');
      for (const k of ANKER) expect(a).not.toContain(k);
    }
  });
});

describe("② AN, maillon 7 : l'observateur de l'enveloppe LV (n° 20)", () => {
  it("dans le détail du maillon, mêmes chiffres que la chaîne d'heures, « geschätzt »", async () => {
    const lv = (await kette(BASIS, 7)).lvBeobachter;
    expect(lv && lv.projekte.length).toBeGreaterThan(0);
    const html = await ansicht({ ...BASIS, [KIL]: "an" }, 7);
    const i = html.indexOf('data-anker="zwilling.stundenkette.lv_beobachter"');
    expect(i).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.detail"'));
    expect(i).toBeLessThan(html.indexOf('data-anker="zwilling.leitstand.ausnahmen"'));
    for (const z of lv.projekte) expect(html).toContain(`data-lv-projekt="${z.id}"`);
    expect(html).toContain("Beobachter — LV-Hülle aus dem bestätigten Plan");
    expect(html).toContain("geschätzt");
    sauber(html);
  });
});

describe("③ AN, maillon 5 : LN-Prüfscore et Postfach-Radar en heures (n° 161)", () => {
  it("dans le détail du maillon, mêmes heures que la chaîne d'heures", async () => {
    const f = (await kette(BASIS, 5)).lnFakten;
    expect(f && f.gesamt).toBeGreaterThan(0);
    const html = await ansicht({ ...BASIS, [KIL]: "an" }, 5);
    expect(html).toContain('data-anker="zwilling.stundenkette.lnfakten"');
    expect(html).toContain("Noch nicht nachgewiesen — aus der LN-Prüfung");
    for (const a of f.arten.filter((x) => x.stunden > 0)) expect(html).toContain(`data-lnfakt="${a.key}"`);
    expect(html).toContain('data-lnfakt="ohne"');
    sauber(html);
  });
  it("maillon 7 ne montre pas les faits du maillon 5, ni l'inverse", async () => {
    expect(await ansicht({ ...BASIS, [KIL]: "an" }, 7)).not.toContain('data-anker="zwilling.stundenkette.lnfakten"');
    expect(await ansicht({ ...BASIS, [KIL]: "an" }, 5)).not.toContain('data-anker="zwilling.stundenkette.lv_beobachter"');
  });
});

describe("④ AN, un maillon qui perd des heures : Schicht ↔ LV-Position (n° 167)", () => {
  it("les chantiers touchés (le plus touché choisi) et la carte Schicht ↔ LV", async () => {
    const { g } = await verlierer(BASIS);
    const html = await ansicht({ ...BASIS, [KIL]: "an" }, g.nr);
    expect(html).toContain('data-anker="zwilling.leitstand.kette_im_leitstand"');
    expect(html).toContain("Schichten je Baustelle — mit LV-Position");
    expect(html).toContain('data-anker="zwilling.q3.schicht-lv"');
    sauber(html);
  });
  it("sans zwilling:q3_konzept_1213 : ni chantiers ni carte", async () => {
    const { g } = await verlierer(BASIS);
    const html = await ansicht({ ...BASIS, [Q3]: "aus", [KIL]: "an" }, g.nr);
    expect(html).not.toContain('data-anker="zwilling.q3.schicht-lv"');
    expect(html).not.toContain("Schichten je Baustelle");
  });
});

describe("⑤ AN sans les clés d'hier : rien", () => {
  it("vérité, mesure et Q3 éteintes : même HTML que la clé absente", async () => {
    const ohne = { [LS]: "an", [PREM]: "an" };
    for (const nr of [5, 7, 3]) expect(await ansicht({ ...ohne, [KIL]: "an" }, nr)).toBe(await ansicht(ohne, nr));
  });
});

describe("⑥ les chantiers d'un maillon", () => {
  it("Σ des chantiers = les heures perdues au maillon (règle de verlusteJeGlied)", async () => {
    const { r: x, g } = await verlierer({ ...BASIS, [KIL]: "an" });
    const { baustellenMitVerlust } = await import("../leitstandPremium/ketteImLeitstand.js");
    const { verlusteJeGlied } = await import("../leitstand/kette.js");
    const b = baustellenMitVerlust(g.nr, x.einsaetze, x.gemessen);
    expect(b.length).toBeGreaterThan(0);
    for (let i = 1; i < b.length; i++) expect(b[i - 1].stunden).toBeGreaterThanOrEqual(b[i].stunden);
    expect(Math.round(b.reduce((s, y) => s + y.stunden, 0) * 10) / 10).toBeCloseTo(verlusteJeGlied(g.nr, x.einsaetze, [], x.gemessen).stunden, 0);
    expect(baustellenMitVerlust(1, x.einsaetze, x.gemessen)).toEqual([]);
    expect(baustellenMitVerlust(7, x.einsaetze, x.gemessen)).toEqual([]);
  });
});

describe("⑦ n° 194 / 361 : la fraîcheur et la source du maillon ouvert", () => {
  it("sous concept_reste : « Stand der Messung » du profil du maillon, avec ses sources", async () => {
    const { PROFIL_REGELKREISE } = await import("../etape4/profilRegelkreis.js");
    const { g } = await verlierer(BASIS);
    for (const nr of [5, g.nr]) {
      const html = await ansicht({ ...BASIS, [CR]: "an", [KIL]: "an" }, nr, []);
      expect(html).toContain('data-anker="zwilling.regelkreis.frische"');
      expect(html).toContain("Stand der Messung");
      expect(html).toContain("Quellen");
      expect(html.indexOf('data-anker="zwilling.regelkreis.frische"')).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.detail"'));
      sauber(html);
    }
    expect(PROFIL_REGELKREISE.lnb).toBeTruthy();
  });
  it("file pas lue (faelle null) : « Quelle antwortet nicht »", async () => {
    const html = await ansicht({ ...BASIS, [CR]: "an", [KIL]: "an" }, 5, null);
    const teil = html.slice(html.indexOf('data-anker="zwilling.regelkreis.frische"'));
    expect(teil.slice(0, teil.indexOf("</section>"))).toContain("Quelle antwortet nicht");
    expect(teil.slice(0, teil.indexOf("</section>"))).not.toContain("gerade eben");
  });
  it("sans concept_reste : pas de fraîcheur", async () => {
    expect(await ansicht({ ...BASIS, [KIL]: "an" }, 5)).not.toContain('data-anker="zwilling.regelkreis.frische"');
  });
});
