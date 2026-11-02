// ============================================================
//  E6 · U6.4 — UNE SEULE NOTIFICATION PAR MITARBEITER.
//
//  Contrat, verbatim :
//
//      « Lors d'une application groupée, envoyer UNE SEULE notification par
//        Mitarbeiter, regroupant tous ses changements. »
//
//  POURQUOI C'EST PLUS QU'UN CONFORT. Vingt actions appliquées d'un coup
//  peuvent produire onze notifications à la même personne. Ce n'est pas
//  seulement pénible : c'est ce qui fait que la douzième ne sera plus lue.
//  Une messagerie qui crie ne se lit plus, et l'information qui compte —
//  « ta Schicht de jeudi a changé » — se noie dans les dix autres.
//
//  Même raisonnement que la cloche du §11 : « dix Tankbelege manquants sur
//  quatre Baustellen » plutôt que dix cloches. Un fait par PROBLÈME, pas un
//  par ligne modifiée.
//
//  LE CAS QU'ON OUBLIE : CELUI QU'ON RETIRE. Quelqu'un qu'on sort d'une
//  Schicht doit être prévenu autant que celui qu'on y met — davantage même :
//  il a peut-être déjà organisé sa journée.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  onze changements pour une personne → UN message.
//   F2  celui qu'on RETIRE est prévenu, lui aussi.
//   F3  un remplacement touche DEUX personnes, pas une.
//   F4  seul ce qui a été APPLIQUÉ est notifié — jamais ce qui a échoué.
//   F5  les changements sont triés par jour.
//   F6  le message dit QUOI, pas seulement « quelque chose a changé ».
//   F7  les libellés sont des CODES rendus par `tt` — pas de l'allemand
//       figé dans la logique (leçon U3.2).
//   F8  remettre la même personne sur sa propre cellule ne notifie rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  AENDERUNG, AKTION_ART, UEBERNAHME, betroffenePersonen,
  benachrichtigungenBuendeln, benachrichtigungText, aenderungText,
} from "../logic.js";

const act = (o) => ({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 1, tag: 2, wert: "", vorher: "", ...o });
const plan = (aktionen, stand = UEBERNAHME.ANWENDBAR) => ({
  anwendbar: stand === UEBERNAHME.ANWENDBAR ? aktionen.map((a) => ({ aktion: a, stand })) : [],
  veraltet: stand === UEBERNAHME.VERALTET ? aktionen.map((a) => ({ aktion: a, stand })) : [],
  gesperrt: [], ungueltig: [], gesamt: aktionen.length,
});

