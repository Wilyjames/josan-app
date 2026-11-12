// ============================================================
//  SIM5 — Kraftstoff, NOUVEL ORDRE DE LE PROPRIÉTAIRE (23.10 05h05, §0 bis,
//  CONSIGNES-SIM5.md, commit 6acf3aacf — source primaire relue) :
//  « la Freigabe automatique d'une Tankanfrage à la mise à jour du
//    montant (règle KRAFTSTOFF du 22.10) : un montant DANS LA TOLERANCE
//    se libère SEUL, HORS TOLERANCE il attend une main. »
//  Base de comparaison (mots de le propriétaire) : « l'écart admis entre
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
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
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

  it("RELECTURE LOT C ① — aucune estimation connue (betragVorschlag absent, ex. Besonderheit sans km) : rien a comparer, le defaut est PRUDENT (une main), jamais permissif", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: null, betragNeu: 75, schwelleProzent: 20 })).toBe(true);
    expect(korrekturBrauchtHand({ betragVorschlag: 0, betragNeu: 75, schwelleProzent: 20 })).toBe(true);
  });

  it("montant corrigé absent : rien à juger", () => {
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: null, schwelleProzent: 20 })).toBe(false);
  });

  it("RELECTURE LOT C ⑥ — le réglage N'EST PAS encore chargé (ou a échoué) : jamais le défaut de 20 % de la maison, toujours une main, même pour un écart sous le réglage réel", () => {
    // Banc rouge d'abord, exactement le cas demandé : réglage à 5 % (plus
    // strict que le défaut 20 %), EN CHARGEMENT, montant à +10 % — un calcul
    // qui retomberait sur le défaut dirait « dans la tolérance » (10 < 20) ;
    // le défaut PRUDENT dit le contraire : la vraie valeur (5 %) n'est pas
    // encore connue, donc une main est exigée quoi qu'il arrive.
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 110, schwelleProzent: 5, schwelleBereit: false })).toBe(true);
    // Même écart, réglage CHARGÉ à 5 % : hors tolérance, une main — mais
    // pour la vraie raison (l'écart), pas pour « pas encore chargé ».
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 110, schwelleProzent: 5, schwelleBereit: true })).toBe(true);
    // Chargé, et dans la tolérance réelle (5 %) : aucune main.
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 104, schwelleProzent: 5, schwelleBereit: true })).toBe(false);
    // schwelleBereit omis (callers plus anciens, tests existants) : par
    // défaut TRUE — rien ne casse pour qui ne connaît pas encore ce champ.
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 104, schwelleProzent: 5 })).toBe(false);
  });

  it("RELECTURE LOT C ③ — plafond de sûreté : un réglage à 500 % (valide pour l'Alarmschwelle) ne libère JAMAIS seul au-delà de +100 % de l'estimation", () => {
    // 60 € -> 125 € = +108,33 % : hors meme un reglage a 500%, la main reste exigee.
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 125, schwelleProzent: 500 })).toBe(true);
    // 60 € -> 115 € = +91,67 % : sous le plafond de +100%, se libere seule.
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 115, schwelleProzent: 500 })).toBe(false);
    // le bord exact du plafond (betragNeu = 2 x betragVorschlag, +100% exactement) reste dans la tolerance.
    expect(korrekturBrauchtHand({ betragVorschlag: 60, betragNeu: 120, schwelleProzent: 500 })).toBe(false);
  });

  it("RELECTURE LOT C ④ — comparaison en centimes entiers, sans derive flottante, sur toute la plage 0,10 € a 200,00 €", () => {
    // Pour chaque montant de la plage (au centime), deux ecarts choisis en ENTIERS DE CENTIMES
    // (jamais une division flottante pour construire l'attente) : l'un STRICTEMENT sous 20 %
    // (floor), l'autre STRICTEMENT au-dessus (ceil) — sans ambiguite d'arrondi possible, meme
    // pour un tres petit montant (0,10 €) ou une derive binaire (0.1+0.2 !== 0.3 en IEEE754)
    // ferait basculer un calcul flottant naif au bord.
    for (let vorschlagCent = 10; vorschlagCent <= 20000; vorschlagCent += 7) {
      const vorschlag = vorschlagCent / 100;
      const abwDansLaTolerance = Math.floor(vorschlagCent * 0.19); // toujours < 20% de vorschlagCent
      const abwHorsTolerance = Math.ceil(vorschlagCent * 0.21); // toujours > 20% de vorschlagCent
      const neuDansLaTolerance = (vorschlagCent + abwDansLaTolerance) / 100;
      const neuHorsTolerance = (vorschlagCent + abwHorsTolerance) / 100;
      expect(korrekturBrauchtHand({ betragVorschlag: vorschlag, betragNeu: neuDansLaTolerance, schwelleProzent: 20 }),
        `${vorschlag} € -> ${neuDansLaTolerance} € (+19% au plus, schwelle 20%) doit rester dans la tolerance`).toBe(false);
      expect(korrekturBrauchtHand({ betragVorschlag: vorschlag, betragNeu: neuHorsTolerance, schwelleProzent: 20 }),
        `${vorschlag} € -> ${neuHorsTolerance} € (+21% au moins, schwelle 20%) doit exiger une main`).toBe(true);
    }
    // Le bord exact (100,00 € -> 120,00 €, +20 % exactement pour une schwelle de 20 %) reste
    // dans la tolerance (comparaison stricte >, jamais >=) ; un centime de plus en sort.
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 120, schwelleProzent: 20 })).toBe(false);
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 120.01, schwelleProzent: 20 })).toBe(true);
  });
});

