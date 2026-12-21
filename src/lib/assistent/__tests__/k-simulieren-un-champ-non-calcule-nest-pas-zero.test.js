// ============================================================
//  LOT K · LE BANC DE « SIMULER ». DEUX ÉTAGES, et le second est le seul qui
//  compte vraiment.
//
//  POURQUOI DEUX ÉTAGES. Sur l'autre verbe, mes quatorze tests étaient verts
//  avec un adaptateur qui lisait un `Array` là où la maison rend une `Map` :
//  la doublure avait inventé la forme qu'elle doublait, et le module aurait lu
//  ZÉRO minute en service. Une doublure ne prouve jamais la forme ; seul le
//  vrai producteur la prouve. L'étage UNITÉ épingle donc les RÈGLES, et
//  l'étage CHAÎNE épingle la FORME, sur le monde inventé de S8 avec la vraie
//  porte et le vrai classement.
//
//  CE QU'IL GARDE, dans l'ordre d'importance :
//   ① UN CHAMP NON CALCULÉ N'EST PAS UN ZÉRO. `km` et `naechte` valent `null`
//     chez le producteur ; une simulation qui les sommerait afficherait
//     « 0 km », et « aucun kilomètre » est faux quand la vérité est « pas
//     calculé ». Et la liste des champs manquants se LIT, elle ne s'écrit pas :
//     le jour où la maison mesurera les kilomètres, ce module doit se taire
//     tout seul.
//   ② OUVERT ET SANS FONCTION SONT DEUX CHOSES. L'un se répare en cherchant
//     quelqu'un, l'autre en écrivant une fonction. Les additionner donnerait un
//     seul chiffre rouge et une réparation impossible à viser.
//   ③ DEUX VARIANTES IDENTIQUES SONT UNE RÉPONSE, pas un vide.
//   ④ ZÉRO POSTE LIBÉRÉ N'EST PAS « TOUT EST REPRIS ». Les deux donnent les
//     mêmes nombres, et la phrase serait un contresens.
//   ⑤ AUCUN GESTE N'ÉCRIT, et il vise une vue QUI EXISTE.
// ============================================================
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { simulieren, ohnePersonLesen, variantenLesen, nichtBerechnet, satzSchluessel, ART, GRUND }
  from "../simulieren.js";

// ============================================================
//  ÉTAGE UNITÉ — LES RÈGLES, sur des doublures.
//  Ces objets ne PROUVENT pas la forme de la maison : l'étage du bas s'en
//  charge. Ils fixent ce que le module décide une fois la lecture faite.
// ============================================================
/** Une ligne reprise, avec son coût tel que le producteur le rend. */
const reprise = (vorschlag, minuten = 480, km = null, naechte = null) =>
  ({ bi: 0, pi: 0, d: 1, vorschlag, funktion: "150 SA", baustelle: "Musterstadt Ost",
    kosten: { minuten, wocheVorher: 1200, wocheNachher: 1200 + (minuten || 0), km, naechte } });
/** Une ligne que personne ne reprend : le producteur met `kosten` à `null`. */
const offeneZeile = () =>
  ({ bi: 0, pi: 1, d: 1, vorschlag: "", funktion: "150 SA", baustelle: "Musterstadt Ost", kosten: null });

