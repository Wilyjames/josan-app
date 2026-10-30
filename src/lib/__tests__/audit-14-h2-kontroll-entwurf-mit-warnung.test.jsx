// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 14-H2 — DIE ERFASSUNG DER KONTROLLE GEHT
//  NICHT MEHR OHNE WARNUNG VERLOREN.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/14-checkliste-baustellenkontrolle.md,
//  H2) : Bewertungen, Kräfte, Bemerkungen und Mängel lebten nur im lokalen
//  State. Ein Tipp auf den Schleier, ✕ oder ein neu gelesenes Dokument setzte
//  alles ohne Rückfrage zurück.
//
//  Jetzt : der Entwurf liegt je Dokument im sessionStorage und kommt beim
//  Öffnen zurück ; der Bogen sagt „Ungespeicherte“ ; das Schließen des Panels
//  fragt ; ein neu gelesener Bogen überschreibt keine ungespeicherten Eingaben.
//  Kein jsdom im Depot : die Wache wird direkt gemessen, der Schirm per SSR
//  (der useState-Initialisierer läuft dort), das Panel per Quelltext.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { frageHostSetzen } from "../frage.js";
import { entwurfLesen, entwurfSchreiben, entwurfLoeschen, entwurfAbmelden, offeneEntwuerfe,
  vorDemSchliessen } from "../entwurfWache.js";
import { erfassungLesen, ERFASSUNG } from "../kontrolleErfassung.js";
import KontrolleErfassung from "../../modules/projekte/components/KontrolleErfassung.jsx";

const fakeSpeicher = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k) };
};
let altSpeicher;
beforeEach(() => { altSpeicher = globalThis.sessionStorage; globalThis.sessionStorage = fakeSpeicher(); });
afterEach(() => { globalThis.sessionStorage = altSpeicher; entwurfLoeschen("kontrolle:dok-14"); entwurfLoeschen("k"); });

describe("14-H2 · die Wache", () => {
  it("schreiben, lesen, löschen", () => {
    entwurfSchreiben("k", { a: 1 });
    expect(entwurfLesen("k")).toEqual({ a: 1 });
    expect(offeneEntwuerfe()).toBe(1);
    entwurfLoeschen("k");
    expect(entwurfLesen("k")).toBeNull();
    expect(offeneEntwuerfe()).toBe(0);
  });
  it("abmelden : der Entwurf bleibt, der Schirm ist weg", () => {
    entwurfSchreiben("k", { a: 1 });
    entwurfAbmelden("k");
    expect(offeneEntwuerfe()).toBe(0);
    expect(entwurfLesen("k")).toEqual({ a: 1 });
  });
  it("ohne offenen Entwurf : schließen ohne Frage", async () => {
    expect(await vorDemSchliessen()).toBe(true);
  });
  it("mit offenem Entwurf : es wird gefragt, die Antwort entscheidet", async () => {
    entwurfSchreiben("k", { a: 1 });
    const gefragt = [];
    const weg = frageHostSetzen((e) => { gefragt.push(e); e.aufloesen(false); });
    expect(await vorDemSchliessen()).toBe(false);
    weg();
    expect(gefragt).toHaveLength(1);
    expect(gefragt[0].titel).toContain("nicht gespeichert");
  });
  it("ohne sessionStorage (privat, Quota) : kein Absturz", () => {
    globalThis.sessionStorage = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };
    expect(() => entwurfSchreiben("k", { a: 1 })).not.toThrow();
    expect(entwurfLesen("k")).toBeNull();
  });
});

describe("14-H2 · der Bogen", () => {
  const DOK = { id: "dok-14", felder: {}, tabellen: {}, unterschriften: [] };
  it("ein Entwurf im Tab kommt beim Öffnen zurück, und der Bogen sagt „Ungespeichert“", () => {
    const entwurf = { ...erfassungLesen(DOK), modus: ERFASSUNG.APP,
      bemerkungen: { ...erfassungLesen(DOK).bemerkungen, bemerkung_7b: "ENTWURF-14H2" } };
    entwurfSchreiben("kontrolle:dok-14", entwurf);
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={DOK} darfSchreiben onSpeichern={() => null} />);
    expect(html).toContain("ENTWURF-14H2");
    expect(html).toContain('data-testid="kvb-erfassung-ungespeichert"');
    expect(html).toContain('data-testid="kvb-erfassung-verwerfen"');
  });
  it("ohne Entwurf : der gespeicherte Stand, kein Hinweis", () => {
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={DOK} darfSchreiben onSpeichern={() => null} />);
    expect(html).not.toContain("kvb-erfassung-ungespeichert");
  });
});

describe("14-H2 · das Panel fragt vor dem Schließen", () => {
  it("`zu` geht durch vorDemSchliessen", () => {
    const src = readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const zu = async \(\) => \{ if \(await vorDemSchliessen\(\)\) phaseCSchliessen\(\); \};/);
  });
});
