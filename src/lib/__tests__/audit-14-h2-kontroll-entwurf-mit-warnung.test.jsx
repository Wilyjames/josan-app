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
import { erfassungNorm, entwurfStart, istGeaendert, entwurfSichern, nachGespeichert, nachNeuemStand,
  entwurfVerwerfen } from "../../modules/projekte/kontrolleEntwurf.js";
import { erfassungAnwenden } from "../kontrolleErfassung.js";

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
    entwurfSchreiben("kontrolle:dok-14", { basis: erfassungNorm(erfassungLesen(DOK)), e: entwurf });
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

// ------------------------------------------------------------
//  DELTA nach K3-PRÜFER-H (#36 6523508104). Kein DOM im Depot (n406) : der
//  Ablauf wird durch DIESELBEN Türen gespielt, die die Effekte von
//  KontrolleErfassung aufrufen, in derselben Reihenfolge.
// ------------------------------------------------------------
describe("14-H2 Delta · Speichern mit „Wort “ hinterlässt nichts", () => {
  const K = "kontrolle:dok-14";
  const DOK = { id: "dok-14", felder: {}, tabellen: {}, unterschriften: [] };
  const tippen = (z, text) => ({ ...z, e: { ...z.e, modus: ERFASSUNG.APP,
    bemerkungen: { ...z.e.bemerkungen, bemerkung_7b: text } }, gespeichertStand: null });

  it("tippen → Entwurf ; speichern → kein Entwurf ; neuer Stand kommt zurück → übernommen, nicht „überholt“", () => {
    let z = entwurfStart(DOK, K);
    z = tippen(z, "Wort ");
    entwurfSichern(DOK, z, K);
    expect(entwurfLesen(K), "der Entwurf liegt im Tab").not.toBeNull();
    expect(offeneEntwuerfe()).toBe(1);
    // onSpeichern ist gelungen
    z = nachGespeichert(z, z.e, K);
    entwurfSichern(DOK, z, K);   // der Effekt läuft noch auf dem alten Dokument
    expect(istGeaendert(DOK, z), "nichts mehr zu speichern").toBe(false);
    expect(entwurfLesen(K)).toBeNull();
    expect(offeneEntwuerfe(), "Schließen fragt nicht mehr").toBe(0);
    // der Magasin gibt den normalisierten Bogen zurück („Wort“ ohne Leerzeichen)
    const DOK2 = erfassungAnwenden(DOK, z.e);
    expect(DOK2.felder.bemerkung_7b.wert).toBe("Wort");
    z = nachNeuemStand(DOK2, z, K);
    entwurfSichern(DOK2, z, K);
    expect(z.ueberholt).toBe(false);
    expect(istGeaendert(DOK2, z)).toBe(false);
    expect(entwurfLesen(K)).toBeNull();
  });

  it("auch ohne gespeichertStand : „Wort “ gegen gespeichertes „Wort“ ist keine Änderung", () => {
    const DOK2 = erfassungAnwenden(DOK, { ...erfassungLesen(DOK), modus: ERFASSUNG.APP,
      bemerkungen: { ...erfassungLesen(DOK).bemerkungen, bemerkung_7b: "Wort" } });
    const z = tippen(entwurfStart(DOK2, K), "Wort ");
    expect(istGeaendert(DOK2, z)).toBe(false);
  });
});

describe("14-H2 Delta · ein Entwurf auf veralteter Basis wird nie still übernommen", () => {
  const K = "kontrolle:dok-14";
  const DOK = { id: "dok-14", felder: {}, tabellen: {}, unterschriften: [] };
  it("Basis alt → beim Öffnen „überholt“, und der Bogen sagt es", () => {
    const alt = erfassungLesen(DOK);
    entwurfSchreiben(K, { basis: erfassungNorm(alt), e: { ...alt, modus: ERFASSUNG.APP,
      bemerkungen: { ...alt.bemerkungen, bemerkung_7b: "MEIN-ENTWURF" } } });
    // inzwischen hat ein anderer gespeichert
    const NEU = erfassungAnwenden(DOK, { ...alt, modus: ERFASSUNG.APP,
      bemerkungen: { ...alt.bemerkungen, bemerkung_7b: "VON-EINEM-ANDEREN" } });
    const z = entwurfStart(NEU, K);
    expect(z.ueberholt).toBe(true);
    const html = renderToStaticMarkup(<KontrolleErfassung dokument={NEU} darfSchreiben onSpeichern={() => null} />);
    expect(html).toContain("Der Bogen wurde inzwischen geändert");
    // verwerfen → der neuere Stand
    const v = entwurfVerwerfen(NEU, K);
    expect(v.e.bemerkungen.bemerkung_7b).toBe("VON-EINEM-ANDEREN");
    expect(entwurfLesen(K)).toBeNull();
  });
  it("Basis aktuell → nicht „überholt“", () => {
    const alt = erfassungLesen(DOK);
    entwurfSchreiben(K, { basis: erfassungNorm(alt), e: { ...alt, modus: ERFASSUNG.APP } });
    expect(entwurfStart(DOK, K).ueberholt).toBe(false);
  });
  it("ein Bogen kommt neu, während lokal Ungespeichertes liegt → „überholt“, Eingaben bleiben", () => {
    let z = entwurfStart(DOK, K);
    z = { ...z, e: { ...z.e, modus: ERFASSUNG.APP, bemerkungen: { ...z.e.bemerkungen, bemerkung_7b: "LOKAL" } } };
    const NEU = erfassungAnwenden(DOK, { ...erfassungLesen(DOK), modus: ERFASSUNG.APP,
      bemerkungen: { ...erfassungLesen(DOK).bemerkungen, bemerkung_7b: "ANDERS" } });
    z = nachNeuemStand(NEU, z, K);
    expect(z.ueberholt).toBe(true);
    expect(z.e.bemerkungen.bemerkung_7b).toBe("LOKAL");
  });
});

