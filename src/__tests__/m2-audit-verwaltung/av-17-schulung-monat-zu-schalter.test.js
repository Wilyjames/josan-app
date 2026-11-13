// M2.zero-verwaltung · AV-17 — UNE SCHULUNG QUI TRAVERSE UN MOIS CLOS, DERRIÈRE SON INTERRUPTEUR.
// Le banc .rouge du même nom (av-17-schulung-mittelmonat-geschlossen.rouge.test.js) attend le refus SANS
// interrupteur : le refus étant NEUF, il est AUS par défaut (`verwaltung:av17_schulung_monat_zu`, fiche
// docs/schalter/verwaltung-av17-schulung-monat-zu.md). Ce banc joue les deux positions.
// Joue toujours (pas de VERW_ROUGE). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { AV17_SCHALTER, schulungZwischenMonate } from "../../modules/verwaltung/schulungMonatZu.js";

const SCHULUNG = { mitarbeiterId: "m-erf", thema: "Erfundene Schulung", von: "2026-09-28", bis: "2026-11-02", kosten: 50 };

describe("AV-17 — Schulung über einen geschlossenen Monat, interrupteur verwaltung:av17_schulung_monat_zu", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); MEM[ABSCHLUSS_KEY] = { "2026-10": { status: "geschlossen" } }; });
  afterEach(() => { _readFromFuerBank(null); });

  it("EIN : 28.09 → 02.11 avec octobre clos est refusée, rien n'est écrit", async () => {
    _readFromFuerBank({ [AV17_SCHALTER]: "ein" });
    await expect(verwaltungRepository.schulungSpeichern({ ...SCHULUNG })).rejects.toThrow();
    expect((await verwaltungRepository.uebersicht()).schulungen.length).toBe(0);
  });
  it("EIN : une Schulung existante ne s'allonge pas par-dessus octobre clos", async () => {
    _readFromFuerBank({});
    const s = await verwaltungRepository.schulungSpeichern({ ...SCHULUNG, bis: "2026-09-30" });
    _readFromFuerBank({ [AV17_SCHALTER]: "ein" });
    await expect(verwaltungRepository.schulungSpeichern({ ...SCHULUNG, id: s.id })).rejects.toThrow();
  });
  it("AUS (défaut) : la même Schulung passe comme avant", async () => {
    _readFromFuerBank({});
    const s = await verwaltungRepository.schulungSpeichern({ ...SCHULUNG });
    expect(s && s.id).toBeTruthy();
  });
  it("une autre valeur que « ein » vaut AUS", async () => {
    _readFromFuerBank({ [AV17_SCHALTER]: "an" });
    expect(schulungZwischenMonate("2026-09-28", "2026-11-02")).toEqual([]);
  });
  it("EIN : les mois du milieu, bornes exclues, à travers l'année", () => {
    _readFromFuerBank({ [AV17_SCHALTER]: "ein" });
    expect(schulungZwischenMonate("2026-09-28", "2026-11-02")).toEqual(["2026-10-01"]);
    expect(schulungZwischenMonate("2026-11-30", "2027-02-01")).toEqual(["2026-12-01", "2027-01-01"]);
    expect(schulungZwischenMonate("2026-10-01", "2026-11-30")).toEqual([]);
    expect(schulungZwischenMonate("2026-10-01", "")).toEqual([]);
  });
  it("EIN : octobre ouvert → 28.09 → 02.11 passe", async () => {
    MEM[ABSCHLUSS_KEY] = {};
    _readFromFuerBank({ [AV17_SCHALTER]: "ein" });
    const s = await verwaltungRepository.schulungSpeichern({ ...SCHULUNG });
    expect(s && s.id).toBeTruthy();
  });
});
