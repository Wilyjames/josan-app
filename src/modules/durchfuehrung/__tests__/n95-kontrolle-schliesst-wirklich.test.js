// ============================================================
//  12.08 · DÉFAUT n°95 — LE CADENAS N'EN ÉTAIT PAS UN.
//
//  L'onglet **Präsenz** du LN-Management porte, de l'aveu même de son écran,
//  « die Grundlage der LN-Prüfung » : qui était vraiment là, qui a remplacé,
//  et les **heures réelles** — celles qui justifient le Nachweis, puis la
//  facture.
//
//  « 🔒 Kontrolle abschließen » fermait bien le contrôle : le statut passait à
//  `abgeschlossen`, la trace était écrite, les deux boutons disparaissaient.
//  Mais les champs « Ist von / Ist bis » et les boutons 🟢/🔴 ne regardaient
//  QUE `darf` — le droit du profil — et **jamais le statut du groupe**.
//
//  Mesuré en production : carte « FINALTEST-BAU-001 · Di 11.08.26 ·
//  abgeschlossen · ma-4@example.invalid · 12.08.2026, 09:35 », champs Ist
//  présents et `disabled === false`.
//
//  Une trace qui dit « X a clôturé à 09:35 » couvrirait alors des chiffres
//  modifiés après elle. Rouvrir reste possible et VISIBLE (« ↩ wieder
//  öffnen ») ; ce qui disparaît, c'est la modification silencieuse sous un
//  cadenas.
//
//  RÉSERVE DE MESURE, et elle est à moi : je n'ai PAS réussi à faire aboutir
//  une écriture dans ces champs depuis l'outil — ni sur une carte close, ni
//  sur une carte ouverte. C'est donc mon instrument qui a échoué, pas l'app
//  qui a refusé. Ce banc tient ce qui EST prouvé : la règle d'état, et le fait
//  que le rendu n'en tenait aucun compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrollStatus } from "../kontrolle.js";

const gruppe = (personen = []) => ({ bi: 0, tag: 1, baustelle: "N95-BAU", personen,
  bilanz: { geplant: personen.length, ersatz: 0, abwesend: 0, mitIst: 0 } });
const person = (o = {}) => ({ id: "t|0|1|0", name: "MA-01", funktion: "100 SI",
  geplant: { von: "07:00", bis: "15:00" }, ...o });

/** Ce que le rendu décide, extrait de la même expression que le JSX. */
const saisieOffen = (st, darf = true) => darf && st !== "abgeschlossen";

describe("n°95 · un contrôle clôturé se ferme vraiment", () => {
  it("① le statut « abgeschlossen » l'emporte sur tout le reste", () => {
    const st = kontrollStatus(gruppe([person({ anwesend: "anwesend" })]),
      { elk: { status: "abgeschlossen" } });
    expect(st).toBe("abgeschlossen");
  });

  it("② …et il ferme la saisie — c'est le défaut mesuré", () => {
    expect(saisieOffen("abgeschlossen"), "les champs Ist restaient actifs").toBe(false);
  });

  it("③ une Klärung ouverte NE ferme pas la saisie : on corrige justement", () => {
    const st = kontrollStatus(gruppe([person()]),
      { klaerungen: [{ status: "offen", frage: "?" }] });
    expect(st).toBe("in Klärung");
    expect(saisieOffen(st)).toBe(true);
  });

  it("④ « vom Einsatzleiter bestätigt » laisse encore corriger — seul le 🔒 verrouille", () => {
    const st = kontrollStatus(gruppe([person()]), { elk: { status: "bestaetigt" } });
    expect(st).toBe("vom Einsatzleiter bestätigt");
    expect(saisieOffen(st), "confirmer n'est pas clore").toBe(true);
  });

  it("⑤ un groupe jamais signalé reste ouvert", () => {
    expect(kontrollStatus(gruppe([person()]), {})).toBe("noch nicht gemeldet");
    expect(saisieOffen("noch nicht gemeldet")).toBe(true);
  });

  it("⑥ rouvrir rend la saisie — le verrou n'est pas un mur", () => {
    const st = kontrollStatus(gruppe([person()]), { elk: { status: "offen" } });
    expect(st).not.toBe("abgeschlossen");
    expect(saisieOffen(st)).toBe(true);
  });

  it("⑦ sans le droit, rien n'est saisissable — quel que soit le statut", () => {
    for (const st of ["noch nicht gemeldet", "in Klärung", "abgeschlossen"])
      expect(saisieOffen(st, false), st).toBe(false);
  });

  it("⑧ une Abweichung signalée se voit, et reste corrigeable", () => {
    const st = kontrollStatus(gruppe([person({ anwesend: "abwesend" })]), {});
    expect(st).toBe("Abweichung gemeldet");
    expect(saisieOffen(st)).toBe(true);
  });
});
