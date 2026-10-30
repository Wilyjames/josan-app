// ============================================================
//  W1-j (Audit 30.10.2026) — LESEFEHLER IST NICHT LEER.
//    08-B1 Unterkunft: Skelett ohne Ende, wenn eine der fünf Abfragen scheitert.
//    09-M3 Fuhrpark:   ein Lesefehler sah aus wie ein leerer Fuhrpark.
//    17-M5 Abschluss:  das Panel rendert beim Laden nichts und zeigt bei
//                      Lesefehler einen geschlossenen Monat als offen.
//  Rendu statique mit gestellten Abfragen; die MA-Ansicht (App.jsx) an der Quelle.
//  DELTA (K4-PRÜFER-W1J, ROT ①): `sGet` wirft nie — der ECHTE Fehlerfall ist eine
//  „gelungene“ Abfrage mit Rückfallwert und ein gemeldeter Lesefehler
//  (lib/leseFehler.js, K1-FEHLERTEXTE). Er läuft hier über das echte `sGet`
//  (window.storage.get → 503). ROT ②: eine Komponente (`LeseFehlerHinweis`).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { leseZustand } from "../lib/leseZustand.js";

const FEHLER = { isError: true, isSuccess: false, isLoading: false, data: undefined, refetch: () => Promise.resolve() };
const LAEDT = { isError: false, isSuccess: false, isLoading: true, data: undefined, refetch: () => Promise.resolve() };

/** Die Abfrage ist „gelungen“, weil `sGet` den Rückfallwert gab. */
const GELUNGEN = (data) => ({ isError: false, isSuccess: true, isLoading: false, data, refetch: () => Promise.resolve() });

/** Der echte Ausfall: `window.storage.get` antwortet 503, `sGet` gibt den Rückfall und meldet. */
async function sGetFaellt(keys) {
  const { MEM, setDemo, sGet } = await import("../lib/storage.js");
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* ohne Speicher */ }
  setDemo(false);
  globalThis.window = globalThis.window || {};
  const alt = globalThis.window.storage;
  globalThis.window.storage = {
    get: async () => { throw Object.assign(new Error("Service Unavailable"), { status: 503 }); },
    set: async () => ({ ok: true }),
  };
  try { for (const k of keys) await sGet(k, null); } finally { globalThis.window.storage = alt; setDemo(true); }
}

/** Rendert `pfad` mit einem useQuery, das für jeden Schlüssel `antwort(queryKey)` liefert.
 *  `ausfall`: Schlüssel, deren Lesung vorher im SELBEN Modulgraphen über `sGet` fällt. */
async function rendere(pfad, props, antwort, ausfall = null) {
  vi.resetModules();
  vi.doMock("@tanstack/react-query", async () => {
    const echt = await vi.importActual("@tanstack/react-query");
    return { ...echt, useQuery: ({ queryKey }) => antwort(queryKey) };
  });
  try {
    if (ausfall) await sGetFaellt(ausfall);
    const { default: K } = await import(pfad);
    return renderToStaticMarkup(createElement(K, props));
  } finally {
    vi.doUnmock("@tanstack/react-query");
    vi.resetModules();
  }
}

describe("die Regel leseZustand", () => {
  it("laedt · fehler · bereit · veraltet", () => {
    const ok = { isSuccess: true, data: [] };
    expect(leseZustand([ok, LAEDT]).zustand).toBe("laedt");
    expect(leseZustand([ok, FEHLER]).zustand).toBe("fehler");
    expect(leseZustand([LAEDT, FEHLER]).zustand, "ein Fehler beendet das Warten").toBe("fehler");
    expect(leseZustand([ok, ok])).toMatchObject({ zustand: "bereit", veraltet: false });
    const offline = { isError: true, isSuccess: false, data: [{ id: 1 }] };
    expect(leseZustand([ok, offline]), "letzter Stand bleibt sichtbar").toMatchObject({ zustand: "bereit", veraltet: true });
  });
  it("erneut liest nur die gescheiterten Abfragen nach", async () => {
    const a = vi.fn(() => Promise.resolve()), b = vi.fn(() => Promise.resolve());
    await leseZustand([{ isSuccess: true, data: [], refetch: a }, { ...FEHLER, refetch: b }]).erneut();
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
  });
});

describe("08-B1 · Unterkunft", { timeout: 30000 }, () => {
  const pfad = "../modules/unterkunft/components/UnterkunftBereich.jsx";
  it("Abfrage wirft: deutscher Text und „Erneut laden“, kein Skelett ohne Ende", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => FEHLER);
    expect(html).toMatch(/Unterkünfte konnten nicht geladen werden/);
    expect(html).toMatch(/Erneut laden/);
    expect(html).not.toMatch(/skel-karte/);
  });
  it("offline mit Stand im Cache: letzter Stand mit Hinweis, kein Fehlerschirm (Prüfer-Hinweis 2)", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => ({ ...FEHLER, data: [] }));
    expect(html).toMatch(/zuletzt bekannte Stand/);
    expect(html).not.toMatch(/Unterkünfte konnten nicht geladen werden/);
  });
  it("ECHTER Fall (ROT ①): sGet 503 → die leere Liste trägt den Hinweis", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => GELUNGEN([]), ["state:unterkunft_vertraege"]);
    expect(html).toMatch(/Nicht alle Unterkunfts-Daten wurden gelesen/);
    expect(html).toMatch(/Erneut laden/);
    const ohne = await rendere(pfad, { toast: () => {} }, () => GELUNGEN([]));
    expect(ohne, "ohne Lesefehler kein Hinweis").not.toMatch(/Nicht alle Unterkunfts-Daten/);
  });
  it("beim Laden bleibt das Skelett", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => LAEDT);
    expect(html).toMatch(/skel-karte/);
    expect(html).not.toMatch(/Erneut laden/);
  });
});