describe("K · un champ non calculé n'est pas zéro, et la liste se lit", () => {
  it("les kilomètres non calculés sont NOMMÉS, jamais additionnés à zéro", () => {
    const e = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 1,
      zeilen: [reprise("Stefan Beispiel")], zahl: { uebernommen: 1, offen: 0, ohneFunktion: 0 } });
    expect(e.gemessen).toBe(true);
    expect(e.nichtBerechnet, "un champ nul a ete pris pour un zero").toEqual(["km", "naechte"]);
    expect(e.km, "le module a fabrique un total de kilometres").toBeUndefined();
  });

  it("le jour où la maison les calcule, le module se taira TOUT SEUL", () => {
    // LE GARDE QUI EMPÊCHE LA LISTE ÉCRITE. Si `nichtBerechnet` portait
    // ["km","naechte"] en dur, ce test resterait rouge pour toujours, et
    // personne ne reviendrait corriger la liste.
    const e = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 1,
      zeilen: [reprise("Stefan Beispiel", 480, 42, 1)], zahl: { uebernommen: 1, offen: 0, ohneFunktion: 0 } });
    expect(e.nichtBerechnet).toEqual([]);
  });

  it("un objet non lu et un objet sans champ manquant disent deux choses", () => {
    expect(nichtBerechnet(null, ["km"]), "pas lu rendu comme une liste vide").toBe(null);
    expect(nichtBerechnet({ km: 0 }, ["km"]), "un zero pris pour un manque").toEqual([]);
    expect(nichtBerechnet({ km: null }, ["km"])).toEqual(["km"]);
    expect(nichtBerechnet({}, ["km"]), "un champ absent n'est pas un champ nul").toEqual([]);
  });

  it("une Schicht sans horaire rend le total incomplet, et le dit dans la clé", () => {
    const e = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 2,
      zeilen: [reprise("Stefan Beispiel", 480, 1, 0), reprise("Nina Beispiel", null, 1, 0)],
      zahl: { uebernommen: 2, offen: 0, ohneFunktion: 0 } });
    expect(e.ohneUhrzeit).toBe(1);
    expect(e.vollstaendig).toBe(false);
    expect(satzSchluessel(e)).toBe("simulation.ohne_person.alle.mit_vorbehalt");
  });
});

describe("K · ouvert et sans fonction sont deux manques différents", () => {
  const e = () => ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 4,
    zeilen: [reprise("Stefan Beispiel", 480, 1, 0), offeneZeile()],
    zahl: { uebernommen: 1, offen: 1, ohneFunktion: 2 } });

  it("les deux nombres restent séparés, et aucun n'est perdu", () => {
    const r = e();
    expect(r.offen).toBe(1);
    expect(r.ohneFunktion).toBe(2);
    expect(r.posten).toBe(4);
    expect(r.uebernommen).toBe(1);
  });

  it("un poste sans fonction rend la simulation incomplète", () => {
    expect(e().vollstaendig).toBe(false);
    expect(satzSchluessel(e())).toBe("simulation.ohne_person.teils.mit_vorbehalt");
  });

  it("des postes ouverts SEULS ne rendent pas la mesure incomplète : c'est un résultat", () => {
    const r = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 2,
      zeilen: [reprise("Stefan Beispiel", 480, 1, 0), offeneZeile()],
      zahl: { uebernommen: 1, offen: 1, ohneFunktion: 0 } });
    expect(r.vollstaendig, "un refus franc a ete pris pour une mesure partielle").toBe(true);
    expect(satzSchluessel(r)).toBe("simulation.ohne_person.teils");
  });

  it("personne ne reprend rien : la clé le dit, et ce n'est pas « tout repris »", () => {
    const r = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 3,
      zeilen: [offeneZeile()], zahl: { uebernommen: 0, offen: 3, ohneFunktion: 0 } });
    expect(satzSchluessel(r)).toBe("simulation.ohne_person.niemand");
  });

  it("personne ne reprend rien : il n'y a AUCUNE mesure de coût, et pas un zéro", () => {
    // LA REGLE QUE CE MODULE EXISTE POUR TENIR, APPLIQUEE A LUI-MEME.
    // `minuten: 0` se lirait « reprendre ces postes ne coute rien », et
    // `nichtBerechnet: []` se lirait « tout est calcule ». Les deux seraient
    // faux de la meme facon : rien n'a ete repris, donc rien n'a ete mesure.
    const r = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 3,
      zeilen: [offeneZeile()], zahl: { uebernommen: 0, offen: 3, ohneFunktion: 0 } });
    expect(r.minuten, "zero minute annoncee alors que rien n'a ete repris").toBe(null);
    expect(r.nichtBerechnet, "une liste vide se lirait « tout est calcule »").toBe(null);
  });

  it("des postes repris dont AUCUN horaire ne se lit : null, jamais zéro", () => {
    const r = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 2,
      zeilen: [reprise("Stefan Beispiel", null, 1, 0), reprise("Nina Beispiel", null, 1, 0)],
      zahl: { uebernommen: 2, offen: 0, ohneFunktion: 0 } });
    expect(r.minuten, "une somme de rien rendue comme zero heure").toBe(null);
    expect(r.ohneUhrzeit).toBe(2);
    expect(r.vollstaendig).toBe(false);
  });

  it("un total PARTIEL se rend tel quel, qualifié par ohneUhrzeit", () => {
    // La convention de la maison, celle de `stundenJePerson` : ce qui a été lu
    // se rend, et le compteur dit ce qui ne l'a pas été. Rendre `null` ici
    // jetterait une mesure vraie.
    const r = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 2,
      zeilen: [reprise("Stefan Beispiel", 480, 1, 0), reprise("Nina Beispiel", null, 1, 0)],
      zahl: { uebernommen: 2, offen: 0, ohneFunktion: 0 } });
    expect(r.minuten).toBe(480);
    expect(r.ohneUhrzeit).toBe(1);
    expect(r.vollstaendig).toBe(false);
  });
});

