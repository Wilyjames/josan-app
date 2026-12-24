// ============================================================
//  Z1 · Q6 16.6 + annexe 6 (13.12.2026) — la carte « Aus den Fakten » du Leitstand premium, clé zwilling:q6_konzept_1213.
//   ① AN : par règle nommée, la semaine prochaine attendue (moyenne des 4 dernières semaines, dite), les Fristen
//      d'aujourd'hui/demain vorgewarnt, l'inhabituel ; historique court : dit, sans chiffre ; aucun identifiant brut
//   ② la lecture : AN appelle le préavis et la prévision ; AUS n'appelle rien et ne pose aucune clé
//   ③ AUS (absente, « aus », « AN ») : l'écran d'hier à l'octet
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = "2026-12-10";
const LS = "zwilling:leitstand_voll_1213";
const PREM = "zwilling:leitstand_premium_1213";
const Q6 = "zwilling:q6_konzept_1213";

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const VB = { montag_heute: "2026-12-07", wochen: 8, mindest_wochen: 5, regeln: [
  { regel: "ln_fehlt", wochen: [], diese_woche: 10, offen: 4, droht: 2, verlauf_wochen: 6, stand: "gemessen", prognose_naechste: 2.5, prognose_art: "schnitt_4_wochen", ungewoehnlich: true },
  { regel: "abwesenheit_offen", wochen: [], diese_woche: 1, offen: 1, droht: 0, verlauf_wochen: 2, stand: "zu_wenig_verlauf", prognose_naechste: null, prognose_art: "schnitt_4_wochen", ungewoehnlich: false },
  { regel: "regel_ohne_text_xyz", wochen: [], diese_woche: 3, offen: 3, droht: 0, verlauf_wochen: 8, stand: "gemessen", prognose_naechste: 3, prognose_art: "schnitt_4_wochen", ungewoehnlich: false },
] };

const html = async (karte, vb) => {
  await lade(karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
  const daten = { ...W.leitstand(HEUTE), ...(vb === undefined ? {} : { vorausblick: vb }) };
  return r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: HEUTE, darf: true, onGehZu: () => {}, porten: { sollSetzen: async () => ({}), autonomieMelden: async () => ({}) } }));
};

describe("① AN : la prévision tirée des faits", () => {
  it("règles nommées, prévision dite, Fristen vorgewarnt, inhabituel ; historique court sans chiffre ; aucun identifiant brut", async () => {
    const x = await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" }, VB);
    expect(x).toContain('data-anker="zwilling.leitstand.vorausblick-fakten"');
    expect(x).toContain("Aus den Fakten · nächste Woche");
    expect(x).toContain("Leistungsnachweis fehlt");
    expect(x).toContain("≈ 2,5");
    expect(x).toContain("10 diese Woche · erwartet: Schnitt der letzten 4 Wochen · 2 mit Frist heute oder morgen — vorgewarnt · ungewöhnlich viele");
    expect(x).toMatch(/data-regel="ln_fehlt" data-ton="gefahr"/);
    expect(x).toContain("Abwesenheit offen");
    expect(x).toContain("zu wenig Verlauf für eine Prognose");
    expect(x).not.toContain("regel_ohne_text_xyz");
    expect(x).not.toMatch(/<select|type="date"/);
  });
  it("dit sur combien de semaines elle s'appuie, dès la première (24.12.2026) ; aucune semaine close : aucun chiffre", async () => {
    const { verlaufText } = await import("../q6/FaktenVorausblick.jsx"), t = (n, stand = "gemessen") => verlaufText({ stand, verlauf_wochen: n });
    expect([1, 2, 3, 4, 8].map((n) => t(n))).toEqual(["erwartet: wie letzte Woche, bisher gibt es nur eine", "erwartet: Schnitt aus 2 Wochen, mehr gibt es noch nicht",
      "erwartet: Schnitt aus 3 Wochen, mehr gibt es noch nicht", "erwartet: Schnitt der letzten 4 Wochen", "erwartet: Schnitt der letzten 4 Wochen"]);
    expect(t(0, "zu_wenig_verlauf")).toBe("noch keine abgeschlossene Woche"); expect(t(2, "zu_wenig_verlauf")).toBe("zu wenig Verlauf für eine Prognose");
  });
  it("rien de lisible (refus, vide) : pas de carte", async () => {
    for (const v of [null, { regeln: [] }, undefined]) expect(await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" }, v)).not.toContain("vorausblick-fakten");
  });
});

describe("② la lecture", () => {
  const lesen = async (karte) => {
    await lade(karte);
    vi.doMock("../../../lib/storage.js", () => ({ sGet: async () => null }));
    const L = await import("../leitstand/laden.js");
    const nichts = async () => ({ fehler: true, code: "" });
    const porten = { historieLesen: nichts, historieSpanne: nichts, fristenWirksam: nichts,
      vorwarnungMelden: vi.fn(async () => ({ neu: 1, geschlossen: 0, offen: 1 })), vorausblickFakten: vi.fn(async () => VB) };
    const d = await L.leitstandLesen(HEUTE, { porten, profil: "einsatzleiter" });
    vi.doUnmock("../../../lib/storage.js");
    return { d, porten };
  };
  it("AN : préavis émis et prévision lue ; AUS : rien appelé, aucune clé posée", async () => {
    const an = await lesen({ [LS]: "an", [Q6]: "an" });
    expect(an.porten.vorwarnungMelden).toHaveBeenCalledTimes(1);
    expect(an.porten.vorausblickFakten).toHaveBeenCalledTimes(1);
    expect(an.d.vorausblick).toEqual(VB);
    const aus = await lesen({ [LS]: "an" });
    expect(aus.porten.vorwarnungMelden).not.toHaveBeenCalled();
    expect(aus.porten.vorausblickFakten).not.toHaveBeenCalled();
    expect("vorausblick" in aus.d).toBe(false);
  });
});

describe("③ AUS : à l'octet", () => {
  it("l'écran d'hier, même si des données traînent", async () => {
    const ohne = await html({ [LS]: "an", [PREM]: "an" }, undefined);
    for (const v of ["aus", "AN"]) expect(await html({ [LS]: "an", [PREM]: "an", [Q6]: v }, VB)).toBe(ohne);
    expect(await html({ [LS]: "an", [PREM]: "an" }, VB)).toBe(ohne);
  });
});
