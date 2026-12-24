// ============================================================
//  r363.8 · TEMPO-ARCH (Deploy-Messung r363.7.1, 01.11.2026) — UNTERKUNFT
//  ÖFFNEN LIEST DAS ARCHIV NICHT.
//
//  BEFUND (Prod, master, warm 4,6 s) : Unterkunft öffnen (Reiter
//  Entscheidung) ruft `app_state_praefix_marken` für
//  `state:eventlog_archiv` (≈ 900 KB, 1,8 s). Leser : die Erfahrung-Karte
//  jedes offenen Falls (`ErfahrungAbschnitt` → `useErfahrungsQuellen` →
//  `erfahrungsQuellenLesen` → `verlaufArchivGezielt`).
//
//  ① Unterkunft-Entscheidung rendern, ihre Lesungen laufen lassen : KEINE
//     Lesung von `state:eventlog_archiv*` — vorher rot, nachher grün ;
//  ② die Karte sagt es : « Ältere Einträge (Archiv) … nicht geladen » und
//     bietet « Archiv laden » an (kein stilles Weglassen) ;
//  ③ wer das Archiv öffnet, bekommt es : `archivAn` → dieselbe gezielte
//     Lesung wie heute, die Quelle einer Lehre aus dem Archiv wird gefunden ;
//  ④ ohne Archiv heißt eine Quelle außerhalb des Fensters « Archiv nicht
//     geladen », nie « nicht mehr im Verlauf » (fehlt: true) ;
//  ⑤ die anderen Wirte (LN, Material) bleiben wie heute : ohne `archiv`
//     liest die Karte sofort mit Archiv.
//
//  Alle Fixtures sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";

// react-query wie im Browser beim ersten Öffnen : jede AKTIVE Erfahrung-
// Abfrage startet ihre Lesung (queryFn) ; die übrigen Abfragen der Ansicht
// rendern leer-gelesen (wie der Bank f2). `vorgabe` legt Daten in den Cache.
const rq = vi.hoisted(() => ({ laeufe: [], schluessel: [], vorgabe: new Map() }));
vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey.join("/") : "";
    if (cle.startsWith("erfahrung/")) {
      rq.schluessel.push({ cle, an: o.enabled !== false });
      if (o.enabled !== false && typeof o.queryFn === "function") rq.laeufe.push(Promise.resolve().then(o.queryFn));
      const data = rq.vorgabe.get(cle);
      return { data, isLoading: data === undefined, isPending: data === undefined, isError: false, error: null, status: data === undefined ? "pending" : "success", isSuccess: data !== undefined, refetch: async () => ({ data }) };
    }
    const data = cle.includes("entscheidung-regeln")
      ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 }
      : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; }  invalidateQueries() {} setQueryData() {} getQueryData() { return undefined; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

vi.setConfig({ testTimeout: 120000 });   // die Maschine ist unter Last : das erste Rendern lädt viele Module
const ARCHIV = "state:eventlog_archiv";
let alterWindow, alterLocal, daten, aufrufe;
const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 1 });
const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
const archivLesungen = () => aufrufe.filter((a) => a.key.startsWith(ARCHIV));

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); aufrufe = []; rq.laeufe = []; rq.schluessel = []; rq.vorgabe = new Map();
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const servir = (art, p, e) => {
    const zeilen = e.map(([k, r]) => ({ key: k, value: r.value }));
    aufrufe.push({ art, key: p, bytes: zeilen.reduce((s, z) => s + z.value.length, 0) });
    return zeilen;
  };
  const storage = {
    PRAEFIX_MAX: 20000,
    async get(key) { const r = daten.get(key); aufrufe.push({ art: "get", key, bytes: r ? r.value.length : 0 }); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { daten.set(key, { value, version: 2 }); return { version: 2 }; },
    async getPraefix(p) { return { zeilen: servir("praefix", p, [...daten.entries()].filter(([k]) => k.startsWith(p)).sort(trier)), abgeschnitten: false }; },
    async getBereich(p, von, bis) { return { zeilen: servir("bereich", p, [...daten.entries()].filter(([k]) => k.startsWith(p) && k >= p + von && k <= p + bis + "￿").sort(trier)), abgeschnitten: false }; },
    async getPraefixMit(p, jetons) {
      const re = new RegExp(jetons.join("|"));
      return { zeilen: servir("marken", p, [...daten.entries()].filter(([k, r]) => k.startsWith(p) && re.test(r.value)).sort(trier)), abgeschnitten: false };
    },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true }, localStorage: globalThis.localStorage, open() {} };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

