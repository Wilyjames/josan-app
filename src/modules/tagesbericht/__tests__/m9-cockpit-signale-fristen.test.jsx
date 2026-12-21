// ============================================================
//  TAGESBERICHT · M9 — R3 du k97p final : couture du Cockpit « Signale / Ungedeckt » × « Fristen » (TagesberichteTeam).
//  Sous signale AN (ou la tuile ungedeckt AN), le Cockpit rend un fragment PROPRE (C1-d / D1) : « Fristen der Woche »
//  (D5, clé tagesbericht:fristen) doit y rester. MONDE INVENTÉ (la démo de la maison, doubles des hooks de signale-ansicht).
//   ① signale AN + fristen AN : FristenWoche UNE fois, avec la tuile Signale ;
//   ② ungedeckt AN (vertretung + design) + fristen AN : FristenWoche UNE fois, avec la tuile Ungedeckt ;
//   ③ les trois : l'ordre Ungedeckt → Fristen → Signale, chacune une fois ;
//   ④ signale AN, fristen absente ou « aus » : aucune FristenWoche, aucune lecture des Fristen de la semaine.
//  Mutant : la ligne `{fristenAn() ? <FristenWoche heute={heute} /> : null}` retirée du fragment → ①②③ rouges.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
const S = vi.hoisted(() => ({ stamm: null, schreiben: null, plan: null, vplan: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: S.stamm || D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {},
    schreiben: (ops) => (S.schreiben ? S.schreiben(ops) : Promise.resolve(null)), laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  useVertretungsplan: (von, bis, { an = true } = {}) => { S.vplan.push([von, bis, !!an]); return { plan: an ? S.plan : null, laedt: false, fehler: null, neuLaden: () => {} }; },
  tagesberichtNeuLaden: () => {},
}));

const W = vi.hoisted(() => ({ aufrufe: [] }));
vi.mock("../fristenHooks.js", async (orig) => ({
  ...(await orig()),
  useFristenWoche: (von, { an = true } = {}) => {
    W.aufrufe.push([von, !!an]);
    return { daten: an ? { funktionen: [{ funktion_id: "disposition", funktion: "Disposition", termine: [{ frist_id: "f1", faellig_am: "2026-11-27", titel: "Monatsabschluss", zustand: "offen" }] }] } : null, laedt: false, fehler: null, neuLaden() {} };
  },
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", SG = "tagesbericht:signale", V = "tagesbericht:vertretung", DS = "tagesbericht:design";
const FR = "tagesbericht:fristen", UG = "tagesbericht:ungedeckt";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const ANKER = { fristen: 'data-anker="tagesbericht.fristen.woche"', signale: 'data-anker="tagesbericht.signale', ungedeckt: 'data-anker="tagesbericht.ungedeckt' };
const zahl = (h, a) => h.split(a).length - 1;
function cockpit() {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="cockpit" />);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
  S.stamm = null; S.schreiben = null; S.plan = null; S.vplan = []; W.aufrufe = [];
});
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("M9 · R3 — Fristen der Woche dans le Cockpit Signale / Ungedeckt", () => {
  it("① signale AN + fristen AN : FristenWoche une fois, avec la tuile Signale", () => {
    karte({ [M]: "an", [SG]: "an", [FR]: "an" });
    const h = cockpit();
    expect(zahl(h, ANKER.fristen)).toBe(1);
    expect(zahl(h, ANKER.signale)).toBeGreaterThanOrEqual(1);
    expect(h).toContain("Monatsabschluss");
    expect(W.aufrufe.some(([, an]) => an)).toBe(true);
  });
  it("② ungedeckt AN (vertretung + design) + fristen AN : FristenWoche une fois, avec la tuile Ungedeckt", () => {
    karte({ [M]: "an", [V]: "an", [DS]: "an", [UG]: "an", [FR]: "an" });
    const h = cockpit();
    expect(zahl(h, ANKER.fristen)).toBe(1);
    expect(zahl(h, ANKER.ungedeckt)).toBeGreaterThanOrEqual(1);
  });
  it("③ les trois clés : Ungedeckt → Fristen → Signale, chacune présente", () => {
    karte({ [M]: "an", [SG]: "an", [V]: "an", [DS]: "an", [UG]: "an", [FR]: "an" });
    const h = cockpit();
    expect(zahl(h, ANKER.fristen)).toBe(1);
    const [u, f, s] = [h.indexOf(ANKER.ungedeckt), h.indexOf(ANKER.fristen), h.indexOf(ANKER.signale)];
    expect(u).toBeGreaterThan(-1);
    expect(u < f && f < s).toBe(true);
  });
  it.each([
    ["fristen absente", { [M]: "an", [SG]: "an" }],
    ["fristen « aus »", { [M]: "an", [SG]: "an", [FR]: "aus" }],
  ])("④ signale AN, %s : aucune FristenWoche, aucune lecture des Fristen de la semaine", (_n, k) => {
    karte(k);
    const h = cockpit();
    expect(zahl(h, ANKER.fristen)).toBe(0);
    expect(zahl(h, ANKER.signale)).toBeGreaterThanOrEqual(1);
    expect(W.aufrufe).toEqual([]);
  });
});
