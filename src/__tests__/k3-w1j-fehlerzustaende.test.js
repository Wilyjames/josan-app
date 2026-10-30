// ============================================================
//  W1-j (Audit 30.10.2026) — LESEFEHLER IST NICHT LEER.
//    08-B1 Unterkunft: Skelett ohne Ende, wenn eine der fünf Abfragen scheitert.
//    09-M3 Fuhrpark:   ein Lesefehler sah aus wie ein leerer Fuhrpark.
//    17-M5 Abschluss:  das Panel rendert beim Laden nichts und zeigt bei
//                      Lesefehler einen geschlossenen Monat als offen.
//  Rendu statique mit gestellten Abfragen; die MA-Ansicht (App.jsx) an der Quelle.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { leseZustand } from "../lib/leseZustand.js";

const FEHLER = { isError: true, isSuccess: false, isLoading: false, data: undefined, refetch: () => Promise.resolve() };
const LAEDT = { isError: false, isSuccess: false, isLoading: true, data: undefined, refetch: () => Promise.resolve() };

/** Rendert `pfad` mit einem useQuery, das für jeden Schlüssel `antwort(queryKey)` liefert. */
async function rendere(pfad, props, antwort) {
  vi.resetModules();
  vi.doMock("@tanstack/react-query", async () => {
    const echt = await vi.importActual("@tanstack/react-query");
    return { ...echt, useQuery: ({ queryKey }) => antwort(queryKey) };
  });
  try {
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
  it("Lesefehler: deutscher Text und „Erneut versuchen“, kein Skelett ohne Ende", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => FEHLER);
    expect(html).toMatch(/Unterkünfte konnten nicht geladen werden/);
    expect(html).toMatch(/Erneut versuchen/);
    expect(html).not.toMatch(/skel-karte/);
  });
  it("offline mit Stand im Cache: letzter Stand mit Band, kein Fehlerschirm (Prüfer-Hinweis 2)", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => ({ ...FEHLER, data: [] }));
    expect(html).toMatch(/data-zustand="veraltet"/);
    expect(html).toMatch(/zuletzt gelesene Stand/);
    expect(html).not.toMatch(/Unterkünfte konnten nicht geladen werden/);
  });
  it("beim Laden bleibt das Skelett", async () => {
    const html = await rendere(pfad, { toast: () => {} }, () => LAEDT);
    expect(html).toMatch(/skel-karte/);
    expect(html).not.toMatch(/Erneut versuchen/);
  });
});

describe("09-M3 · Fuhrpark", () => {
  const pfad = "../modules/fuhrpark/components/FuhrparkBereich.jsx";
  it("der Hook meldet `fehler` (nicht nur `geladen: false`)", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../modules/fuhrpark/hooks.js", import.meta.url)), "utf8");
    expect(quelle).toMatch(/fehler:/);
  });
  it("Fahrzeugliste: Lesefehler ist nicht „Noch keine Fahrzeuge“", async () => {
    const html = await rendere(pfad, { view: "fahrzeuge", mitarbeiter: [], data: null, toast: () => {}, drole: "verwaltung" }, () => FEHLER);
    expect(html).not.toMatch(/Noch keine Fahrzeuge/);
    expect(html).toMatch(/Fuhrpark konnte nicht geladen werden/);
    expect(html).toMatch(/Erneut versuchen/);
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
    expect(teil).toMatch(/fp\.fehler\s*\?\s*<LeseFehler/);
  });
});

describe("17-M5 · Monatsabschluss-Panel", () => {
  const pfad = "../modules/abschluss/components/MonatsAbschluss.jsx";
  const props = { monat: "2026-09", monatLabel: "September 2026", pruefung: { punkte: [], offenGesamt: 0 }, lohnRes: null, drole: "lohnbuchhaltung", toast: () => {} };
  it("Lesefehler: kein „Monat schließen“, sondern Text und „Erneut versuchen“", async () => {
    const html = await rendere(pfad, props, () => FEHLER);
    expect(html).toMatch(/Abschluss-Stand nicht lesbar/);
    expect(html).toMatch(/Erneut versuchen/);
    expect(html).not.toMatch(/Monat schließen/);
  });
  it("beim Laden ein Skelett statt nichts", async () => {
    const html = await rendere(pfad, props, () => LAEDT);
    expect(html).toMatch(/skel/);
  });
});