describe("K · zéro poste libéré n'est pas « tout est repris »", () => {
  it("une personne qui n'a aucune Schicht : le module le NOMME", () => {
    // LE PIÈGE EXACT : `{uebernommen:0, offen:0}` est le même couple que
    // « tout est repris sans reste », et la phrase serait un contresens.
    const r = ohnePersonLesen({ gemessen: true, ohne: "Leer Muster", posten: 0,
      zeilen: [], zahl: { uebernommen: 0, offen: 0, ohneFunktion: 0 } });
    expect(r.gemessen).toBe(false);
    expect(r.grund).toBe(GRUND.NICHTS_ZU_VERTRETEN);
    expect(satzSchluessel(r)).toBe("simulation.ohne_person.nichts_zu_vertreten");
    expect(r.ohne).toBe("Leer Muster");
  });

  it("et « rien à remplacer » ne se dit pas comme « tout remplacé »", () => {
    const rien = ohnePersonLesen({ gemessen: true, ohne: "Leer Muster", posten: 0, zeilen: [],
      zahl: { uebernommen: 0, offen: 0, ohneFunktion: 0 } });
    const tout = ohnePersonLesen({ gemessen: true, ohne: "Adel Muster", posten: 1,
      zeilen: [reprise("Stefan Beispiel", 480, 1, 0)], zahl: { uebernommen: 1, offen: 0, ohneFunktion: 0 } });
    expect(satzSchluessel(rien)).not.toBe(satzSchluessel(tout));
  });
});

describe("K · deux variantes identiques sont une réponse", () => {
  const variante = (strategie, besetzt, spanne) => ({ strategie,
    zahlen: { besetzt, leer: 0, personen: 3, minuten: 1440, ungemessen: 0, spanne, km: null, naechte: null } });

  it("aucune différence : la clé le dit, et ce n'est pas « je n'ai pas regardé »", () => {
    const r = variantenLesen({ gemessen: true, varianten: [variante("guenstigste", 6, 120), variante("wenigste", 6, 120)],
      unterschiede: [] });
    expect(r.gemessen).toBe(true);
    expect(r.unterschiede).toEqual([]);
    expect(satzSchluessel(r)).toBe("simulation.varianten.gleich.mit_vorbehalt");
  });

  it("une seule variante ne se compare pas, et le module refuse le mot", () => {
    const r = variantenLesen({ gemessen: true, varianten: [variante("guenstigste", 6, 120)], unterschiede: [] });
    expect(r.gemessen).toBe(false);
    expect(r.grund).toBe(GRUND.EINE_VARIANTE);
    expect(satzSchluessel(r)).toBe("simulation.varianten.nur_eine");
    expect(r.varianten, "la mesure de l'unique variante a ete jetee").toHaveLength(1);
  });

  it("les postes où les deux divergent portent leur chantier et leurs deux noms", () => {
    const r = variantenLesen({ gemessen: true,
      varianten: [variante("guenstigste", 6, 120), variante("wenigste", 6, 180)],
      unterschiede: [{ bi: 0, pi: 1, d: 4, datum: "02.10.2026", funktion: "150 SA",
        baustelle: "Musterstadt Ost", a: "Stefan Beispiel", b: "Nina Beispiel" }] });
    expect(satzSchluessel(r)).toBe("simulation.varianten.unterschiedlich.mit_vorbehalt");
    const u = r.unterschiede[0];
    expect(u.baustelle).toBe("Musterstadt Ost");
    expect(u.a).toBe("Stefan Beispiel");
    expect(u.b).toBe("Nina Beispiel");
  });

  it("une variante dont les chiffres manquent le DIT, au lieu de rendre des zéros", () => {
    const r = variantenLesen({ gemessen: true,
      varianten: [{ strategie: "guenstigste" }, { strategie: "wenigste" }], unterschiede: [] });
    expect(r.varianten[0].gelesen).toBe(false);
    expect(r.varianten[0].besetzt, "un chiffre non lu rendu comme zero").toBe(null);
  });
});

