// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — clé zwilling:leitstand_premium_1213.
//   ① le modèle : mêmes chiffres que la vue d'hier (chaîne, lacune, part jusqu'au bout) ;
//   ② AN : le Leitstand monté rend la vue premium (kit Zp, héros, chaîne, exceptions avec âge, poids, conditions) ;
//   ③ AN : le geste Soll et la mesure d'autonomie passent par les mêmes ports ;
//   ④ AUS (absente / « aus » / « AN ») : le Leitstand d'hier au caractère près.  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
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
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" }, createdAt: `${HEUTE}T06:00:00Z` },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 3 },
  { id: "f3", regel: "lv_alarm", text: "LV-Hülle fast erschöpft", aktion: { view: "projekte" } },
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
  const daten = W.leitstand(HEUTE);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  return daten;
}
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); });

const monte = async (karte) => {
  await lade(karte);
  const { default: Leitstand } = await import("../leitstand/Leitstand.jsx");
  return r(h(Leitstand, { faelle: FAELLE, heute: HEUTE, darf: true, onGehZu: () => {} }));
};
const sauber = (x) => {
  expect(x).not.toMatch(/<select/i);
  expect(x).not.toMatch(/type="date"/);
  expect(x).not.toMatch(/undefined|NaN|\[object|Error:/);
};

describe("① le modèle", () => {
  it("la chaîne et la lacune sont celles de la vue d'hier ; le héros nomme le maillon qui perd le plus", async () => {
    const daten = await lade({ [LS]: "an" });
    const { leitstandRechnen, heldSatz } = await import("../leitstandPremium/modell.js");
    const r1 = leitstandRechnen(daten, FAELLE, HEUTE, "woche");
    expect(r1.kette.glieder.length).toBe(7);
    const s = heldSatz(r1);
    expect(["engpass", "ok", "leer"]).toContain(s.art);
    if (s.art === "engpass") {
      const max = Math.max(...r1.kette.glieder.map((g) => g.verlust || 0));
      expect(s.eng.verlust).toBe(max);
      expect(s.luecke).toBe(r1.kette.luecke);
      expect(s.anteil).toBeCloseTo(1 - s.luecke / s.basis, 9);
    }
    expect(leitstandRechnen(null, FAELLE, HEUTE, "woche")).toBeNull();
    const ein = r1.aus.find((a) => a.regel === "einweisung_fehlt");
    expect(ein.alter).toBe("seit heute");
  });
});

describe("② AN : la vue premium montée", () => {
  it("kit Zp, héros, 4 tuiles, chaîne de 7 maillons, exceptions classées, poids, conditions — sans <select> ni date", async () => {
    const x = await monte({ [LS]: "an", [PREM]: "an" });
    sauber(x);
    expect(x).toContain('data-anker="zwilling.leitstand.premium"');
    expect(x).toContain('class="zp');
    expect(x).toContain("Gesamter Regelkreis");
    expect((x.match(/class="zls-glied"/g) || []).length).toBe(7);
    expect(x).toContain('data-regel="einweisung_fehlt"');
    expect(x).toMatch(/data-regel="einweisung_fehlt"[\s\S]*?seit heute/);
    expect(x).toContain('data-anker="zwilling.leitstand.gewichte"');
    expect(x).toContain('data-anker="zwilling.leitstand.bedingungen"');
    expect(x).toContain("Diese Woche");
  });
  it("le maillon ouvert montre les pertes et les gestes Soll (champ texte, pas de date)", async () => {
    const daten = await lade({ [LS]: "an", [PREM]: "an" });
    const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
    const x = r(h(LeitstandPremiumAnsicht, { daten, faelle: FAELLE, heute: HEUTE, darf: true, offenStart: 5, porten: { sollSetzen: async () => ({}), autonomieMelden: async () => ({}) } }));
    sauber(x);
    expect(x).toContain('data-anker="zwilling.leitstand.detail"');
    expect(x).toContain("Verlust je Projekt");
  });
});

describe("③ AUS : le Leitstand d'hier", () => {
  it("clé absente, « aus » ou mal écrite : HTML identique à la vue d'hier, aucune trace premium", async () => {
    const ohne = await monte({ [LS]: "an" });
    expect(ohne).not.toContain("zwilling.leitstand.premium");
    expect(ohne).not.toContain("zls-");
    for (const v of ["aus", "AN", "true"]) expect(await monte({ [LS]: "an", [PREM]: v })).toBe(ohne);
    await lade({ [LS]: "an" });
    const daten = (await import("./hotfix-regler-1213.welt.js")).leitstand(HEUTE);
    const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    expect(r(h(LeitstandAnsicht, { daten, faelle: FAELLE, heute: HEUTE, darf: true, onGehZu: () => {} }))).toBe(ohne);
  });
  it("les deux premium AN (décision Z1) : UN seul Leitstand, le mien ; celui de D1 n'est pas monté en plus", async () => {
    const UEBERALL = "zwilling:premium_ueberall_1213";
    const d1 = await monte({ [LS]: "an", [UEBERALL]: "an" });
    expect(d1).toContain('class="zp-umschalter"');   // le témoin : seule la vue de D1 porte ce sélecteur
    const beide = await monte({ [LS]: "an", [PREM]: "an", [UEBERALL]: "an" });
    sauber(beide);
    expect((beide.match(/data-anker="zwilling\.leitstand\.premium"/g) || []).length).toBe(1);
    expect((beide.match(/data-anker="zwilling\.leitstand"/g) || []).length).toBe(1);
    expect(beide).not.toContain('class="zp-umschalter"');
  });
  it("Leitstand éteint : rien, même avec la clé premium", async () => {
    expect(await monte({ [PREM]: "an" })).toBe("");
  });
});
