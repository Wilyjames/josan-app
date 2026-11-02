// ============================================================
//  12.08 · DÉFAUT n°110 — L'ARBITRAGE NE DISAIT PAS CE QU'IL FAISAIT ARBITRER.
//
//  S-015 : « Urlaub approuvé qui chevauche une Schicht CONFIRMÉE — le conflit
//  est nommé, pas silencieux. » Mesuré à l'écran : le conflit EST nommé (n°33),
//  chiffré, et rien ne quitte le plan sans décision. Sur ce point, PASS.
//
//  Mais l'écran qui porte la décision affichait :
//      FINALTEST-BAU-007 · 12.08.26
//  et rien de plus. On demande à l'Einsatzleitung « ob die Baustelle ohne ihn
//  hält » — sans lui dire si le Mitarbeiter s'était ENGAGÉ. Une Schicht
//  simplement prévue et une Schicht confirmée s'y présentaient à l'identique.
//
//  LE PIÈGE DE LA CORRECTION, et il vaut d'être gardé par un banc : deux
//  raccourcis étaient à portée de main et tous deux MENTENT.
//    · `!unbestaetigt` — ce drapeau ne se pose que sur ce qui compte ; une
//      STORNIERTE passerait pour confirmée.
//    · `torBestaetigt` seul — il répond « vrai » quand la question ne se pose
//      pas (Bestand geschützt).
//  Sur un écran de DÉCISION, une étiquette fausse est pire que pas
//  d'étiquette. D'où le troisième état : `null` = on ne sait pas, on n'écrit
//  rien.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach } from "vitest";
import { einsaetzeImZeitraum, setBestaetigungsTor, unpackWeek } from "../lib/woche.js";

const TAG = "10.08-16.08.26";
const MONTAG = "2026-08-10T00:00:00.000Z";

// Une semaine minimale : un bloc, le lundi, une personne. Forme COMPACTÉE
// (celle du magasin) repliée par `unpackWeek` — index 6 de `d` = statut.
const woche = (status = "", funktion = "100 SI") => unpackWeek({
  tag: TAG, monday: MONTAG,
  blocks: [{
    a: "", rn: "", t: ["FINALTEST-BAU-007", "", "", "", "", "", ""],
    d: [["07:00-15:00", "InfraGo", "", "", "", "", status, "", "", "", "", "", ""],
      ...Array(6).fill(null).map(() => Array(13).fill(""))],
    p: [[[funktion, "FINALTEST-MA-04", "", ""],
      ...Array(6).fill(null).map(() => ["", "", "", ""])]],
    m: [],
  }],
});

const daten = (w) => ({ weeks: [w], stammdaten: { mitarbeiter: [] } });

const tor = (conf2) => setBestaetigungsTor({ ab: "2026-08-01", conf: {}, conf2 });

const bestaetigt = {
  [wKey(TAG, "FINALTEST-MA-04")]: {
    schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-08-09T10:00:00.000Z", v: null, snap: null } },
  },
};

beforeEach(() => setBestaetigungsTor(null));

describe("n°110 · l'arbitre voit si le Mitarbeiter s'était engagé", () => {
  it("① le cas du défaut : une Schicht CONFIRMÉE se dit confirmée", () => {
    tor(bestaetigt);
    const [s] = einsaetzeImZeitraum(daten(woche()), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.baustelle).toBe("FINALTEST-BAU-007");
    expect(s.bestaetigt, "c'est ce que la ligne ne disait pas").toBe(true);
  });

  it("② une Schicht NON confirmée se distingue — c'est tout l'enjeu", () => {
    tor({});
    const [s] = einsaetzeImZeitraum(daten(woche()), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.bestaetigt).toBe(false);
  });

  it("③ PIÈGE — une Schicht STORNIERTE ne passe PAS pour confirmée", () => {
    tor({});
    const [s] = einsaetzeImZeitraum(daten(woche("Storniert")), "FINALTEST-MA-04",
      "2026-08-10", "2026-08-11");
    expect(s.bestaetigt, "`!unbestaetigt` aurait répondu true — et menti").toBeNull();
  });

  it("④ PIÈGE — avant l'obligation de confirmer, on ne prétend rien", () => {
    setBestaetigungsTor({ ab: "2026-09-01", conf: {}, conf2: {} });
    const [s] = einsaetzeImZeitraum(daten(woche()), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.bestaetigt, "`torBestaetigt` seul aurait répondu true").toBeNull();
  });

  it("⑤ sans porte configurée du tout : null, pas une invention", () => {
    setBestaetigungsTor(null);
    const [s] = einsaetzeImZeitraum(daten(woche()), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.bestaetigt).toBeNull();
  });

  it("⑥ LE CAS QUE LE BANC AVAIT MANQUÉ — mesuré en production, pas ici", () => {
    // Premier essai : le garde-fou disait `if(!unbestaetigt && !wirk.zaehlt)
    // return null`. Toutes les mesures ci-dessus passaient — ma semaine
    // synthétique avait un statut comptant. À l'écran, une Schicht CONFIRMÉE
    // dont le `wirk` ne compte pas (Durchführung, Ausfall…) sortait `null` :
    // l'arbitrage n'affichait que les NON confirmées. **Un écran qui ne sait
    // montrer que la mauvaise nouvelle n'est pas neutre.**
    //
    // La règle vient désormais de la porte (`zusagePflicht`), pas d'une
    // seconde lecture approximative.
    tor(bestaetigt);
    const w = woche();
    const [s] = einsaetzeImZeitraum(daten(w), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.bestaetigt, "confirmée ⇒ elle DOIT se dire confirmée").toBe(true);

    // …et un Ausfall payé, qui ne demande aucune promesse, reste muet.
    const wA = woche("Ausfallschicht bezahlt");
    const [a] = einsaetzeImZeitraum(daten(wA), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(a.bestaetigt, "ses heures viennent de la décision, pas d'un engagement")
      .toBeNull();
  });

  it("⑦ ce que la ligne portait déjà n'a pas bougé", () => {
    tor(bestaetigt);
    const [s] = einsaetzeImZeitraum(daten(woche()), "FINALTEST-MA-04", "2026-08-10", "2026-08-11");
    expect(s.datum).toBe("2026-08-10");
    expect(s.weekTag).toBe(TAG);
  });
});
