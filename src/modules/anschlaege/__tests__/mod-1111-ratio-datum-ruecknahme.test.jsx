import process from "node:process";
// ============================================================
//  11.11.2026 · audit du domaine (mod-anschlaege) — CE QUE L'ÉCRAN DIT.
//
//  ① « 3/1 gelesen » : le numérateur comptait toute signature d'ouvrier, visé
//     ou non (Zielgruppe resserrée de « alle » à « sakra », Mitarbeiter parti).
//  ② « Geändert am » lisait le jour UTC : corrigé à 00 h 30, affiché la veille.
//  ③ « bis » affichait un horodatage complet tel quel (« 31T00:00:00.000Z.12.2026 »).
//  ④ ↩ du bureau : la signature rangée sous l'ANCIENNE clé (`d:<prénom>`) ne se
//     retirait pas — « keine Lesebestätigung vorhanden », bouton sans effet.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Le hook se joue sans DOM : l'effet (qui tient `ref` à jour) part au rendu,
// et les deux lectures viennent du magasin de ce banc.
const quelle = { store: { items: [] }, lesungen: {} };
vi.mock("react", async (orig) => ({ ...(await orig()), useEffect: (fn) => { fn(); } }));
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({
    data: queryKey[1] === "state" ? quelle.store : quelle.lesungen,
    isLoading: false, isSuccess: true, refetch: async () => {},
  }),
}));
vi.mock("../../../data/broadcast.js", () => ({ subscribeBroadcast: () => () => {} }));