describe("K · trois états, et le droit avant la lecture", () => {
  it("sans droit, rien n'est lu et aucun geste n'est rendu", () => {
    const r = simulieren({ darf: false, art: ART.OHNE_PERSON,
      ergebnis: { gemessen: true, posten: 1, zeilen: [reprise("Stefan Beispiel")], zahl: { uebernommen: 1, offen: 0, ohneFunktion: 0 } } });
    expect(r.gemessen).toBe(false);
    expect(r.grund).toBe(GRUND.KEIN_RECHT);
    expect(r.gesten).toHaveLength(0);
    expect(r.uebernommen, "une mesure a traverse le refus de droit").toBeUndefined();
  });

  it("une sorte inconnue ne devine pas la bonne", () => {
    const r = simulieren({ art: "ohne_lkw", ergebnis: { gemessen: true } });
    expect(r.grund).toBe(GRUND.ART_UNBEKANNT);
    expect(satzSchluessel(r)).toBe("simulation.art_unbekannt");
  });

  it("le motif du producteur est relayé TEL QUEL, jamais remplacé par un zéro", () => {
    for (const grund of ["plan_ungelesen", "kontext_ungelesen", "person_fehlt"]) {
      const r = simulieren({ art: ART.OHNE_PERSON, ergebnis: { gemessen: false, grund } });
      expect(r.gemessen).toBe(false);
      expect(r.grund).toBe(grund);
      expect(satzSchluessel(r)).toBe(`simulation.ungelesen.${grund}`);
      expect(r.gesten).toHaveLength(0);
    }
  });

  it("un résultat absent n'est pas un résultat vide", () => {
    expect(ohnePersonLesen(null).grund).toBe(GRUND.NICHT_GELESEN);
    expect(ohnePersonLesen(undefined).gemessen).toBe(false);
    expect(variantenLesen(null).grund).toBe(GRUND.NICHT_GELESEN);
    // Mesuré mais sans son compteur : on ne complète pas par des zéros.
    expect(ohnePersonLesen({ gemessen: true, posten: 2, zeilen: [] }).grund).toBe(GRUND.NICHT_GELESEN);
  });

  it("les cinq refus et les cinq réponses font dix clés DISTINCTES", () => {
    const cles = new Set([
      satzSchluessel(simulieren({ darf: false, art: ART.OHNE_PERSON })),
      satzSchluessel(simulieren({ art: "inconnu" })),
      satzSchluessel(simulieren({ art: ART.OHNE_PERSON, ergebnis: { gemessen: false, grund: "plan_ungelesen" } })),
      satzSchluessel(ohnePersonLesen({ gemessen: true, posten: 0, zeilen: [], zahl: { uebernommen: 0, offen: 0, ohneFunktion: 0 } })),
      satzSchluessel(variantenLesen({ gemessen: true, varianten: [{ strategie: "a", zahlen: {} }], unterschiede: [] })),
      satzSchluessel(ohnePersonLesen({ gemessen: true, posten: 1, zeilen: [reprise("S", 480, 1, 0)], zahl: { uebernommen: 1, offen: 0, ohneFunktion: 0 } })),
      satzSchluessel(ohnePersonLesen({ gemessen: true, posten: 2, zeilen: [reprise("S", 480, 1, 0), offeneZeile()], zahl: { uebernommen: 1, offen: 1, ohneFunktion: 0 } })),
      satzSchluessel(ohnePersonLesen({ gemessen: true, posten: 1, zeilen: [offeneZeile()], zahl: { uebernommen: 0, offen: 1, ohneFunktion: 0 } })),
      satzSchluessel(variantenLesen({ gemessen: true, varianten: [{ strategie: "a", zahlen: { km: 1, naechte: 1, spanne: 0 } }, { strategie: "b", zahlen: { km: 1, naechte: 1, spanne: 0 } }], unterschiede: [] })),
      satzSchluessel(variantenLesen({ gemessen: true, varianten: [{ strategie: "a", zahlen: { km: 1, naechte: 1, spanne: 0 } }, { strategie: "b", zahlen: { km: 1, naechte: 1, spanne: 0 } }], unterschiede: [{ bi: 0, pi: 0, d: 0 }] })),
    ]);
    expect(cles.size, "deux situations differentes partagent une phrase").toBe(10);
  });
});

