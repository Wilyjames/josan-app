// ============================================================
//  REPRISE · K8c (15.12.2026, hotfix:lesbar_1215, correction 8 — registre Z · E8) — SUR LA MÊME LAGE, LE MÊME COMPTE.
//  La Kette der Stunde dit Durchgeführt 280, Nachgewiesen 72, Bilanz 0 Std. (le prouvé, g.ist) ; « Jeder Schritt im
//  Vergleich zum Ziel » disait 456 von 563,2 Std pour les trois (81 %), heures encore offen comptées sans le dire, et
//  « Ziel 0 % » sans dire d'où. Sous la clé : la part, le feu et la base suivent le prouvé, la KW est dite, les heures offen
//  sont dites à part, un Ziel de 0 % dit sa source. AUS (absente, « aus », « AN », vide) : le bloc d'hier.
//  Monde fixe du registre Z (zahlen-1215/welt.js, W1L : Lage KW 50, horloge 15.12.2026). UTC et Europe/Berlin.
//
//  OR CALCULÉ À LA MAIN (W1L, KW 50, Basis = Beauftragt 563,2 Std.) :
//    4. Durchgeführt : wirksam 456 = 280 prouvées + 176 offen → 280 / 563,2 = 0,4972 → « 49,7 % », Ziel 100 % → rouge ;
//    5. Nachgewiesen : wirksam 456 = 72 + 384 offen → 72 / 563,2 = 0,1278 → « 12,8 % », Ziel 0 % (aus bekannten Fristen) → vert ;
//    7. Bilanz       : wirksam 456 = 0 + 456 offen → 0 / 563,2 = 0 → « 0 % », Ziel 0 % (Startwert des Konzepts) → vert ;
//    2. Geplant 563,2 / 563,2 = 100 % et 3. Bestätigt 496 / 563,2 = 0,8807 → « 88,1 % » : rien d'offen, la part d'hier, + « KW 50 ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import * as Z from "../zahlen-1215/welt.js";

const LB = "hotfix:lesbar_1215";
let M;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(Z.JETZT));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  M = await import("../zahlen-1215/_messen.js");
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

/** La Lage de W1L (LeitstandPremiumAnsicht) sous la carte du train, la clé lesbar à `v` (undefined : absente). */
async function lage(v) {
  const k = { ...M.KARTEN.train };
  if (v === undefined) delete k[LB]; else k[LB] = v;
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(Z.W1.bestaetigungsTor()); woche.setDurchfuehrung({});
  (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: Z.W1L.PROJEKTE(), sd: null }));
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  return renderToStaticMarkup(createElement(LeitstandPremiumAnsicht, { daten: Z.W1L.daten(), faelle: [], heute: Z.W1.HEUTE, jetzt: new Date(Z.W1.JETZT), darf: true, porten: { autonomieMelden: () => {} } }));
}
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/ /g, " ").replace(/\s+/g, " ").trim();
const block = (h) => (h.match(/<div class="zkr4-block zkr4-breit" data-anker="zwilling\.leitstand\.ampel">[\s\S]*?<\/div>/) || [""])[0];
const pillen = (h) => [...block(h).matchAll(/<li class="zkr4-feu" data-feu="([a-z]+)" data-glied="([a-z]+)"[^>]*>([\s\S]*?)<\/li>/g)]
  .map((m) => ({ feu: m[1], glied: m[2], text: text(m[3].replace(/<button[\s\S]*?<\/button>/g, "")) }));
const kette = (t) => Object.fromEntries([...t.matchAll(/(\d) (Durchgeführt|Nachgewiesen|Bilanz) ([\d.,]+) Std\./g)].map((m) => [m[2], m[3]]));

describe("E8 · « Jeder Schritt im Vergleich zum Ziel » compte comme la Kette der Stunde (même Lage, KW 50)", () => {
  it("AN : l'or calculé à la main — la part, la base, la KW, les heures offen à part, la source d'un Ziel de 0 %, le feu", async () => {
    const h = await lage("an");
    expect(pillen(h)).toEqual([
      { feu: "gruen", glied: "geplant", text: "2. Geplant 100 % (Ziel 100 %) · 563,2 von 563,2 Std · KW 50" },
      { feu: "rot", glied: "bestaetigt", text: "3. Bestätigt 88,1 % (Ziel 100 %) · 496 von 563,2 Std · KW 50" },
      { feu: "rot", glied: "durchgefuehrt", text: "4. Durchgeführt 49,7 % (Ziel 100 %) · 280 von 563,2 Std · KW 50 · 176 Std. noch nicht erfasst" },
      { feu: "gruen", glied: "nachgewiesen", text: "5. Nachgewiesen 12,8 % (Ziel 0 % · aus bekannten Fristen) · 72 von 563,2 Std · KW 50 · 384 Std. noch nicht erfasst" },
      { feu: "gruen", glied: "bilanz", text: "7. Bilanz 0 % (Ziel 0 % · Startwert des Konzepts) · 0 von 563,2 Std · KW 50 · 456 Std. noch nicht erfasst" },
    ]);
  }, 120000);
  it("AN : même valeur que la Kette der Stunde sur la même page (Durchgeführt 280, Nachgewiesen 72, Bilanz 0) ; prouvé + offen = l'ancien 456", async () => {
    const h = await lage("an"), t = text(h);
    const k = kette(t);
    expect(k).toEqual({ Durchgeführt: "280", Nachgewiesen: "72", Bilanz: "0" });
    for (const p of pillen(h).filter((x) => ["durchgefuehrt", "nachgewiesen", "bilanz"].includes(x.glied))) {
      const m = p.text.match(/· ([\d.,]+) von 563,2 Std · KW 50 · ([\d.,]+) Std\. noch nicht erfasst$/);
      expect(m, p.text).not.toBeNull();
      expect(m[1]).toBe(k[{ durchgefuehrt: "Durchgeführt", nachgewiesen: "Nachgewiesen", bilanz: "Bilanz" }[p.glied]]);
      expect(Number(m[1]) + Number(m[2])).toBe(456);
    }
    expect(t).not.toContain("456 von 563,2 Std");
  }, 120000);
  for (const [nom, v] of [["absente", undefined], ["« aus »", "aus"], ["« AN »", "AN"], ["vide", ""]]) it(`AUS (${nom}) : le bloc d'hier — 81 % et sans base, ni KW, ni heures offen`, async () => {
    const p = pillen(await lage(v));
    expect(p.map((x) => x.text)).toEqual([
      "2. Geplant 100 % (Ziel 100 %)", "3. Bestätigt 88,1 % (Ziel 100 %)", "4. Durchgeführt 81 % (Ziel 100 %)",
      "5. Nachgewiesen 81 % (Ziel 0 %)", "7. Bilanz 81 % (Ziel 0 %)",
    ]);
    expect(p.map((x) => x.feu)).toEqual(["gruen", "rot", "rot", "gruen", "gruen"]);
  }, 120000);
});
