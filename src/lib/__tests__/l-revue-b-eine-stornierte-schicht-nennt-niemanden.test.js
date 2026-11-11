// ============================================================
//  l-revue-b (11.11.2026) · n°47 — UNE SCHICHT ANNULÉE NE NOMME PERSONNE,
//  QUELLE QUE SOIT L'ORTHOGRAPHE DE SON STATUT.
//
//  TROIS ENDROITS DE MA PART lisaient « cette Schicht est annulée » en
//  comparant le statut à la chaîne « Storniert », caractère pour caractère :
//    · `dokument/teilen.js#dokumentEmpfaenger` — QUI REÇOIT le document ;
//    · `dokument/unterschrift.js#personenMitCodes` — QUI PEUT SIGNER une zone ;
//    · `impakt.js#abwesenheitsImpakt` — ce qu'une absence touche.
//  Le statut, lui, n'est JAMAIS plié : `unpackWeek` le range tel qu'il a été
//  écrit (`status: a[6] || ""`, woche.js l.576) et `weekEinsaetze` le passe
//  tel quel. La paie, elle, le lit PLIÉ depuis toujours
//  (`lohn.js#statusSchluessel` : minuscules, espaces repliés).
//
//  CE QUI ÉTAIT MESURÉ (sonde pure, un seul Einsatz « 150 SA » dont le statut
//  change de casse) — la paie dit « Storniert » dans les quatre cas :
//
//    statut           personenMitCodes   dokumentEmpfaenger        impakt
//    « Storniert »    []                 []                        []
//    « storniert »    ["Anna Muster"]    destinataire, grund sakra  1 Schicht
//    « STORNIERT »    ["Anna Muster"]    destinataire, grund sakra  1 Schicht
//
//  C'est exactement le défaut que BUGS-947/S057-2 a nommé et corrigé — « une
//  Schicht annulée ne désigne personne », « le Sakra d'une Schicht annulée
//  devenait destinataire du document » — réparé pour UNE graphie seulement.
//  Et sur la zone de signature, c'est un DROIT : la personne d'une vacation
//  qui n'a pas eu lieu était nommée comme ayant droit.
//
//  LA RÈGLE A MAINTENANT UN SEUL CORPS : `lib/istStorniert.js`. Le cas ④
//  épingle son accord avec la paie, graphie par graphie — comme le banc de
//  n°46 pour l'Ausfall, et comme `dokument.ablage-wache-doublon` pour les deux
//  gardes du magasin.
// ============================================================
import { describe, it, expect } from "vitest";
import { istStorniert, STORNIERT_SCHREIBWEISEN } from "../istStorniert.js";
import { personenMitCodes } from "../dokument/unterschrift.js";
import { dokumentEmpfaenger } from "../dokument/teilen.js";
import { abwesenheitsImpakt } from "../impakt.js";
import { statusWirkung } from "../lohn.js";

const SD = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }] };
const einsatz = (status, name = "Anna Muster", funktion = "150 SA") => ({
  name, funktion, zweitfunktion: "", status,
  weekTag: "W1", block: 0, tag: 1, datum: "2026-11-11", baustelle: "Ost",
});
const ABWESEND = { name: "Anna Muster", von: "2026-11-10", bis: "2026-11-12", art: "krank" };
const KASSE = ["storniert", "STORNIERT", " storniert ", "Storniert"];

describe("n°47 · une Schicht annulée ne nomme personne, en toute orthographe", () => {
  it("① la zone de signature : la personne d'une vacation annulée n'est plus ayant droit", () => {
    for (const st of KASSE) {
      expect(personenMitCodes([einsatz(st)], ["150"]), st).toEqual([]);
    }
    // Et une vacation RÉELLE la nomme toujours.
    expect(personenMitCodes([einsatz("")], ["150"])).toEqual(["Anna Muster"]);
    expect(personenMitCodes([einsatz("Bestätigt")], ["150"])).toEqual(["Anna Muster"]);
  });

  it("② le destinataire : le Sakra d'une Schicht annulée ne reçoit plus le document", () => {
    for (const st of KASSE) {
      expect(dokumentEmpfaenger([einsatz(st)], SD), st).toEqual([]);
    }
    const echt = dokumentEmpfaenger([einsatz("")], SD);
    expect(echt.map((x) => x.name)).toEqual(["Anna Muster"]);
    expect(echt[0].grund).toBe("sakra");
  });

  it("③ l'impact d'une absence : une vacation annulée n'est pas touchée", () => {
    for (const st of KASSE) {
      const r = abwesenheitsImpakt({ abwesenheit: ABWESEND, einsaetze: [einsatz(st)] });
      expect(r.betroffen, st).toEqual([]);
    }
    const r = abwesenheitsImpakt({ abwesenheit: ABWESEND, einsaetze: [einsatz("")] });
    expect(r.betroffen.map((b) => b.bereich)).toEqual(["einsatzplanung"]);
  });

  it("④ L'ACCORD AVEC LA PAIE, épinglé graphie par graphie", () => {
    for (const s of STORNIERT_SCHREIBWEISEN) {
      expect(statusWirkung(s).label, `lohn.js sur « ${s} »`).toBe("Storniert");
      expect(istStorniert(s), `istStorniert sur « ${s} »`).toBe(true);
    }
    for (const s of ["", "   ", "Bestätigt", "Ausfallschicht", "Ausfallschicht bezahlt", "stornierte", "nicht storniert", null, undefined]) {
      expect(statusWirkung(s).label, `lohn.js sur « ${s} »`).not.toBe("Storniert");
      expect(istStorniert(s), `istStorniert sur « ${s} »`).toBe(false);
    }
  });

  it("⑤ la décision S066-2 ne bouge pas : « Storniert » n'est PAS un statut de Fahrgemeinschaft", () => {
    // Le vocabulaire de la Fahrgemeinschaft est le sien (Vorschlag, Bestätigt,
    // Abgelehnt, « Änderung erforderlich », Problem, Beendet). Un trajet
    // « storniert » n'existe pas : il reste donc COMPTÉ, comme avant, et
    // seuls Abgelehnt et Beendet sortent.
    const fg = (status) => ({ status, datum: "2026-11-11", baustelle: "Ost",
      fahrer: { name: "Anna Muster" }, mitfahrer: [{ name: "Bert Beispiel" }] });
    const nur = (r) => r.betroffen.filter((b) => b.bereich === "fahrgemeinschaft").length;
    expect(nur(abwesenheitsImpakt({ abwesenheit: ABWESEND, fahrgemeinschaften: [fg("Vorschlag")] }))).toBe(1);
    expect(nur(abwesenheitsImpakt({ abwesenheit: ABWESEND, fahrgemeinschaften: [fg("storniert")] }))).toBe(1);
    expect(nur(abwesenheitsImpakt({ abwesenheit: ABWESEND, fahrgemeinschaften: [fg("Abgelehnt")] }))).toBe(0);
    expect(nur(abwesenheitsImpakt({ abwesenheit: ABWESEND, fahrgemeinschaften: [fg("Beendet")] }))).toBe(0);
  });
});
