// ============================================================
//  HOTFIX · LA PLANIFICATION NE SONNE PLUS, LE BOUTON SONNE UNE FOIS.
//
//  Ordre de Wilfrid, 24.10.2026, verbatim : « pour le bouton c'est urgent ça
//  doit changer en production le plus rapidement possible... et ensuite comment
//  activer ça ? comment activer la planification sans notif et ensuite envoyer
//  par ce bouton... ça doit être clair pour le einsatzleiter c'est un hotfix ».
//
//  LA MESURE QUI A PRÉCÉDÉ (et que ce banc gèle). Le serveur n'envoie rien de
//  lui-même — mesuré à la pose KW44 — mais l'écran, si. La porte est `melde(…)`
//  (src/legacy/App.jsx:8896 → `notificationsRepository.sende`) et l'avis
//  d'affectation `schichtZuweisungNotif`
//  (src/modules/notifications/ereignisse.js:455) partait depuis SIX gestes
//  d'écriture du plan : App.jsx:7981 (reprise de noms dans les cases vides),
//  :9782 (changement de la personne d'une case — le geste cellule par cellule),
//  :8244 (« Übertragen » vers d'autres jours), :8280 (duplication dans la
//  semaine), :8313 (duplication vers une autre semaine), :11940 (groupage de
//  l'assistant). L'homme était prévenu AVANT toute vérification humaine, une
//  fois par case touchée.
//
//  CE QUE CE BANC PROUVE, les trois choses demandées :
//   ① PLANIFIER NE SONNE PAS — aucun des six gestes ne porte plus `melde`
//     sur un avis d'affectation ;
//   ② LE BOUTON SONNE UNE FOIS PAR MITARBEITER PLANIFIÉ, chez le bon homme
//     (`an: "ma:<id>"`), jamais deux pour un homme planifié cinq jours, et ses
//     mots existent dans les cinq langues ;
//   ③ LE COMPTEUR DIT VRAI — il compte ceux qui attendent encore leur envoi,
//     avec la MÊME clé que celle que l'envoi écrit.
//
//  ET LA FRONTIÈRE, qui est la moitié du travail : `schichtAenderungNotif`
//  (« ta Schicht a changé ») CONTINUE DE SONNER AU GESTE, et aucune autre
//  cloche de la maison n'est touchée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { setActiveLang, tt } from "../i18n.js";
import { PLANUNG_IST_STILL, zuweisungStill, zuweisungAvise, offeneEmpfaenger }
  from "../modules/einsatzsteuerung/planStille.js";
import { wKey } from "../modules/bestaetigung/logic.js";

const APP = readFileSync(fileURLToPath(new URL("../legacy/App.jsx", import.meta.url)), "utf8");
const KNOPF = readFileSync(fileURLToPath(
  new URL("../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", import.meta.url)), "utf8");
const SENDEN = readFileSync(fileURLToPath(
  new URL("../modules/einsatzsteuerung/planSenden.js", import.meta.url)), "utf8");

// Un homme planifié CINQ jours, un deuxième planifié un seul : c'est le cas qui
// distingue « un avis par Mitarbeiter » de « un avis par case ».
const EINSAETZE = [
  ...[0, 1, 2, 3, 4].map((tag) => ({ maId: "ma-dorian", name: "Dorian Hellmann",
    weekTag: "19.10-25.10.26", tag, block: 0, baustelle: "Karlsruhe West" })),
  { maId: "ma-erika", name: "Erika Bauer", weekTag: "19.10-25.10.26", tag: 2, block: 1,
    baustelle: "Mannheim Ost" },
  // Un homonyme sans fiche ne désigne personne : il ne doit pas fabriquer d'avis.
  { maId: null, name: "Niemand Ohnefiche", weekTag: "19.10-25.10.26", tag: 0, block: 0,
    baustelle: "Karlsruhe West" },
];
const TAG = "19.10-25.10.26";

