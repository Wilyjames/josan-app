// FIX-CHIFFRES 16.12.2026 — G9 / G10 (clé hotfix:fenster_soll_1216).
//  G9 : un Soll de condition « je Woche » est ramené à la fenêtre des conditions (aujourd'hui + Vorlauf = 29 jours) avant
//       d'être retranché des heures bloquées ; le poids suit. G10 : la liste du maillon 5 dit sa période.
// Clé AUS : la forme d'hier, à l'octet.
import { describe, it, expect, vi, afterEach } from "vitest";

const BASIS = { "zwilling:regler_eine_seite_1213": "an" };
async function lade(karte) {
  vi.resetModules();
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return import("../../modules/zwillingRegler/leitstand/kette.js");
}
afterEach(() => vi.resetModules());

const KETTE = { luecke: 0, glieder: [
  { nr: 1, gemessen: true, wirksam: 100, verlust: 0, profil: null },
  { nr: 2, gemessen: true, wirksam: 90, verlust: 10, profil: "disposition" },
] };
const BED = [{ key: "unterkunft", profil: "verwaltung", stunden: 64, gemessen: true }];
const LEITUNG = [{ ziel: "bedingung:unterkunft", wert: 16, einheit: "stunden", stand: "2026-12-01" }];

describe("G9 · Soll je Woche gegen Stunden der Fenster", () => {
  it("clé AUS : 64 − 16 = 48 Std. pèsent (hier)", async () => {
    const k = await lade({ ...BASIS });
    const o = k.profilSollAusGesamt(KETTE, {}, BED, { leitung: LEITUNG });
    expect(o.verwaltung.blockiert_soll_h).toBe(16);
    expect(o.verwaltung.blockiert_soll_tage).toBeUndefined();
    expect(o.verwaltung.gewicht).toBeCloseTo(48 / 58, 3);
  });
  it("clé AN : 16 Std. je Woche × 29 Tage / 7 = 66,3 Std. admises → la condition ne pèse plus", async () => {
    const k = await lade({ ...BASIS, "hotfix:fenster_soll_1216": "an" });
    const o = k.profilSollAusGesamt(KETTE, {}, BED, { leitung: LEITUNG });
    expect(o.verwaltung.blockiert_soll_h).toBe(66.3);
    expect(o.verwaltung.blockiert_soll_tage).toBe(29);
    expect(o.verwaltung.blockiert_soll_woche_h).toBe(16);
    expect(o.verwaltung.gewicht).toBe(0);
    expect(o.disposition.gewicht).toBe(1);
  });
  it("les fonctions pures : fenêtre inconnue → null, jamais 0 ; le texte dit la règle", async () => {
    const f = await import("../../lib/hotfixFensterSoll1216.js");
    expect(f.fensterTage(28)).toBe(29);
    expect(f.fensterTage(null)).toBeNull();
    expect(f.sollImFenster(16, null)).toBeNull();
    expect(f.sollImFenster(0, 29)).toBeNull();
    const std = (x) => `${String(x).replace(".", ",")} Std.`;
    expect(f.erlaubtText(66.3, 29, 16, std)).toBe("erlaubt 66,3 Std. in 29 Tagen (16 Std. je Woche)");
    expect(f.zeitraumText({ text: "KW 50–51 · 07.12.–15.12.2026" })).toBe("Zeitraum: KW 50–51 · 07.12.–15.12.2026");
    expect(f.zeitraumText(null)).toBe("");
  });
});

describe("G10 · la liste du maillon 5 dit sa période", () => {
  const FAKTEN = { gesamt: 12, ohneFakt: 4, arten: [] };
  async function rechnen(karte) {
    vi.resetModules();
    vi.doMock("../../modules/zwillingRegler/kettePremium/wahrheit.js", () => ({
      ketteBerechnen: () => ({ kette: { glieder: [{ nr: 5, lnFakten: FAKTEN }] }, zeitraum: { text: "KW 50–51 · 07.12.–15.12.2026" } }),
    }));
    (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
    (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
    const m = await import("../../modules/zwillingRegler/leitstandPremium/ketteImLeitstand.js");
    const r = m.ketteImLeitstandRechnen({ weeks: [] }, "2026-12-16", 5);
    vi.doUnmock("../../modules/zwillingRegler/kettePremium/wahrheit.js");
    return r;
  }
  it("clé AUS : l'objet d'hier, sans période", async () => {
    expect((await rechnen({})).lnFakten).toBe(FAKTEN);
  });
  it("clé AN : « Zeitraum: KW 50–51 · 07.12.–15.12.2026 »", async () => {
    const r = await rechnen({ "hotfix:fenster_soll_1216": "an" });
    expect(r.lnFakten.zeitraum).toBe("Zeitraum: KW 50–51 · 07.12.–15.12.2026");
    expect(r.lnFakten.gesamt).toBe(12);
  });
});