import { setDemo, MEM, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../repository.js";
import { maGelesenAnzahl, tagLokal, lesungenBilanz } from "../logic.js";
import { useAnschlaege } from "../hooks.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";
import MaAnschlaege from "../components/MaAnschlaege.jsx";

const TZ = process.env.TZ;
// M13, 04.12 : les instants du describe ② (`nachts`, ligne ~85) sont calculés À LA COLLECTE, avant beforeEach :
// le fuseau est aussi épinglé AU CHARGEMENT (rouge en UTC, vert à Berlin). beforeEach/afterEach restent.
process.env.TZ = "Europe/Berlin";
beforeEach(() => {
  process.env.TZ = "Europe/Berlin";
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Nina Brandt", rolle: "einsatzleiter" });
  quelle.store = { items: [] }; quelle.lesungen = {};
});
afterEach(() => { process.env.TZ = TZ; setVerlaufAkteur(null); setDemo(false); });

const Q = {
  mitarbeiter: [{ id: "m1", name: "Ali", funktion: "100 SI" }, { id: "m2", name: "Bea", funktion: "100 SI" },
    { id: "m3", name: "Cem", funktion: "100 SI" }, { id: "m4", name: "Dana", funktion: "300 SAS" }],
  droles: ["einsatzleiter"], istSakra: (m) => /SAS/.test(m.funktion || ""),
};
const NINA = { istDispo: true, drole: "einsatzleiter", id: "d:nina@firma.test", name: "Nina Brandt", frueher: ["d:nina"] };
const AN = { id: "an-1", titel: "LN-Frist", text: "Bis Freitag.", von: "Nina Brandt", zielgruppe: ["sakra"],
  gueltigBis: "2099-12-31", ts: "2026-11-01T08:00:00.000Z" };
const DREI = { "an-1": { m1: "2026-11-02T08:00:00.000Z", m2: "2026-11-02T08:00:00.000Z", m3: "2026-11-02T08:00:00.000Z" } };

/** Le hook, tel qu'un écran le reçoit. */
function hookVon(leser, opts) {
  let api = null;
  const Sonde = () => { api = useAnschlaege(leser, opts); return null; };
  renderToStaticMarkup(<Sonde />);
  return api;
}

describe("① le ratio des Mitarbeiter ne compte que ceux que l'avis VISE", () => {
  it("règle pure : trois signatures hors cible, un Sakra visé qui n'a pas signé → 0", () => {
    expect(lesungenBilanz(DREI, "an-1", 1, AN).gelesen, "MESURE DU TORT : l'ancien numérateur").toBe(3);
    expect(maGelesenAnzahl(AN, DREI, Q)).toBe(0);
    expect(maGelesenAnzahl(AN, { "an-1": { ...DREI["an-1"], m4: "2026-11-03T08:00:00.000Z" } }, Q)).toBe(1);
    expect(maGelesenAnzahl({ ...AN, zielgruppe: "alle" }, DREI, Q)).toBe(3);
  });
  it("une signature d'avant le dernier changement de fond ne compte pas (S72)", () => {
    const a = { ...AN, zielgruppe: "alle", inhaltGeaendertAm: "2026-11-02T12:00:00.000Z" };
    expect(maGelesenAnzahl(a, { "an-1": { m1: "2026-11-02T08:00:00.000Z", m2: "2026-11-03T08:00:00.000Z" } }, Q)).toBe(1);
  });
  it("à l'écran : « 0/1 gelesen », plus jamais « 3/1 »", () => {
    quelle.store = { items: [AN] }; quelle.lesungen = DREI;
    const html = renderToStaticMarkup(<SchwarzesBrett leser={NINA} darfVerwalten empfaengerQuellen={Q} />);
    expect(html).toContain("0/1 gelesen");
    expect(html).not.toContain("3/1");
    expect(html, "et la liste nommée dit la même chose").toContain("1 ohne Lesebestätigung");
  });
});

describe("② « Geändert am » dit le jour d'ICI, pas le jour UTC", () => {
  const nachts = new Date(2026, 8, 25, 0, 30).toISOString();   // 25.09. 00:30 Berlin = 24.09. 22:30 UTC
  it("règle pure", () => {
    expect(nachts.slice(0, 10), "MESURE DU TORT : le jour UTC est la veille").toBe("2026-09-24");
    expect(tagLokal(nachts)).toBe("2026-09-25");
    expect(tagLokal("2026-09-25")).toBe("2026-09-25");
    expect(tagLokal("kaputt")).toBe("kaputt");
    expect(tagLokal(null)).toBe("");
  });
  it("au bureau et chez le Mitarbeiter", () => {
    quelle.store = { items: [{ ...AN, zielgruppe: "alle", geaendertAm: nachts, geaendertGrund: "Tippfehler" }] };
    const buero = renderToStaticMarkup(<SchwarzesBrett leser={NINA} darfVerwalten empfaengerQuellen={Q} />);
    const ma = renderToStaticMarkup(<MaAnschlaege me={{ id: "m1", name: "Ali" }} />);
    for (const html of [buero, ma]) {
      expect(html).toContain("25.09.2026");
      expect(html).not.toContain("24.09.2026");
    }
  });
});

describe("③ « bis » lit aussi un horodatage complet (restauration, import)", () => {
  it("31.12.2099, pas la chaîne brute", () => {
    quelle.store = { items: [{ ...AN, gueltigBis: "2099-12-31T00:00:00.000Z" }] };
    const html = renderToStaticMarkup(<SchwarzesBrett leser={NINA} darfVerwalten empfaengerQuellen={Q} />);
    expect(html).toContain("31.12.2099");
    expect(html).not.toContain("T00:00");
  });
});

describe("④ ↩ retire la signature là où elle EST (ancienne clé du bureau)", () => {
  it("signée sous d:<prénom>, lue comme « gelesen » → le retrait aboutit", async () => {
    const alle = { ...AN, zielgruppe: "alle" };
    const les = { "an-1": { "d:nina": "2026-11-02T08:00:00.000Z", m1: "2026-11-02T09:00:00.000Z" } };
    await sSet(ANSCHLAEGE_KEY, { items: [alle] }); await sSet(LESUNGEN_KEY, les);
    quelle.store = { items: [alle] }; quelle.lesungen = les;
    const an = hookVon(NINA, { verwalten: true, empfaengerQuellen: Q });
    expect(an.hatGelesen("an-1"), "l'écran montre ↩ : la signature compte").toBe(true);
    const r = await an.lesungZuruecknehmen("an-1", null, "Versehen");
    expect(r.ok).toBe(true);
    expect((await sGet(LESUNGEN_KEY, {}))["an-1"]).toEqual({ m1: "2026-11-02T09:00:00.000Z" });
  });
  it("TÉMOIN : la clé d'aujourd'hui passe d'abord, et une clé nommée reste nommée", async () => {
    const alle = { ...AN, zielgruppe: "alle" };
    const les = { "an-1": { "d:nina@firma.test": "2026-11-02T08:00:00.000Z", "d:nina": "2026-11-01T09:00:00.000Z", m1: "x" } };
    await sSet(ANSCHLAEGE_KEY, { items: [alle] }); await sSet(LESUNGEN_KEY, les);
    quelle.store = { items: [alle] }; quelle.lesungen = les;
    const an = hookVon(NINA, { verwalten: true, empfaengerQuellen: Q });
    await an.lesungZuruecknehmen("an-1", null, "Versehen");
    expect(Object.keys((await sGet(LESUNGEN_KEY, {}))["an-1"]).sort()).toEqual(["d:nina", "m1"]);
    await an.lesungZuruecknehmen("an-1", "m1", "falscher Finger");
    expect(Object.keys((await sGet(LESUNGEN_KEY, {}))["an-1"])).toEqual(["d:nina"]);
  });
  it("le hook rend le numérateur des visés", () => {
    quelle.store = { items: [AN] }; quelle.lesungen = DREI;
    expect(hookVon(NINA, { verwalten: true, empfaengerQuellen: Q }).maGelesen("an-1")).toBe(0);
  });
});