// ============================================================
//  ÉTAGE CHAÎNE — LA FORME, chez le vrai producteur.
//
//  C'est l'étage que je n'avais pas sur l'autre verbe, et son absence avait
//  rendu quatorze tests verts sur un adaptateur qui lisait la mauvaise forme.
//  Ici, rien n'est doublé : la vraie semaine, la vraie porte, le vrai
//  classement, et le résultat du producteur entre TEL QUEL dans l'adaptateur.
// ============================================================
import { wasWaereWenn, variantenVergleich } from "../../planung/wochenLots.js";
import { welt, woche } from "./s8-welt.js";

describe("K · chaîne — le vrai producteur, et sa vraie forme", () => {
  const W = welt();

  it("« sans cette personne » : le producteur mesure, et l'adaptateur le LIT", () => {
    const brut = wasWaereWenn({ week: woche(), ctxFuer: W.ctxFuer, ohne: "Adel Muster" });
    expect(brut.gemessen, "le monde de S8 ne produit plus de simulation").toBe(true);
    const e = ohnePersonLesen(brut);
    expect(e.gemessen).toBe(true);
    expect(e.ohne).toBe("Adel Muster");
    // LA GARDE DE FORME : le producteur a libéré des postes, et l'adaptateur
    // les a lus. Un zéro ici voudrait dire que je lis le mauvais champ.
    expect(e.posten, "l'adaptateur lit zero poste sur une vraie simulation").toBeGreaterThan(0);
    expect(e.posten).toBe(brut.posten);
    expect(e.uebernommen + e.offen + e.ohneFunktion).toBe(e.posten);
  });

  it("ce producteur n'expose AUCUN coût, et le module le dit au lieu de compter zéro", () => {
    // LE DÉFAUT QUE CET ÉTAGE A ATTRAPÉ LE 02.10. Mon adaptateur lisait
    // `zeile.kosten` par ressemblance avec `ersatzVorschlag`, qui en pose un
    // pour UN poste. Les lignes de `wasWaereWenn` n'en ont pas : en service,
    // chaque reprise aurait compté ZÉRO minute, et mes doublures ne pouvaient
    // pas le voir parce qu'elles inventaient le champ qu'elles doublaient.
    const brut = wasWaereWenn({ week: woche(), ctxFuer: W.ctxFuer, ohne: "Adel Muster" });
    const reprises = (brut.zeilen || []).filter((z) => z && z.vorschlag);
    expect(reprises.length, "aucune reprise : cet etage ne prouverait rien").toBeGreaterThan(0);
    // La forme, lue chez le producteur et non supposée.
    for (const z of reprises) {
      expect(z.kosten, "le producteur expose un cout : relire le module").toBeUndefined();
      expect(z.uhrzeit, "une ligne sans son horaire").toBeTruthy();
    }
    const e = ohnePersonLesen(brut);
    expect(e.kostenGelesen).toBe(0);
    expect(e.ohneKosten).toBe(reprises.length);
    expect(e.minuten, "des minutes annoncees alors qu'aucun cout n'est lu").toBe(null);
    expect(e.nichtBerechnet, "une liste vide se lirait « tout est calcule »").toBe(null);
    expect(e.vollstaendig, "complet alors qu'aucun cout n'est mesure").toBe(false);
  });

  it("si la maison se met à mesurer ce coût, ce banc rougit et on vient le lire", () => {
    // La même simulation, dont on pose le coût à la main comme `ersatzVorschlag`
    // le ferait : le module le lit alors, et nomme les champs encore nuls. Le
    // jour où le producteur le fournit, le test d'à côté tombe et celui-ci
    // devient la vérité — c'est voulu, parce que la phrase de l'écran change.
    const brut = wasWaereWenn({ week: woche(), ctxFuer: W.ctxFuer, ohne: "Adel Muster" });
    const avecKosten = {
      ...brut,
      zeilen: (brut.zeilen || []).map((z) => (z && z.vorschlag
        ? { ...z, kosten: { minuten: 480, wocheVorher: 0, wocheNachher: 480, km: null, naechte: null } } : z)),
    };
    const e = ohnePersonLesen(avecKosten);
    expect(e.kostenGelesen).toBe(e.uebernommen);
    expect(e.ohneKosten).toBe(0);
    expect(e.minuten).toBe(480 * e.uebernommen);
    expect(e.nichtBerechnet).toEqual(["km", "naechte"]);
  });

  it("les deux variantes du VRAI producteur se lisent, chiffres compris", () => {
    const brut = variantenVergleich({ week: woche(), ctxFuer: W.ctxFuer });
    expect(brut.gemessen).toBe(true);
    const e = variantenLesen(brut);
    expect(e.gemessen).toBe(true);
    expect(e.varianten).toHaveLength(2);
    for (const v of e.varianten) {
      expect(v.gelesen, "les chiffres d'une variante ne se lisent pas").toBe(true);
      expect(v.strategie, "une variante sans sa strategie").toBeTruthy();
      expect(v.besetzt, "besetzt lu comme non mesure sur un vrai brouillon").not.toBe(null);
    }
    // Identiques ou non, les deux cas sont des réponses : on vérifie seulement
    // que la liste est lue et que la clé n'est pas celle d'un refus.
    expect(satzSchluessel(e).startsWith("simulation.varianten.")).toBe(true);
    expect(satzSchluessel(e)).not.toBe("simulation.varianten.nur_eine");
  });

  it("un refus du vrai producteur traverse l'adaptateur sans devenir un zéro", () => {
    for (const [p, grund] of [
      [{ ctxFuer: W.ctxFuer, ohne: "Adel Muster" }, "plan_ungelesen"],
      [{ week: woche(), ohne: "Adel Muster" }, "kontext_ungelesen"],
      [{ week: woche(), ctxFuer: W.ctxFuer, ohne: " " }, "person_fehlt"],
    ]) {
      const e = ohnePersonLesen(wasWaereWenn(p));
      expect(e.gemessen).toBe(false);
      expect(e.grund, "le motif du producteur a ete remplace").toBe(grund);
    }
  });
});

