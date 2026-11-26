// ============================================================
//  TAGESBERICHT · DESIGN TB.2 lot 7 — les écarts VISIBLES des 18 décisions (audit design prod, 26.11.2026).
//  Chaque point se garde sous la clé tagesbericht:design : AN, la décision ; AUS (absente, « aus », « AN »
//  majuscules, design sans le module), l'écran d'hier (les empreintes AUS restent celles de d-aus-empreintes).
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, band: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()),
  useModulBandMelden: (view, x) => { D.band.push({ view, x }); }, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const AUS = {
  "sans clé design": { [M]: "an" },
  "« aus »": { [M]: "an", [DS]: "aus" },
  "« AN » majuscules": { [M]: "an", [DS]: "AN" },
};
const AN = { [M]: "an", [DS]: "an" };

function rendern(el, band = false) {
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.bandAn = band; D.band = [];
  try { return renderToStaticMarkup(el); } finally { D.bandAn = false; }
}
const team = (start, band = false) => rendern(<TagesberichteTeam heute={HEUTE} start={start} />, band);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("n° 11 : la direction est impersonnelle (Team › Lesen, choix de la personne)", () => {
  it("clé AN : « Wessen Bericht lesen? », aucun « Sie »", () => {
    karte(AN);
    const h = team("lesen");
    expect(h).toContain("Wessen Bericht lesen?");
    expect(h).not.toContain("möchten Sie");
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : la phrase d'hier", (n) => {
    karte(AUS[n]);
    const h = team("lesen");
    expect(h).toContain("Wessen Tagesbericht möchten Sie lesen?");
    expect(h).not.toContain("Wessen Bericht lesen?");
  });
});
