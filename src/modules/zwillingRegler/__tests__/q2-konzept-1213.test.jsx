// ============================================================
//  Z1 · Q2 (13.12.2026) — contre-audit du concept, ch. 5 et 6 : les manques corrigés sous zwilling:q2_konzept_1213.
//   ① concept ch. 5, capacité 7 « Simuler » : « Et si un cinquième chantier commence ? » — calcul pur sur le plan de
//      la semaine prochaine (monde inventé hotfix-regler-1213.welt.js : Nord 4 personnes lu–je, Süd 3 personnes lu–me)
//   ② le simulateur commun « Personal fällt aus » (cas dur « drei Sipo krank ») : exécuté, plus seulement lu
//   ③ l'écran Vergleich : AUS = aucune trace de la sorte neuve ; AN = la pastille « Neue Baustelle », sans <select> ni date
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

async function lade({ q2 = false } = {}) {
  vi.resetModules();
  const karte = { "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_premium_1213": "an", ...(q2 ? { "zwilling:q2_konzept_1213": "an" } : {}) };
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  return { W, daten, naechste: daten.weeks[2] };
}
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });
const P = { fristSetzen: async () => ({}), vorschau: async () => ({}) };
const zeile = (res, key) => res.zeilen.find((z) => z.key === key);

describe("① « Und wenn eine fünfte Baustelle beginnt? » (concept 5.7)", () => {
  it("4 Personen × 5 Tage × 8 h : Beauftragt +160 h, Geplant et Bestätigt inchangés, 20 Schichten ohne Person, 10 deckbar", async () => {
    const { naechste } = await lade();
    const { neueBaustelleSimulieren } = await import("../q2/neueBaustelle.js");
    const res = neueBaustelleSimulieren({ personen: 4, tage: 5 }, { week: naechste });
    expect(res.fehler).toBeUndefined();
    const b = zeile(res, "glied:1"), g = zeile(res, "glied:2"), c = zeile(res, "glied:3");
    expect(b.simuliert - b.heute).toBe(160);
    expect(g.simuliert).toBe(g.heute);
    expect(c.simuliert).toBe(c.heute);
    expect(zeile(res, "schichten").heute).toBe(25);          // 4×4 + 3×3 Schichten au plan
    expect(zeile(res, "schichten").simuliert).toBe(25);
    expect(zeile(res, "offen").simuliert).toBe(20);
    expect(zeile(res, "deckbar").simuliert).toBe(10);        // Nord : le vendredi ×4 ; Süd : jeudi et vendredi ×3
    expect(res.bedarf).toEqual({ schichten: 20, stunden: 160, deckbar: 10, rest: 10 });
  });
  it("une fonction demandée ne compte que les personnes de cette fonction ; le besoin plafonne ce qui est deckbar", async () => {
    const { naechste } = await lade();
    const { neueBaustelleSimulieren, freieTage } = await import("../q2/neueBaustelle.js");
    expect(zeile(neueBaustelleSimulieren({ personen: 4, tage: 5, funktion: "150 SA" }, { week: naechste }), "deckbar").simuliert).toBe(3);   // le chef d'équipe de Nord (vendredi) et de Süd (jeudi, vendredi)
    expect(zeile(neueBaustelleSimulieren({ personen: 2, tage: 1 }, { week: naechste }), "deckbar").simuliert).toBe(2);
    expect(zeile(neueBaustelleSimulieren({ personen: 2, tage: 1, stundenJeTag: 10 }, { week: naechste }), "glied:1").simuliert
      - zeile(neueBaustelleSimulieren({ personen: 2, tage: 1, stundenJeTag: 10 }, { week: naechste }), "glied:1").heute).toBe(20);
    expect(freieTage([], "").frei).toBe(0);
  });
  it("le plan n'est jamais touché ; sans plan : « plan_fehlt », aucun chiffre ; aucune personne nommée dans le résultat", async () => {
    const { naechste } = await lade();
    const { neueBaustelleSimulieren } = await import("../q2/neueBaustelle.js");
    const avant = JSON.stringify(naechste);
    const res = neueBaustelleSimulieren({ personen: 99, tage: 9 }, { week: naechste });
    expect(JSON.stringify(naechste)).toBe(avant);
    expect(res.bedarf.schichten).toBe(100);                  // bornes : 20 personnes, 5 jours
    expect(JSON.stringify(res)).not.toMatch(/erfunden/);
    expect(neueBaustelleSimulieren({ personen: 2, tage: 2 }, {})).toEqual({ art: "neue_baustelle", fehler: "plan_fehlt", zeilen: [] });
  });
  it("comparable côte à côte au simulateur commun : « drei Sipo krank » contre « neue Baustelle »", async () => {
    const { naechste } = await lade();
    const { simulieren, vergleichen } = await import("../leitstand/simulator.js");
    const { neueBaustelleSimulieren } = await import("../q2/neueBaustelle.js");
    const a = simulieren("ausfall_personal", { funktion: "100 SI", anzahl: 3 }, { week: naechste });
    expect(a.fehler).toBeUndefined();
    expect(zeile(a, "offen").simuliert).toBe(12);            // les 3 Sipo « 100 SI » de Nord : 4 Schichten chacun
    const v = vergleichen(a, neueBaustelleSimulieren({ personen: 2, tage: 3 }, { week: naechste }));
    expect(v.find((z) => z.key === "offen")).toMatchObject({ a: 12, b: 6, besser: "b" });
    expect(v.find((z) => z.key === "deckbar")).toMatchObject({ a: null, b: 6 });
  });
});

