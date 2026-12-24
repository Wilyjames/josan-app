// ============================================================
//  QCM LOS-B1 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md)
//  Lohn: Abwesenheit und Schulung — B5, B6 (B3/W1I.5 auf feat/qcm-los-b1-up, siehe RENDU).
//
//   B3  « un mitarbeiter qui va au schulung est payer que s il est vollzeit »
//       → Standard der Grille Absenzen × Lohn : UP nur Vollzeit (einstellbar).
//   W1I.5  Schulungstage werden gutgeschrieben, wenn die Schulung bezahlte
//       Arbeitszeit ist → unbezahlte UP zählt nicht ins AZK-Ist.
//   B5  unbezahlte Abwesenheit kürzt den Urlaubsanspruch anteilig ; ab der
//       7. Krankheitswoche Hinweis an den Lohn, keine automatische Kürzung.
//   B6  Vier-Augen-Prinzip im Büro ist Pflicht.
//
//  ROUGE AVANT (r363 `ad11ace5f`) : UP payé pour tous ; UP non payé crédité
//  à l'AZK ; `abwesenheitHinweise.js` et `vierAugenFehler` n'existent pas ;
//  la même personne saisit et valide ses heures de bureau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kategorienLohn } from "../../lib/lohn.js";
import * as BU from "../../modules/lohn/buero.js";
import * as AH from "../../modules/lohn/abwesenheitHinweise.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lena Lohn", rolle: "Lohnbuchhaltung", drole: "lohn" });
});

const SD = (vertrag) => ({
  mitarbeiter: [{ id: "m1", name: "Anna Muster", vertrag }],
  loehne: { m1: 20 }, grundlohn: { m1: 20 },
});

describe("QCM B5 · unbezahlte Abwesenheit und 7. Krankheitswoche", () => {
  const A = (x) => ({ status: "genehmigt", name: "Anna Muster", ...x });
  it("Krankheit über 6 Wochen: Hinweis ab dem 43. Tag, Wochenende trennt die Kette nicht", () => {
    const antraege = [A({ typ: "krank", von: "2026-09-01", bis: "2026-09-25" }),   // bis Freitag
      A({ typ: "krank", von: "2026-09-28", bis: "2026-10-30" })];                  // ab Montag
    const r = AH.krankAbSiebterWoche({ antraege, monat: "2026-10", heute: "2026-10-30" });
    expect(r).toEqual([{ name: "Anna Muster", seit: "2026-09-01", bis: "2026-10-30", siebteWocheAb: "2026-10-13", tage: 60 }]);
    expect(AH.krankAbSiebterWoche({ antraege, monat: "2026-10", heute: "2026-10-12" })).toEqual([]);
  });
  it("eine Lücke an einem Werktag trennt die Kette; abgelehnte Meldungen zählen nicht", () => {
    const antraege = [A({ typ: "krank", von: "2026-09-01", bis: "2026-09-24" }),
      A({ typ: "krank", von: "2026-09-28", bis: "2026-10-30" }),
      A({ typ: "krank", von: "2026-08-01", bis: "2026-08-31", status: "abgelehnt" })];
    expect(AH.krankAbSiebterWoche({ antraege, monat: "2026-10", heute: "2026-10-30" })).toEqual([]);
  });
  it("keine automatische Kürzung: der Lohn der Krank-Tage bleibt", () => {
    const vz = kategorienLohn(SD("vollzeit_168"), { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" },
      [{ kuerzel: "Krank", stunden: 8, datum: "2026-10-20" }]);
    expect(vz.je.krank.bezahlt).toBe(true);
    expect(vz.stunden).toBe(8);   // bezahlte Stunden: unverändert gezählt
  });
  it("unbezahlt frei: Anspruch anteilig nach Werktagen des Jahres gekürzt", () => {
    const antraege = [A({ typ: "urlaub", art: "Unbezahlt frei", von: "2026-03-02", bis: "2026-03-27" })];   // 20 Werktage
    const r = AH.urlaubKuerzungUnbezahlt({ antraege, name: "Anna Muster", jahr: 2026, anspruch: 24 });
    expect(r.tage).toBe(20);
    expect(r.werktageJahr).toBe(261);
    expect(r.kuerzung).toBe(1.84);
    expect(r.anspruchNachher).toBe(22.16);
    expect(AH.urlaubKuerzungUnbezahlt({ antraege: [], name: "Anna Muster", jahr: 2026, anspruch: 24 }).kuerzung).toBe(0);
  });
  it("der Lohn-Monat zeigt beide Hinweise", () => {
    const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
    expect(lb).toContain("<AbwesenheitHinweise antraege={antraegeQ.data} sd={sd} monat={mk} drole={drole} toast={toast} urlaubKonto={(vwQ.data && vwQ.data.urlaubKonto) || null} />");   // réécriture déclarée 13.11 (B5, m3/b5-entscheidung-39-1113) : B5 reçoit aussi le profil et le toast (décision du Lohnmanager, clé AUS) ; avant : 12.11 (m2/fix-conges-1111) le compte Urlaub
    const c = lies("src/modules/lohn/components/AbwesenheitHinweise.jsx");
    expect(c).toContain("krankAbSiebterWoche({ antraege: antraege || [], monat, heute: h })");
    expect(c).toContain("urlaubKuerzungUnbezahlt({ antraege, name: ma.name, maId: ma.id, jahr, anspruch })");
  });
});

describe("QCM B6 · Vier-Augen-Prinzip im Büro ist Pflicht", () => {
  it("wer erfasst hat, validiert nicht selbst; eine zweite Person darf", async () => {
    const e = await BU.bueroRepository.eintragen({ maId: "m1", datum: "2026-10-05", von: "08:00", bis: "12:00", akteur: "Lena Lohn" });
    await expect(BU.bueroRepository.pruefen(e.id, "Lena Lohn")).rejects.toThrow(/Vier-Augen/);
    const ok = await BU.bueroRepository.pruefen(e.id, "Paul Prüfer");
    expect(ok.geprueft.von).toBe("Paul Prüfer");
  });
  it("wer zuletzt korrigiert hat, validiert nicht selbst", () => {
    expect(BU.vierAugenFehler({ akteur: "A", korrigiert: { von: "B" } }, "B")).toBe(BU.VIER_AUGEN_TEXT);
    expect(BU.vierAugenFehler({ akteur: "A", korrigiert: { von: "B" } }, "C")).toBeNull();
    expect(BU.vierAugenFehler({ akteur: "Lohnbüro" }, "Lohnbüro")).toBeNull();   // Autor unbekannt: keine Person
  });
  it("den ganzen Monat validieren lässt die eigenen Zeilen offen", async () => {
    await BU.bueroRepository.eintragen({ maId: "m1", datum: "2026-10-06", von: "08:00", bis: "12:00", akteur: "Lena Lohn" });
    await BU.bueroRepository.eintragen({ maId: "m1", datum: "2026-10-07", von: "08:00", bis: "12:00", akteur: "Paul Prüfer" });
    const n = await BU.bueroRepository.monatPruefen("2026-10", "Lena Lohn");
    expect(n).toBe(1);
    const alle = await BU.bueroRepository.liste();
    expect(alle.find((x) => x.datum === "2026-10-06").geprueft).toBeFalsy();
    expect(alle.find((x) => x.datum === "2026-10-07").geprueft.von).toBe("Lena Lohn");
  });
});