describe("U6.4 — une seule notification par personne", () => {
  it("F1 · onze changements pour une personne → UN message", () => {
    // C'est ce qui fait que la douzieme serait encore lue.
    const onze = Array.from({ length: 11 }, (_, i) =>
      act({ pi: i, tag: i % 7, wert: "Anna Weber" }));
    const b = benachrichtigungenBuendeln(plan(onze));
    expect(b, "une seule destinataire, un seul message").toHaveLength(1);
    expect(b[0].wer).toBe("Anna Weber");
    expect(b[0].anzahl, "…mais les onze changements y sont").toBe(11);
  });

  it("F2 · celui qu'on RETIRE est prévenu aussi", () => {
    // Il a peut-etre deja organise sa journee : il doit savoir AVANT.
    const b = benachrichtigungenBuendeln(plan([
      { art: AKTION_ART.ENTFERNEN, bi: 0, pi: 1, tag: 3, wert: "", vorher: "Bernd Klein" },
    ]));
    expect(b).toHaveLength(1);
    expect(b[0].wer).toBe("Bernd Klein");
    expect(b[0].aenderungen[0].was).toBe(AENDERUNG.ENTFERNT);
  });

  it("F3 · un remplacement touche DEUX personnes", () => {
    // Ne compter que l'arrivant est l'erreur qui fait qu'on oublie de
    // prevenir celui qu'on a sorti.
    const p = betroffenePersonen(act({ wert: "Anna Weber", vorher: "Bernd Klein" }));
    expect(p).toHaveLength(2);
    expect(p.find((x) => x.wer === "Bernd Klein").was).toBe(AENDERUNG.ENTFERNT);
    expect(p.find((x) => x.wer === "Anna Weber").was).toBe(AENDERUNG.HINZUGEFUEGT);

    const b = benachrichtigungenBuendeln(plan([act({ wert: "Anna Weber", vorher: "Bernd Klein" })]));
    expect(b.map((x) => x.wer).sort()).toEqual(["Anna Weber", "Bernd Klein"]);
  });

  it("F4 · seul ce qui a été APPLIQUÉ est notifié", () => {
    // Prevenir quelqu'un d'un changement qui n'a pas eu lieu est PIRE que ne
    // rien dire : il organiserait sa semaine sur une information fausse.
    const perime = plan([act({ wert: "Anna Weber" })], UEBERNAHME.VERALTET);
    expect(benachrichtigungenBuendeln(perime), "rien d'applique, rien d'envoye")
      .toHaveLength(0);
    expect(benachrichtigungenBuendeln(null)).toHaveLength(0);
  });

  it("F5 · les changements sont triés par jour", () => {
    // Un message qui liste dans le desordre oblige a tout relire pour
    // trouver le jour qui vous concerne.
    const b = benachrichtigungenBuendeln(plan([
      act({ pi: 1, tag: 5, wert: "Anna Weber" }),
      act({ pi: 2, tag: 0, wert: "Anna Weber" }),
      act({ pi: 3, tag: 3, wert: "Anna Weber" }),
    ]));
    expect(b[0].aenderungen.map((a) => a.tag)).toEqual([0, 3, 5]);
  });

  it("F6 · le message dit QUOI, pas « quelque chose a changé »", () => {
    const b = benachrichtigungenBuendeln(plan([
      act({ pi: 1, tag: 1, wert: "Anna Weber" }),
      act({ pi: 2, tag: 2, wert: "Anna Weber" }),
      { art: AKTION_ART.ENTFERNEN, bi: 0, pi: 9, tag: 4, wert: "", vorher: "Anna Weber" },
    ]));
    const txt = benachrichtigungText(b[0]);
    expect(txt).toMatch(/2×/);                       // deux ajouts groupes
    expect(txt).toContain("Neue Schicht zugewiesen");
    expect(txt).toContain("Schicht entfernt");
    expect(benachrichtigungText(null), "rien a dire = rien").toBe("");
  });

  it("F7 · les libellés sont des CODES rendus par `tt`", () => {
    // Une phrase allemande dans la logique echappe a `tt`, et I6 saute le
    // jour ou elle s'affiche. Lecon de U3.2, appliquee d'emblee.
    const vus = [];
    const espion = (x) => { vus.push(x); return `«${x}»`; };
    const b = benachrichtigungenBuendeln(plan([act({ wert: "Anna Weber" })]));
    const txt = benachrichtigungText(b[0], espion);
    expect(vus, "le libelle doit passer par tt").toContain("Neue Schicht zugewiesen");
    expect(txt).toContain("«");
    // et les codes sont stables, independants du texte
    expect(Object.values(AENDERUNG))
      .toEqual(["hinzugefuegt", "entfernt", "funktion_geaendert"]);
    expect(aenderungText("inexistant")).toBe("");
  });

  it("F8 · remettre la même personne sur sa propre cellule ne notifie rien", () => {
    // Sinon un « Ubernehmen » sans changement reel enverrait quand meme des
    // messages — et la prochaine vraie notification vaudrait moins.
    const b = benachrichtigungenBuendeln(plan([
      act({ wert: "Anna Weber", vorher: "Anna Weber" }),
    ]));
    expect(b).toHaveLength(0);
  });
});
