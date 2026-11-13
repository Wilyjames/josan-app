// ============================================================
//  R22 · STAMMDATEN — L'ACTE QUI N'ENTRE PAS AU JOURNAL, ET LE SALAIRE
//  QUE PLUS PERSONNE NE PEUT NOMMER.
//
//  CE QUI L'A FAIT NAÎTRE. Deux textes de la maison, tous deux dans le
//  dossier R22 :
//
//  ① La l.12 du Wortlaut source — « un Verlauf pour savoir qui a fait
//     quoi » — et son étalon payé n°158 : « dix actes joués, cinq entrées
//     au journal ». Le dossier en fait sa rubrique A13 : « ce territoire
//     EST la trace ».
//  ② L'étalon n°168, écrit en toutes lettres dans src/lib/stammdaten.js
//     l. 40-76 : le magasin portait DÉJÀ, au moment de la correction, un
//     salaire orphelin `{std: 18}` appartenant à un id qu'aucun
//     Mitarbeiter ne porte — « INVISIBLE et INDÉLÉBILE par l'écran ».
//     La correction a écrit `verwaisteLohnsaetze` pour, dit son propre
//     commentaire l. 78-79, « servir au retrait, ET À DIRE ce qu'un
//     magasin traîne déjà ».
//
//  CE QUI EST MESURÉ ICI : le TEXTE des sources, à la source, verbatim —
//  le corps des trois gestes de l'écran Stammdaten (`upd`, `add`, `del`)
//  et la liste des appelants de `verwaisteLohnsaetze` dans tout src/.
//  Rien n'est déduit d'un comportement supposé : on lit ce que le fichier
//  contient.
//
//  CE QUE CE BANC NE TRANCHE PAS : le libellé exact de l'entrée de
//  Verlauf ni son domaine (« stammdaten », « personal » ?), ni l'écran où
//  la liste des salaires orphelins doit s'afficher.
//
//  ÉTAT — le 02.09.2026 il n'y avait NI l'un NI l'autre. Les deux ont été
//  posés depuis, et ce banc les SUIT au lieu de les figer :
//    · ① le 02.09 — `upd`, `add` et `del` écrivent au Verlauf
//      (`mitarbeiter_geaendert` / `_angelegt` / `_entfernt`, domaine
//      « stammdaten »), le retrait de la PERSONNE indépendamment de ses
//      papiers ;
//    · ② le 03.09 — l'écran des Stundenlöhne (`LohnSaetze`) appelle
//      `verwaisteLohnsaetze`, montre les salaires sans porteur et donne le
//      bouton qui les efface, sous mot à taper et avec sa ligne au Verlauf.
//  Les deux blocs ci-dessous gardent la mesure d'origine mot pour mot :
//  une preuve ne s'efface pas parce qu'elle a été payée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitarbeiterEntfernen, verwaisteLohnsaetze } from "../lib/stammdaten.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const VERWALTUNG_REPO = readFileSync(
  new URL("../modules/verwaltung/repository.js", import.meta.url), "utf8");

/** Le corps d'un geste de l'écran Stammdaten, découpé à ses bornes réelles. */
const korpus = (von, bis) => {
  const i = APP.indexOf(von);
  if (i < 0) return "";
  const j = APP.indexOf(bis, i + von.length);
  return APP.slice(i, j > i ? j : i + 2000);
};