describe("09-M3 · Fuhrpark", { timeout: 30000 }, () => {
  const pfad = "../modules/fuhrpark/components/FuhrparkBereich.jsx";
  it("der Hook meldet `fehler` (nicht nur `geladen: false`)", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../modules/fuhrpark/hooks.js", import.meta.url)), "utf8");
    expect(quelle).toMatch(/fehler:/);
  });
  it("Fahrzeugliste: Lesefehler ist nicht „Noch keine Fahrzeuge“", async () => {
    const html = await rendere(pfad, { view: "fahrzeuge", mitarbeiter: [], data: null, toast: () => {}, drole: "verwaltung" }, () => FEHLER);
    expect(html).not.toMatch(/Noch keine Fahrzeuge/);
    expect(html).toMatch(/Fuhrpark konnte nicht geladen werden/);
    expect(html).toMatch(/Erneut laden/);
  });
  it("ECHTER Fall (ROT ①): sGet 503 ohne Spiegel → nicht „Noch keine Fahrzeuge“", async () => {
    const props = { view: "fahrzeuge", mitarbeiter: [], data: null, toast: () => {}, drole: "verwaltung" };
    const html = await rendere(pfad, props, () => GELUNGEN(null), ["state:fuhrpark"]);
    expect(html).not.toMatch(/Noch keine Fahrzeuge/);
    expect(html).toMatch(/Fuhrpark konnte nicht geladen werden/);
    const ohne = await rendere(pfad, props, () => GELUNGEN(null));
    expect(ohne, "ohne Lesefehler bleibt der leere Fuhrpark leer").toMatch(/Noch keine Fahrzeuge/);
  });
  it("offline mit Stand im Cache: der letzte Stand, kein Fehlerschirm (Prüfer-Hinweis 1)", async () => {
    const stand = { fahrzeuge: [{ id: "fz-1", kennzeichen: "TEST-W1J-1", name: "Testbus" }], zuordnungen: [], einstellungen: {} };
    const html = await rendere(pfad, { view: "fahrzeuge", mitarbeiter: [], data: null, toast: () => {}, drole: "verwaltung" }, () => ({ ...FEHLER, data: stand }));
    expect(html).not.toMatch(/Fuhrpark konnte nicht geladen werden/);
    expect(html).toMatch(/TEST-W1J-1/);
  });
  it("MA-Ansicht (App.jsx): der Fehlerzweig steht vor „kein Fahrzeug zugeordnet“", () => {
    const app = readFileSync(fileURLToPath(new URL("../legacy/App.jsx", import.meta.url)), "utf8");
    const i = app.indexOf("function MaFahrzeugPanel(");
    const teil = app.slice(i, app.indexOf("Aktuell ist dir kein Fahrzeug zugeordnet", i));
    expect(teil).toMatch(/fp\.fehler\s*\?\s*<LeseFehlerHinweis/);
  });
});

describe("17-M5 · Monatsabschluss-Panel", { timeout: 30000 }, () => {
  const pfad = "../modules/abschluss/components/MonatsAbschluss.jsx";
  const props = { monat: "2026-09", monatLabel: "September 2026", pruefung: { punkte: [], offenGesamt: 0, bereit: true }, lohnRes: null, drole: "lohn", toast: () => {} };
  it("Lesefehler: kein „Monat schließen“, sondern Text und „Erneut versuchen“", async () => {
    const html = await rendere(pfad, props, () => FEHLER);
    expect(html).toMatch(/Abschluss-Stand nicht lesbar/);
    expect(html).toMatch(/Erneut laden/);
    expect(html).not.toMatch(/Monat schließen/);
  });
  it("ECHTER Fall (ROT ①): sGet 503 → kein scheinbar offener Monat mit „Monat schließen“", async () => {
    const html = await rendere(pfad, props, () => GELUNGEN(null), ["state:monatsabschluss"]);
    expect(html).toMatch(/Abschluss-Stand nicht lesbar/);
    expect(html).not.toMatch(/Monat schließen/);
    const ohne = await rendere(pfad, props, () => GELUNGEN(null));
    expect(ohne, "ohne Lesefehler der offene Monat wie bisher").toMatch(/Monat schließen/);
  });
  it("beim Laden ein Skelett statt nichts", async () => {
    const html = await rendere(pfad, props, () => LAEDT);
    expect(html).toMatch(/skel/);
  });
});
