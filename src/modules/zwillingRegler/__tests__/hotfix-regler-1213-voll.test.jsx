// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LES TROIS ONGLETS DU REGLER COMPLET (fix2) EN PREMIUM : Glieder, Fristen, Vergleich.
//   ① le modèle : le goulot parmi les maillons MESURÉS seulement ; un maillon sans mesure n'est jamais 0 % ni goulot
//   ② l'écran : clé AUS = l'onglet de fix2 à l'octet ; AN = premium dans le kit commun (.zp), sans <select> ni champ date
//   ③ Fristen : les réglées d'abord, la règle en une phrase ; Vergleich : deux scénarios côte à côte, un verdict
//  Monde inventé (hotfix-regler-1213.welt.js) ; la lecture du Leitstand est remplacée par ce monde (aucun réseau).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const ROOT = process.cwd();
const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

async function lade({ premium = true, leer = false } = {}) {
  vi.resetModules();
  const karte = { "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", ...(premium ? { "zwilling:regler_premium_1213": "an" } : {}) };
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE, leer);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  return { W, daten };
}
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });

const P = { fristSetzen: async () => ({}), vorschau: async () => ({}) };
const sauber = (html) => {
  expect(html).not.toMatch(/<select/i);
  expect(html).not.toMatch(/type="date"/);
  expect(html).not.toMatch(/undefined|NaN|\[object/);
};

describe("① le modèle des maillons", () => {
  it("le goulot est « Bestätigt » (88 % pour 95 %, −7 Pkt.) ; Freigegeben et Bilanz restent « nicht gemessen », jamais 0 %", async () => {
    const { daten } = await lade();
    const { anteileAusHistorie, sollJeGliederVoll } = await import("../leitstand/kette.js");
    const { gliederZiele } = await import("../reglerPremium/modellVoll.js");
    const a = anteileAusHistorie(daten.historie.zeilen);
    const m = gliederZiele(a, sollJeGliederVoll(daten.soll.soll, a));
    expect(m.engpass).toBe(3);
    expect(m.glieder.find((g) => g.nr === 3).gapPkt).toBe(-7);
    expect(m.gemessen).toBe(4);
    expect(m.ungemessen.map((g) => g.nr)).toEqual([6, 7]);
    for (const g of m.ungemessen) { expect(g.ist).toBeNull(); expect(g.engpass).toBe(false); expect(g.stand).toBe("ungemessen"); }
  });
  it("sans historique : aucun maillon mesuré, aucun goulot", async () => {
    const { gliederZiele, gliedTrend } = await import("../reglerPremium/modellVoll.js");
    const m = gliederZiele({}, {});
    expect(m.gemessen).toBe(0); expect(m.engpass).toBeNull();
    expect(gliedTrend([0.9, 0.91])).toBeNull();
    expect(gliedTrend([0.97, 0.96, 0.9, 0.88]).delta).toBe(-7.5);
  });
  it("Fristen : les réglées d'abord ; le modèle « <modell>#<nr> » n'a pas de valeur Standard ; verdict A/B", async () => {
    const { W } = await lade();
    const { fristenZeilen, vergleichUrteil } = await import("../reglerPremium/modellVoll.js");
    const z = fristenZeilen(W.FRISTEN);
    expect(z.slice(0, 2).map((f) => f.element).sort()).toEqual(["abfahrt", "plan_bestaetigt"]);
    expect(z.filter((f) => f.eigene.length)).toHaveLength(2);
    expect(z.find((f) => f.art === "schritt").frei).toBe(false);
    expect(vergleichUrteil([{ besser: "b" }, { besser: "b" }, { besser: null }]).satz).toBe("Szenario B hält mehr: besser in 2 von 3 Messgrößen.");
    expect(vergleichUrteil([]).satz).toBe("Keine Messgröße zu vergleichen.");
  });
});

describe("② Glieder premium", () => {
  it("AN : dans le kit commun (.zp), le goulot dit en une phrase, un seul maillon marqué Engpass, la première action évidente", async () => {
    const { W } = await lade();
    const { default: GliederPremium } = await import("../reglerPremium/GliederPremium.jsx");
    const html = r(h(GliederPremium, { daten: W.lesen(true) }));
    sauber(html);
    expect(html).toContain('class="zp"');
    expect(html).toContain("„Bestätigt“ bremst die Kette am stärksten.");
    expect(html).toContain("−7 Pkt.");
    expect((html.match(/data-engpass=""/g) || []).length).toBe(1);
    expect(html).toMatch(/data-glied="bestaetigt" data-stand="gefahr" data-engpass=""/);
    expect(html).toMatch(/data-glied="freigegeben" data-stand="ungemessen"/);
    expect(html).toContain('data-anker="zwilling.regler.glieder.erst"');
    expect(html).toContain("Plan vor Wochenbeginn bestätigt");
    expect(html).toContain("3 Tage");   // la Frist réglée par la Leitung (3 Tage), pas le Standard (2)
  });
  it("sans semaine mesurée : un état vide qui explique, pas un 0 %", async () => {
    const { W } = await lade({ leer: true });
    const { default: GliederPremium } = await import("../reglerPremium/GliederPremium.jsx");
    const html = r(h(GliederPremium, { daten: W.lesen(true) }));
    sauber(html);
    expect(html).toContain("Noch kein Glied gemessen");
    expect(html).not.toMatch(/>0 %</);
    expect(html).not.toContain('data-engpass=""');
    expect((html.match(/nicht gemessen</g) || []).length).toBe(0);   // dit une fois dans l'état vide, pas six fois
  });
  it("AUS : l'onglet de fix2, à l'octet", async () => {
    const { W } = await lade({ premium: false });
    const { Wahl, GliederPremium } = await import("../reglerPremium/index.jsx");
    const { GliederTab } = await import("../leitstand/ReglerVoll.jsx");
    const props = { daten: W.lesen(true), zuFrist: () => {} };
    expect(r(h(Wahl, { p: GliederPremium, a: GliederTab, ...props }))).toBe(r(h(GliederTab, props)));
  });
});

describe("③ Fristen et Vergleich premium", () => {
  it("Fristen AN : « 2 von N » (le catalogue), les réglées en tête, le formulaire en boutons segmentés ; AUS : FristenTab à l'octet", async () => {
    const { W } = await lade();
    const { default: FristenPremium } = await import("../reglerPremium/FristenPremium.jsx");
    const props = { daten: W.lesen(true), P, melden: () => {}, neu: async () => {} };
    const html = r(h(FristenPremium, props));
    sauber(html);
    expect(html).toContain('class="zp"');
    // HF3 (fusion F2B, 13.12) : F2B agrandit le catalogue (Fristen lues aussi par le serveur, 700000) : chaque Frist connue reste listée
    const { FRISTEN_KATALOG } = await import("../leitstand/fristenWirken.js");
    expect(FRISTEN_KATALOG).toHaveLength(26);
    expect(html).toContain(`2 von ${FRISTEN_KATALOG.length} Fristen sind eingestellt`);
    const reihen = [...html.matchAll(/data-frist="([^"]+)"/g)].map((m) => m[1]);
    expect(reihen).toHaveLength(FRISTEN_KATALOG.length);
    expect(reihen.slice(0, 2).sort()).toEqual(["objektiv:plan_bestaetigt", "vorwarnung:abfahrt"]);
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain("Zuerst ein Element wählen oder eingeben.");   // le bouton gelé dit pourquoi, en clair
    await lade({ premium: false });
    const I = await import("../reglerPremium/index.jsx");
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    expect(r(h(I.Wahl, { p: I.FristenPremium, a: FristenTab, ...props }))).toBe(r(h(FristenTab, props)));
  });
  it("Vergleich AN : A et B côte à côte avec les fonctions du plan de la semaine prochaine, un état vide pour le résultat", async () => {
    const { W } = await lade();
    const { default: VergleichPremium } = await import("../reglerPremium/VergleichPremium.jsx");
    const html = r(h(VergleichPremium, { daten: W.lesen(true), P }));
    sauber(html);
    expect(html).toContain('data-szenario-seite="A"');
    expect(html).toContain('data-szenario-seite="B"');
    expect(html).toContain("Noch nicht durchgespielt");
    expect(html).toContain("Zuerst beide Szenarien vollständig wählen.");
    expect((html.match(/data-geste="vergleich-rechnen"[^>]*disabled/g) || []).length).toBe(1);
  });
});

describe("⑤ Q6 (contre-audit ch. 15 « Regler ») : le Soll général comme objectif, les effets croisés calculés", () => {
  it("effets croisés : rapport mesuré des 4 dernières semaines (aval seulement), null sans historique", async () => {
    const { querWirkung } = await import("../reglerPremium/modellVoll.js");
    const a = { 2: [0.99, 0.98, 0.99, 0.99], 3: [0.9, 0.9, 0.8, 0.8], 5: [0.81, 0.81, 0.72, 0.72] };
    expect(querWirkung(a, 3)).toEqual([{ nr: 5, label: "Nachgewiesen", pkt: 0.9 }]);
    expect(querWirkung(a, 7)).toBeNull();
    expect(querWirkung({}, 3)).toBeNull();
  });
  it("Soll général : Ist = dernier maillon mesuré, Soll de la Leitung, atteignable = médiane des 4 meilleures", async () => {
    const { gesamtZiel } = await import("../reglerPremium/modellVoll.js");
    const z = gesamtZiel({ 3: [0.9], 5: [0.86, 0.87, 0.88, 0.86, 0.87, 0.88, 0.89, 0.88] }, [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }]);
    expect(z).toMatchObject({ bis: 5, ist: 0.88, soll: 0.9, quelle: "leitung", erreichbar: 0.88, gapPkt: -2 });
    expect(gesamtZiel({}, [])).toBeNull();
    expect(gesamtZiel({ 3: [0.9] }, []).soll).toBeNull();
  });
  it("écran : la carte Gesamtziel (Leitung : champ + bouton) et l'effet calculé sur la chaîne dans le maillon ouvert", async () => {
    const { W } = await lade();
    const { default: GliederPremium } = await import("../reglerPremium/GliederPremium.jsx");
    const html = r(h(GliederPremium, { daten: W.lesen(true) }));
    sauber(html);
    expect(html).toContain('data-anker="zwilling.regler.glieder.gesamt"');
    expect(html).toMatch(/Bis „Nachgewiesen“ ohne Verlust/);
    expect(html).toContain('data-geste="gesamt-soll"');
    expect(html).toContain('data-anker="zwilling.regler.glieder.quer"');
    expect(html).toContain("gerechnet aus den letzten 4 gemessenen Wochen");
  });
  it("le geste écrit le Soll général par la porte du Leitstand (ziel « gesamt », part 0..1), relu par la chaîne", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/reglerPremium/GliederPremium.jsx"), "utf8");
    expect(src).toMatch(/sollSetzen\(\{ ziel: "gesamt", geste: "ersetzen", wert: n \/ 100, einheit: "anteil"/);
    expect(fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/leitstand/kette.js"), "utf8")).toMatch(/leit\.get\("gesamt"\)/);   // le Soll général relu par sollJeGliederVoll
  });
});

describe("④ placement", () => {
  it("ReglerSeite : une ligne Wahl par onglet du Regler complet ; App.jsx non cité ; aucun fichier du kit D1 modifié ici", () => {
    const seite = fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/etape7/ReglerSeite.jsx"), "utf8");
    for (const [p, a] of [["GliederPremium", "GliederTab"], ["FristenPremium", "FristenTab"], ["VergleichPremium", "VergleichTab"]]) expect(seite).toContain(`<Wahl p={${p}} a={${a}}`);
    for (const f of ["GliederPremium.jsx", "FristenPremium.jsx", "VergleichPremium.jsx", "modellVoll.js"]) {
      const src = fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/reglerPremium", f), "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(src).not.toMatch(/<select|type="date"|App\.jsx/);
    }
  });
});
