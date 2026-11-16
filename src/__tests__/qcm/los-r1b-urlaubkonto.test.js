// ============================================================
//  QCM LOS-R1B · 30.10.2026 (K1-QCM-R1B) — B7 b, Schreibteil, Client.
//  Inhaber : « la paie voit les jours des congés et peut lire et écrire ».
//   ① der Lohn speichert ein Urlaubskonto und übernimmt den Jahreswechsel —
//     die Tür (verwaltungRepository) lässt ihn durch ;
//   ② wer heute schrieb, schreibt weiter (Verwaltung, GF, Administrator) ;
//     wer nicht schrieb, bleibt draußen und die Tür nennt den Bereich ;
//   ③ nur das Konto : der Rest der Personalakte bleibt beim Bereich
//     „verwaltung“ (der Lohn legt keine Kosten an) ;
//   ④ das Recht ist benannt und einstellbar (Katalog, Standard), der
//     Bildschirm fragt dieselbe Wache wie die Tür.
//  ROT auf 0d7446d0e (feat/qcm-los-r1). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { schreibWacheFehler } from "../../modules/verwaltung/components/schreibWache.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { darfSchreiben } from "../../lib/roles.js";

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const als = (drole) => setVerlaufAkteur({ name: "Erika Probe", drole });
const KONTO = { anspruch: 26, genommen: 0, uebertrag: 2, jahr: 2026 };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => setVerlaufAkteur(null));

describe("QCM LOS-R1B · B7 b · der Lohn schreibt Urlaubskonten", () => {
  it("① der Lohn speichert ein Konto und übernimmt das Jahr", async () => {
    als("lohn");
    await verwaltungRepository.urlaubSpeichern("m-otto", KONTO, "Erika Probe");
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto["m-otto"];
    expect(k.anspruch).toBe(26);
    expect(k.uebertrag).toBe(2);
    await expect(verwaltungRepository.urlaubJahrUebernehmen("m-otto", 2027, "Erika Probe")).resolves.toBeTruthy();
    expect(schreibWacheFehler("urlaubkonto", "urlaubSpeichern"), "der Bildschirm zeigt kein 🔒").toBeNull();
  });

  it("② wer schrieb, schreibt weiter ; wer nicht schrieb, bleibt draußen", async () => {
    for (const d of ["verwaltung", "chefin", "master"]) {
      als(d);
      await expect(verwaltungRepository.urlaubSpeichern("m-" + d, KONTO, "Erika Probe"), d).resolves.toBeTruthy();
    }
    for (const d of ["einsatzleiter", "teamleiter", "statistiker"]) {
      als(d);
      await expect(verwaltungRepository.urlaubSpeichern("m-x", KONTO, "Erika Probe"), d).rejects.toThrow(/Keine Berechtigung.*Urlaubskonten/);
      expect(schreibWacheFehler("urlaubkonto", "urlaubSpeichern"), d).toMatch(/Urlaubskonten/);
    }
  });

  it("③ nur das Konto : der übrige Bereich „verwaltung“ bleibt dem Lohn zu", async () => {
    als("lohn");
    await expect(verwaltungRepository.kostenSpeichern({ kategorie: "sonstiges", bezeichnung: "Test", betrag: 1, datum: "2026-10-30" }))
      .rejects.toThrow(/Keine Berechtigung/);
    expect(darfSchreiben("verwaltung", "lohn"), "kein Schreibrecht auf die ganze Personalakte").toBe(false);
  });

  it("④ benannt und einstellbar : Katalog-Standard, Bildschirm = Tür", () => {
    expect(standardRollen("schreiben.urlaubkonto")).toEqual(["master", "chefin", "verwaltung", "lohn"]);
    expect(standardRollen("schreiben.verwaltung"), "der Bereich verwaltung unverändert").toEqual(["master", "chefin", "verwaltung"]);
    const bild = quelle("../../modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(bild).toContain('useSchreibWache("urlaubkonto", "urlaubSpeichern")');
    const repo = quelle("../../modules/verwaltung/repository.js");
    expect(repo).toMatch(/urlaubSpeichern: "urlaubkonto", urlaubJahrUebernehmen: "urlaubkonto"/);
  });
});