/** Ein großes Archiv (ein Eintrag mit Unterkunft-Erfahrung darin), eine Lehre, die ihn zitiert. */
function saat() {
  const fueller = "x".repeat(4000);
  for (let j = 0; j < 40; j++) {
    const tag = "2025-0" + (1 + (j % 9)) + "-1" + (j % 10);
    serveur(ARCHIV + "_tag_" + tag + "__" + j, [{ id: "a-" + j, ts: tag + "T08:00:00.000Z", aktion: "schicht_bestaetigt", details: { notiz: fueller } }]);
  }
  serveur(ARCHIV + "_tag_2025-03-01__99", [{ id: "a-uk", ts: "2025-03-01T09:00:00.000Z", aktion: "unterkunft_rueckblick_gesetzt",
    grund: "Ankunft nach 22 Uhr nicht möglich", details: { baustelle: "P-TA-BAUSTELLE", notiz: fueller } }]);
}
async function frisch() {
  vi.resetModules();
  const storage = await import("../../../lib/storage.js");
  storage.setDemo(false);
  return storage;
}
const FALL = {
  mitarbeiterId: "p-ta-ma-1", mitarbeiterName: "P-TA-MA-FERN", baustelle: "P-TA-BAUSTELLE",
  tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"],
  nachtSchicht: false, routeKm: 400, routeMinuten: null, plzStufe: "fern",
  fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
};
async function oeffnen() {
  const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");
  const html = renderToStaticMarkup(createElement(UnterkunftEntscheidung, { faelle: [FALL], messen: () => {}, toast: () => {},
    unterkuenfte: [], akteur: "P-TA-VERWALTUNG", geladen: true }));
  const laeufe = rq.laeufe.slice();
  const ergebnisse = await Promise.allSettled(laeufe);
  return { html, ergebnisse };
}

