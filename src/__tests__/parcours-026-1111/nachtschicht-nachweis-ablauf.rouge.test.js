// ROUGE VOULU : une Nachtschicht qui commence le dernier jour de validité d'un Pflicht-Nachweis et finit le lendemain passe la porte du plan — à verdir par la correction dans src/modules/einsatzsteuerung/logic.js (darfEingeplantWerden, l.434-435 et l.531) + les appelants de `tuer` dans src/legacy/App.jsx (l.7870, l.9662, l.9710)
// ============================================================
//  PARCOURS 026 (11.11.2026) — Einsatzleiter · Sperre · « minuit ».
//
//  JOUÉ DANS L'APP (build local, monde de banc, compte einsatzleiter) :
//  Milan Alder porte un « Testschein Pflicht » valable jusqu'au vendredi
//  13.11.2026 inclus. Wochenplan KW 46 › carte « 22:00-06:00 · bis Sa 06:00 »
//  (BÜ Wiesloch, vendredi) › « Gemeldet als » : Milan Alder › Entrée.
//  OBTENU : aucun refus, aucune ligne dans la Bereitschaft de la Schicht ;
//  après rechargement la carte dit « BÜP Milan Alder · bis Sa 06:00 ». Il
//  tient donc la voie de 00:00 à 06:00 le samedi avec un Nachweis échu.
//  Le même nom posé dans une Schicht du SAMEDI est refusé (« Testschein
//  Pflicht (abgelaufen · 13.11.26) ») : la porte juge les papiers au seul
//  jour où la Schicht COMMENCE (`maPlanbar(..., datum, ...)`, logic.js
//  l.531), alors que la maison sait qu'une Nacht finit le lendemain
//  (`ueberMitternacht`, lib/schichtSpuren.js l.189 ; la carte l'affiche).
//
//  ATTENDU : la porte juge les papiers aussi au jour où la Schicht FINIT.
//  La Nacht reste rangée au jour où elle commence (Wortlaut 455) : seul le
//  jugement des papiers regarde la fin.
//
//  Contrat proposé (le banc l'emploie) : `schicht.bis` — le jour de fin de
//  la Schicht, absent pour une Schicht du jour. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { darfEingeplantWerden, sperrText, SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const MA = { id: "p026-ma", name: "Bank Nachtperson" };
const KONTEXT = {
  stammdaten: { mitarbeiter: [MA] },
  dokumentTypen: [{ id: "t-p026", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }],
  maDokumente: [{ id: "d-p026", mitarbeiterId: MA.id, typId: "t-p026", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-13",
    pruefung: { status: "geprueft", wer: "Bank Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null }],
  maFunktionen: {},
};
const FREITAG = new Date(2026, 10, 13);
const SAMSTAG = new Date(2026, 10, 14);

describe("Parcours 026 · Nachtschicht über das Ablaufdatum eines Pflicht-Nachweises", () => {
  it("témoin : une Schicht du vendredi (06:00-14:00) passe — le Nachweis vaut ce jour-là", () => {
    const u = darfEingeplantWerden(MA, { datum: FREITAG, funktion: "325", name: MA.name }, KONTEXT);
    expect(u.erlaubt).toBe(true);
  });

  it("témoin : une Schicht du samedi est refusée, et le motif nomme la pièce échue", () => {
    const u = darfEingeplantWerden(MA, { datum: SAMSTAG, funktion: "325", name: MA.name }, KONTEXT);
    expect(u.erlaubt).toBe(false);
    expect(sperrText(u.gruende)).toContain("Testschein Pflicht (abgelaufen");
  });

  it("ROUGE : la Nacht du vendredi 22:00 → samedi 06:00 est refusée (le Nachweis est échu à la fin de la Schicht)", () => {
    const u = darfEingeplantWerden(MA, { datum: FREITAG, bis: SAMSTAG, funktion: "325", name: MA.name }, KONTEXT);
    expect(u.erlaubt, "la personne ne doit pas tenir la voie de 00:00 à 06:00 avec un Nachweis échu").toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.DOKUMENT);
    expect(sperrText(u.gruende)).toContain("Testschein Pflicht (abgelaufen");
  });

  it("garde : une Nacht qui finit AVANT l'échéance reste permise (le jour de fin ne sur-bloque pas)", () => {
    const u = darfEingeplantWerden(MA, { datum: new Date(2026, 10, 12), bis: FREITAG, funktion: "325", name: MA.name }, KONTEXT);
    expect(u.erlaubt).toBe(true);
  });
});
