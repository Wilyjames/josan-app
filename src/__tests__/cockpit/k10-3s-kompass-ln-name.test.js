// ============================================================
//  COCKPIT-TEST K10.3s — „Leistungsnachweis ohne Zuordnung“ im Kompass.
//  Auftrag #20 6524717732. Am Schirm gemessen (Staging, p-rolle-lnb,
//  Leistungsnachweise): der Kompass meldete drei LN „ohne Zuordnung“, benannt
//  mit dem internen Schlüssel (`kl:05.10-11.10.26|0#0`); der Postfach-Reiter
//  daneben zählte null. Die Menü-Lesung kennt nur die OFFENE Woche.
//  Erfundene Daten, Präfix „TEST-COCKPIT“.
// ============================================================
import { describe, it, expect } from "vitest";
import { postfachLesen, postfachQuellen } from "../../modules/ln/postfach.js";
import { dossierName } from "../../modules/ln/dossierName.js";

const P = "TEST-COCKPIT";
const kasten = (weekTag, bi, tage, titel) => ({ key: `${weekTag}|${bi}`, weekTag, bi, titel, kunde: `${P} Kunde`, anr: `A-${bi}`, tage });
const OFFEN = kasten("26.10-01.11.26", 0, { 0: "2026-10-26" }, `${P} Baustelle offen`);
const ALT = kasten("05.10-11.10.26", 0, { 0: "2026-10-05" }, `${P} Baustelle alt`);
// Ein klassischer Upload der Woche 05.10, sauber auf seinen Kasten gelegt.
const KLASSISCH = { "05.10-11.10.26|0|0": { st: "eingereicht", ts: "2026-10-06T08:00:00.000Z", fileId: "f1", fname: `${P}-scan.pdf` } };

const quellen = (kaesten) => postfachQuellen(postfachLesen({ dokumente: [], klassisch: KLASSISCH, kaesten }));

describe("K10.3s · die Kompass-Quelle sagt dasselbe wie der Postfach-Reiter", () => {
  it("alle Wochen gelesen (Postfach-Reiter): der Upload ist zugeordnet", () => {
    expect(quellen([OFFEN, ALT]).lnScanOhneZuordnung).toEqual([]);
  });
  it("nur die offene Woche gelesen (Menü/Kompass): der Upload der Woche 05.10 ist NICHT „ohne Zuordnung“", () => {
    expect(quellen([OFFEN]).lnScanOhneZuordnung).toEqual([]);
  });
  it("Woche gelesen, Kasten aus dem Plan verschwunden: bleibt „ohne Zuordnung“, lesbar benannt", () => {
    const [e] = quellen([OFFEN, kasten("05.10-11.10.26", 3, { 0: "2026-10-05" }, `${P} anderer Kasten`)]).lnScanOhneZuordnung;
    expect(e).toBeTruthy();
    expect(e.id).toMatch(/^kl:/);
    for (const feld of ["name", "titel"]) {
      expect(e[feld], feld).not.toMatch(/^kl:|#|\|/);
      expect(e[feld], feld).toContain("Woche 05.10-11.10.26");
      expect(e[feld], feld).toContain(`${P}-scan.pdf`);
    }
  });
  it("ein Papier-LN ohne alles heißt nach Eingang, nie nach seiner Dokument-ID", () => {
    const n = dossierName({ id: "dok-abc123", empfangAm: "2026-09-30T09:00:00.000Z", nachweise: { rueckgabe: { name: `${P}-papier.pdf` } } });
    expect(n).toBe(`Leistungsnachweis · eingegangen am 30.09.2026 · ${P}-papier.pdf`);
    expect(dossierName({ id: "x", baustelle: `${P} B` })).toBe(`${P} B`);
  });
});

// K3-PRÜFER-L (#36 6527471772): eine GELESENE Woche ohne jeden Kasten (der einzige
// Kasten wurde aus dem Plan entfernt) ist nicht „ungelesen“ — der verwaiste
// Upload bleibt in der Kompass-Quelle, lesbar benannt.
describe("K10.3s ⑤ · gelesene Woche ohne Kasten", () => {
  it("der verwaiste Upload verschwindet nicht still", async () => {
    const { postfachRechnen } = await import("../../modules/ln/postfachLage.js");
    const r = postfachRechnen({ dokumente: [], lnState: KLASSISCH, weeks: [{ tag: "05.10-11.10.26", blocks: [] }], stand: null, zeiger: null, schichten: [] });
    const liste = r.quellen.lnScanOhneZuordnung;
    expect(liste).toHaveLength(1);
    expect(liste[0].name).toContain("Woche 05.10-11.10.26");
    expect(liste[0].name).not.toMatch(/^kl:|#|\|/);
  });
  it("Menü-Lesung (nur die offene Woche 26.10) lässt den Upload der Woche 05.10 weiter aus", async () => {
    const { postfachRechnen } = await import("../../modules/ln/postfachLage.js");
    const r = postfachRechnen({ dokumente: [], lnState: KLASSISCH, weeks: [{ tag: "26.10-01.11.26", blocks: [] }], stand: null, zeiger: null, schichten: [] });
    expect(r.quellen.lnScanOhneZuordnung).toEqual([]);
  });
});