describe("RELECTURE LOT C ① — la carte dit pourquoi une main est demandée (pas de main sans motif)", () => {
  // frage() sans hote monte n'aboutit JAMAIS (lib/frage.js : « on ne devine
  // jamais un oui »), donc on ne peut pas attendre korrekturKonfirmierung —
  // meme convention que agenten-bauE-frage-ln.test.js : lecture de source.
  const src = fs.readFileSync(
    path.join(process.cwd(), "src/modules/kraftstoff/components/LeitstandAnfragen.jsx"),
    "utf8",
  );

  it("le libellé « sans estimation » existe, distinct du libellé « écart »", () => {
    expect(src).toMatch(/tt\("Keine Schätzung — Freigabe von Hand"\)/);
    expect(src).toMatch(/tt\("Betrag weit von der Schätzung entfernt — trotzdem freigeben\?"\)/);
  });

  it("le choix du libellé se décide sur betragVorschlag, avant l'appel à frage()", () => {
    const iSansEstimation = src.indexOf("const sansEstimation = !(a.betragVorschlag > 0);");
    const iFrage = src.indexOf("return await frage({");
    const iTitel = src.indexOf("titel: nichtGeladen ?");
    expect(iSansEstimation).toBeGreaterThan(-1);
    expect(iFrage).toBeGreaterThan(iSansEstimation);
    expect(iTitel).toBeGreaterThan(iFrage);
  });

  it("RELECTURE LOT C ⑥ — le libellé « pas encore chargé » existe et passe DEVANT « sans estimation » dans le ternaire (priorité : l'incertitude sur le réglage avant celle sur l'estimation)", () => {
    expect(src).toMatch(/tt\("Toleranz wird geladen — Freigabe von Hand"\)/);
    const iNichtGeladen = src.indexOf("const nichtGeladen = schwelleBereit === false;");
    const iTernaire = src.indexOf("titel: nichtGeladen ?");
    const iSansEstimationDansTernaire = src.indexOf(": sansEstimation ?", iTernaire);
    expect(iNichtGeladen).toBeGreaterThan(-1);
    expect(iTernaire).toBeGreaterThan(iNichtGeladen);
    expect(iSansEstimationDansTernaire).toBeGreaterThan(iTernaire);
  });

  it("RELECTURE LOT C ⑥ — schwelleBereit est câblé depuis la requête (qRegeln.isSuccess), jamais deviné", () => {
    const srcLeitstand = fs.readFileSync(
      path.join(process.cwd(), "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"),
      "utf8",
    );
    expect(srcLeitstand).toMatch(/schwelleBereit=\{qRegeln\.isSuccess\}/);
  });
});
