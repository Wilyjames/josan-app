// ROUGE VOULU : Mitarbeiter-Chronik sans personne — le refus renvoie au champ « Fokus » et demande d'« eintragen », alors que l'écran n'a pas de champ Fokus pour cette Abteilung (c'est une liste « Mitarbeiter ») — à verdir par la correction dans src/modules/dokumentation/repository.js:1024
// ============================================================
//  PARCOURS 018 (Teamleiter · Dokumentation/Bücher), 11.11.2026.
//
//  Joué au navigateur (build local, monde de banc, profil teamleiter) :
//  Dokumentation › Abteilung « 👤 Mitarbeiter-Chronik » › aucun Mitarbeiter
//  choisi › « 👁 Inhalt anzeigen ». Le toast dit :
//    « Für die Mitarbeiter-Chronik fehlt der Name: bitte im Feld „Fokus“
//      den Mitarbeiter eintragen. »
//  Or, pour cette Abteilung, DokumentationBereich.jsx:306-311 remplace le
//  champ « Fokus » par une LISTE intitulée « Mitarbeiter » (« — Mitarbeiter
//  wählen — ») : le champ nommé n'existe pas à l'écran, et on ne peut rien y
//  « eintragen ». L'indice sous la liste dit, lui, juste : « bitte oben einen
//  Mitarbeiter wählen ».
//
//  Comportement attendu : le refus nomme le champ que l'écran montre
//  (« Mitarbeiter ») et le geste qu'il permet (« wählen »).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { isoDay } from "../../lib/dates.js";
import { dokumentationRepository } from "../../modules/dokumentation/repository.js";

beforeAll(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("Parcours 018 · Mitarbeiter-Chronik ohne Person (Teamleiter)", () => {
  it("der Refus nennt das Feld, das der Bildschirm zeigt (« Mitarbeiter » wählen), nicht « Fokus » eintragen", async () => {
    let meldung = null;
    try {
      await dokumentationRepository.zusammenstellen({
        abteilungId: "mitarbeiter", art: "monat", datum: isoDay(new Date()),
        drole: "teamleiter", akteur: "Bank TL", fokus: "",
      });
    } catch (e) { meldung = String(e && e.message); }
    expect(meldung, "ohne Person gibt es keine Chronik — der Refus bleibt").toBeTruthy();
    expect(meldung).toMatch(/Mitarbeiter-Chronik/);
    expect(meldung, "das Feld « Fokus » gibt es in dieser Abteilung nicht").not.toMatch(/Fokus/);
    expect(meldung, "die Liste heißt « Mitarbeiter » und man WÄHLT").toMatch(/Mitarbeiter wählen|einen Mitarbeiter wählen/);
  });
});