// 09.09.2026, agents — BORNES REFAITES SUR LE CODE ÉCRIT LE MÊME JOUR.
// L'écriture est passée au CAS-sériel (`mitarbeiterSchreiben`, voir
// src/lib/letzteSchreibfolge.js et `sSeriell` dans src/supabase.js) : `upd`
// garde son corps propre, mais `add` ne crée plus la fiche elle-même — il
// délègue à `neuerMitarbeiterMitSpur` (juste en dessous), qui porte
// désormais « Neuer Mitarbeiter » ET son `logEreignis`. Le corps de `ADD`
// englobe donc les DEUX, pour lire le même fait qu'avant : « créer un
// homme trace sa création ».
// 16.10.2026 · BUGS-947 · L01 — CES TROIS BORNES ETAIENT DES SIGNATURES
// RECOPIEES, ET `korpus` REND LA CHAINE VIDE quand il ne trouve pas la
// sienne. `upd` est devenu `async` (il attend l'ecriture avant d'annoncer
// son resultat, au lieu de l'annoncer d'avance), donc UPD valait "" et
// CHACUNE de ses assertions echouait a vide : « expected '' to contain
// … ». Ce n'etait pas le journal qui avait disparu, c'etait le decoupage.
// On DERIVE donc les bornes : on cherche chaque geste par son NOM, dans la
// portee du composant qui les porte, et on tolere `async`. Une signature
// qui change encore ne fera plus mentir ce banc — et si un nom disparait,
// le garde-fou ci-dessous le dira franchement au lieu de mesurer du vide.
const PORTEE = (() => {
  const i = APP.indexOf("function Stammdaten({data,setStammdaten,");
  return i < 0 ? "" : APP.slice(i);
})();
const nomI = (name) => PORTEE.search(new RegExp("const " + name + "\\s*=\\s*(?:async\\s*)?\\("));
const korpusVonNamen = (name, bis) => {
  const i = nomI(name);
  if (i < 0) return "";
  const j = typeof bis === "string" && bis.startsWith("//")
    ? PORTEE.indexOf(bis, i) : nomI(bis);
  return PORTEE.slice(i, j > i ? j : i + 2000);
};
const UPD = korpusVonNamen("upd", "add");
const ADD = korpusVonNamen("add", "del");
const DEL = korpusVonNamen("del", "// ---- Gestion des comptes");

