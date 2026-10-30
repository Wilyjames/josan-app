// ============================================================
//  COCKPIT-TEST K4 · Kapitel 15 « Fuhrpark und Fahrzeugverwaltung » (Phase A)
//  Je Aussage ein Punkt K15.n, je Punkt ein `it`. Grün = Wache.
//  Katalog : docs/COCKPIT-TEST/K4-K15-KATALOG.md
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import {
  FAHRZEUG_STATUS, fahrzeugFehler, fahrzeugNutzungssperre, fahrzeugWarnung, zuordnungPeriodeFehler,
  fahrzeugFuerMitarbeiterAm, protokollFehler, PROTOKOLL_ART, tuevInfo, wartungFaellig, TUEV_STUFEN,
  EREIGNIS_TYPEN, ereignisFehler, KFZ_KOSTEN_ART, kfzKostenNachArt, kfzKostenFehler, fahrtenJeFahrzeug,
  meineFahrzeugProtokolle, effektiverVerbrauch,
} from "../../modules/fuhrpark/logic.js";
import { kostenAusEreignissen } from "../../modules/statistik/sammler.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const tag = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
const FZ = { id: "fz-1", kennzeichen: "XX-AB 12", typ: "auto", verbrauch: 7, tuevBis: tag(200), status: "verfuegbar" };
const BESTAND = (extra = {}) => ({ fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [],
  versicherungen: [], dokumente: [], fuehrerscheine: { "ma-1": { nummer: "B-1" } }, ...extra });
const PROT = (o = {}) => ({ fahrzeugId: "fz-1", maId: "ma-1", maName: "Testperson A", art: "uebernahme", km: 1000,
  zustand: "ok", bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "file:sig-1", ...o });

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

