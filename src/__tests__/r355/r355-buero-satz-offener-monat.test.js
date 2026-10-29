// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO (ii) : DER BÜRO-SATZ GILT IM OFFENEN
//  BÜRO-MONAT (R1 Nachlauf Schritt 5, Staging eb0bc4953 ; Koordinator #20
//  6487055393 Punkt 1). « RETEST 3.5.5 Büro-Test » : Oktober-Stunden
//  validiert, Büro-Monat Oktober OFFEN, der Satz gilt aber erst ab 01.11. —
//  der BAUSTELLEN-Monat Oktober ist geschlossen, und `bueroKonditionAb` wie
//  die Konditionen-Tür zählten ihn auch für eine reine Büro-Person.
//  Jetzt, für den Grundlohn einer Büro-Person (bueroKonditionenSetzen) :
//  zählt jeder geschlossene BÜRO-Monat ; ein geschlossener BAUSTELLEN-Monat
//  nur, wenn sein Foto die Person enthält, eine Zeile ohne maId trägt oder
//  fehlt. Ein geschlossener Monat wird nie berührt. Andere Wege (Stundenlöhne)
//  unverändert. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";
import { bueroLohnMonat } from "../../modules/lohn/buero.js";
import { lohnRepository } from "../../modules/lohn/repository.js";

const foto = (...ids) => ({ lohn: { jeMitarbeiter: ids.map((maId) => ({ maId, name: maId || "Ohne Id", betrag: 100 })) } });
const BAU_ZU = (schnappschuss) => ({ "2026-10": { monat: "2026-10", status: "geschlossen", ...(schnappschuss !== undefined ? { schnappschuss } : {}) } });
const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01" };
const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o1");
const setzen = (ab = "2026-10-01") => BP.bueroKonditionenSetzen({ maId: "o1", k: K, ab, akteur: "Test", drole: "lohn" });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "Test", drole: "lohn" }); konditionenAnwenden([]); });
afterEach(() => { setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("(ii) Baustellen-Oktober zu, Büro-Oktober offen, die Büro-Person steht nicht im Baustellen-Foto", () => {
  it("bueroKonditionAb : der Eintritt gilt (01.10.)", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1", "b2"));
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-10-01");
  });
  it("Grundlohn 20 € ab 01.10. geschrieben ; die validierten Oktober-Stunden rechnen 26 h × 20 €", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1", "b2"));
    const r = await setzen();
    expect(r.gueltigAb).toBe("2026-10-01");
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[20, "2026-10-01"]]);
    const sd = { mitarbeiter: [OLGA] };
    const liste = [["2026-10-05", 7.5], ["2026-10-06", 7], ["2026-10-07", 7.5], ["2026-10-11", 4]]
      .map(([datum, stunden], i) => ({ id: `e${i}`, maId: "o1", datum, stunden, geprueft: { von: "Test", ts: "2026-10-29T00:00:00Z" } }));
    expect(bueroLohnMonat(liste, sd, "2026-10", {}).o1).toMatchObject({ stunden: 26, betrag: 520 });
  });
});

describe("(ii) die Regel « ein geschlossener Monat wird nie berührt » bleibt", () => {
  it("die Person steht im Baustellen-Foto → ab 01.11.", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1", "o1"));
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-11-01");
    expect((await setzen()).gueltigAb).toBe("2026-11-01");
  });
  it("das Foto trägt eine Zeile ohne maId → im Zweifel zählt der Monat (ab 01.11.)", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1", null));
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-11-01");
  });
  it("LEERES Foto (jeMitarbeiter: [], die Lohnrechnung fehlte beim Schließen) → im Zweifel zählt der Monat (ab 01.11.) — PRÜFER-4 #20", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto());
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-11-01");
    expect((await setzen()).gueltigAb).toBe("2026-11-01");
  });
  it("kein Foto → der Monat zählt (ab 01.11.)", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(undefined);
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-11-01");
  });
  it("der BÜRO-Oktober ist geschlossen → ab 01.11. ; die Tür lehnt ab 01.10. für die Büro-Person ab", async () => {
    MEM["state:bueroabschluss"] = { "2026-10": { monat: "2026-10", status: "geschlossen" } };
    expect(await BP.bueroKonditionAb("2026-10-01", "o1")).toBe("2026-11-01");
    await expect(lohnRepository.konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: "o1", wert: 20, gueltigAb: "2026-10-01" }, akteur: "Test", drole: "lohn", buero: true })).rejects.toThrow(/geschlossen/);
    expect(grundloehne()).toEqual([]);
  });
  it("die Stundenlöhne-Tür (ohne Büro-Weg) bleibt unverändert : Baustellen-Oktober zu → 01.10. abgelehnt", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1"));
    await expect(lohnRepository.konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: "o1", wert: 20, gueltigAb: "2026-10-01" }, akteur: "Test", drole: "lohn" })).rejects.toThrow(/geschlossen/);
    expect(grundloehne()).toEqual([]);
  });
  it("ohne maId (alter Aufruf) : bueroKonditionAb wie bisher, Vereinigung beider Abschlüsse", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1"));
    expect(await BP.bueroKonditionAb("2026-10-01")).toBe("2026-11-01");
  });
});

describe("(ii) Bearbeiten : galt heute noch kein Satz, gilt der erste ab dem Eintritt", () => {
  const JSX = readFileSync(new URL("../../modules/lohn/components/BueroPersonal.jsx", import.meta.url), "utf8");
  it("der Schirm gibt dann den Eintritt als ab (sonst heute, wie bisher)", () => {
    expect(JSX).toMatch(/ab: form\.eintritt && \(form\.eintritt > heute \|\| !start\.stundenlohn \|\| !!start\.stundenlohnAb\) \? form\.eintritt : heute/);
  });
  it("R1 auf Staging : Satz bisher ab 01.11., Büro-Person nicht im Baustellen-Foto → neu ab 01.10., Oktober rechnet", async () => {
    MEM["state:monatsabschluss"] = BAU_ZU(foto("b1"));
    MEM["state:lohnkonditionen"] = [{ id: "o1|grundlohn||2026-11-01", art: "grundlohn", mitarbeiterId: "o1", wert: 20, gueltigAb: "2026-11-01" }];
    const r = await setzen("2026-10-01");
    expect(r.gueltigAb).toBe("2026-10-01");
    expect(grundloehne().map((k) => k.gueltigAb).sort()).toEqual(["2026-10-01", "2026-11-01"]);
  });
});