describe("R22 · garde-fou du banc — on lit bien les trois gestes de l'écran", () => {
  it("les trois corps sont trouvés, et ce sont bien eux", () => {
    // 09.09.2026, agents — mêmes faits, nouvelle écriture (CAS-sériel) :
    // `upd` persiste via `mitarbeiterSchreiben`, plus par
    // `setStammdaten({...sd,mitarbeiter:list})` ; `del` appelle la règle
    // avec l'index retrouvé sur le magasin frais (`frisch,fi,stichtag`),
    // plus `mitarbeiterEntfernen(sd,i)`.
    // 16.10.2026 · BUGS-947 · L01 — cette ancre epinglait le NOM DU PARAMETRE
    // de l'updateur (`frisch`). Il a ete renomme `fr` parce qu'un ref
    // `frisch` vit desormais dans le composant hote et que le parametre lui
    // faisait de l'ombre. Le FAIT garde : `upd` persiste par
    // `mitarbeiterSchreiben`, et il le fait par une mise a jour
    // FONCTIONNELLE qui repart de la valeur fraiche — pas par un etalement
    // de la valeur du rendu. On derive ces deux choses, sans nommer le
    // parametre : quel que soit son nom, l'updateur etale SON parametre.
    expect(UPD, "upd — modifier une fiche").toMatch(
      /mitarbeiterSchreiben\(\s*(?:async\s*)?\(?([A-Za-z_$][\w$]*)\)?\s*=>\s*\(\{\s*\.\.\.\1\s*,\s*mitarbeiter:/);
    expect(UPD, "upd — l'ecriture n'etale plus la valeur du rendu")
      .not.toMatch(/mitarbeiterSchreiben\(\{/);
    expect(ADD, "add — créer un homme").toContain("Neuer Mitarbeiter");
    expect(DEL, "del — retirer un homme").toContain("mitarbeiterEntfernen(frisch,fi,stichtag)");
    expect(DEL, "le mot LÖSCHEN est bien demandé").toContain("LÖSCHEN");
  });

  it("le même écran SAIT tracer : la Pausenregel, elle, entre au journal", () => {
    // La preuve que l'outil est là, à trente lignes de distance : le même
    // composant écrit `logEreignis` pour un changement de règle de pause.
    const pause = korpus("const pauseJournal=(aktion,ref,vorher,nachher)=>{", "const pauseSpur=");
    expect(pause).toContain("logEreignis({domaene:\"lohn\"");
  });
});

// ------------------------------------------------------------
//  ① RETIRER UN HOMME N'ÉCRIT PAS UNE LIGNE SUR LUI.
//
//  App.jsx l. 8551-8558, corps de `del` :
//      setStammdaten(mitarbeiterEntfernen(sd,i));
//      if(m&&m.id)verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur(), null, "Banc: Austritt")…
//
//  La seule trace produite vient de `verwaltungRepository.mitarbeiterEntfernt`
//  (verwaltung/repository.js l. 321-338) et elle parle de DOCUMENTS
//  (`aktion: "dokument_archiviert"`) — et seulement si l'homme en avait :
//  `if (!betroffen.length) return { archiviert: 0 };` (l. 326) sort AVANT
//  la boucle de trace.
//
//  SCÉNARIO, joué à la main sur la doctrine du n°168 : Proprietaire retire un
//  Mitarbeiter sans document, taux horaire 18,50 €/h posé sur sa fiche.
//  La liste passe de 70 à 69, `loehne[<son id>]` est effacé — donc DE
//  L'ARGENT est supprimé — et le Verlauf global ne porte AUCUNE entrée :
//  ni qui, ni quand, ni quel taux est parti. Six mois plus tard, personne
//  ne peut dire si l'homme a été retiré ou n'a jamais existé.
//  C'est le n°158 mot pour mot : l'acte est joué, le journal est muet.
//
//  RÉPARÉ LE 02.09.2026 (agents) — App.jsx écrit désormais les trois bornes
//  de la vie d'une fiche, domaine « stammdaten » : `mitarbeiter_angelegt`
//  (`neuerMitarbeiterMitSpur`), `mitarbeiter_geaendert` (dans `upd`, avec
//  `feld`, `vorher`, `nachher`), `mitarbeiter_entfernt` (dans `del`, avec le
//  `stundenlohn` qui s'en va). La ligne du retrait ne dépend plus des
//  documents de la personne : elle est écrite par l'ÉCRAN, pas par le
//  repository de verwaltung. Les quatre `it` ci-dessous sont les preuves
//  retournées ; le récit du défaut reste au-dessus.
// ------------------------------------------------------------
describe("R22 · A13/A11 — le retrait d'un homme laisse une trace", () => {
  it("le retrait emporte bien de l'argent (rappel du n°168, état sain)", () => {
    const sd = { mitarbeiter: [{ id: "a1", name: "P-Test" }], loehne: { a1: { std: 18.5 } } };
    const neu = mitarbeiterEntfernen(sd, 0);
    expect(neu.mitarbeiter).toHaveLength(0);
    expect(neu.loehne).toEqual({});             // 18,50 €/h supprimés
    expect(sd.loehne.a1.std).toBe(18.5);        // la source d'entrée n'est pas mutée
  });

  it("… et le geste qui l'emporte écrit au Verlauf", () => {
    expect(DEL, "aucun logEreignis dans le corps de `del`").toContain("logEreignis");
  });

  it("… même quand l'homme n'a aucun document (la seule trace existante saute)", () => {
    // 02.09.2026, agents — ASSERTION AJUSTEE. La première ligne épinglait
    // l'ÉTAT DU DÉFAUT côté repository (`if (!betroffen.length) return
    // { archiviert: 0 };` — la sortie avant la boucle de trace). Ce
    // repository appartient au module verwaltung et a été réparé le même
    // jour : la ligne n'existe plus, et pinner un défaut disparu ferait
    // rougir un banc pour une bonne nouvelle. Ce qui compte est le FAIT :
    // le retrait DE LA PERSONNE se trace indépendamment de ses documents.
    // C'est ce fait qu'on mesure, des deux côtés.
    // 05.09.2026, confirmation KONF2 (S33) : la cascade a pris un TROISIÈME
    // argument facultatif (le nom du partant — sans lui, une Ausgabe saisie
    // au nom libre restait dehors sans marque). La citation s'arrête donc
    // AVANT la parenthèse fermante ; le fait mesuré, lui, est le même.
    const i = VERWALTUNG_REPO.indexOf("async mitarbeiterEntfernt(mitarbeiterId, akteur");
    expect(i, "le geste du repository est bien à sa place").toBeGreaterThan(-1);
    // Le corps de `del`, côté écran, porte lui-même le verbe du retrait :
    // sa ligne ne dépend d'AUCUN document, donc elle ne peut pas sauter.
    expect(DEL, "l'écran trace le retrait de la PERSONNE, pas de ses papiers")
      .toContain('aktion:"mitarbeiter_entfernt"');
    expect(APP + VERWALTUNG_REPO, "aucune action « mitarbeiter_entfernt » au journal")
      .toMatch(/aktion:\s*"mitarbeiter_entfernt"/);
  });

  it("créer un homme entre aussi au journal", () => {
    expect(ADD, "aucun logEreignis dans le corps de `add`").toContain("logEreignis");
  });

  it("changer le nom, le téléphone ou l'adresse d'un homme entre au journal", () => {
    // `upd` sait pourtant déclencher un effet de bord tracé — il invalide les
    // distances quand l'adresse change (`distanzRepository.adresseGeaendert`).
    expect(UPD).toContain("distanzRepository.adresseGeaendert");
    expect(UPD, "aucun logEreignis dans le corps de `upd`").toContain("logEreignis");
  });
});

// ------------------------------------------------------------
//  ② LE SALAIRE ORPHELIN QUE PERSONNE NE REGARDE.
//
//  src/lib/stammdaten.js l. 78-84 :
//      /** Les entrées de `loehne` qui n'appartiennent plus à aucun
//       *  Mitarbeiter. Sert au retrait, et à DIRE ce qu'un magasin traîne
//       *  déjà. */
//      export function verwaisteLohnsaetze(sd) { … }
//
//  ÉTAT MESURÉ LE 02.09.2026 — la fonction est juste, et elle n'est appelée
//  par AUCUN fichier de l'application : ses seuls appelants sont son propre
//  banc (src/__tests__/n168-was-ein-abgang-mitnimmt.test.js).
//
//  SCÉNARIO, celui décrit par le n°168 lui-même : le magasin de production
//  portait déjà `{std: 18}` sous un id sans porteur au moment de la
//  correction. `mitarbeiterEntfernen` ne nettoie que l'homme qu'on retire
//  MAINTENANT ; les orphelins d'AVANT restent. Aucun écran ne les montre
//  (la table des salaires se dessine en parcourant les Mitarbeiter),
//  aucun bouton ne les efface — et ils repartent dans chaque export et
//  chaque sauvegarde, exactement ce que le défaut décrivait.
//
//  RÉPARÉ LE 03.09.2026 (agents). L'écran des Stundenlöhne — `LohnSaetze`,
//  celui-là même dont la table ne peut pas les montrer — appelle désormais
//  `verwaisteLohnsaetze` et rend, SEULEMENT s'il y a quelque chose à
//  montrer, une section « STUNDENLÖHNE OHNE MITARBEITER (n) » : une ligne
//  par id sans porteur, son Grundlohn, ses taux fixes, ses Zusätze, et le
//  bouton qui manquait. Le retrait est de l'ARGENT : il passe par la boîte
//  à mot (LÖSCHEN, comme le retrait d'un Mitarbeiter) et écrit sa ligne au
//  Verlauf — `domaene:"lohn"`, `aktion:"verwaister_stundenlohn_entfernt"`,
//  avec le taux qui s'en va (n°158). L'import de `verwaisteLohnsaetze` est
//  une ligne SÉPARÉE dans App.jsx : le banc n°168 ⑨ mesure mot pour mot
//  celle de `mitarbeiterEntfernen`.
//
//  CE QUI N'EST TOUJOURS PAS TRANCHÉ : le titre et le sous-titre de la
//  section passent par `Sec` (tt() au rendu) et ne sont pas encore dans
//  i18n.auto.js — comme les seize autres titres de `Sec` de cet écran.
//  Nommés à la session dans `i18n_manquant` ; aucun banc ne les mesure.
// ------------------------------------------------------------
describe("R22 · A10 — l'orphelin qui a survécu à son parent est NOMMÉ", () => {
  it("la fonction qui les nomme existe et dit juste (état sain)", () => {
    const sd = { mitarbeiter: [{ id: "a1", name: "P-Test" }],
      loehne: { a1: { std: 18.5 }, alt9: { std: 18 } } };
    expect(verwaisteLohnsaetze(sd)).toEqual(["alt9"]);
    expect(verwaisteLohnsaetze({})).toEqual([]);
    expect(verwaisteLohnsaetze()).toEqual([]);
  });

  it("un retrait ne nettoie QUE l'homme retiré — l'orphelin d'avant reste", () => {
    const sd = { mitarbeiter: [{ id: "a1", name: "P-Test" }],
      loehne: { a1: { std: 18.5 }, alt9: { std: 18 } } };
    const neu = mitarbeiterEntfernen(sd, 0);
    expect(verwaisteLohnsaetze(neu)).toEqual(["alt9"]);   // toujours là, sans porteur
  });

  it("RÉPARÉ — un écran de l'application appelle cette fonction", () => {
    // Le seul appelant hors banc serait dans App.jsx ou un module.
    const module = readFileSync(new URL("../modules/lohn/logic.js", import.meta.url), "utf8");
    const alles = APP + module;
    expect(alles, "verwaisteLohnsaetze n'est appelée par aucun écran")
      .toContain("verwaisteLohnsaetze");
  });

  it("RÉPARÉ — l'écran les MONTRE, et le geste qui les efface entre au journal", () => {
    // 03.09.2026, agents. Appeler la fonction ne suffit pas : le défaut était
    // « INVISIBLE et INDÉLÉBILE ». On mesure donc les deux moitiés, dans le
    // corps réel de `LohnSaetze` — la vue dont la table ne peut pas les
    // montrer, puisqu'elle parcourt `sd.mitarbeiter`.
    const ecran = korpus("const waisen=verwaisteLohnsaetze(sd);", "function LohnSaetzeView");
    expect(ecran, "le corps de LohnSaetze n'est pas trouvé").not.toBe("");
    expect(ecran, "la liste n'est pas rendue").toContain("waisen.map(id=>");
    expect(ecran, "un magasin propre ne doit pas gagner un bloc vide").toContain("waisen.length>0&&");
    expect(ecran, "aucun geste pour les retirer").toContain("waiseEntfernen");
    // De l'argent qui part se signe : le mot à taper, puis la ligne au Verlauf.
    expect(ecran, "un retrait d'argent sans mot à taper").toContain('wort:tt("LÖSCHEN")');
    // 03.09 (15 h 30) : codes en souligné (finition), le banc lit la forme
    // d'aujourd'hui. Ce qui est gardé ne change pas — l'argent qui part écrit
    // sa ligne ; seule l'ORTHOGRAPHE du code passe de l'espace au souligné
    // ASCII (l'ancienne forme reste lisible via AKTION_HISTORISCH).
    expect(ecran, "l'effacement d'un taux ne laisse aucune trace (n°158)")
      .toContain('aktion:"verwaister_stundenlohn_entfernt"');
    expect(ecran, "la trace doit dire le taux qui s'en va").toContain("vorher:satz");
  });
});
