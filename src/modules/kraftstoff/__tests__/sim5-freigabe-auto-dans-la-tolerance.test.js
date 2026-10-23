// ============================================================
//  SIM5 — Kraftstoff, NOUVEL ORDRE DE WILFRID (23.10 05h05, §0 bis,
//  CONSIGNES-SIM5.md, commit 6acf3aacf — source primaire relue) :
//  « la Freigabe automatique d'une Tankanfrage à la mise à jour du
//    montant (règle KRAFTSTOFF du 22.10) : un montant DANS LA TOLERANCE
//    se libère SEUL, HORS TOLERANCE il attend une main. »
//  Base de comparaison (mots de Wilfrid) : « l'écart admis entre
//  l'estimation (case Auto, trajets, consommation du véhicule, prix du
//  litre) et le Tankgeld demandé ou versé » — c'est a.betragVorschlag
//  (déjà le km × verbrauch/100 × prix calculé à l'écran de l'Anfrage,
//  logic.js#betragVorschlag), PAS une seconde estimation inventée ici.
//
//  MESURE (avant ce banc) : freigabeKorrigieren (repository.js:1605) reste
//  un ecrit ATOMIQUE pur (deja confirme conforme : montant et etat ne
//  divergent jamais) — ce n'est PAS la porte qui doit juger la tolerance,
//  elle n'a pas a connaitre de notion d'« attendre une main ». Le MEME
//  renseignement existe deja au Leitstand pour l'ecran (tuAnnehmen/
//  tuAblehnen demandent deja confirmation via frage() ; tuKorrigieren,
//  seul, ne le fait jamais, quel que soit l'ecart). La decision pure
//  manquante est : CE correctif a-t-il besoin d'une main ?
// ============================================================
import { describe, it, expect } from "vitest";
import { korrekturBrauchtHand } from "../logic.js";

describe("korrekturBrauchtHand — dans la tolérance, seule ; hors tolérance, une main", () => {
  it("écart nul : jamais de main", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 60, schwelleProzent: 20 })).toBe(false);
  });

  it("écart de 10 % avec une tolérance de 20 % : dans la tolérance, aucune main", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 66, schwelleProzent: 20 })).toBe(false);
  });

  it("écart de 25 % avec une tolérance de 20 % : hors tolérance, une main", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 75, schwelleProzent: 20 })).toBe(true);
  });

  it("écart exactement à la tolérance (20 % pour 20 %) : la tolérance couvre son propre bord", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 72, schwelleProzent: 20 })).toBe(false);
  });

  it("l'écart compte dans les deux sens (une baisse hors tolérance attend aussi une main)", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 40, schwelleProzent: 20 })).toBe(true);
  });

  it("sans tolérance réglée (null), le défaut de la maison (VERBRAUCH_SCHWELLE_STANDARD = 20 %) s'applique — jamais une seconde valeur", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 75, schwelleProzent: null })).toBe(true);
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 66, schwelleProzent: null })).toBe(false);
  });

  it("aucune estimation connue (betragVorschlag absent, ex. Besonderheit sans km) : on ne juge pas ce qu'on ne connaît pas — jamais de main imposée faute de donnée", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: null, betragNeu: 75, schwelleProzent: 20 })).toBe(false);
    expect(korrekturBrauchtHand({ betragVorschlag: 0, betragNeu: 75, schwelleProzent: 20 })).toBe(false);
  });

  it("montant corrigé absent : rien à juger", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: null, schwelleProzent: 20 })).toBe(false);
  });
});
