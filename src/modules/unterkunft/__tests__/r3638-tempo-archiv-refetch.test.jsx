// ============================================================
//  r363.8 · TEMPO-ARCH · DELTA zu R71 B1 (#20 6552229245) — DER ZUSTAND
//  « ARCHIV NICHT GELADEN » ÜBERLEBT EINEN REFETCH.
//
//  BEFUND R71 : die Marke hing als nicht aufzählbare Eigenschaft am
//  Verlauf-Array. React-Query (structuralSharing, `replaceEqualDeep`) baut
//  beim Refetch mit gewachsenem Verlauf ein NEUES Array — ohne Marke. Danach
//  verschwanden Hinweis und Knopf, und eine Archiv-Quelle hieß « Nicht mehr im
//  Verlauf » : stilles Falsch. Der erste Bank ersetzte react-query und sah
//  das nicht.
//
//  HIER : ein ECHTER QueryClient, dieselben Abfrage-Optionen wie der Hook
//  (`useErfahrungsQuellenAufKlick`, Schlüssel `erfahrung/quellen/basis/
//  ohne-archiv`, `erfahrungsQuellenLesen({ mitArchiv:false })`).
//  ① erste Lesung : Hinweis + Knopf, Quelle `nicht_geladen` ;
//  ② ein neuer Verlauf-Eintrag, `invalidateQueries(["erfahrung"])` +
//     Refetch : die Daten sind neu (structural sharing hat kopiert), und
//     Hinweis, Knopf und `nicht_geladen` BLEIBEN, nirgends `fehlt:true` ;
//  ③ die volle Lesung (Klick) trägt die Marke nicht : kein Hinweis, die
//     Archiv-Quelle wird gefunden.
//
//  Alle Fixtures sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient } from "@tanstack/react-query";

vi.setConfig({ testTimeout: 120000 });   // die Maschine ist unter Last

const ARCHIV = "state:eventlog_archiv";
let alterWindow, alterLocal, daten, version;
const serveur = (key, wert) => { version += 1; daten.set(key, { value: JSON.stringify(wert), version }); };
const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); version = 1;
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const zeilen = (e) => e.map(([k, r]) => ({ key: k, value: r.value }));
  const storage = {
    PRAEFIX_MAX: 20000,
    async get(key) { const r = daten.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { serveur(key, JSON.parse(value)); return { version }; },
    async getPraefix(p) { return { zeilen: zeilen([...daten.entries()].filter(([k]) => k.startsWith(p)).sort(trier)), abgeschnitten: false }; },
    async getBereich(p, von, bis) { return { zeilen: zeilen([...daten.entries()].filter(([k]) => k.startsWith(p) && k >= p + von && k <= p + bis + "￿").sort(trier)), abgeschnitten: false }; },
    async getPraefixMit(p, jetons) {
      const re = new RegExp(jetons.join("|"));
      return { zeilen: zeilen([...daten.entries()].filter(([k, r]) => k.startsWith(p) && re.test(r.value)).sort(trier)), abgeschnitten: false };
    },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true }, localStorage: globalThis.localStorage };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const heute = () => new Date().toISOString();
function saat() {
  serveur(ARCHIV + "_tag_2025-03-01__99", [{ id: "a-uk", ts: "2025-03-01T09:00:00.000Z", aktion: "unterkunft_rueckblick_gesetzt",
    grund: "Ankunft nach 22 Uhr nicht möglich", details: { baustelle: "P-TA-BAUSTELLE" } }]);
  serveur("state:eventlog", [{ id: "v-1", ts: heute(), aktion: "unterkunft_entscheidung_festgehalten", details: { baustelle: "P-TA-BAUSTELLE" } }]);
}
const LEHRE = { quelle: { verlaufIds: ["a-uk"], dokumente: [] } };

