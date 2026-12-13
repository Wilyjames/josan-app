// ============================================================
//  Z1 · Q6 15.6 (13.12.2026) — le curseur libre du Leitstand premium, clé zwilling:q6_konzept_1213.
//   ① positions : −12..+4 semaines, les trois clés d'hier gardent leur fenêtre ; passé entier, présent jusqu'à aujourd'hui,
//      futur en prévision ; bornes de lecture ;
//   ② rejeu : une semaine trois semaines en arrière se calcule (même moteur) ;
//   ③ AN : ‹ KW … › à la place des trois puces, aucun <select> ni date ; AUS : les trois puces d'hier.
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = "2026-12-10";   // jeudi, KW 50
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

describe("① les positions", () => {
  it("trois clés d'hier inchangées ; w:N borné ; passé entier, futur en prévision ; bornes de lecture", async () => {
    const Z = await import("../q6/zeitraum.js");
    const { zeitraumFenster } = await import("../leitstand/ausnahmen.js");
    for (const k of ["vorwoche", "woche", "naechste"]) expect(Z.fensterFrei(k, HEUTE)).toEqual(zeitraumFenster(k, HEUTE));
    expect(Z.fensterFrei("w:0", HEUTE)).toEqual(zeitraumFenster("woche", HEUTE));
    expect(Z.fensterFrei("w:-3", HEUTE)).toEqual({ montag: "2026-11-16", bis: "2026-11-22", vorschau: false });
    expect(Z.fensterFrei("w:3", HEUTE)).toEqual({ montag: "2026-12-28", bis: null, vorschau: true });
    expect(Z.versatz("w:-12")).toBe(-12);
    expect(Z.versatz("w:-13")).toBeNull();
    expect(Z.versatz("w:5")).toBeNull();
    expect(Z.versatz("x")).toBeNull();
    expect(Z.spanne(HEUTE)).toEqual({ von: "2026-09-14", bis: "2027-01-04" });
    expect(Z.wochenText("woche", HEUTE)).toBe("KW 50 · 07.12.–13.12.");
    expect(Z.wochenText("w:4", HEUTE)).toBe("KW 1 · 04.01.–10.01.");
  });
});

describe("② le rejeu d'une semaine passée", () => {
  it("w:-3 calcule la chaîne de cette semaine-là (plan lu dans la spanne)", async () => {
    await lade({ [LS]: "an", [Q6]: "an" });
    const W = await import("./hotfix-regler-1213.welt.js");
    const daten = W.leitstand(HEUTE);
    const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
    const r3 = leitstandRechnen(daten, [], HEUTE, "w:-3");
    expect(r3).not.toBeNull();
    expect(r3.fenster).toMatchObject({ montag: "2026-11-16", vorschau: false });
    expect(r3.kette.glieder.length).toBe(7);
  });
});

describe("③ le curseur à l'écran", () => {
  const html = async (karte, zeitraumStart = "woche") => {
    await lade(karte);
    const W = await import("./hotfix-regler-1213.welt.js");
    const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
    return r(h(LeitstandPremiumAnsicht, { daten: W.leitstand(HEUTE), faelle: [], heute: HEUTE, darf: true, zeitraumStart, onGehZu: () => {}, porten: { sollSetzen: async () => ({}), autonomieMelden: async () => ({}) } }));
  };
  it("AN : ‹ KW 50 › ; à −12 le recul est fermé ; aucun <select>, aucune date", async () => {
    const x = await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" });
    expect(x).toContain('class="zqz"');
    expect(x).toContain("KW 50 · 07.12.–13.12.");
    expect(x).not.toMatch(/<select|type="date"/);
    const alt = await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" }, "w:-12");
    expect(alt).toMatch(/data-geste="zeit-zurueck" disabled=""/);
    expect(alt).toContain("Eine vergangene Woche, nachgespielt.");
  });
  it("AUS (absente, « aus », « AN ») : les trois puces d'hier, aucun curseur", async () => {
    const ohne = await html({ [LS]: "an", [PREM]: "an" });
    expect(ohne).not.toContain('class="zqz"');
    expect(ohne).toContain('data-filter="vorwoche"');
    for (const v of ["aus", "AN"]) expect(await html({ [LS]: "an", [PREM]: "an", [Q6]: v })).toBe(ohne);
  });
});
