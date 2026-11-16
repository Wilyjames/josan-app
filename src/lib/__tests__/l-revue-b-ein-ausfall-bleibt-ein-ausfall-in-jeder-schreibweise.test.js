// ============================================================
//  l-revue-b (11.11.2026) · n°46 — UN AUSFALL RESTE UN AUSFALL, QUELLE QUE
//  SOIT SON ORTHOGRAPHE.
//
//  `kunden.js#ausfallArt` comparait le statut à QUATRE chaînes, caractère pour
//  caractère, et son commentaire promettait : « `statusWirkung` (`lib/lohn.js`)
//  connaît les mêmes quatre chaînes ». Il en connaît CINQ, et il les lit
//  pliées (`statusSchluessel` = minuscules + espaces repliés) — avec, en tête
//  de la branche, l'avertissement écrit : « “Ausfallschicht nicht bezahlt” est
//  la graphie des classeurs ; `excel.js` la traduit à l'import, mais UNE DONNÉE
//  ENTRÉE PAR UNE AUTRE PORTE NE PASSE PAS PAR LÀ, et “nicht bezahlt” ne doit
//  JAMAIS tomber dans la branche “bezahlt” ni dans la branche finale qui paie. »
//
//  CE QUI ÉTAIT MESURÉ (sonde pure sur les deux fonctions) — quatre graphies
//  que la paie tient pour une journée TOMBÉE et que le Leistungsnachweis
//  portait au client comme une journée TRAVAILLÉE, avec ses heures :
//
//    statut                          lohn.js                kunden.js (avant)
//    « Ausfallschicht nicht bezahlt »  Ausfall · unbezahlt  → regulaer / zeiten « echt »
//    « ausfallschicht unbezahlt »      Ausfall · unbezahlt  → regulaer / zeiten « echt »
//    « Ausfallschicht  bezahlt »       Ausfall · bezahlt    → regulaer / zeiten « echt »
//    « storniert »                     Storniert            → regulaer / zeiten « echt »
//
//  La même Schicht n'était donc pas payée au salarié ET facturée au donneur
//  d'ordre comme prestée. Le concept est pourtant écrit : « jours annulés
//  jamais convertis en heures prestées ».
//
//  POURQUOI UNE SECONDE COPIE DE LA RÈGLE, ET COMMENT ELLE NE PEUT PLUS
//  DÉRIVER. `kunden.js` est PUR et n'importe aucun module métier hors
//  `funktionen.js` (il le dit en tête) ; `statusSchluessel` n'est pas exporté
//  par `lohn.js`, et `lohn.js` n'est pas à moi. La lecture du statut est donc
//  refaite là, et c'est le banc ③ ci-dessous qui tient l'accord : il joue les
//  DEUX fonctions sur toutes les graphies et rougit dès qu'elles divergent —
//  le geste de `dokument.ablage-wache-doublon`.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ausfallArt, ausfallEntscheidung,
  AUSFALL_REGULAER, AUSFALL_STORNIERT, AUSFALL_BEZAHLT, AUSFALL_UNBEZAHLT, AUSFALL_OFFEN,
  AUSFALL_NACH_STATUS,
} from "../kunden.js";
import { statusWirkung } from "../lohn.js";

const KUNDE = { name: "Beispiel Bahnbau", lnwTyp: "FWD", ausfallRegel: AUSFALL_NACH_STATUS };

/** Toutes les graphies qui circulent, avec ce que la MAISON en dit. */
const SCHREIBWEISEN = [
  ["Storniert", AUSFALL_STORNIERT],
  ["storniert", AUSFALL_STORNIERT],
  ["  STORNIERT  ", AUSFALL_STORNIERT],
  ["Ausfallschicht", AUSFALL_OFFEN],
  ["ausfallschicht", AUSFALL_OFFEN],
  ["Ausfallschicht bezahlt", AUSFALL_BEZAHLT],
  ["Ausfallschicht  bezahlt", AUSFALL_BEZAHLT],
  ["ausfallschicht bezahlt", AUSFALL_BEZAHLT],
  ["Ausfallschicht unbezahlt", AUSFALL_UNBEZAHLT],
  ["ausfallschicht unbezahlt", AUSFALL_UNBEZAHLT],
  ["Ausfallschicht nicht bezahlt", AUSFALL_UNBEZAHLT],
  ["Ausfallschicht  nicht  bezahlt", AUSFALL_UNBEZAHLT],
];

