// ============================================================
//  r33 · Inhaber-Entscheid (27.10.2026, « oui ») — DER TEAMLEITER LIEST ALLE
//  TEILBÜCHER DER MITARBEITER-CHRONIK, OHNE € UND OHNE GESUNDHEIT, NUR LESEN.
//
//  Vorher : die Chronik baute jedes Teilbuch unter dem Profil Teamleiter, und
//  dokuFehler warf für jede Abteilung, die er nicht selbst dokumentiert — die
//  Chronik nannte zehn von zwölf Abteilungen « nicht enthalten ».
//  Jetzt : wer die Chronik erstellen darf, LIEST ihre Teilbücher (teilVon) ;
//  Beträge über die Fassung ohne Beträge und « — » für jeden €-Betrag,
//  Gesundheit über dieselbe Maske wie medizinSicht (typenMaskiert,
//  personal.gesundheit_lesen). Erstellen/Senden je Abteilung bleibt gesperrt.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { isoDay } from "../../../lib/dates.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { dokumentationRepository } from "../repository.js";
import { abteilungenFuer, dokuFehler } from "../logic.js";
import { personalbuch } from "../buecher/verwaltung.js";
import { CHRONIK_REIHENFOLGE } from "../buecher/mitarbeiter.js";

const datum = isoDay(new Date());
const J = (d) => JSON.stringify(d.bloecke);
/** Der Inhalt (Tabellen, Kennzahlen) ohne die Hinweistexte des Dokuments. */
const inhalt = (d) => JSON.stringify((d.bloecke || []).filter((b) => b.typ !== "text"));
const GESUNDHEIT = /Krank(?!, Feiertag)|AU fehlt|AU vorhanden|G25|Untersuchung|Kranktage/;

let name = "";
let chefin, tl;
beforeAll(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  const { demoSpielen } = await import("../../../__tests__/demo-welt-deckung.test.js");
  await demoSpielen();
  const lohn = await dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "chefin", akteur: "Sabine" });
  name = lohn.buch.objekte.find((x) => x.art === "mitarbeiter").titel;
  // Eine genehmigte Krankmeldung ohne AU für diese Person : Gesundheit im Personalbuch.
  const a = await sGet("state:antraege", []);
  await sSet("state:antraege", [...a, { id: "kr-r33", typ: "krank", name, status: "genehmigt", von: datum, bis: datum, tage: 1, auVorgelegt: false }]);
  chefin = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "chefin", akteur: "Sabine", fokus: name });
  tl = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "teamleiter", akteur: "Tom", fokus: name });
}, 300000);

describe("der Teamleiter sieht jedes Teilbuch", () => {
  it("dieselben Teilbücher wie die Geschäftsführung, keines « nicht enthalten »", () => {
    expect(name).toBeTruthy();
    const ids = (r) => r.buch.objekte.map((o) => o.id);
    expect(ids(chefin).length, "die Person kommt in mehreren Abteilungen vor").toBeGreaterThan(3);
    expect(ids(tl)).toEqual(ids(chefin));
    expect(tl.buch.hinweise.join(" ")).not.toMatch(/Nicht enthalten/);
    for (const id of ids(tl)) expect(CHRONIK_REIHENFOLGE).toContain(id);
  });
});