async function welt() {
  vi.resetModules();
  const storage = await import("../../../lib/storage.js");
  storage.setDemo(false);
  const lesen = await import("../../../lib/erfahrung/lesen.js");
  const { ERFAHRUNG_QK } = await import("../../erfahrung/hooks.js");
  const { ErfahrungKarte } = await import("../../erfahrung/components/ErfahrungAbschnitt.jsx");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // dieselben Optionen wie `useErfahrungsQuellenAufKlick` (schmale Lesung)
  const schmal = { queryKey: [...ERFAHRUNG_QK, "basis", "ohne-archiv"], queryFn: () => lesen.erfahrungsQuellenLesen({ mitLn: false, mitArchiv: false }), staleTime: 30000 };
  const ansehen = (quellen) => {
    const erfahrung = lesen.erfahrungFuer({ quellen, bereich: "unterkunft", kontext: { baustelle: "P-TA-BAUSTELLE" } });
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung, onArchivLaden: () => {} }));
    const quelle = lesen.quelleAufloesen(LEHRE, erfahrung.verlauf, erfahrung.archiv ? { archiv: erfahrung.archiv } : undefined)[0];
    return { erfahrung, html, quelle };
  };
  return { qc, schmal, lesen, ERFAHRUNG_QK, ansehen };
}

describe("r363.8 TEMPO-ARCH · R71 B1 — « Archiv nicht geladen » überlebt den Refetch (echter QueryClient)", () => {
  it("① erste Lesung : Hinweis, Knopf, Quelle « nicht geladen »", async () => {
    saat();
    const { qc, schmal, ansehen } = await welt();
    const d = await qc.fetchQuery(schmal);
    const { html, quelle } = ansehen(d);
    expect(html).toContain('data-archiv="nicht-geladen"');
    expect(html).toContain('data-archiv-laden="1"');
    expect(quelle).toMatchObject({ verlaufId: "a-uk", fehlt: null, archiv: "nicht_geladen" });
  });

  it("② gewachsener Verlauf + invalidate/Refetch : neue Daten, Hinweis und « nicht geladen » bleiben", async () => {
    saat();
    const { qc, schmal, ansehen } = await welt();
    const vorher = await qc.fetchQuery(schmal);
    expect(vorher.verlauf.map((e) => e.id)).toEqual(["v-1"]);
    serveur("state:eventlog", [{ id: "v-2", ts: heute(), aktion: "unterkunft_rueckblick_gesetzt", details: { baustelle: "P-TA-BAUSTELLE" } },
      { id: "v-1", ts: heute(), aktion: "unterkunft_entscheidung_festgehalten", details: { baustelle: "P-TA-BAUSTELLE" } }]);
    await qc.invalidateQueries({ queryKey: ["erfahrung"] });
    const nachher = await qc.fetchQuery({ ...schmal, staleTime: 0 });
    expect(nachher.verlauf.map((e) => e.id).sort(), "der Refetch hat den gewachsenen Verlauf gelesen").toEqual(["v-1", "v-2"]);
    expect(nachher.verlauf, "structural sharing hat ein neues Array gebaut").not.toBe(vorher.verlauf);
    const { html, quelle } = ansehen(qc.getQueryData(schmal.queryKey));
    expect(html, "Hinweis nach Refetch").toContain('data-archiv="nicht-geladen"');
    expect(html, "Knopf nach Refetch").toContain('data-archiv-laden="1"');
    expect(quelle.fehlt, "nie « nicht mehr im Verlauf »").not.toBe(true);
    expect(quelle.archiv).toBe("nicht_geladen");
  });

  it("③ die volle Lesung (Klick) : kein Hinweis, die Archiv-Quelle wird gefunden", async () => {
    saat();
    const { qc, ERFAHRUNG_QK, lesen, ansehen } = await welt();
    const voll = await qc.fetchQuery({ queryKey: [...ERFAHRUNG_QK, "basis"], queryFn: () => lesen.erfahrungsQuellenLesen({ mitLn: false }), staleTime: 30000 });
    const { html, quelle } = ansehen(voll);
    expect(html).not.toContain('data-archiv="nicht-geladen"');
    expect(quelle).toMatchObject({ verlaufId: "a-uk", fehlt: false });
  });
});