describe("r363.8 TEMPO-ARCH · Unterkunft öffnen", () => {
  it("① die Entscheidung öffnen : keine Lesung von state:eventlog_archiv*", async () => {
    saat();
    await frisch();
    aufrufe = [];
    const { html } = await oeffnen();
    expect(html, "die Erfahrung-Karte ist auf der Ansicht").toContain('data-anker="erfahrung.wirt"');
    expect(rq.laeufe.length, "die Karte liest beim Öffnen").toBeGreaterThan(0);
    const bytes = aufrufe.reduce((s, a) => s + a.bytes, 0);
    globalThis.process.stdout.write("[r3638-tempo-archiv ①] Aufrufe " + aufrufe.length + ", Archiv-Lesungen " + archivLesungen().length
      + ", Bytes " + bytes + ", davon Archiv " + archivLesungen().reduce((s, a) => s + a.bytes, 0) + "\n");
    expect(archivLesungen().map((a) => a.art + " " + a.key)).toEqual([]);
  });

  it("② die Karte sagt, dass das Archiv noch fehlt ; fällt die Lesung aus, steht « Archiv nicht geladen » da, mit « Erneut versuchen »", async () => {
    saat();
    await frisch();
    const { erfahrungsQuellenLesen } = await import("../../../lib/erfahrung/lesen.js");
    const schmal = await erfahrungsQuellenLesen({ mitArchiv: false });
    rq.vorgabe.set("erfahrung/quellen/basis/ohne-archiv", schmal);
    const { html } = await oeffnen();
    expect(html).toContain('data-archiv="nicht-geladen"');
    expect(html).toContain("Archiv laden");
    // S1 24.12 : seit 38b31810384 holt die Karte das Archiv von selbst, sobald das Gerät Ruhe hat ; bis dahin sagt sie « wird geladen ».
    expect(html).toContain("Archiv wird geladen");   // N6 24.12 (38b31810384) : la carte va le chercher elle-même dès que l'écran est posé ; le premier rendu le dit
    expect(archivLesungen()).toEqual([]);
    const { ErfahrungKarte } = await import("../../erfahrung/components/ErfahrungAbschnitt.jsx"); const { erfahrungFuer } = await import("../../../lib/erfahrung/lesen.js");
    const karte = (props) => renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: erfahrungFuer({ quellen: schmal, bereich: "unterkunft", kontext: { baustelle: "P-TA-BAUSTELLE" } }), onArchivLaden: () => {}, ...props }));
    const aus = karte({ archivFehler: true });
    expect(aus).toContain("Archiv nicht geladen"); expect(aus).toContain("Erneut versuchen"); expect(aus).not.toContain("wird geladen");
    expect(karte({})).toContain("Nicht geladen");
  });

  it("③ wer das Archiv öffnet, bekommt es : dieselbe gezielte Lesung, die Archiv-Quelle wird gefunden", async () => {
    saat();
    await frisch();
    const { useErfahrungsQuellenAufKlick } = await import("../../erfahrung/hooks.js");
    const { erfahrungFuer, quelleAufloesen } = await import("../../../lib/erfahrung/lesen.js");
    function Probe() { useErfahrungsQuellenAufKlick({ archivAn: true }); return null; }
    renderToStaticMarkup(createElement(Probe));
    const an = rq.schluessel.filter((s) => s.an).map((s) => s.cle);
    expect(an).toEqual(["erfahrung/quellen/basis"]);
    const [r] = await Promise.all(rq.laeufe);
    expect(archivLesungen().length, "das Archiv wird gelesen").toBeGreaterThan(0);
    const e = erfahrungFuer({ quellen: r, bereich: "unterkunft", kontext: { baustelle: "P-TA-BAUSTELLE" } });
    expect((e.quellenKandidaten || []).map((q) => q.verlaufId)).toContain("a-uk");
    const lehre = { quelle: { verlaufIds: ["a-uk"], dokumente: [] } };
    expect(quelleAufloesen(lehre, r.verlauf)[0]).toMatchObject({ verlaufId: "a-uk", fehlt: false });
    const quelle = readFileSync(fileURLToPath(new URL("../../erfahrung/components/ErfahrungAbschnitt.jsx", import.meta.url)), "utf8");
    // rev-erfahrung D2 : le PREMIER clic allume archivAn ; un clic après un échec (hors ligne) relance la même lecture.
    expect(quelle, "der Klick schaltet archivAn").toMatch(/onArchivLaden=\{\(\) => \(archivGeklickt \? nochmal\(\) : setArchivGeklickt\(true\)\)\}/);
    expect(quelle).toMatch(/archivAn: archiv !== "auf-klick" \|\| archivGeklickt/);
  });

  it("④ ohne Archiv : « Archiv nicht geladen », nie « nicht mehr im Verlauf »", async () => {
    saat();
    await frisch();
    const { erfahrungsQuellenLesen, quelleAufloesen } = await import("../../../lib/erfahrung/lesen.js");
    const q = await erfahrungsQuellenLesen({ mitArchiv: false });
    expect(q.archiv, "aufzählbares Feld am Ergebnis (R71 B1)").toBe("nicht_geladen");
    expect(Object.keys(q)).toContain("archiv");
    const [r] = quelleAufloesen({ quelle: { verlaufIds: ["a-uk"], dokumente: [] } }, q.verlauf, { archiv: q.archiv });
    expect(r.fehlt).not.toBe(true);
    expect(r.archiv).toBe("nicht_geladen");
    const { ErfahrungKarte } = await import("../../erfahrung/components/ErfahrungAbschnitt.jsx");
    const { erfahrungFuer } = await import("../../../lib/erfahrung/lesen.js");
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, {
      erfahrung: erfahrungFuer({ quellen: q, bereich: "unterkunft", kontext: { baustelle: "P-TA-BAUSTELLE" } }), onArchivLaden: () => {} }));
    expect(html).toContain('data-archiv-laden="1"');
  });

  it("⑤ LN und Material : ohne `archiv` liest die Karte wie heute sofort mit Archiv", async () => {
    saat();
    await frisch();
    const { default: ErfahrungAbschnitt } = await import("../../erfahrung/components/ErfahrungAbschnitt.jsx");
    renderToStaticMarkup(createElement(ErfahrungAbschnitt, { bereich: "material", kontext: { material: "P-TA-M" } }));
    expect(rq.schluessel.filter((s) => s.an).map((s) => s.cle)).toEqual(["erfahrung/quellen/basis"]);
    await Promise.all(rq.laeufe);
    expect(archivLesungen().length).toBeGreaterThan(0);
    for (const [datei, wirt] of [["../../ln/components/LnwTab.jsx", 'bereich="ln"'], ["../../material/components/MaterialVorschlaege.jsx", 'bereich="material"']]) {
      const src = readFileSync(fileURLToPath(new URL(datei, import.meta.url)), "utf8");
      const zeile = src.split("\n").find((z) => z.includes("<ErfahrungAbschnitt") && z.includes(wirt));
      expect(zeile, datei).toBeTruthy();
      expect(zeile, datei).not.toContain("auf-klick");
    }
  });
});