describe("kein €, keine Gesundheit", () => {
  it("die Geschäftsführung liest Beträge und die Krankmeldung — der Teamleiter keines von beiden", () => {
    expect(J(chefin.dok)).toMatch(/\d,\d{2}\s?€/);
    expect(J(chefin.dok)).toMatch(/Krank/);
    expect(J(tl.dok), "kein Betrag in Euro").not.toMatch(/\d\s?€/);
    expect(inhalt(tl.dok), "keine Gesundheitsangabe").not.toMatch(GESUNDHEIT);
    expect(tl.varianten.ohneBetraege, "die Vorschau IST schon die Fassung ohne Beträge").toBeUndefined();
    expect(tl.buch.hinweise.join(" ")).toMatch(/ohne Beträge und ohne Gesundheitsangaben/);
  });

  it("das Personalbuch ohne Gesundheit : medizinischer Typ maskiert, keine Anlage, kein Krank/AU", () => {
    const welt = {
      verwaltung: {
        dokumentTypen: [{ id: "dt-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true }, { id: "dt-sipo", name: "SiPO-Schein", kategorie: "schein" }],
        maDokumente: [{ id: "d1", typ: "G25-Untersuchung", typId: "dt-g25", maName: "Ola Probe", ablauf: "2026-10-20", fileId: "f-g25", ts: datum },
          { id: "d2", typ: "SiPO-Schein", typId: "dt-sipo", maName: "Ola Probe", ablauf: "2027-10-20", fileId: "f-sipo", ts: datum }],
        medizinischZugriffe: [{ maName: "Ola Probe", ts: datum }],
      },
      antraege: [{ id: "k1", typ: "krank", name: "Ola Probe", status: "genehmigt", von: datum, bis: datum, tage: 1 }],
      mitarbeiter: [{ id: "m1", name: "Ola Probe" }],
    };
    const spanne = { art: "monat", von: datum.slice(0, 8) + "01", bis: datum.slice(0, 8) + "28", label: "x" };
    const voll = personalbuch(welt, { spanne }).buch;
    const ohne = personalbuch(welt, { spanne, mitGesundheit: false }).buch;
    expect(JSON.stringify(voll)).toMatch(/G25-Untersuchung/);
    expect(JSON.stringify(voll)).toMatch(/Krank/);
    const daten = (b) => JSON.stringify([b.objekte, b.kennzahlen, b.anlagen, b.auffaelligkeiten, b.offen]);
    expect(daten(voll)).toMatch(/AU|Kranktage/);
    expect(daten(ohne)).not.toMatch(/G25|Krank|AU fehlt|AU vorhanden|medizinische Unterlagen/);
    expect(JSON.stringify(ohne)).toMatch(/Pflichtuntersuchung/);
    expect(ohne.anlagen.map((a) => a.dateiId)).toEqual(["f-sipo"]);
    expect(ohne.kennzahlen.map((k) => k.label)).not.toContain("Kranktage");
    expect(ohne.kennzahlen.map((k) => k.label)).not.toContain("AU fehlend");
  });
});

describe("nur lesen", () => {
  it("die Abteilungen, die er dokumentiert, bleiben dieselben ; Lohn & Verwaltung erstellt er nicht", async () => {
    expect(abteilungenFuer("teamleiter").map((a) => a.id).sort()).toEqual(["bestaetigung", "durchfuehrung", "koordination", "mitarbeiter"]);
    for (const id of ["lohn", "verwaltung", "kraftstoff"]) expect(dokuFehler("teamleiter", id)).toMatch(/Nur die eigene Abteilung/);
    await expect(dokumentationRepository.erstellen({ abteilungId: "lohn", art: "monat", datum, drole: "teamleiter", akteur: "Tom" }))
      .rejects.toThrow(/Nur die eigene Abteilung/);
    await expect(dokumentationRepository.senden({ abteilungId: "verwaltung", an: "chefin", drole: "teamleiter", akteur: "Tom" }))
      .rejects.toThrow();
  });

  it("teilVon öffnet nur Teilbücher eines zusammengesetzten Buches, das er erstellen darf", async () => {
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "teamleiter", teilVon: "durchfuehrung" }))
      .rejects.toThrow(/Kein Teilbuch/);
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "monat", datum, drole: "teamleiter", teilVon: "mitarbeiter" }))
      .rejects.toThrow(/Kein Teilbuch/);
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "teamleiter", teilVon: "unternehmen" }))
      .rejects.toThrow(/Nur die eigene Abteilung/);
    await expect(dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "fuhrpark", teilVon: "mitarbeiter" }))
      .rejects.toThrow();
  });
});

describe("die anderen Rollen unverändert", () => {
  it("Verwaltung liest ihr Personalbuch mit Gesundheit, die Lohnbuchhaltung ihr Lohnbuch mit Beträgen", async () => {
    const vw = await dokumentationRepository.zusammenstellen({ abteilungId: "verwaltung", art: "monat", datum, drole: "verwaltung", akteur: "V", fokus: name });
    expect(J(vw.dok)).toMatch(/Krank/);
    const lo = await dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "lohn", akteur: "L" });
    expect(J(lo.dok)).toMatch(/\d,\d{2}\s?€/);
  }, 240000);

  it("die Chronik der Geschäftsführung behält Beträge und ihre Fassung für den Teamleiter", () => {
    expect(chefin.varianten.ohneBetraege).toBeTruthy();
    expect(dokumentationRepository.fuerEmpfaenger(chefin, "chefin")).toBe(chefin.dok);
  });
});
