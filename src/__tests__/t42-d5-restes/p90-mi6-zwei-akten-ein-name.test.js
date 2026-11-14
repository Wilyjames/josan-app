// ============================================================
//  LAUF 4 · P3 P90 (train 42) · mi-6 — DEUX FICHES AU MÊME NOM : LA SECONDE
//  N'EST JAMAIS SERVIE, ET LA PREMIÈRE EST SERVIE À TORT.
//
//  LA PREUVE (audit mae tour 4, PREUVE-T8.md:196, ORDRES-LOT-18) :
//    « mi-6 : deux fiches au même nom : la seconde n'est jamais servie. »
//
//  LE CHEMIN. `meineFiche(sd, name, maId)` (einsatzsteuerung/meineSchicht.js)
//  décide par l'identité quand la session porte un `mitarbeiter_id`. Sans lui,
//  elle retombe sur `maByName`, qui est un `.find` : le PREMIER homonyme.
//
//  CE QUE ÇA COÛTE, ET POURQUOI CE N'EST PAS UN DÉTAIL D'AFFICHAGE. La fiche
//  rendue est celle dont les Schichten sont montrées au Mitarbeiter, et c'est
//  elle qui sert à juger « est-ce la mienne ? » (istMeineSchicht). Avec deux
//  MA-A Test dans la maison et une session sans id — un compte ancien, une
//  invitation pas encore liée —, le second voit le plan du premier : ses
//  chantiers, ses horaires, ses jours. Servir le premier homonyme n'est pas
//  « approximatif » : c'est montrer à quelqu'un le travail d'un autre.
//
//  LA RÈGLE DE D5 est déjà écrite dans ce lot : quand la maison ne SAIT pas,
//  elle le DIT (« ohne Akte », « Prüfung nicht möglich ») au lieu de deviner.
//  mi-6 est le même cas : deux fiches, aucun moyen de trancher → on ne sert
//  personne, et l'écran peut le dire.
//
//  Comportement neuf ⇒ interrupteur AUS : `mae:fiche_mehrdeutig_streng`.
//  À AUS, rien ne change (la première fiche, comme aujourd'hui).
// ============================================================
import { describe, expect, it, afterEach } from "vitest";
import { meineFiche, ficheMehrdeutig } from "../../modules/einsatzsteuerung/meineSchicht.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const SD = {
  mitarbeiter: [
    { id: "ma-1", name: "MA-A Test" },
    { id: "ma-2", name: "MA-A Test" },
    { id: "ma-9", name: "MA-B Test" },
  ],
};
const schalter = (v) => _readFromFuerBank(v === undefined ? {} : { "mae:fiche_mehrdeutig_streng": v });
afterEach(() => schalter(undefined));

describe("P90 · mi-6 — deux fiches au même nom", () => {
  it("① la session QUI PORTE SON id reçoit SA fiche, les deux fois (inchangé)", () => {
    expect(meineFiche(SD, "MA-A Test", "ma-1").id).toBe("ma-1");
    expect(meineFiche(SD, "MA-A Test", "ma-2").id, "la seconde EST servie quand l'id le dit").toBe("ma-2");
  });

  it("② sans id, le nom est ambigu — et la maison le sait", () => {
    expect(ficheMehrdeutig(SD, "MA-A Test", ""), "deux fiches portent ce nom").toBe(true);
    expect(ficheMehrdeutig(SD, "MA-B Test", ""), "un seul porteur : pas d'ambiguïté").toBe(false);
    expect(ficheMehrdeutig(SD, "MA-A Test", "ma-2"), "l'id tranche : plus d'ambiguïté").toBe(false);
  });

  it("③ AUS : rien ne change — la première fiche, comme aujourd'hui", () => {
    schalter(undefined);
    expect(meineFiche(SD, "MA-A Test", "").id).toBe("ma-1");
  });

  it("④ AN : la maison ne sert PERSONNE plutôt que le travail d'un autre", () => {
    schalter("an");
    expect(meineFiche(SD, "MA-A Test", ""), "ambigu → aucune fiche").toBe(null);
    expect(meineFiche(SD, "MA-B Test", "").id, "non ambigu → inchangé").toBe("ma-9");
    expect(meineFiche(SD, "MA-A Test", "ma-2").id, "l'id tranche → inchangé").toBe("ma-2");
  });
});