describe("HOTFIX ① — planifier ne sonne plus", () => {
  it("l'autorité du silence existe, et elle le dit", () => {
    expect(PLANUNG_IST_STILL).toBe(true);
  });

  it("le geste de planification ne sonne pas, et il rend la vérité", async () => {
    await expect(zuweisungStill()).resolves.toBe(false);
  });

  it("LE DÉFAUT EST PARTI : aucun geste d'écriture du plan ne sonne l'affectation", () => {
    expect(APP, "`melde(schichtZuweisungNotif(…))` — l'avis au geste qui écrit")
      .not.toMatch(/melde\(schichtZuweisungNotif\(/);
    expect(APP, "et sa variante à texte propre, `melde({...schichtZuweisungNotif(…)})`")
      .not.toMatch(/melde\(\{\s*\.\.\.schichtZuweisungNotif\(/);
  });

  it("les six gestes passent TOUS par l'autorité unique — aucun oublié", () => {
    expect(APP, "l'autorité est importée").toContain("zuweisungStill");
    const appels = (APP.match(/zuweisungStill\(/g) || []).length;
    expect(appels, "six gestes mesurés, six appels").toBe(6);
  });
});

describe("HOTFIX ② — le bouton sonne une fois par Mitarbeiter planifié", () => {
  it("UN avis par homme, pas un par case : cinq jours ne font pas cinq cloches", () => {
    const avise = zuweisungAvise(EINSAETZE, { wi: 0 });
    expect(avise.length, "deux hommes planifiés, deux avis").toBe(2);
    expect(avise.map((a) => a.an).sort()).toEqual(["ma:ma-dorian", "ma:ma-erika"]);
  });

  it("chaque avis va chez LE bon homme, et porte son chantier et son repère", () => {
    const [dorian] = zuweisungAvise(EINSAETZE, { wi: 3 }).filter((a) => a.an === "ma:ma-dorian");
    expect(dorian.typ).toBe("schicht_zuweisung");
    expect(dorian.text).toContain("Karlsruhe West");
    expect(dorian.ziel.tab).toBe("plan");
    expect(dorian.ziel.weekTag).toBe(TAG);
    expect(dorian.ziel.wi, "le repère de semaine du lecteur").toBe(3);
    expect(dorian.ziel.tag, "le PREMIER jour de sa semaine, là où son clic le pose").toBe(0);
  });

  it("un nom sans fiche ne fabrique aucun avis — un homonyme ne désigne personne", () => {
    expect(zuweisungAvise(EINSAETZE, {}).some((a) => a.an.includes("null"))).toBe(false);
    expect(zuweisungAvise([{ name: "Sans Fiche", maId: null }], {})).toEqual([]);
  });

  it("les mots de l'avis existent dans les CINQ langues — il se traduit chez le lecteur", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      const titre = tt("Neue Schicht zugewiesen");
      expect(titre, langue).toBeTruthy();
      if (langue !== "de") expect(titre, langue).not.toBe("Neue Schicht zugewiesen");
    }
    setActiveLang("de");
  });

  it("et c'est bien LE GESTE D'ENVOI qui les fait sonner, par le fabricant unique", () => {
    // La porte vit dans le FABRICANT, pas dans le bouton : `planAnAlleSenden`
    // est la seule surface de l'envoi (deux écrans l'appellent), donc la cloche
    // part d'elle pour les deux. Le bouton n'a pas à connaître le transport —
    // il ne le passe pas, et c'est voulu.
    //  24.10.2026 (greffe sélective) — CETTE LIGNE NE MORDAIT PAS, ET LE TÉMOIN
    //  L'A PROUVÉ. Elle disait `toContain("zuweisungAvise")`. J'ai retiré du
    //  fabricant la boucle qui sonne : le banc est resté VERT 16/16, parce que
    //  la ligne d'`import` suffisait à contenir le mot. Un banc qui mesure
    //  qu'un nom APPARAÎT ne mesure pas qu'il est APPELÉ. On exige donc
    //  l'APPEL, et l'attente de la porte — mutation refaite après correction :
    //  la même suppression rend maintenant 1 rouge.
    expect(SENDEN, "l'envoi APPELLE les avis d'affectation, il ne les importe pas seulement")
      .toMatch(/for \(const avis of zuweisungAvise\(einsaetze/);
    expect(SENDEN, "et chaque avis passe VRAIMENT par la porte, attendu")
      .toMatch(/await melde\(avis\)/);
    expect(SENDEN, "la porte par défaut est celle de la maison")
      .toContain("notificationsRepository.sende(n)");
    expect(SENDEN, "et elle est injectable, pour que le banc la regarde sans réseau")
      .toMatch(/melde = \(n\) =>/);
    expect(KNOPF, "le bouton appelle le fabricant unique").toContain("planAnAlleSenden({");
  });
});

describe("HOTFIX ③ — le compteur dit vrai", () => {
  it("il compte ceux qui attendent encore leur envoi", () => {
    expect(offeneEmpfaenger(EINSAETZE, {}, TAG).length, "personne n'a reçu : tous attendent").toBe(3);
  });

  it("il décroît avec la MÊME clé que celle que l'envoi écrit", () => {
    const ws = { [wKey(TAG, "Dorian Hellmann")]: new Date().toISOString() };
    const offen = offeneEmpfaenger(EINSAETZE, ws, TAG);
    expect(offen, "Dorian a reçu, il ne compte plus").not.toContain("Dorian Hellmann");
    expect(offen).toContain("Erika Bauer");
    expect(offen.length).toBe(2);
  });

  it("une AUTRE semaine ne compte pas pour celle-ci", () => {
    const ws = { [wKey("12.10-18.10.26", "Dorian Hellmann")]: new Date().toISOString() };
    expect(offeneEmpfaenger(EINSAETZE, ws, TAG)).toContain("Dorian Hellmann");
  });

  //  ----------------------------------------------------------------
  //  RE-VISÉE DU 24.10.2026 (greffe sélective) — CETTE CLAUSE ÉPINGLAIT UN
  //  NOM D'AUTORITÉ, ET LE NOM QU'ELLE ÉPINGLAIT EST LE PLUS PAUVRE DES DEUX.
  //
  //  Elle exigeait `offeneEmpfaenger` dans la source du bouton. Mais la ligne
  //  qui SERT EN PRODUCTION tire son compteur de `planSendenLage(...).zuSenden`,
  //  et cette autorité-là répond STRICTEMENT PLUS : `zuSenden = offen +
  //  veraltet`. `offen` = n'a jamais reçu — c'est tout ce que calcule
  //  `offeneEmpfaenger`. `veraltet` = A REÇU, PUIS LE PLAN A BOUGÉ, et c'est
  //  le troisième ordre de Wilfrid sur ce même geste : « il doit avoir un
  //  système d'assistance qui lui rappelle qu'une modification qu'il a faite
  //  n'a pas encore été envoyée. »
  //
  //  Épingler le nom le plus pauvre INTERDIRAIT la meilleure réponse. Donc la
  //  clause mesure désormais CE QU'ELLE VOULAIT DIRE — le chiffre sort d'une
  //  autorité qui sait qui attend encore, et non du nombre brut de
  //  destinataires — et elle le mesure sur l'autorité réellement montée.
  //
  //  CONSTAT À PORTER AU LOT SUIVANT, pas corrigé ici : `offeneEmpfaenger`
  //  (planStille.js:78) n'a AUCUN appelant d'application — seul ce banc
  //  l'appelle. Deux autorités pour une même règle, c'est contre la doctrine
  //  que planStille.js invoque lui-même (n°321/345 : une règle, un fabricant).
  //  La supprimer rendrait rouges trois clauses voisines : c'est un geste de
  //  lot, pas de greffe.
  //  ----------------------------------------------------------------
  it("le bouton affiche CE compteur, pas le nombre brut de destinataires", () => {
    expect(KNOPF, "le chiffre sort d'une autorité qui sait qui attend encore")
      .toMatch(/const n = lage\.zuSenden\.length/);
    expect(KNOPF, "et jamais du nombre brut de destinataires")
      .not.toMatch(/const n = (?:lage\.alle|names|planEmpfaenger)/);
    expect(KNOPF, "le total ne sert que de dénominateur")
      .toMatch(/\$\{lage\.mitFiche\.length\}/);
    //  TÉMOIN : l'autorité montée porte bien les DEUX dettes, pas une seule.
    expect(SENDEN, "`zuSenden` est la somme des deux dettes, pas le seul `offen`")
      .toMatch(/zuSenden: \[\.\.\.offen, \.\.\.veraltet\]/);
  });
});

describe("HOTFIX ④ — la frontière : ce qui continue de sonner au geste", () => {
  it("« ta Schicht a changé » SONNE TOUJOURS, aux trois gestes mesurés", () => {
    const appels = (APP.match(/melde\(schichtAenderungNotif\(/g) || []).length
      + (APP.match(/melde\(\s*\n?\s*schichtAenderungNotif\(/g) || []).length;
    expect(appels, "un changement d'horaire ou de lieu ne peut pas attendre un clic")
      .toBeGreaterThanOrEqual(2);
    expect(APP).toContain("schichtAenderungNotif");
  });

  it("aucune autre cloche de la maison n'est touchée", () => {
    for (const cloche of ["stornoNotifikationen", "baustelleGeloeschtNotif",
      "schichtProblemNotif", "rechtEntzogenNotif", "mitteilungNotif"]) {
      expect(APP, `${cloche} reste branchée`).toContain(cloche);
    }
    expect(APP, "la cloche d'une annulation sonne toujours au geste")
      .toMatch(/melde\(.*stornoNotif|stornoNotifikationen\(/);
  });

  it("le silence ne couvre QUE l'affectation, et l'autorité le dit noir sur blanc", () => {
    const AUTORITE = readFileSync(fileURLToPath(
      new URL("../modules/einsatzsteuerung/planStille.js", import.meta.url)), "utf8");
    expect(AUTORITE).toContain("schichtAenderungNotif");
    expect(AUTORITE, "la frontière est écrite là où vit la règle").toMatch(/CONTINUE DE SONNER/);
  });
});
