// M2.zero-verwaltung · AV-02 (décision du propriétaire 11.11) — LE BESTANDSSCHUTZ ET LE RENOUVELLEMENT,
// DERRIÈRE SON INTERRUPTEUR. Le banc .rouge du même nom (av-02-bestandsschutz-nach-erneuerung.rouge.test.js)
// attend « ungeprueft » SANS interrupteur : la correction est AUS par défaut
// (`verwaltung:av02_bestandsschutz_erneuerung`, fiche docs/schalter/verwaltung-av02-bestandsschutz-erneuerung.md).
// Ce banc joue les deux positions. Joue toujours (pas de VERW_ROUGE). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { dokumentPruefung } from "../../modules/verwaltung/logic.js";
import { AV02_SCHALTER, ERNEUERT_FELD } from "../../modules/verwaltung/bestandsschutzErneuerung.js";

async function erneuern({ mitPruefung = false } = {}) {
  vi.setSystemTime(new Date("2026-06-01T08:00:00Z"));
  const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "schein" });
  const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m-erf", typId: t.id, ablaufAm: "2026-12-31" });
  vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m-erf", typId: t.id, ablaufAm: "2028-12-31",
    ...(mitPruefung ? { pruefung: { status: "geprueft", wer: "Prüferin Erfunden" } } : {}) });
  return (await verwaltungRepository.uebersicht()).maDokumente.find((y) => y.id === d.id);
}

describe("AV-02 — Bestandsschutz nach Erneuerung, interrupteur verwaltung:av02_bestandsschutz_erneuerung", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

  it("AUS (défaut) : rien ne change — pièce renouvelée sans contrôle = « geprueft », aucune marque écrite", async () => {
    _readFromFuerBank({});
    const x = await erneuern();
    expect(x.pruefung).toBeUndefined();
    expect(x[ERNEUERT_FELD]).toBeUndefined();
    expect(dokumentPruefung(x)).toBe("geprueft");
    expect(dokumentPruefung({ createdAt: "" })).toBe("geprueft");
  });
  it("EIN : la pièce renouvelée sans contrôle repart « ungeprueft »", async () => {
    _readFromFuerBank({ [AV02_SCHALTER]: "ein" });
    const x = await erneuern();
    expect(x[ERNEUERT_FELD]).toBeTruthy();
    expect(dokumentPruefung(x)).toBe("ungeprueft");
  });
  it("EIN : un createdAt vide est « ungeprueft »", () => {
    _readFromFuerBank({ [AV02_SCHALTER]: "ein" });
    expect(dokumentPruefung({ createdAt: "" })).toBe("ungeprueft");
    expect(dokumentPruefung({})).toBe("ungeprueft");
  });
  it("EIN : le Bestand jamais renouvelé reste couvert ; une pièce renouvelée AVEC contrôle est « geprueft »", async () => {
    _readFromFuerBank({ [AV02_SCHALTER]: "ein" });
    expect(dokumentPruefung({ createdAt: "2026-06-01T08:00:00Z" })).toBe("geprueft");
    const x = await erneuern({ mitPruefung: true });
    expect(x[ERNEUERT_FELD]).toBeUndefined();
    expect(dokumentPruefung(x)).toBe("geprueft");
  });
  it("une autre valeur que « ein » vaut AUS", () => {
    _readFromFuerBank({ [AV02_SCHALTER]: "an" });
    expect(dokumentPruefung({ createdAt: "" })).toBe("geprueft");
    expect(dokumentPruefung({ createdAt: "2026-06-01", [ERNEUERT_FELD]: "2026-11-11" })).toBe("geprueft");
  });
});
