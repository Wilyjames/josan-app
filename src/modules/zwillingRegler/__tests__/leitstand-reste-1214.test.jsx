// ============================================================
//  AUTO-KOMM pour DOK (14.12.2026) — clé zwilling:leitstand_reste_1214 (audit Konzept A, n° 15, 23, 46).
//   ① AUS (absente / « aus » / « AN ») : le Leitstand premium d'aujourd'hui, au caractère près (même HTML que la clé absente) ;
//   ② AN : « Tendenz der Lücke » (n° 15) et « Totzeit » (n° 23) en bas du Leitstand premium ;
//   ③ AN, un maillon qui perd des heures ouvert : « Wer holt die Stunden zurück » (n° 46) dans son détail ;
//   ④ AN sans zwilling:concept_reste_1213 : rien (les composants d'hier vivent sous cette clé).
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js), comme leitstand-premium-1213.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const LS = "zwilling:leitstand_voll_1213";
const PREM = "zwilling:leitstand_premium_1213";
const CR = "zwilling:concept_reste_1213";
const RESTE = "zwilling:leitstand_reste_1214";
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" }, createdAt: `${HEUTE}T06:00:00Z` },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 3 },
];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  return W.leitstand(HEUTE);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const ansicht = async (karte, offenStart = null) => {
  const daten = await lade(karte);
  const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
  return { daten, html: r(h(LeitstandPremiumAnsicht, { daten, faelle: FAELLE, heute: HEUTE, darf: true, onGehZu: () => {}, offenStart })) };
};
const BASIS = { [LS]: "an", [PREM]: "an", [CR]: "an" };

describe("① AUS : le Leitstand premium d'aujourd'hui", () => {
  it("clé absente, « aus », « AN » : même HTML, sans les blocs de la chaîne", async () => {
    const a = (await ansicht(BASIS)).html;
    for (const v of ["aus", "AN", ""]) expect((await ansicht({ ...BASIS, [RESTE]: v })).html).toBe(a);
    expect(a).toContain('data-anker="zwilling.leitstand.premium"');
    expect(a).not.toContain("Tendenz der Lücke");
    expect(a).not.toContain('data-anker="zwilling.kette.totzeit"');
    expect(a).not.toContain('data-anker="zwilling.kette.drill"');
  });
});

describe("② ③ AN : les trois blocs", () => {
  it("n° 15 et n° 23 en bas du Leitstand premium", async () => {
    const { html } = await ansicht({ ...BASIS, [RESTE]: "an" });
    expect(html).toContain("Tendenz der Lücke");
    expect(html).toContain('data-anker="zwilling.kette.totzeit"');
    expect(html.indexOf("Tendenz der Lücke")).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.bedingungen"'));
    expect(html).not.toMatch(/<select|type="date"|undefined|NaN|\[object/);
  });
  it("n° 46 : dans le détail d'un maillon qui perd des heures", async () => {
    const daten = await lade({ ...BASIS, [RESTE]: "an" });
    const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
    const g = leitstandRechnen(daten, FAELLE, HEUTE, "woche").kette.glieder.find((x) => x.nr > 1 && x.gemessen && x.verlust > 0);
    expect(g).toBeTruthy();
    const { html } = await ansicht({ ...BASIS, [RESTE]: "an" }, g.nr);
    expect(html).toContain('data-anker="zwilling.leitstand.detail"');
    expect(html).toContain('data-anker="zwilling.kette.drill"');
    expect(html).toContain("Wer holt die Stunden zurück");
    const zu = (await ansicht({ ...BASIS }, g.nr)).html;
    expect(zu).not.toContain('data-anker="zwilling.kette.drill"');
  });
});

describe("④ AN sans zwilling:concept_reste_1213", () => {
  it("rien : même HTML que la clé absente", async () => {
    const ohne = { [LS]: "an", [PREM]: "an" };
    expect((await ansicht({ ...ohne, [RESTE]: "an" })).html).toBe((await ansicht(ohne)).html);
  });
});
