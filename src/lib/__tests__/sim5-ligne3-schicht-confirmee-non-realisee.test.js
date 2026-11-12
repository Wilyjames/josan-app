// ============================================================
//  SIM5 · ligne ③ — « Schicht confirmée non réalisée », les TROIS cas
//
//  CE BANC EXISTE PARCE QU'UNE DÉCISION A ÉTÉ GRAVÉE, ET PARCE QU'UNE
//  ACCUSATION PORTÉE CONTRE CE CODE ÉTAIT FAUSSE — LA MIENNE.
//
//  La décision de le propriétaire du 25.10.2026 (DECISIONS/
//  LIGNE-3-SCHICHT-CONFIRMEE-NON-REALISEE.md, verbatim) :
//    « Pour les schichtd confirmées non réalisées, il y a 3 cas. […] Lorsque
//    le schicht est storniert, le mitarbeiter ne reçoit pas d'argent. Il y a le
//    cas où le schicht est ausfallschicht non bezahlt. Dans ce cas, le
//    mitarbeiter […] ne reçoit pas d'argent. Et il y a maintenant le cas où le
//    schicht est un aisfallschicht est bézahlt Là, le mitarbeiter eçoit de
//    l'argent. Pour les ausfallschicht bezahlt il ya pss de zuschläge.. »
//
//  La section « Conséquences » du document gravé affirme que le comportement
//  actuel de `statusWirkung` — payer PLEIN, Zuschläge compris — « N'EST PAS la
//  règle » et constitue un écart. Cette affirmation vient d'une phrase que
//  J'AVAIS écrite, puis retirée le même jour : j'avais cherché la règle dans
//  `statusWirkung` et conclu de l'absence d'une branche qu'il n'y avait pas de
//  règle. La règle de la NON-RÉALISATION vit en AMONT, dans la Durchführung
//  (`lib/woche.js`, constante `NICHT_DURCHGEFUEHRT`), posée à la source de
//  TOUTES les listes d'Einsätze — et le commentaire de `zuschlagPflicht`
//  nomme lui-même « non durchgeführt » parmi les cas qui ne paient rien.
//
//  Ce banc ne corrige donc rien : il VERROUILLE. Il transcrit la décision
//  gravée en assertions, pour qu'aucun changement futur ne puisse l'enfreindre
//  en silence — et pour que l'accusation portée contre ce code soit tranchée
//  par une exécution plutôt que par une lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung, zuschlagPflicht, AUSFALL_BEZAHLT_ZUSCHLAEGE, setAusfallBezahltZuschlaege } from "../lohn.js";
import { NICHT_DURCHGEFUEHRT } from "../woche.js";

describe("SIM5 ligne ③ — les trois cas de la Schicht confirmée non réalisée", () => {
  it("① storniert ne paie RIEN", () => {
    const w = statusWirkung("Storniert");
    expect(w.lohn).toBe(false);
    expect(w.zaehlt).toBe(false);
    expect(zuschlagPflicht(w)).toBe(false);
  });

  it("② Ausfallschicht unbezahlt ne paie RIEN — dans les DEUX graphies", () => {
    for (const st of ["Ausfallschicht unbezahlt", "Ausfallschicht nicht bezahlt"]) {
      const w = statusWirkung(st);
      expect(w.lohn, st).toBe(false);
      expect(w.zaehlt, st).toBe(false);
      expect(zuschlagPflicht(w), st).toBe(false);
    }
  });

  it("③ Ausfallschicht bezahlt PAIE, et SANS Zuschläge", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(w.lohn).toBe(true);
    //  « Pour les ausfallschicht bezahlt il ya pss de zuschläge » : la Wirkung
    //  elle-même ne donne aucun droit aux majorations…
    expect(w.zuschl).toBe(false);
    //  …et la porte qui tranche répond NON au réglage par défaut (§2.7).
    expect(AUSFALL_BEZAHLT_ZUSCHLAEGE).toBe(false);
    expect(zuschlagPflicht(w)).toBe(false);
  });

  it("il n'y a PAS de quatrième cas qui paie : l'Ausfall non tranché reste en attente, à zéro", () => {
    const w = statusWirkung("Ausfallschicht");
    expect(w.lohn).toBe(false);
    expect(w.pending).toBe(true);
    expect(zuschlagPflicht(w)).toBe(false);
  });

  it("la NON-RÉALISATION est jugée en amont, par la Durchführung — et elle ne paie rien", () => {
    //  C'est ICI que vivait la règle que j'avais cherchée au mauvais endroit.
    expect(NICHT_DURCHGEFUEHRT.lohn).toBe(false);
    expect(NICHT_DURCHGEFUEHRT.zaehlt).toBe(false);
    expect(NICHT_DURCHGEFUEHRT.zuschl).toBe(false);
    expect(NICHT_DURCHGEFUEHRT.fuel).toBe(false);
    expect(zuschlagPflicht(NICHT_DURCHGEFUEHRT)).toBe(false);
  });

  it("une Schicht RÉALISÉE, elle, se paie pleinement — sans quoi le banc ne prouverait rien", () => {
    //  Le témoin : si tout rendait zéro, les cinq assertions ci-dessus
    //  passeraient pour une raison qui n'est pas la bonne.
    const w = statusWirkung("");
    expect(w.lohn).toBe(true);
    expect(w.zaehlt).toBe(true);
    expect(zuschlagPflicht(w)).toBe(true);
  });
});

