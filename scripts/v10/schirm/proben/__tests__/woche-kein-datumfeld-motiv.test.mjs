// ============================================================
//  LAUF 3 · jour 1 (09.10.2026) — LE REFUS DE LA SEMAINE DIT SA CAUSE.
//
//  Le 26.11, onze gestes sur seize de `rz-el-schicht` ont rendu le même
//  motif : « aucun champ de date pour créer la semaine ». Quatre causes
//  différentes se cachaient derrière cette seule phrase, dont deux sont des
//  défauts d'instrument (écran perdu, feuille de JosanWahl restée ouverte) et
//  une un défaut de monde (plan en lecture seule). Un motif qui ne les
//  distingue pas envoie chercher la faute au hasard
//  ([[refus-motif-obligatoire]], [[cause-de-l-inconnu-se-distingue]]).
//
//  Ce banc tient la partie PURE : du relevé à la phrase. Le relevé lui-même
//  (`wocheWarumKeinFeld`) se prouve à l'écran, pas ici — « un banc n'est pas
//  un navigateur ».
// ============================================================
import { describe, it, expect } from "vitest";
import { motifKeinDatumFeld } from "../_rz-el-gemeinsam.mjs";

const releve = (o = {}) => ({
  angemeldet: true,
  plan: true, kopfzeile: true, addweek: true, feld: true, feldSichtbar: true,
  couvreur: null, feuilleOuverte: [], dialog: 0, nurLesenIndice: false, ...o,
});

describe("motifKeinDatumFeld : quatre causes, quatre phrases", () => {
  it("l'écran du plan n'est plus là : la navigation a emporté la recette", () => {
    const m = motifKeinDatumFeld(releve({ plan: false }));
    expect(m).toMatch(/plus sur l'écran du plan/);
    expect(m).toMatch(/navigation/);
  });

  it("une feuille de JosanWahl restée ouverte couvre la barre, et elle est NOMMÉE", () => {
    const m = motifKeinDatumFeld(releve({ feuilleOuverte: ["wp jw"] }));
    expect(m).toMatch(/feuille de JosanWahl est restée ouverte/);
    expect(m).toContain("wp jw");
  });

  it("la barre absente dit la LECTURE SEULE, et pas un manque de recette", () => {
    const m = motifKeinDatumFeld(releve({ addweek: false }));
    expect(m).toMatch(/LECTURE SEULE/);
    expect(m).toMatch(/nurLesen/);
    // la phrase écarte explicitement la fausse piste
    expect(m).toMatch(/ce n'est pas la recette qui manque/);
  });

  it("un couvreur se nomme plutôt que de passer pour une absence", () => {
    expect(motifKeinDatumFeld(releve({ couvreur: "div.voile" }))).toContain("div.voile");
  });

  it("la barre sans champ, et le champ invisible, ne se disent pas pareil", () => {
    expect(motifKeinDatumFeld(releve({ feld: false }))).toMatch(/aucun input\[type=date\]/);
    expect(motifKeinDatumFeld(releve({ feldSichtbar: false }))).toMatch(/n'est pas visible/);
  });

  // L'ORDRE DES CAUSES COMPTE : l'écran perdu se dit avant la feuille ouverte,
  // la feuille avant la lecture seule. Sinon un écran perdu se lirait comme un
  // mois clos, et on irait corriger le monde pour un défaut d'instrument.
  it("l'écran perdu passe avant la feuille ouverte et avant la lecture seule", () => {
    const m = motifKeinDatumFeld(releve({ plan: false, feuilleOuverte: ["wp jw"], addweek: false }));
    expect(m).toMatch(/plus sur l'écran du plan/);
    expect(m).not.toMatch(/LECTURE SEULE/);
  });

  // ------------------------------------------------------------
  //  LA SESSION PERDUE PASSE AVANT TOUT (09.10.2026).
  //
  //  Le 26.11, l'Einsatzleiter et M01 ont tous deux fini sur l'ecran de
  //  connexion : « .wp absent », « 0 colonne .mday ». Sans cette marque, un
  //  geste joue le role d'un verdict sur la fonction, alors qu'il ne dit
  //  rien d'elle. La cause etait hors de l'app : la chaine 19 sur la meme
  //  machine, la memoire libre a 50 Mo.
  // ------------------------------------------------------------
  it("la session perdue se nomme, et passe avant l'écran et la lecture seule", () => {
    const m = motifKeinDatumFeld(releve({ angemeldet: false, plan: false, addweek: false }));
    expect(m).toMatch(/SESSION PERDUE/);
    expect(m).toMatch(/écran de connexion/);
    // elle dit aussi que le geste ne juge pas la fonction, et où chercher
    expect(m).toMatch(/ne dit rien de la fonction/);
    expect(m).toMatch(/second navigateur|mémoire épuisée/);
    expect(m).not.toMatch(/LECTURE SEULE/);
  });
  it("une session vivante ne déclenche jamais ce motif", () => {
    expect(motifKeinDatumFeld(releve({ angemeldet: true, plan: false }))).not.toMatch(/SESSION PERDUE/);
  });

  it("un relevé indisponible se dit comme tel, et ne se lit pas comme une cause", () => {
    const m = motifKeinDatumFeld(null);
    expect(m).toMatch(/relevé indisponible/);
    expect(m).not.toMatch(/LECTURE SEULE|navigation/);
  });

  it("tout en place et pourtant rien : le motif ne prétend pas savoir", () => {
    expect(motifKeinDatumFeld(releve())).toMatch(/là et visible, et pourtant il ne se remplit pas/);
  });
});
