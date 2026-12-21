// ============================================================
//  TAGESBERICHT · M8 heute (HOTFIX 27.11.2026) — clé tagesbericht:design AN : ce que l'écran rend (react-dom/server) et la
//  logique de la carte « Heute » (fonctions pures). Le comportement mesuré dans Chromium (focus, clics, « Weiter »,
//  débords à 390…1920) : heute-browser.test.js. Clé AUS = les octets de la prod : heute-aus-empreintes.test.jsx.
//  Données : la démo de la maison (noms inventés) et un petit monde inventé ; aucune personne réelle.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: von && bis ? D.speicher.team({ von, bis }) : null, laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";
import SchnellLeiste from "../components/SchnellLeiste.jsx";


import HeuteKarte, { heuteListe, ersterUngelesen, naechsterNach, abgegebenIds, heuteText } from "../components/HeuteKarte.jsx";

const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul";
const AN = { [M]: "an", "tagesbericht:design": "an", "tagesbericht:schnell": "an", "tagesbericht:kompakt": "an", "tagesbericht:ziele": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const ablage = new Map();
const stockage = () => { ablage.clear(); return { getItem: (k) => (ablage.has(k) ? ablage.get(k) : null), setItem: (k, v) => ablage.set(k, String(v)),
  removeItem: (k) => ablage.delete(k), clear: () => ablage.clear(), key: (i) => [...ablage.keys()][i] ?? null, get length() { return ablage.size; } }; };
function rendern(el) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(el);
}
const P = (n) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
const TEAM = { personen: [
  { profil_id: P(1), email: "eins@demo.invalid", tage: [] },
  { profil_id: P(2), email: "zwei@demo.invalid", tage: [{ datum: HEUTE, status: "buero", von: "08:00", bis: "16:30", n_erledigt: 2, n_geplant: 1, n_ziel: 0 }] },
  { profil_id: P(3), email: "drei@demo.invalid", tage: [{ datum: HEUTE, status: "urlaub", von: null, bis: null, n_erledigt: 0, n_geplant: 0, n_ziel: 0 }] },
  { profil_id: P(4), email: "vier@demo.invalid", tage: [{ datum: "2026-11-24", status: "buero", n_erledigt: 3, n_geplant: 0, n_ziel: 0 },
    { datum: HEUTE, status: "buero", von: "09:00", bis: null, n_erledigt: 0, n_geplant: 0, n_ziel: 0 }] },
] };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); vi.stubGlobal("localStorage", stockage()); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });

describe("M8 heute · B · la carte « Heute » (logique)", () => {
  it("qui a rempli le jour (un texte, ou un statut sans rapport), qui pas encore — dans l'ordre de la lecture d'équipe", () => {
    const l = heuteListe(TEAM, HEUTE, { [P(1)]: "Eins Demo" });
    expect(l.map((p) => [p.name, p.abgegeben])).toEqual([["Eins Demo", false], ["Zwei", true], ["Drei", true], ["Vier", false]]);
    expect(abgegebenIds(l)).toEqual([P(2), P(3)]);
    expect(heuteListe(null, HEUTE)).toEqual([]);
  });
  it("le premier Bericht du jour pas encore ouvert ; « Weiter » = le suivant, null au bout", () => {
    const l = heuteListe(TEAM, HEUTE);
    expect(ersterUngelesen(l, new Set())).toBe(P(2));
    expect(ersterUngelesen(l, new Set([P(2)]))).toBe(P(3));
    expect(ersterUngelesen(l, new Set([P(2), P(3)]))).toBe(P(2));   // tout ouvert : le premier
    expect(ersterUngelesen(heuteListe({ personen: [TEAM.personen[0]] }, HEUTE), new Set())).toBe(null);
    expect(naechsterNach(l, P(2))).toBe(P(3));
    expect(naechsterNach(l, P(3))).toBe(null);
    expect(naechsterNach(l, P(4))).toBe(P(2));   // ouvert d'ailleurs (pas rempli) : le premier rempli
  });
  it("le rendu : la date du jour, « x von n abgegeben », un bouton par Bericht rempli, les autres sans bouton", () => {
    const h = renderToStaticMarkup(<HeuteKarte heute={HEUTE} liste={heuteListe(TEAM, HEUTE)} gesehen={new Set([P(3)])} onOeffnen={() => {}} />);
    expect(heuteText(HEUTE)).toBe("Mittwoch, 25.11.2026");
    expect(h).toContain("Mittwoch, 25.11.2026");
    expect(h).toContain("<strong>2</strong> von 4 abgegeben");
    expect(h.split('<button type="button" class="tb-heute-person"').length - 1).toBe(2);
    expect(h).toContain("Büro · 08:00–16:30");
    expect(h).toContain("geöffnet");
    expect(h).not.toMatch(/#[0-9a-fA-F]{3,6}\b|gold/);
  });
  it("Cockpit, clé design : la carte « Heute » vient AVANT les Kennzahlen", () => {
    karte(AN);
    const h = rendern(<TagesberichteTeam heute={HEUTE} start="cockpit" />);
    expect(h.indexOf('class="tb-heute"')).toBeGreaterThan(-1);
    expect(h.indexOf('class="tb-heute"')).toBeLessThan(h.indexOf('data-block="kacheln"'));
  });
});

describe("M8 heute · A · « Mein Tagesbericht » (rendu)", () => {
  it("vue gardée « Monat » : sous la clé, l'écran s'ouvre quand même sur aujourd'hui, vue Tag", () => {
    karte(AN);
    globalThis.localStorage.setItem("tagesbericht:ansicht", "monat");
    const h = rendern(<MeinTagesbericht heute={HEUTE} />);
    expect(h).toContain("tb-tag-kopf");
    expect(h).toContain("25.11.2026");
  });
  it("« Wie immer » porte le statut de l'habitude ; la barre « Tag fertig » et « x von n Aufgaben » ; un seul Geplant, à la fin ; aucun Zielbezug", () => {
    karte(AN);
    const h = rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" />);
    expect(h).toMatch(/data-heute="ja"[^>]*>Wie immer · [^<·]+ · \d\d:\d\d–\d\d:\d\d</);
    expect(h).toContain("Tag fertig");
    expect(h).toMatch(/0 von \d+ Aufgaben/);
    expect(h.split(">Geplante Tätigkeiten<").length - 1).toBe(1);
    expect(h.lastIndexOf("tb-thema")).toBeLessThan(h.indexOf(">Geplante Tätigkeiten<"));
    expect(h).not.toMatch(/Zielbezug &amp; Hindernisse|Bezug zu Ziel|Hindernis/);
  });
  it("la barre dit l'enregistrement AUTOMATIQUE seulement quand l'éditeur le demande (auto) ; sinon le texte d'hier", () => {
    karte(AN);
    const mit = renderToStaticMarkup(<SchnellLeiste stand="gespeichert" standText="Gespeichert" um="10:00" x={2} n={4} auto onFertig={() => {}} />);
    const ohne = renderToStaticMarkup(<SchnellLeiste stand="gespeichert" standText="Gespeichert" um="10:00" x={2} n={4} onFertig={() => {}} />);
    expect(mit).toContain("✓ Automatisch gespeichert · 10:00 · 2 von 4 Aufgaben");
    expect(ohne).toContain("✓ Gespeichert · 10:00 · 2 von 4 Aufgaben");
  });
  it("en lecture (la GF) : ni focus prévu, ni « Wie immer », ni barre", () => {
    karte(AN);
    const h = rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />);
    expect(h).not.toContain("Wie immer");
    expect(h).not.toContain("tb-schnell-leiste");
  });
});
