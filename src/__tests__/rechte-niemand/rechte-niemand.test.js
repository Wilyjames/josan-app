// ============================================================
//  K3-D2 · 29.10.2026 — « NIEMAND » IST EIN GÜLTIGER ZUSTAND (Koordinator
//  6494162564 / 6493765181, Lücke von PRÜFER-5 zu liveRollen/rechtOderStandard).
//
//  Entzieht der Inhaber ein Recht ALLEN Rollen, hat es in role_permissions keine
//  Zeile mehr. Der Client hielt es für « unbekannt » und fiel auf den Standard
//  des Codes zurück : die UI bot die Geste wieder an, der Server lehnte ab.
//  Ab jetzt : steht das Recht in rechte_katalog (dem Server bekannt), gilt NUR
//  die Tabelle — keine Zeile = niemand. Der Code-Standard gilt nur für Rechte
//  ohne Katalogzeile (neue Rechte). Ohne Tabelle bleibt alles wie heute.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setRechteZeilen, setRechteKatalog, liveRollen, rechtOderStandard, ansichtOffen } from "../../lib/rechteSpeicher.js";
import { hatRecht, rollenMitRecht, rechteLaden } from "../../lib/rechte.js";
import { darfBetriebsregeln, schreibRollen, stammGruppeDarf } from "../../lib/roles.js";

// Die Tabelle nach dem Entzug : sonder.betriebsregeln, funktionen.write und
// schreiben.plan haben KEINE Zeile mehr (allen Rollen entzogen), andere Rechte schon.
const ZEILEN = [
  { rolle: "administrator", permission: "rechte.write" },
  { rolle: "geschaeftsfuehrung", permission: "mitarbeiter.write" },
  { rolle: "verwaltung", permission: "mitarbeiter.write" },
];
const KATALOG = ["rechte.write", "mitarbeiter.write", "sonder.betriebsregeln", "funktionen.write", "schreiben.plan", "ansicht.stamm"];

function fauxClient({ zeilen = ZEILEN, katalog = KATALOG, katalogFehler = null } = {}) {
  const appels = [];
  const from = (table) => {
    const q = { table, von: 0, bis: Infinity };
    const api = {
      select: () => api, order: () => api,
      range: (a, b) => { q.von = a; q.bis = b; return api; },
      then: (res, rej) => {
        appels.push({ ...q });
        if (table === "rechte_katalog" && katalogFehler) return Promise.resolve({ data: null, error: katalogFehler }).then(res, rej);
        const quelle = table === "rechte_katalog" ? katalog.map((recht) => ({ recht })) : zeilen;
        return Promise.resolve({ data: quelle.slice(q.von, Math.min(q.bis, q.von + 999) + 1), error: null }).then(res, rej);
      },
    };
    return api;
  };
  return { appels, from };
}

beforeEach(() => { setRechteKatalog(null); setRechteZeilen([]); });

describe("Rechte « niemand » : Katalog bekannt + keine Zeile = niemand", () => {
  it("① allen Rollen entzogen → keine Rolle hat das Recht, die UI bietet die Geste nicht an", () => {
    setRechteKatalog(KATALOG); setRechteZeilen(ZEILEN);
    expect(liveRollen("sonder.betriebsregeln")).toEqual([]);
    for (const d of ["master", "chefin", "teamleiter"]) {
      expect(darfBetriebsregeln(d)).toBe(false);                     // vorher : Code-Standard → true
      expect(hatRecht("sonder.betriebsregeln", d)).toBe(false);
      expect(rechtOderStandard("sonder.betriebsregeln", d, ["master", "chefin", "teamleiter"])).toBe(false);
    }
    expect(rollenMitRecht("sonder.betriebsregeln")).toEqual([]);
    expect(stammGruppeDarf("funktionen", "verwaltung", null)).toBe(false);   // funktionen.write entzogen
    expect(ansichtOffen("stamm", "verwaltung")).toBe(false);                  // ansicht.stamm entzogen → Menü zu
  });
  it("② Schreibbereich allen entzogen → niemand, nicht der Code-Standard (kein festes master im Code, Train-Stand ae4834338)", () => {
    setRechteKatalog(KATALOG); setRechteZeilen(ZEILEN);
    expect(schreibRollen("plan", null)).toEqual([]);
  });
  it("③ neues Recht ohne Katalogzeile → der Standard des Codes greift weiter", () => {
    setRechteKatalog(KATALOG.filter((r) => r !== "sonder.betriebsregeln")); setRechteZeilen(ZEILEN);
    expect(liveRollen("sonder.betriebsregeln")).toBe(null);
    expect(darfBetriebsregeln("teamleiter")).toBe(true);
    expect(rechtOderStandard("ganz.neu", "verwaltung", ["verwaltung"])).toBe(true);
  });
  it("④ Recht mit Zeilen → nur die Tabelle, wie bisher", () => {
    setRechteKatalog(KATALOG); setRechteZeilen(ZEILEN);
    expect(rechtOderStandard("mitarbeiter.write", "verwaltung", [])).toBe(true);
    expect(rechtOderStandard("mitarbeiter.write", "teamleiter", ["teamleiter"])).toBe(false);
  });
  it("⑤ ohne Tabelle (Demo, vor dem Laden) bleibt alles wie heute, auch mit Katalog", () => {
    const heute = schreibRollen("plan", null);                     // Code-Standard, ohne Katalog
    setRechteKatalog(KATALOG); setRechteZeilen([]);
    expect(liveRollen("sonder.betriebsregeln")).toBe(null);
    expect(darfBetriebsregeln("teamleiter")).toBe(true);
    expect(schreibRollen("plan", null)).toEqual(heute);
    expect(heute.length).toBeGreaterThan(1);
  });
  it("⑥ ohne Katalog (nicht lesbar) bleibt alles wie heute : fehlende Zeile = Standard", () => {
    setRechteKatalog(null); setRechteZeilen(ZEILEN);
    expect(liveRollen("sonder.betriebsregeln")).toBe(null);
    expect(darfBetriebsregeln("teamleiter")).toBe(true);
  });
});

describe("rechteLaden liest den Katalog mit", () => {
  it("⑦ Katalog und Tabelle gelesen → entzogenes Recht = niemand", async () => {
    const c = fauxClient();
    await rechteLaden(c);
    expect(c.appels.some((a) => a.table === "rechte_katalog")).toBe(true);
    expect(darfBetriebsregeln("chefin")).toBe(false);
  });
  it("⑧ Katalog nicht lesbar → die Rechte laden trotzdem, fehlende Zeile = Standard wie heute", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const c = fauxClient({ katalogFehler: { message: "permission denied" } });
    expect(await rechteLaden(c)).toBe(true);
    expect(rechtOderStandard("mitarbeiter.write", "verwaltung", [])).toBe(true);
    expect(darfBetriebsregeln("chefin")).toBe(true);
    warn.mockRestore();
  });
});