// ============================================================
//  LE SECOND POINT DE LA DÉCISION GRAVÉE : « la branche Ausfallschicht bezahlt
//  paie-t-elle des Zuschläge aujourd'hui ? Si oui, c'est un second écart. »
//
//  RÉPONSE : non, pas au réglage par défaut — le test ③ ci-dessus le prouve.
//  MAIS l'application offre une CASE qui inverse la règle (« Ausfall
//  (bezahlt): Zuschläge einrechnen », Konditionen, data-anker
//  `lohn.konfig.ausfallBezahltZuschlaege`). le propriétaire a tranché le 25.10
//  (« B / Non a ») : sa règle est ABSOLUE, donc cette case est un défaut —
//  déclaré au dossier KORREKTUR-LOHN sous
//  ABW-LOHN-AUSFALL-BEZAHLT-ZUSCHLAEGE-CASE-01.
//
//  Le test qui suit est la PREUVE EXÉCUTABLE de ce défaut : il montre que le
//  levier existe et qu'il suffit à violer la règle. Il n'enferme pas le
//  comportement, il le documente — et il devra DISPARAÎTRE avec le levier,
//  dans la branche qui retirera la case (jamais ici : la correction de code
//  n'est pas de cette ligne de mesure). D1, 26.10.2026 : le levier est FERMÉ dès le 01.10.
// ============================================================
describe("le levier qui permettait de violer la règle — FERMÉ par D1 à partir du 01.10.2026", () => {
  it("case cochée, un Ausfall bezahlt d'octobre ne gagne PLUS de Zuschläge — la règle vaut sans condition", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(zuschlagPflicht(w)).toBe(false);          // défaut par défaut : §2.7
    try {
      setAusfallBezahltZuschlaege(true);
      //  D1 : `lohn` vrai + le drapeau levé ne suffisent plus — ni sans jour, ni à partir du 01.10.
      expect(zuschlagPflicht(w)).toBe(false); expect(zuschlagPflicht(w, "2026-10-01")).toBe(false); expect(zuschlagPflicht(w, "2026-09-30")).toBe(true);
      //  Et elle ne touche QUE l'Ausfall payé : storniert et unbezahlt restent
      //  à zéro, le levier ne les ressuscite pas.
      expect(zuschlagPflicht(statusWirkung("Storniert"))).toBe(false);
      expect(zuschlagPflicht(statusWirkung("Ausfallschicht unbezahlt"))).toBe(false);
    } finally {
      //  Un banc ne laisse jamais un drapeau de module derrière lui.
      setAusfallBezahltZuschlaege(false);
    }
    expect(zuschlagPflicht(w)).toBe(false);
    expect(AUSFALL_BEZAHLT_ZUSCHLAEGE).toBe(false);
  });
});
