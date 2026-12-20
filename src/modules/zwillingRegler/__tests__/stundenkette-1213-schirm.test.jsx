// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — L'ÉCRAN « Kette der Stunde » (rendu serveur, monde INVENTÉ).
//   ① AUS : la Lage d'hier (aucune chaîne) ; AN : la chaîne en tête pour Geschäftsführung et Administrator seulement
//   ② la vue : 7 maillons, Lücke, Engpass, « nicht gemessen », Soll avec son origine, 8 conditions ; aucun <select> ni date
//   ③ les refus en allemand simple
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const CLE = "zwilling:stundenkette_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
vi.setConfig({ testTimeout: 120000 });   // chaque cas recharge l'arbre des modules (resetModules) : lent quand la machine est chargée
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function lageHtml(karte, drole) {
  await lade(karte);
  const Lage = (await import("../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  return r(h(Lage, { drole, jetzt: JETZT, name: "", lage: lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} }),
    radarLaden: async () => null, relaisLaden: async () => null }));
}

describe("① le montage", () => {
  it("AUS : aucune chaîne ; AN : Geschäftsführung et Administrator seulement", async () => {
    expect(await lageHtml({}, "chefin")).not.toContain("zwilling.stundenkette");
    expect(await lageHtml({ [CLE]: "an" }, "chefin")).toContain("zwilling.stundenkette");
    expect(await lageHtml({ [CLE]: "an" }, "master")).toContain("zwilling.stundenkette");
    expect(await lageHtml({ [CLE]: "an" }, "einsatzleiter")).not.toContain("zwilling.stundenkette");
  });
});

const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i === 0 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();

// correctif 13.12 (audit A) : les conditions se mesurent sur les 4 semaines à venir — une semaine suivante inventée
const WOCHE_NEXT = { ...WOCHE, tag: "KW51-erfunden", monday: "2026-12-14",
  blocks: WOCHE.blocks.map((bl) => ({ ...bl, days: bl.days.map((d, i) => ({ ...d, sid: `n-${i}` })) })) };

describe("② la vue", () => {
  it("7 maillons, Lücke, Engpass, « nicht gemessen », Soll avec origine, 8 conditions", async () => {
    await lade({ [CLE]: "an" });
    const { StundenKetteAnsicht } = await import("../components/StundenKette.jsx");
    const html = r(h(StundenKetteAnsicht, { daten: { weeks: [WOCHE, WOCHE_NEXT], lnState: {}, soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt" }] }, stand: JETZT },
      faelle: [{ regel: "einweisung_fehlt", sid: "n-0" }, { regel: "nachweis_laeuft_ab", sid: "sid-0" }], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true }));
    expect(html.match(/data-glied="/g)).toHaveLength(7);
    expect(html).toContain("Lücke");
    expect(html).toContain("Engpass");
    expect(html).toContain("nicht gemessen");   // maillons 6 et 7
    expect(html).toContain("Soll 90 %");          // la Leitung
    expect(html).toContain("Soll 97 %");          // le Startwert
    expect(html.match(/data-bedingung="/g)).toHaveLength(8);
    expect(html).toMatch(/data-bedingung="einweisung" data-rot=""><span>[^]*?<\/span><b>[^<]*blockiert<\/b>/);   // Schicht à venir : heures bloquées
    expect(html).toMatch(/data-bedingung="person_regel" data-rot=""><span>[^]*?<\/span><b>1 Fall<\/b>/);       // Schicht passée : un cas, pas d'heure
    expect(html).toMatch(/data-bedingung="system"><span>[^]*?<\/span><b data-leer="">nicht gemessen<\/b>/);   // aucune règle : jamais « in Ordnung »
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("plan non lu : la phrase, jamais un zéro", async () => {
    await lade({ [CLE]: "an" });
    const { StundenKetteAnsicht } = await import("../components/StundenKette.jsx");
    expect(r(h(StundenKetteAnsicht, { daten: { weeks: null }, heute: "2026-12-10" }))).toContain("Wochenplan nicht gelesen");
    expect(r(h(StundenKetteAnsicht, { daten: null, heute: "2026-12-10" }))).toContain("wird gemessen");
  });
});

describe("③ les refus", () => {
  it("en allemand simple", async () => {
    const { refusText } = await import("../stundenKetteLaden.js");
    expect(refusText({ code: "42501" })).toBe("Nur die Geschäftsführung oder der Administrator kann das Soll festlegen.");
    expect(refusText({ code: "zzz" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
  });
});
