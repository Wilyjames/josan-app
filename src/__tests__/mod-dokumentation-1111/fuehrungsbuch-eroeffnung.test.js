// ============================================================
//  mod-dokumentation 7 (11.11.2026) — « AUFGABEN OFFEN » À L'OUVERTURE DU
//  FÜHRUNGSBUCH : TROIS FAUTES DÉJÀ RÉPARÉES AILLEURS, RESTÉES ICI.
//
//   ① une Aufgabe SANS DATE comptait comme ouverte à l'ouverture de toutes
//     les périodes ("" < "2026-09-01" est vrai) — S112-4 l'a sortie de la
//     liste du livre, pas de son ouverture ;
//   ② l'ouverture se jugeait sur le statut d'AUJOURD'HUI : une Aufgabe ouverte
//     le 1er et erledigt le 10 ne comptait pas à l'ouverture de ce mois —
//     S111-5 (Fahrgemeinschaft), même faute ; `erledigtAm` dit le jour ;
//   ③ le Fokus n'y jouait pas — S114-3 (Unterkunft), même faute.
// ============================================================
import { describe, it, expect } from "vitest";
import { fuehrungsbuch } from "../../modules/dokumentation/buecher/koordination.js";
import { posten } from "./_welt.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 9, 5, 12);
const buchMit = (todos, fokus = "") => fuehrungsbuch({ koordination: { todos }, verlauf: [] }, { spanne: SEP, jetzt: JETZT, fokus }).buch;

describe("Führungsbuch — Eröffnung « Aufgaben offen »", () => {
  it("① une Aufgabe sans aucune date n'est ouverte à aucune date", () => {
    const buch = buchMit([{ id: "t0", titel: "Ohne Datum", status: "offen", anName: "Mia Muster" }]);
    expect(posten(buch, "Aufgaben offen")).toMatchObject({ anfang: 0, ende: 0 });
  });

  it("② ouverte en août, erledigt le 10.09 : ouverte à l'ouverture, close à la clôture", () => {
    const buch = buchMit([{ id: "t1", titel: "Schlüssel abholen", status: "erledigt", anName: "Mia Muster", createdAt: "2026-08-20T08:00:00", erledigtAm: "2026-09-10T15:00:00" }]);
    expect(posten(buch, "Aufgaben offen")).toMatchObject({ anfang: 1, ende: 0 });
  });

  it("② née et restée ouverte dans le mois : 0 → 1 ; erledigt avant le mois : 0 → 0", () => {
    expect(posten(buchMit([{ id: "t2", titel: "Neu", status: "offen", createdAt: "2026-09-15T08:00:00" }]), "Aufgaben offen")).toMatchObject({ anfang: 0, ende: 1 });
    expect(posten(buchMit([{ id: "t3", titel: "Alt", status: "erledigt", createdAt: "2026-08-01T08:00:00", erledigtAm: "2026-08-05T08:00:00" }]), "Aufgaben offen")).toMatchObject({ anfang: 0, ende: 0 });
  });

  it("③ Fokus « Mia » : l'Aufgabe de Ben n'ouvre pas le livre de Mia", () => {
    const todos = [
      { id: "t4", titel: "Bericht schreiben", status: "offen", anName: "Mia Muster", createdAt: "2026-08-20T08:00:00" },
      { id: "t5", titel: "Fahrzeug prüfen", status: "offen", anName: "Ben Beispiel", createdAt: "2026-08-21T08:00:00" },
    ];
    expect(posten(buchMit(todos), "Aufgaben offen")).toMatchObject({ anfang: 2, ende: 2 });
    expect(posten(buchMit(todos, "Mia"), "Aufgaben offen")).toMatchObject({ anfang: 1, ende: 1 });
  });
});
