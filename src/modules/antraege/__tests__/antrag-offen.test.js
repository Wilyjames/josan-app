// ============================================================
//  Test final 11.08 · DÉFAUT n°69
//  « offen » voulait dire « pas encore décidé ».
//  Ça devrait vouloir dire « quelqu'un doit encore agir ».
//
//  Mesuré en production : le panneau de la Disposition annonçait
//  « SCHICHT-TAUSCH (0 offen) » alors que DEUX demandes attendaient un geste —
//  l'une la réponse du collègue, l'autre l'inscription au plan par
//  l'Einsatzleitung. Les deux étaient rangées sous « ✓ Bearbeitet ».
//
//  le propriétaire : « c'est une erreur ». Et le coût est direct : ce panneau EST
//  l'endroit où l'Einsatzleitung vient voir ce qu'il lui reste à faire. Un
//  compteur à zéro y signifie « rien à faire ».
//
//  La liste vivait EN DUR dans le composant — et une seconde copie, tout
//  aussi incomplète, dans `liegengebliebene`. Deux listes pour une question :
//  elles avaient déjà divergé de la réalité, chacune de son côté.
//
//  RENVERSEMENT : on nomme ce qui est CLOS, jamais ce qui court. Ainsi un
//  état ajouté demain est ouvert par DÉFAUT — il se voit, au lieu de tomber.
// ============================================================
import { describe, it, expect } from "vitest";
import { ANTRAG_STATUS, ANTRAG_ERLEDIGT, antragOffen } from "../logic.js";
import { ANTRAG_UEBERGANG } from "../timeline.js";

describe("n°69 · ce qui attend encore un geste", () => {
  it("les QUATRE états CLOS, et rien d'autre", () => {
    // 03.09.2026 — `entfallen` est le quatrième : une demande tombée sur un
    // fait extérieur (Schicht annulée, case déjà échangée, Mitarbeiter parti)
    // n'attend plus personne. Si elle restait OUVERTE, le badge du décideur
    // continuerait de réclamer un geste impossible — c'est exactement le
    // défaut n°69 que ce banc garde.
    expect(ANTRAG_ERLEDIGT).toEqual(["abgelehnt", "abgezogen", "umgesetzt", "entfallen"]);
  });

  it("`genehmigt` n'est PAS la fin — c'était le cœur du défaut", () => {
    expect(antragOffen("genehmigt"),
      "un Tausch accordé attend son inscription au plan ; un Vorschuss son retrait au 15").toBe(true);
  });

  it("`kollege` non plus — il attend une personne", () => {
    expect(antragOffen("kollege")).toBe(true);
  });

  it("les états en cours restent ouverts, comme avant", () => {
    for (const s of ["beantragt", "pruefung", "rueckfrage"])
      expect(antragOffen(s), s).toBe(true);
  });

  it("les trois fins sont closes", () => {
    for (const s of ANTRAG_ERLEDIGT) expect(antragOffen(s), s).toBe(false);
  });
});

describe("n°69 · la règle ne peut plus se désynchroniser", () => {
  it("tout état du catalogue est classé — ouvert ou clos, jamais entre les deux", () => {
    for (const s of ANTRAG_STATUS)
      expect(typeof antragOffen(s), s).toBe("boolean");
    const clos = ANTRAG_STATUS.filter((s) => !antragOffen(s));
    expect(clos.sort()).toEqual([...ANTRAG_ERLEDIGT].sort());
  });

  it("tout état CLOS existe au catalogue — pas de fin fantôme", () => {
    for (const s of ANTRAG_ERLEDIGT) expect(ANTRAG_STATUS, s).toContain(s);
  });

  it("un état inconnu est OUVERT — il se voit au lieu de disparaître", () => {
    // c'est le sens du renversement : le silence n'est plus le défaut par défaut.
    expect(antragOffen("etwas_neues")).toBe(true);
    expect(antragOffen("")).toBe(true);
    expect(antragOffen(undefined)).toBe(true);
  });

  it("un état d'où l'on peut encore avancer n'est jamais clos", () => {
    // `abgelehnt → pruefung` existe (« une décision se rouvre »), mais c'est
    // une réouverture EXCEPTIONNELLE : personne n'attend. On l'exclut donc
    // explicitement, au lieu de déduire la règle des transitions sortantes.
    for (const [von, ziele] of Object.entries(ANTRAG_UEBERGANG)) {
      if (von === "abgelehnt") continue;
      if (ziele.length) expect(antragOffen(von), `${von} peut encore avancer`).toBe(true);
    }
  });
});