describe("K15 · Fuhrpark und Fahrzeugverwaltung", () => {
  it("K15.1 die Fahrzeugakte: Kennzeichen, Typ, Verbrauch, Status, TÜV, ADAC", async () => {
    expect(FAHRZEUG_STATUS).toEqual(["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"]);
    expect(fahrzeugFehler({ typ: "auto" })).toMatch(/Kennzeichen ist Pflicht/);
    expect(fahrzeugFehler({ kennzeichen: "xx-ab 12", typ: "auto" }, [FZ])).toMatch(/bereits vergeben/);
    MEM[FUHRPARK_KEY] = BESTAND({ fahrzeuge: [] });
    const f = await fuhrparkRepository.speichern({ kennzeichen: "yy-cd 3", typ: "bus", verbrauch: 11, tuevBis: tag(90),
      status: "verfuegbar", adac: true, adacNummer: "A-1" });
    expect(f).toMatchObject({ kennzeichen: "YY-CD 3", typ: "bus", verbrauch: 11, adac: true });
    expect(effektiverVerbrauch({ typ: "bus" }, {}).wert).toBe(12);
  });

  it("K15.2 Werkstatt und andere Blockierungen beeinflussen die Nutzbarkeit", () => {
    expect(fahrzeugNutzungssperre({ ...FZ, tuevBis: tag(-3) })).toMatch(/TÜV abgelaufen/);
    expect(fahrzeugNutzungssperre(FZ)).toBe(null);
    expect(fahrzeugWarnung({ ...FZ, status: "werkstatt" })).toMatch(/Werkstatt/);
    expect(fahrzeugWarnung({ ...FZ, status: "stillgelegt" })).toMatch(/stillgelegt/);
  });

  // FRAGE (Ist-Stand festgehalten, nicht bewertet) : Die Übernahme per Protokoll/QR eines Fahrzeugs im Status
  // « werkstatt » oder « stillgelegt » geht durch ; gesperrt sind nur TÜV und Führerschein (repository.js:1233-1238).
  it("K15.2b Ist-Stand : Übernahme eines Fahrzeugs in der Werkstatt wird heute angenommen (FRAGE)", async () => {
    MEM[FUHRPARK_KEY] = BESTAND({ fahrzeuge: [{ ...FZ, status: "werkstatt" }] });
    await fuhrparkRepository.protokollAnlegen(PROT({ selbstAbholung: true }));
    expect(MEM[FUHRPARK_KEY].protokolle).toHaveLength(1);
  });

  it("K15.3 die Zuordnung zum Mitarbeiter ist zeitbezogen und überschneidet sich nicht", () => {
    const Z = [{ id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "ma-1", mitarbeiterName: "A", von: "2026-08-01", bis: "2026-08-31" }];
    expect(fahrzeugFuerMitarbeiterAm(Z, "ma-1", "2026-08-15")).toBe("fz-1");
    expect(fahrzeugFuerMitarbeiterAm(Z, "ma-1", "2026-09-15")).toBe(null);
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "ma-2", fahrzeugId: "fz-1", von: "2026-08-20", bis: "2026-09-05", zuordnungen: Z }))
      .toMatch(/bereits vergeben/);
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "ma-2", von: "2026-08-20", bis: "2026-08-01", zuordnungen: Z }))
      .toMatch(/Bis muss nach Von/);
  });

  it("K15.4 das Übergabeprotokoll hält den Zustand bei Übernahme und Rückgabe fest", async () => {
    expect(PROTOKOLL_ART.map((a) => a[0])).toEqual(["uebernahme", "rueckgabe"]);
    expect(protokollFehler(PROT({ zustand: "" }), [])).toMatch(/Zustand/);
    expect(protokollFehler(PROT({ km: 900 }), [{ fahrzeugId: "fz-1", km: 1000 }])).toMatch(/zurückgehen/);
    MEM[FUHRPARK_KEY] = BESTAND();
    await fuhrparkRepository.protokollAnlegen(PROT({ tank: "voll", maengel: "Kratzer hinten" }));
    const p = MEM[FUHRPARK_KEY].protokolle[0];
    expect(p).toMatchObject({ art: "uebernahme", km: 1000, tank: "voll", zustand: "ok", maengel: "Kratzer hinten" });
    expect(MEM[FUHRPARK_KEY].fahrzeuge[0].mitarbeiterId).toBe("ma-1");
  });

  it("K15.5 im Gerät unterschrieben oder eine Papierfassung beigefügt", async () => {
    expect(protokollFehler(PROT({ unterschriftId: null }), [])).toMatch(/Unterschrift/);
    MEM[FUHRPARK_KEY] = BESTAND();
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "uebergabeprotokoll",
      titel: "Übergabe Papier", dateiId: "file:scan-1", wer: "Fuhrpark", maId: "ma-1", maName: "Testperson A" });
    expect(d.art).toBe("uebergabeprotokoll");
    expect(meineFahrzeugProtokolle(MEM[FUHRPARK_KEY], { id: "ma-1", name: "Testperson A" }).map((x) => x.grund)).toContain("papier");
  });

  it("K15.6 ein QR-Zugang identifiziert das Fahrzeug (?fz=<id> → Protokoll-Sheet)", () => {
    const src = lies("../../modules/fuhrpark/logic.js");
    expect(src).toMatch(/le flux QR \(`\?fz=<id>` → `FahrzeugProtokollSheet`/);
    expect(lies("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx")).toMatch(/selbstAbholung/);
  });

  it("K15.7 der Führerschein wird bei der Übernahme gesondert geprüft", async () => {
    MEM[FUHRPARK_KEY] = BESTAND({ fuehrerscheine: { "ma-1": { nummer: "B-1", gueltigBis: tag(-10) } } });
    await expect(fuhrparkRepository.protokollAnlegen(PROT())).rejects.toThrow(/Führerschein/);
    MEM[FUHRPARK_KEY] = BESTAND({ fuehrerscheine: {} });
    await expect(fuhrparkRepository.protokollAnlegen(PROT())).rejects.toThrow(/Führerschein/);
  });

  it("K15.8 Kontrollen, Wartungen und Fälligkeiten erscheinen in Übersichten", () => {
    expect(tuevInfo(tag(20)).stufe).not.toBe("ok");
    expect(tuevInfo(tag(-1)).stufe).toBe("abgelaufen");
    expect(wartungFaellig([{ ...FZ, tuevBis: tag(10) }, FZ]).length).toBe(1);
    expect(TUEV_STUFEN).toEqual([60, 30, 7]);
  });

  it("K15.9 Schäden, Pannen, Unfälle, Reparaturen werden mit Fahrzeugbezug geführt", async () => {
    expect(EREIGNIS_TYPEN).toEqual(expect.arrayContaining(["panne", "unfall", "wartung"]));
    expect(ereignisFehler({ typ: "unfall", datum: "2026-10-01", beschreibung: "x" })).toMatch(/Fahrzeug wählen/);
    MEM[FUHRPARK_KEY] = BESTAND();
    await fuhrparkRepository.panneMelden({ fahrzeugId: "fz-1", maId: "ma-1", maName: "Testperson A", beschreibung: "Reifen platt" });
    const pannen = MEM[FUHRPARK_KEY].pannen || MEM[FUHRPARK_KEY].ereignisse;
    expect(pannen.some((x) => x.fahrzeugId === "fz-1")).toBe(true);
    expect(KFZ_KOSTEN_ART).toContain("reparatur");
  });

  it("K15.10 Versicherung und ADAC tragen die hinterlegten Vertragsangaben", async () => {
    MEM[FUHRPARK_KEY] = BESTAND();
    await expect(fuhrparkRepository.versicherungSpeichern({ fahrzeugId: "fz-1", von: tag(-30) }))
      .rejects.toThrow(/Versicherungsnummer ist Pflicht/);
    await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: "fz-1", versicherungsnummer: "V-123", von: tag(-30), bis: tag(300), beitrag: 480 });
    expect(MEM[FUHRPARK_KEY].versicherungen[0]).toMatchObject({ versicherungsnummer: "V-123", beitrag: 480 });
    expect(lies("../../modules/fuhrpark/repository.js")).toMatch(/adacNummer: clean\(fahrzeug\.adacNummer\)/);
  });

  it("K15.11 das Fahrzeugpostfach nimmt Zulassung, Versicherung, Prüfbelege, Rechnungen und Protokolle auf", async () => {
    MEM[FUHRPARK_KEY] = BESTAND();
    for (const art of ["zulassung", "versicherung", "tuev", "rechnung", "uebergabeprotokoll"])
      await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art, titel: art, dateiId: "file:" + art, wer: "Fuhrpark" });
    expect(MEM[FUHRPARK_KEY].dokumente.map((d) => d.art)).toHaveLength(5);
    await expect(fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "rechnung", wer: "F" }))
      .rejects.toThrow(/Datei ist Pflicht/);
  });

  it("K15.12 Steuer, Leasing, Versicherung und Reparaturen bilden die Kostenbasis", () => {
    expect(KFZ_KOSTEN_ART).toEqual(["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"]);
    const je = kfzKostenNachArt([{ art: "kfz_steuer", betrag: 120 }, { art: "leasing", betrag: 300 }, { art: "leasing", betrag: 300 }]);
    expect(je.leasing).toBe(600); expect(je.kfz_steuer).toBe(120);
    expect(kfzKostenFehler({ art: "leasing", betrag: -1, fahrzeugId: "fz-1", datum: "2026-10-01" })).toBeTruthy();
  });

  it("K15.13 das Controlling nutzt die Fahrzeugkosten, ohne die Akte zu ersetzen", () => {
    const fp = BESTAND({ ereignisse: [{ id: "e1", fahrzeugId: "fz-1", typ: "panne", datum: "2026-10-02", beschreibung: "x", kosten: 250 }] });
    const k = kostenAusEreignissen(fp);
    expect(k).toHaveLength(1);
    expect(k[0].fahrzeugId || k[0].quelleId || k[0].betrag).toBeTruthy();
    expect(fp.ereignisse[0].kosten).toBe(250);   // die Akte bleibt unverändert
  });

  it("K15.14 rekonstruierte Fahrten (Plan + genehmigte Kraftstoffanfragen) sind als solche gekennzeichnet", () => {
    const r = fahrtenJeFahrzeug({ fahrzeuge: [{ ...FZ, mitarbeiterId: "ma-1" }], mitarbeiter: [{ id: "ma-1", name: "Testperson A" }],
      einsaetze: [{ id: "s1", name: "Testperson A", auto: true, datumIso: "2026-10-05", baustelle: "B" }],
      anfragen: [{ id: "a1", fahrzeugId: "fz-1", status: "angenommen", createdAt: "2026-10-06", kmBerechnet: 40, betragFreigegeben: 6 },
        { id: "a2", fahrzeugId: "fz-1", status: "eingereicht", createdAt: "2026-10-07", kmBerechnet: 99 }] });
    expect(r[0].fahrten.map((f) => f.quelle).sort()).toEqual(["anfrage", "plan"]);
    expect(lies("../../modules/fuhrpark/components/FuhrparkBereich.jsx")).toMatch(/Rekonstruiert aus dem Einsatzplan/);
  });
});
