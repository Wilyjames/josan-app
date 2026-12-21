// ============================================================
//  AUTO-KOMM pour DOK (14.12.2026) — zwilling:leitstand_reste_1214 : la ligne « Totzeit » dit ce qui dépasse.
//   ① le cas relu par DOK (médian 1,7 Std., la plus ancienne attend 79,5 Tage, limite 3 Tage) : AUS « 1,7 Std. … über Grenze ·
//      Grenze 3 Tage » ; AN « 79,5 Tage » en gras, « älteste wartet 79,5 Tage — über Grenze (3 Tage) », tout en Tage ;
//   ② médian au-dessus de la limite → « Median … — über Grenze (…) » ; sous la limite → « im Rahmen (…) » ; limite 24 h → Std. ;
//   ③ seulement des attentes, pas encore de mesure ; boucle non mesurée → « nicht gemessen » ;
//   ④ le Leitstand premium : AUS = la ligne d'hier (même HTML pour clé absente / « aus ») ; AN = la ligne claire.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { totzeitKlartext, dauerIn, einheitVon, TotzeitKlar } from "../leitstandPremium/TotzeitKlar.jsx";

const LN = { key: "ln", label: "Schicht → Leistungsnachweis eingegangen", grenzeH: 72 };
const FALL = { ...LN, gemessen: true, n: 5, medianH: 1.7, p90H: 3, wartend: 12, aeltesteWartendH: 1908, beobachter: true };

describe("la ligne Totzeit claire (AN)", () => {
  it("① le cas relu : la valeur jugée en gras, la cause nommée, une seule unité", () => {
    expect(totzeitKlartext(FALL)).toEqual({ wert: "79,5 Tage", urteil: "älteste wartet 79,5 Tage — über Grenze (3 Tage)", ok: false, details: ["Median 0,1 Tage aus 5 · 90 %: 0,1 Tage", "12 warten"] });
    const html = r(h(TotzeitKlar, { t: FALL }));
    expect(html).toContain('<strong>79,5 Tage</strong>');
    expect(html).toContain("<em>älteste wartet 79,5 Tage — über Grenze (3 Tage)</em>");
    expect(html).not.toMatch(/Std\./);
    expect(html).toContain('data-totzeit="ln"'); expect(html).toContain("data-beobachter");
  });
  it("② médian au-dessus / sous la limite ; limite 24 h en Std.", () => {
    expect(totzeitKlartext({ ...LN, gemessen: true, n: 4, medianH: 96, p90H: 120, wartend: 1, aeltesteWartendH: 30, beobachter: true }))
      .toEqual({ wert: "4 Tage", urteil: "Median 4 Tage — über Grenze (3 Tage)", ok: false, details: ["Median 4 Tage aus 4 · 90 %: 5 Tage", "1 warten (älteste 1,3 Tage)"] });
    const durch = { key: "durchfuehrung", label: "Schicht → Durchführung festgestellt", grenzeH: 24, gemessen: true, n: 9, medianH: 5.25, p90H: 11, wartend: 0, aeltesteWartendH: null, beobachter: false };
    expect(totzeitKlartext(durch)).toEqual({ wert: "5,3 Std.", urteil: "im Rahmen (24 Std.)", ok: true, details: ["Median 5,3 Std. aus 9 · 90 %: 11 Std."] });
    expect(r(h(TotzeitKlar, { t: durch }))).toContain('<em data-ton="ok">im Rahmen (24 Std.)</em>');
    expect(einheitVon(48)).toBe("tage"); expect(einheitVon(47)).toBe("std"); expect(dauerIn(24, "tage")).toBe("1 Tag"); expect(dauerIn(null, "std")).toBe("—");
  });
  it("③ seulement des attentes ; non mesurée", () => {
    expect(totzeitKlartext({ ...LN, gemessen: false, n: 0, medianH: null, wartend: 3, aeltesteWartendH: 100, beobachter: true }))
      .toEqual({ wert: "4,2 Tage", urteil: "älteste wartet 4,2 Tage — über Grenze (3 Tage)", ok: false, details: ["noch keine abgeschlossene Messung", "3 warten"] });
    expect(r(h(TotzeitKlar, { t: { ...LN, gemessen: false, wartend: 3, aeltesteWartendH: 100, beobachter: true } }))).toContain('<strong data-wartet="">4,2 Tage</strong>');
    expect(totzeitKlartext({ ...LN, gemessen: false, wartend: null })).toBe(null);
    expect(r(h(TotzeitKlar, { t: { ...LN, gemessen: false, wartend: null } }))).toContain('<strong data-leer="">nicht gemessen</strong>');
  });
});

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
async function seite(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = await W.leitstand(HEUTE);
  const { PremiumSeite } = await import("../conceptReste/PremiumReste.jsx");
  return r(h(PremiumSeite, { daten, heute: HEUTE, von: "", wahr: !!daten.wahr, jetzt: new Date(`${HEUTE}T12:00:00Z`) }));
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("④ PremiumSeite (monde inventé) : AUS = la ligne d'hier, AN = la ligne claire", () => {
  const BASIS = { "zwilling:concept_reste_1213": "an" };
  it("même HTML pour clé absente, « aus », « AN » ; AN : la cause nommée, jamais « über Grenze · Grenze »", async () => {
    const a = await seite(BASIS);
    for (const v of ["aus", "AN"]) expect(await seite({ ...BASIS, "zwilling:leitstand_reste_1214": v })).toBe(a);
    expect(a).toMatch(/<\/em> · Grenze /);   // la ligne d'hier
    const an = await seite({ ...BASIS, "zwilling:leitstand_reste_1214": "an" });
    expect(an).not.toMatch(/<\/em> · Grenze /);
    expect(an).toMatch(/— über Grenze \(\d+(,\d)? (Tage|Tag|Std\.)\)<\/em>|im Rahmen \(\d+(,\d)? (Tage|Tag|Std\.)\)<\/em>/);
    expect((an.match(/data-totzeit="/g) || []).length).toBe((a.match(/data-totzeit="/g) || []).length);
    expect(an).not.toMatch(/undefined|NaN|\[object/);
  });
});