describe("② le cas dur du simulateur commun, exécuté", () => {
  it("drei Sipo (fonction « 100 SI ») fallen aus : Geplant baisse de leurs heures, la commande reste, Nord est touché", async () => {
    const { naechste } = await lade();
    const { simulieren } = await import("../leitstand/simulator.js");
    const res = simulieren("ausfall_personal", { funktion: "100 SI", anzahl: 3 }, { week: naechste });
    const g = zeile(res, "glied:2"), b = zeile(res, "glied:1");
    expect(b.simuliert).toBe(b.heute);
    expect(g.heute - g.simuliert).toBe(96);                // 12 Schichten × 8 h
    expect(res.betroffen).toEqual(["Baustelle Nord · Gleis 3"]);
    expect(simulieren("ausfall_personal", {}, {})).toMatchObject({ fehler: "plan_fehlt" });
  });
});

describe("③ l'écran Vergleich", () => {
  const sauber = (html) => { expect(html).not.toMatch(/<select/i); expect(html).not.toMatch(/type="date"/); expect(html).not.toMatch(/undefined|NaN|\[object/); };
  it("AUS : aucune trace de « Neue Baustelle »", async () => {
    const { W } = await lade({ q2: false });
    const { default: V } = await import("../reglerPremium/VergleichPremium.jsx");
    const html = r(h(V, { daten: W.lesen(true), P }));
    sauber(html);
    expect(html).not.toContain("Neue Baustelle");
    expect((html.match(/class="zrv-chip"/g) || []).length).toBeGreaterThan(0);
  });
  it("AN : la pastille « Neue Baustelle » dans A et dans B, à côté des trois sortes d'hier", async () => {
    const { W } = await lade({ q2: true });
    const { default: V } = await import("../reglerPremium/VergleichPremium.jsx");
    const html = r(h(V, { daten: W.lesen(true), P }));
    sauber(html);
    expect((html.match(/>Neue Baustelle</g) || []).length).toBe(2);
    for (const l of ["Personal fällt aus", "Baustelle fällt aus", "Büro fehlt"]) expect((html.match(new RegExp(`>${l}<`, "g")) || []).length).toBe(2);
  });
});