// ------------------------------------------------------------
//  DELTA nach K1-PRÜFER-C (#43 6527633462) — EIN ANDERER BOGEN AN DERSELBEN
//  INSTANZ IST KEINE NEUE FASSUNG. Die Eingaben von dok-A landeten sonst als
//  Entwurf unter kontrolle:dok-B.
// ------------------------------------------------------------
describe("14-H2 Delta C · Bogenwechsel an derselben Instanz", () => {
  const A = { id: "dok-A", felder: {}, tabellen: {}, unterschriften: [] };
  const B = { id: "dok-B", felder: {}, tabellen: {}, unterschriften: [] };
  afterEach(() => { entwurfLoeschen("kontrolle:dok-A"); entwurfLoeschen("kontrolle:dok-B"); });

  it("Eingaben auf A, dann kommt B : A behält seinen Entwurf, B startet sauber", () => {
    let z = entwurfStart(A, "kontrolle:dok-A");
    z = { ...z, e: { ...z.e, modus: ERFASSUNG.APP, bemerkungen: { ...z.e.bemerkungen, bemerkung_7b: "NUR-A" } } };
    entwurfSichern(A, z, "kontrolle:dok-A");
    // derselbe Render-Durchgang : neuer Schlüssel, noch alter Zustand
    entwurfSichern(B, z, "kontrolle:dok-B");
    expect(entwurfLesen("kontrolle:dok-B"), "A's Eingaben nie unter B").toBeNull();
    z = nachNeuemStand(B, z, "kontrolle:dok-B");
    entwurfSichern(B, z, "kontrolle:dok-B");
    expect(z.ueberholt).toBe(false);
    expect(z.e.bemerkungen.bemerkung_7b).toBe("");
    expect(entwurfLesen("kontrolle:dok-B")).toBeNull();
    expect(entwurfLesen("kontrolle:dok-A").e.bemerkungen.bemerkung_7b, "A's Entwurf bleibt").toBe("NUR-A");
  });

  it("B hat einen eigenen Entwurf : der kommt", () => {
    const b = erfassungLesen(B);
    entwurfSchreiben("kontrolle:dok-B", { basis: erfassungNorm(b), e: { ...b, modus: ERFASSUNG.APP,
      bemerkungen: { ...b.bemerkungen, bemerkung_7b: "NUR-B" } } });
    const z = nachNeuemStand(B, entwurfStart(A, "kontrolle:dok-A"), "kontrolle:dok-B");
    expect(z.e.bemerkungen.bemerkung_7b).toBe("NUR-B");
  });
});

// ------------------------------------------------------------
//  NACHARBEIT Koordinator (#43 6527646928) — NACH DEM SPEICHERN WEITERTIPPEN
//  IST KEIN „ÜBERHOLT“. Die Basis zog nach dem Speichern nicht nach : der
//  eigene, zurückkommende Stand galt als fremde Fassung.
// ------------------------------------------------------------
describe("14-H2 Nacharbeit · speichern, weitertippen, der eigene Stand kommt zurück", () => {
  const K = "kontrolle:dok-14";
  const DOK = { id: "dok-14", felder: {}, tabellen: {}, unterschriften: [] };
  const mit = (z, text) => ({ ...z, e: { ...z.e, modus: ERFASSUNG.APP,
    bemerkungen: { ...z.e.bemerkungen, bemerkung_7b: text } }, gespeichertStand: null });
  afterEach(() => entwurfLoeschen(K));

  it("kein „überholt“, die neuen Eingaben bleiben samt Entwurf", () => {
    let z = mit(entwurfStart(DOK, K), "Wort");
    z = nachGespeichert(z, z.e, K);
    z = mit(z, "Wort zwei");             // weitergetippt, bevor der Stand zurück ist
    entwurfSichern(DOK, z, K);
    const DOK2 = erfassungAnwenden(DOK, { ...erfassungLesen(DOK), modus: ERFASSUNG.APP,
      bemerkungen: { ...erfassungLesen(DOK).bemerkungen, bemerkung_7b: "Wort" } });
    z = nachNeuemStand(DOK2, z, K);
    entwurfSichern(DOK2, z, K);
    expect(z.ueberholt).toBe(false);
    expect(z.e.bemerkungen.bemerkung_7b).toBe("Wort zwei");
    expect(istGeaendert(DOK2, z)).toBe(true);
    expect(entwurfLesen(K).e.bemerkungen.bemerkung_7b).toBe("Wort zwei");
  });

  it("ein FREMDER Stand nach dem Speichern und Weitertippen bleibt „überholt“", () => {
    let z = mit(entwurfStart(DOK, K), "Wort");
    z = nachGespeichert(z, z.e, K);
    z = mit(z, "Wort zwei");
    const FREMD = erfassungAnwenden(DOK, { ...erfassungLesen(DOK), modus: ERFASSUNG.APP,
      bemerkungen: { ...erfassungLesen(DOK).bemerkungen, bemerkung_7b: "VON-EINEM-ANDEREN" } });
    expect(nachNeuemStand(FREMD, z, K).ueberholt).toBe(true);
  });
});
