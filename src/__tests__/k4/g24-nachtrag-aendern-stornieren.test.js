// ============================================================
//  K4 · Lücke G24 (Audit 25 #3, #11) — EIN NACHTRAG LIESS SICH WEDER ÄNDERN
//  NOCH STORNIEREN.
//
//  Gemessen (Basis r363) : `nachtragErfassen` trägt den Rückweg « storniert »
//  im Kommentar (repository.js:597), den Status gibt es aber nicht
//  (logic.js:34), und es gibt kein Ändern. Ein falscher Betrag blieb dauerhaft
//  und pendelte zwischen « erfasst » und « Prüfung ». Negative Beträge wurden
//  gespeichert (#11).
//
//  Ziel : Status `storniert` (mit Grund, im Verlauf, sichtbar — nichts wird
//  gelöscht) und Ändern in « erfasst/Prüfung » (mit Verlauf). Genehmigte und
//  abgerechnete Nachträge bleiben wie sie sind : weder ändern noch stornieren.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { NACHTRAG_STATUS, nachtragKandidaten } from "../../modules/projekte/logic.js";
import { nachtragUebergangFehler, NACHTRAG_STATUS_WORT, forecast, nachtragUebersicht }
  from "../../modules/projekte/nachtrag.js";
import "../../lib/befehle.metier.js";
import { befehlDefinition } from "../../lib/befehle.js";
import { verlaufListe } from "../../lib/verlauf.js";

const PM = "Bernd Beispiel";
const erfasse = (mehr = {}) => projekteRepository.nachtragErfassen(
  { projektId: "p-muster", betreff: "Mehrstunden", menge: 10, einheit: "h", betrag: 1200, ...mehr }, PM);
const holen = async (id) => (await projekteRepository.nachtraege()).find((x) => x.id === id);
const pruefeStatus = (args) => befehlDefinition("nachtragEinreichen").pruefen(args, {});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("G24 · der Status « storniert »", () => {
  it("existiert, hat sein Wort, und ist ein Endzustand", () => {
    expect(NACHTRAG_STATUS).toContain("storniert");
    expect(NACHTRAG_STATUS_WORT.storniert).toBe("Storniert");
    for (const von of ["erfasst", "pruefung"])
      expect(nachtragUebergangFehler(von, "storniert"), von).toBeNull();
    for (const nach of ["erfasst", "pruefung", "eingereicht", "genehmigt"])
      expect(nachtragUebergangFehler("storniert", nach), nach).toBeTruthy();
  });

  it("genehmigt, abgerechnet, eingereicht und abgelehnt werden NICHT direkt storniert", () => {
    for (const von of ["genehmigt", "abgerechnet", "eingereicht", "abgelehnt"])
      expect(nachtragUebergangFehler(von, "storniert", { istGf: true }), von).toBeTruthy();
  });

  it("die Tür verlangt den Grund", () => {
    const n = { id: "n1", status: "erfasst" };
    expect(pruefeStatus({ nachtrag: n, status: "storniert", drole: "projektmanager" })).toMatch(/Grund/);
    expect(pruefeStatus({ nachtrag: n, status: "storniert", drole: "projektmanager", notiz: "Doppelt erfasst" })).toBeNull();
  });

  it("stornieren : der Nachtrag bleibt, mit Status, Grund und Verlauf", async () => {
    const n = await erfasse();
    await projekteRepository.nachtragStatus(n.id, "storniert", PM, "Doppelt erfasst");
    const x = await holen(n.id);
    expect(x, "nichts wird gelöscht").toBeTruthy();
    expect(x.status).toBe("storniert");
    expect(x.verlauf.at(-1)).toMatchObject({ von: "erfasst", nach: "storniert", notiz: "Doppelt erfasst" });
    const ev = (await verlaufListe("projekte")).filter((e) => e.aktion === "nachtrag_storniert");
    expect(ev).toHaveLength(1);
  });

  it("ein stornierter Nachtrag zählt weder offen noch als Erlös, und gibt den Kandidaten frei", () => {
    const liste = [{ id: "a", projektId: "p", status: "storniert", betrag: 500 },
      { id: "b", projektId: "p", status: "erfasst", betrag: 100 }];
    const f = forecast({ budgetCt: 0, nachtraege: liste });
    expect(f.nachtragOffenCt).toBe(10000);
    expect(f.nachtragGenehmigtCt).toBe(0);
    expect(nachtragUebersicht(liste).offenCt).toBe(10000);
    expect(nachtragUebersicht(liste).storniert).toBe(1);
    // Der stornierte Nachtrag sperrt seinen Kandidaten nicht mehr (wie « abgelehnt »).
    const projekt = { id: "p", sollStunden: { 100: 1 } };
    const ist = { stunden: { 100: 5 } };
    const sperrt = [{ id: "c", projektId: "p", status: "erfasst", ref: "st:100" }];
    expect(nachtragKandidaten({ projekt, ist, vorhandene: sperrt })).toHaveLength(0);
    const k = nachtragKandidaten({ projekt, ist, vorhandene: [{ ...sperrt[0], status: "storniert" }] });
    expect(k.map((x) => x.ref)).toEqual(["st:100"]);
  });
});