// ============================================================
//  LE GARDE DE LA CIBLE. Un geste de navigation vise une VUE, et la liste des
//  vues se lit CHEZ SON PRODUCTEUR. J'avais ecrit `view: "statistik"` sur un
//  autre verbe : c'est un nom de GROUPE, aucun ecran ne porte ce nom, et aucun
//  banc de logique ne pouvait le voir, parce qu'une chaine vaut une chaine.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/** Les identifiants de vue declares par la navigation de la coque. */
function vuesDeLaMaison() {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const d = src.indexOf("const NAVG=[");
  const f = src.indexOf(String.fromCharCode(10) + "];", d);
  if (d < 0 || f < 0) return null;
  return new Set([...src.slice(d, f).matchAll(/\[\s*"([\w-]+)"\s*,/g)].map((m) => m[1]));
}

describe("K · un geste vise une vue QUI EXISTE, et aucun geste n'écrit", () => {
  const vues = vuesDeLaMaison();
  const W = welt();

  it("la liste des vues se lit chez son producteur", () => {
    expect(vues, "la navigation ne se lit plus : ce garde ne prouverait rien").toBeTruthy();
    expect(vues.size).toBeGreaterThan(20);
  });

  it("chaque geste rendu désigne une vue déclarée, et navigue", () => {
    const reponses = [
      simulieren({ art: ART.OHNE_PERSON, ergebnis: wasWaereWenn({ week: woche(), ctxFuer: W.ctxFuer, ohne: "Adel Muster" }) }),
      simulieren({ art: ART.VARIANTEN, ergebnis: variantenVergleich({ week: woche(), ctxFuer: W.ctxFuer }) }),
    ];
    let gesehen = 0;
    for (const r of reponses) {
      for (const g of r.gesten) {
        gesehen += 1;
        expect(g.art, "un geste de simulation ecrit").toBe("navigation");
        expect(g.ziel && g.ziel.view, "un geste sans cible").toBeTruthy();
        expect(vues.has(g.ziel.view), `vue inconnue : ${g.ziel.view}`).toBe(true);
      }
    }
    expect(gesehen, "aucun geste rendu : ce garde ne prouverait rien").toBeGreaterThan(0);
  });

  it("rien à voir, aucun geste proposé", () => {
    const r = simulieren({ art: ART.OHNE_PERSON, ergebnis: { gemessen: false, grund: "plan_ungelesen" } });
    expect(r.gesten).toHaveLength(0);
  });
});
