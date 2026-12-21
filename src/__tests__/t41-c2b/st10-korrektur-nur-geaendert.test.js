// ============================================================
//  ST-10 (train 41, C2b Statistik) — « une correction ne garde que les champs changés ».
//  Interrupteur `statistik.korrektur_nur_geaendert` (fiche docs/schalter/statistik-korrektur-nur-geaendert.md).
//  AUS : comme avant, chaque champ renvoyé est compté comme corrigé (details.felder du Verlauf).
//  EIN : seuls les champs qui changent restent ; un formulaire renvoyé tel quel rend la carte `unveraendert`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { entscheidungRepository, KORREKTUR_NUR_GEAENDERT_SCHALTER } from "../../modules/statistik/entscheidungen.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { verlaufListe } from "../../lib/verlauf.js";

const VORSCHLAG = { baustelle: "Mannheim Rbf", problem: "4 Fahrzeuge für 7 Mitarbeiter",
  massnahme: "2 Fahrgemeinschaften", verantwortlich: "Einsatzleitung",
  bereich: "kraftstoff", potenzialKosten: 1150, frist: "2026-09-01" };
// Le formulaire renvoie TOUT : seule la Maßnahme change.
const FORMULAR = { problem: VORSCHLAG.problem, massnahme: "3 Fahrgemeinschaften",
  verantwortlich: VORSCHLAG.verantwortlich, frist: VORSCHLAG.frist, bereich: "kraftstoff", potenzialKosten: "1150" };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});
afterEach(() => { _readFromFuerBank(null); });

const korrigiertZeile = async () =>
  (await verlaufListe()).filter((z) => z.aktion === "entscheidung_korrigiert");

describe("ST-10 · la correction d'une proposition", () => {
  it("la clé de l'interrupteur est celle de la fiche", () => {
    expect(KORREKTUR_NUR_GEAENDERT_SCHALTER).toBe("statistik.korrektur_nur_geaendert");
  });

  it("AUS (défaut) : tous les champs renvoyés sont comptés, comme avant", async () => {
    _readFromFuerBank({});
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    const neu = await entscheidungRepository.korrigieren({ id: e.id, felder: FORMULAR, grund: "Tippfehler", akteur: "St" });
    expect(neu.massnahme).toBe("3 Fahrgemeinschaften");
    const z = await korrigiertZeile();
    expect(z).toHaveLength(1);
    expect([...z[0].details.felder].sort()).toEqual(["bereich", "frist", "massnahme", "potenzialKosten", "problem", "verantwortlich"]);
  });

  it("EIN : seul le champ changé est gardé, la carte finale est la même qu'en AUS", async () => {
    _readFromFuerBank({ [KORREKTUR_NUR_GEAENDERT_SCHALTER]: "an" });
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    const neu = await entscheidungRepository.korrigieren({ id: e.id, felder: FORMULAR, grund: "Tippfehler", akteur: "St" });
    expect(neu.massnahme).toBe("3 Fahrgemeinschaften");
    expect(neu.problem).toBe(VORSCHLAG.problem);
    expect(neu.potenzialKosten).toBe(1150);
    const z = await korrigiertZeile();
    expect(z).toHaveLength(1);
    expect(z[0].details.felder).toEqual(["massnahme"]);
  });

  it("EIN : le formulaire renvoyé sans changement n'écrit rien (unveraendert, aucun Verlauf)", async () => {
    _readFromFuerBank({ [KORREKTUR_NUR_GEAENDERT_SCHALTER]: "an" });
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    const r = await entscheidungRepository.korrigieren({ id: e.id,
      felder: { ...FORMULAR, massnahme: VORSCHLAG.massnahme }, grund: "nochmal", akteur: "St" });
    expect(r.unveraendert).toBe(true);
    expect(await korrigiertZeile()).toHaveLength(0);
  });

  it("EIN : un formulaire vide reste refusé (« Nichts zu korrigieren. »)", async () => {
    _readFromFuerBank({ [KORREKTUR_NUR_GEAENDERT_SCHALTER]: "an" });
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    await expect(entscheidungRepository.korrigieren({ id: e.id, felder: {}, grund: "x", akteur: "St" }))
      .rejects.toThrow("Nichts zu korrigieren.");
  });
});