describe("G24 · ändern in « erfasst » und « Prüfung », mit Verlauf", () => {
  it("Betrag, Menge und Betreff ändern : der Verlauf trägt alt und neu", async () => {
    const n = await erfasse();
    const neu = await projekteRepository.nachtragAendern(n.id,
      { betrag: 950.5, menge: 8, betreff: "Mehrstunden KW 40" }, PM, "Stunden nachgezählt");
    expect(neu).toMatchObject({ betrag: 950.5, menge: 8, betreff: "Mehrstunden KW 40", status: "erfasst" });
    const v = (await holen(n.id)).verlauf.at(-1);
    expect(v).toMatchObject({ von: "erfasst", nach: "erfasst", notiz: "Stunden nachgezählt" });
    expect(v.aenderung.betrag).toEqual({ alt: 1200, neu: 950.5 });
    expect(v.aenderung.menge).toEqual({ alt: 10, neu: 8 });
    const ev = (await verlaufListe("projekte")).filter((e) => e.aktion === "nachtrag_geaendert");
    expect(ev).toHaveLength(1);
  });

  it("in « Prüfung » auch", async () => {
    const n = await erfasse();
    await projekteRepository.nachtragStatus(n.id, "pruefung", PM, "");
    const neu = await projekteRepository.nachtragAendern(n.id, { betrag: 1000 }, PM, "korrigiert");
    expect(neu.betrag).toBe(1000);
    expect(neu.status).toBe("pruefung");
  });

  it("ohne Grund, ohne Änderung oder mit leerem Betreff : abgewiesen", async () => {
    const n = await erfasse();
    await expect(projekteRepository.nachtragAendern(n.id, { betrag: 1 }, PM, "")).rejects.toThrow(/Grund/);
    await expect(projekteRepository.nachtragAendern(n.id, { betrag: 1200 }, PM, "x")).rejects.toThrow(/keine Änderung/i);
    await expect(projekteRepository.nachtragAendern(n.id, { betreff: "  " }, PM, "x")).rejects.toThrow(/Betreff/);
  });

  it("eingereicht, genehmigt, abgerechnet, storniert : nicht änderbar", async () => {
    for (const weg of [["pruefung", "eingereicht"], ["pruefung", "eingereicht", "genehmigt"],
      ["pruefung", "eingereicht", "genehmigt", "abgerechnet"], ["storniert"]]) {
      const n = await erfasse({ betreff: "Fall " + weg.join("-") });
      for (const s of weg) await projekteRepository.nachtragStatus(n.id, s, PM, "Grund", { istGf: true });
      await expect(projekteRepository.nachtragAendern(n.id, { betrag: 1 }, PM, "zu spät"), weg.join(">"))
        .rejects.toThrow(/nur in „Erfasst“ oder „In Prüfung“/);
      expect((await holen(n.id)).betrag).toBe(1200);
    }
  });
});

describe("G24 / 25-11 · Plausibilität : kein negativer Betrag, keine negative Menge", () => {
  it("erfassen und ändern weisen negative Werte ab", async () => {
    await expect(erfasse({ betrag: -50 })).rejects.toThrow(/negativ/);
    await expect(erfasse({ menge: -1 })).rejects.toThrow(/negativ/);
    const n = await erfasse();
    await expect(projekteRepository.nachtragAendern(n.id, { betrag: -1 }, PM, "x")).rejects.toThrow(/negativ/);
  });
});