describe("n°46 · un Ausfall reste un Ausfall, quelle que soit son orthographe", () => {
  it("① la graphie des classeurs : « nicht bezahlt » ne part plus au client avec ses heures", () => {
    expect(ausfallArt("Ausfallschicht nicht bezahlt")).toBe(AUSFALL_UNBEZAHLT);
    const e = ausfallEntscheidung(KUNDE, "Ausfallschicht nicht bezahlt");
    expect(e.aufnehmen, "nach_status : l'unbezahlt ne figure pas").toBe(false);
    expect(e.zeiten, "et JAMAIS des heures prestées").toBe("leer");
  });

  it("② la casse et les espaces ne changent pas un fait", () => {
    for (const [s, art] of SCHREIBWEISEN) expect(ausfallArt(s), JSON.stringify(s)).toBe(art);
  });

  it("③ L'ACCORD AVEC LA PAIE, épinglé : ce que `lohn.js` tient pour une journée tombée l'est ici aussi", () => {
    for (const [s] of SCHREIBWEISEN) {
      const w = statusWirkung(s);
      // `label` vide = journée normale pour la paie. Les deux lectures doivent
      // tomber du même côté, sinon la feuille du client et le bulletin du
      // salarié racontent deux journées différentes.
      expect(w.label !== "", `lohn.js tient « ${s} » pour une journée tombée`).toBe(true);
      expect(ausfallArt(s), `kunden.js doit en dire autant pour « ${s} »`).not.toBe(AUSFALL_REGULAER);
      expect(ausfallEntscheidung(KUNDE, s).zeiten, `aucune heure prestée pour « ${s} »`).toBe("leer");
    }
  });

  it("④ une journée normale reste une journée normale", () => {
    for (const s of ["", "   ", "Bestätigt", "offen", null, undefined]) {
      expect(statusWirkung(s).label, JSON.stringify(s)).toBe("");
      expect(ausfallArt(s), JSON.stringify(s)).toBe(AUSFALL_REGULAER);
      const e = ausfallEntscheidung(KUNDE, s);
      expect(e).toMatchObject({ art: AUSFALL_REGULAER, aufnehmen: true, zeiten: "echt", blockiert: false });
    }
  });

  it("⑤ les quatre réponses d'avant ne bougent pas d'un mot", () => {
    expect(ausfallEntscheidung(KUNDE, "Storniert")).toMatchObject({ art: AUSFALL_STORNIERT, aufnehmen: false, zeiten: "leer", blockiert: false });
    expect(ausfallEntscheidung(KUNDE, "Ausfallschicht")).toMatchObject({ art: AUSFALL_OFFEN, aufnehmen: false, zeiten: "leer", blockiert: true });
    expect(ausfallEntscheidung(KUNDE, "Ausfallschicht bezahlt")).toMatchObject({ art: AUSFALL_BEZAHLT, aufnehmen: true, zeiten: "leer", blockiert: false });
    expect(ausfallEntscheidung(KUNDE, "Ausfallschicht unbezahlt")).toMatchObject({ art: AUSFALL_UNBEZAHLT, aufnehmen: false, zeiten: "leer", blockiert: false });
    // Sans règle contractuelle, un Ausfall bloque toujours la feuille.
    expect(ausfallEntscheidung({ name: "X", lnwTyp: "FWD" }, "Ausfallschicht nicht bezahlt"))
      .toMatchObject({ art: AUSFALL_UNBEZAHLT, aufnehmen: false, zeiten: "leer", blockiert: true });
  });
});
