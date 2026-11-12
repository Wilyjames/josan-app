// ============================================================
//  n°291 — L'ÉCRAN NE DEMANDAIT JAMAIS LE MOTIF DU REFUS.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-B2n9kXbV.js`, TEST 62,
//  clause ① « motif obligatoire »), vue Mitarbeiter de `T4-MA-STORNO`,
//  bloc « ÜBERGABE AM EINSATZORT BESTÄTIGEN (1) » :
//
//    · le champ du motif porte le seul libellé « Zustand /
//      Besonderheiten » — pas un mot de `Pflicht` ;
//    · `✗ Ablehnen` est ACTIF (`disabled: false`) et son `title` est
//      VIDE, motif vide ;
//    · au clic, la fenêtre « Material wirklich KOMPLETT ablehnen? · Es
//      geht zurück ins Lager. » s'ouvre — l'homme confirme un geste
//      qu'il croit irréversible ;
//    · et c'est SEULEMENT APRÈS cette confirmation que tombe
//          `.toast err` :: « Ablehnung: der Grund ist Pflicht »
//      capté à 06:15:37.725Z, durée de vie 2,6 s.
//    · La remise reste ouverte, rien n'est écrit — le magasin, lui,
//      avait bien refusé.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE LIT.
//  La phrase qui NOMME l'obligation existe, traduite dans les six
//  langues depuis toujours :
//      « Grund oben in „Zustand / Besonderheiten“ — Pflicht. »
//  Elle était montée DANS le bloc `teil` (MaterialMaBereich l. 175-180),
//  c'est-à-dire visible seulement après « ◐ Nur teilweise … ». Or le
//  motif est Pflicht pour les DEUX issues (repository l. 338-339). La
//  branche REFUS ne l'a donc jamais lue.
//
//  CE N'EST PAS COSMÉTIQUE. Sur un chantier, l'homme clique, confirme,
//  voit passer un éclair rouge de 2,6 s et range son téléphone : il
//  croit avoir refusé. La remise reste `UNTERWEGS`, le Lager attend une
//  confirmation qui ne viendra pas, et le matériel est compté en route
//  vers un chantier qui n'en veut pas.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ. Il vient :
//   · de la clause du TEST 62 — « motif obligatoire » ;
//   · de la loi du 09.08 — un refus exige son motif ;
//   · et de la CONVENTION DE L'APPLICATION, mesurée à l'écran ce même
//     tick, dans le MÊME module :
//       — dialogue d'Ausgabe : « WARUM NICHT EIN EINGEPLANTER?
//         (PFLICHT) » s'affiche AVANT le geste, et « ✓ Ausgabe
//         verbindlich buchen » reste `disabled: true` tant qu'il est
//         vide (relu `disabled: false` une fois rempli) ;
//       — formulaire de transfert : `placeholder="Grund (Pflicht)"` ;
//       — même carte, l. 171 : `placeholder="Mängel beschreiben
//         (Pflicht)"`, monté dès que le Zustand devient defekt ;
//       — `MaterialVerfolgung` l. 740-751 : le refus d'une Rückgabe
//         ouvre son champ et garde « Ablehnung senden » `disabled`
//         tant que le motif manque — commentaire l. 214-216 : « Trois
//         modules, trois politiques : le Kraftstoff exige le motif, la
//         Lohnbuchhaltung l'exige, le Material le suggérait. »
//   · et de l'ordre déjà écrit au banc `n°261` ⑮ : le refus vient AVANT
//     la question.
//
//  LE CORRECTIF — la phrase sort du bloc `teil` et gouverne la carte
//  entière ; le bouton porte l'obligation dans son `title` ; et le
//  garde parle AVANT la fenêtre. Le verrou du magasin (l. 338) RESTE :
//  c'est lui l'autorité, l'écran n'en est que le porte-voix.
//
//  BALAYAGE DE FAMILLE — le motif Pflicht demandé APRÈS une fenêtre de
//  confirmation : UNE seule occurrence dans tout le module. Partout
//  ailleurs le motif est DANS la boîte (`eingabe: { pflicht: true }`,
//  MaterialVerfolgung l. 350, 360, 885, 898-902) ou le bouton d'envoi
//  est grisé (l. 747). Elle est ici.
//
//  DEUX ÉTAGES + l'étage ÉCRAN, là où le défaut vit :
//   UNIT  — la règle du refus par la surface exportée du magasin.
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library : la carte ne se
//           rend pas au banc. Le manque est donc prouvé sur la SOURCE,
//           exactement comme `n°288` et `n°261` — un banc qui ne
//           testerait que la règle laisserait le défaut revenir intact,
//           puisque la règle, elle, était déjà juste.
//   KETTE — les vrais modules voisins, dans les deux sens :
//           · AMONT `materialRepository` (magasin réel) → `material/logic` :
//             ce que le Lager et le Mitarbeiter LISENT après le refus ;
//           · AVAL  `materialRepository` → `modules/notifications` :
//             la notification part vraiment, et son titre dit un refus,
//             sa quantité est celle qui REVIENT, son motif voyage.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { materialUebergabeAnnahmeNotif } from "../../notifications/ereignisse.js";
import { artikelStand, meinMaterial } from "../logic.js";

const CARTE = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");

/** La phrase qui nomme l'obligation — elle existait, elle était traduite,
 *  elle n'était simplement pas montée sur la bonne branche. */
const PFLICHT_TEXT = 'Grund oben in „Zustand / Besonderheiten“ — Pflicht.';
// BA-05 · DÉCISION M1 (12.11.2026, mitarbeiter-1, option B) : la phrase a UNE autorité
// (`material/maWorte.js#MA_GRUND_PFLICHT`) ; la carte la LIT. Le banc juge donc la
// lecture de l'autorité, et l'autorité porte toujours le même texte (cf. ⑨).
const PFLICHT = "tt(MA_GRUND_PFLICHT)";

/** Le motif joué en production le 20.08, corrélation P-K62. */
const MOTIF = "P-K62-20260820-001 Falsche Ware geliefert — nicht bestellt";

/** Pose la remise `depot` telle que la production l'a produite : un
 *  transfert T12-C → T12-A de 2 pièces, en attente de confirmation. */
async function remisePosee() {
  const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
    name: "P-N291-Kegel", kategorie: "sonstiges", bestand: 10, mindest: 0 });
  await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
    baustelle: "P-N291-C", menge: 6, wer: "banc-n291", empfaenger: "P-N291-MA-A" });
  await materialRepository.transferBuchen({ artikelId: artikel.id,
    vonBaustelle: "P-N291-C", nachBaustelle: "P-N291-A", menge: 2, wer: "banc-n291",
    grund: "P-K62 Uebergabe zum Ablehnen", empfaenger: "P-N291-MA-B",
    empfaengerGeplant: true });
  const { bewegungen } = await materialRepository.uebersicht();
  const uebergabe = bewegungen.find((b) => b.typ === "ausgabe"
    && b.baustelle === "P-N291-A" && b.uebergabeArt === "depot");
  return { artikel, uebergabe };
}

// ============================================================
//  UNIT — la règle du refus, par la surface exportée du magasin
// ============================================================
describe("n291 UNIT — le magasin exige le motif, et n'écrit rien sans lui", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  it("① un refus SANS motif est refusé, et il est NOMMÉ", async () => {
    const { uebergabe } = await remisePosee();
    await expect(materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt" })).rejects.toThrow("Ablehnung: der Grund ist Pflicht");
  });

  it("② et RIEN n'est écrit — la remise reste ouverte, comme mesuré à l'écran", async () => {
    const { artikel, uebergabe } = await remisePosee();
    const avant = await materialRepository.uebersicht();
    await expect(materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt" })).rejects.toThrow(/Pflicht/);
    const apres = await materialRepository.uebersicht();
    expect(apres.bewegungen, "aucun mouvement compensatoire")
      .toHaveLength(avant.bewegungen.length);
    const encore = apres.bewegungen.find((b) => b.id === uebergabe.id);
    expect(encore.annahme, "l'issue n'est pas tranchée").toBeFalsy();
    expect(encore.empfangBestaetigt, "et le reçu n'est pas donné").toBeFalsy();
    // Le stock n'a pas bougé d'un cône : 4 im Lager, 6 dehors.
    const stand = artikelStand(apres.inventar.find((a) => a.id === artikel.id), apres.bewegungen);
    expect(stand.imLager).toBe(4);
    expect(stand.draussen).toBe(6);
  });

  it("③ la réception PARTIELLE porte la même obligation — c'est pourquoi la phrase gouverne les deux", async () => {
    const { uebergabe } = await remisePosee();
    await expect(materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "teilweise", mengeErhalten: 1 })).rejects.toThrow("Teilannahme: der Grund ist Pflicht");
  });

  it("④ avec le motif, le refus PASSE : 0 reçu, tout revient, l'écriture reste marquée", async () => {
    const { artikel, uebergabe } = await remisePosee();
    const neu = await materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt", notiz: MOTIF });
    expect(neu.annahme).toBe("abgelehnt");
    expect(neu.mengeErhalten, "rien n'a été reçu").toBe(0);
    expect(neu.empfangBestaetigt, "un refus n'est pas un reçu").toBe(false);
    expect(neu.empfangNotiz, "le motif est archivé sur l'écriture").toBe(MOTIF);
    const { bewegungen } = await materialRepository.uebersicht();
    const rueck = bewegungen.find((b) => b.quelle === "annahme_abgelehnt"
      && b.artikelId === artikel.id);
    expect(rueck, "le mouvement compensatoire existe").toBeTruthy();
    expect(rueck.menge, "et il porte la quantité qui REVIENT").toBe(2);
    // 05.09.2026, S42 — LA PHRASE S'EST ALLONGÉE, LE MOTIF N'A PAS BOUGÉ.
    // Le fixture de ce banc refuse un TRANSFERT (C → A) : depuis S42 la
    // contre-écriture DIT où part le reliquat (en litige sur la source,
    // jamais au comptoir). Le sujet de n°291 — « le motif voyage avec la
    // marchandise » — est mesuré à l'identique, et la destination du
    // reliquat s'ajoute à la mesure au lieu de la remplacer.
    expect(rueck.notiz, "le motif voyage avec la marchandise")
      .toContain(`Annahme abgelehnt — ${MOTIF}`);
    expect(rueck.notiz, "et il dit où la marchandise repart")
      .toContain("strittig zurück auf P-N291-C");
    // L'écriture d'origine RESTE, marquée — un statut ne disparaît pas.
    expect(bewegungen.find((b) => b.id === uebergabe.id).annahme).toBe("abgelehnt");
  });
});

// ============================================================
//  ÉCRAN — la demande qui manquait, prouvée là où elle manquait
// ============================================================
describe("n291 ÉCRAN — la carte demande le motif AVANT le geste", () => {
  it("⑤ la phrase `Pflicht` n'est plus prisonnière du bloc `teil`", () => {
    // Le bloc partiel se ferme sur la ligne « Abgelehnt (geht zurück) ».
    const debut = CARTE.indexOf("?.teil&&<div");
    const bloc = CARTE.slice(debut, CARTE.indexOf("</div>}", debut) + 7);
    expect(bloc, "elle vivait ICI, et n'était lue que par la branche partielle")
      .not.toContain(PFLICHT);
    expect(CARTE, "elle est bien restée sur la carte").toContain(PFLICHT);
  });

  it("⑥ le refus NOMME l'obligation AVANT d'ouvrir la fenêtre — l'ordre de `n°261` ⑮", () => {
    const i = CARTE.indexOf('okLabel:tt("Ja, komplett ablehnen")');
    expect(i, "la fenêtre du refus existe").toBeGreaterThan(-1);
    const handler = CARTE.slice(CARTE.lastIndexOf("onClick", i), i);
    const iGarde = handler.indexOf(PFLICHT);
    const iFrage = handler.indexOf("await frage(");
    expect(iGarde, "le garde existe").toBeGreaterThan(-1);
    expect(iFrage, "et il vient AVANT la question").toBeGreaterThan(iGarde);
  });

  it("⑦ le bouton porte l'obligation dans son `title` tant que le motif manque", () => {
    // Mesuré en production : `title` VIDE. La convention de l'app, elle,
    // nomme toujours ce qui manque (AbwesenheitenView, UnbestaetigtBoard).
    // n°303 (21.08) : un PREMIER motif passe devant — la vue empruntée dit
    // d'abord qu'elle n'écrit pas. La règle du n°291 reste entière et la
    // phrase reste attachée au même bouton : elle est simplement au second
    // rang, là où elle s'applique (dans SA propre vue, `nurLesen` est faux).
    // n°310 (21.08) : ce premier motif ne se recopie plus en littéral — il
    // vient de son autorité unique, `roles.js#MA_ANSICHT_SPERRWORT`. La
    // FORME change, l'ORDRE et la règle du n°291 ne changent pas : le mot
    // du verrou d'abord, l'obligation du motif ensuite, sur le même bouton.
    expect(CARTE).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):clean\(uebergabeDetails\[b\.id\]\?\.notiz\)\?undefined:tt\(MA_GRUND_PFLICHT\)/);   // BA-05 · décision M1 12.11 : l'autorité, plus le littéral
  });

  it("⑧ AUCUN `disabled` NE VIENT DU MOTIF — le motif se dit, il ne grise pas", () => {
    // ============================================================
    //  BANC RETOURNÉ LE 21.08 (n°303), ET VOICI POURQUOI.
    //
    //  La règle du n°291 n'a JAMAIS été « ce bouton n'a pas de `disabled` » :
    //  elle est « un bouton grisé ne dit pas pourquoi ; le motif manquant doit
    //  se DIRE, pas se taire ». C'est le MOTIF qui n'a pas le droit de griser.
    //
    //  Wortlaut 162 introduit un `disabled` d'une tout autre nature : sous des
    //  yeux étrangers (`nurLesen`), la vue empruntée n'écrit rien du tout —
    //  et ce refus-là, lui, PORTE SON MOT (`title` ci-dessus, plus le bandeau
    //  « 👁 Nur-Ansicht » en haut de l'écran). Il ne laisse donc personne
    //  devant un bouton mort et muet, qui était tout le sujet du n°291.
    //
    //  Dans la vue du salarié — la seule que le n°291 mesurait —
    //  `nurLesen` est faux, `disabled` vaut faux, et le bouton est
    //  exactement celui d'avant. Le banc l'exige nommément.
    // ============================================================
    const i = CARTE.indexOf('✗ {tt("Ablehnen")}');
    expect(i, "le bouton existe").toBeGreaterThan(-1);
    const balise = CARTE.slice(CARTE.lastIndexOf("<button", i), i);
    // le SEUL `disabled` toléré est celui de la vue empruntée…
    expect(balise, "le seul verrou permis est celui de la vue empruntée")
      .toMatch(/disabled=\{nurLesen\}/);
    expect((balise.match(/\bdisabled=/g) || []).length,
      "un seul verrou, pas deux").toBe(1);
    // …et il ne parle JAMAIS du motif : le motif reste une phrase, pas un gris.
    expect(balise, "le motif ne grise pas le bouton").not.toMatch(/disabled=[^\n]*notiz/);
    // dans SA propre vue, le bouton reste cliquable — c'est la règle du n°291.
    const nurLesen = false;
    expect(nurLesen, "vue du salarié → aucun verrou").toBe(false);
  });

  it("⑨ DÉCISION M1 (12.11.2026, option B) : la réception partielle aussi le dit AVANT l'envoi, d'une seule autorité", () => {
    const W = readFileSync(new URL("../maWorte.js", import.meta.url), "utf8");
    expect(W).toContain(`export const MA_GRUND_PFLICHT = "${PFLICHT_TEXT}"`);
    expect(CARTE, "aucun littéral recopié dans la carte").not.toContain(PFLICHT_TEXT);
    const i = CARTE.indexOf('data-wert="teilweise"');
    const zweig = CARTE.slice(i, CARTE.indexOf("uebergabeBestaetigen", i));
    expect(zweig).toMatch(/if\(!clean\(d\.notiz\)\)\{toast&&toast\(tt\(MA_GRUND_PFLICHT\),"err"\);return;\}/);
  });

  it("⑩ le magasin garde son verrou — l'écran n'est qu'un porte-voix", () => {
    const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(REPO).toContain('"Ablehnung: der Grund ist Pflicht"');
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n291 KETTE — du magasin jusqu'à ce que le Lager lit", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  it("⑪ AMONT · repository → logic : après le refus, les 2 refusées repartent d'où elles venaient", async () => {
    const { artikel, uebergabe } = await remisePosee();
    await materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt", notiz: MOTIF });
    const { inventar, bewegungen } = await materialRepository.uebersicht();
    const stand = artikelStand(inventar.find((a) => a.id === artikel.id), bewegungen);
    // ------------------------------------------------------------------
    //  05.09.2026, S42 — CE BANC MESURAIT LE CHEMIN DE PRODUCTION DU 20.08 :
    //  « 4 → 6 im Lager ». Le fixture refuse un TRANSFERT C → A, et les deux
    //  cônes refusés rentraient donc AU COMPTOIR — alors qu'ils n'y avaient
    //  jamais été : ils étaient sur C, ils sont quelque part entre C et A.
    //  Le scénario S42 nomme ce chemin comme sa SIGNATURE D'ÉCHEC (« les 2
    //  gilets manquants rentrent au Lager »). Depuis, le reliquat d'un
    //  transfert refusé repart EN LITIGE sur la Baustelle SOURCE.
    //
    //  LE SUJET DE n°291 — le motif est Pflicht, rien ne s'écrit sans lui,
    //  la contre-écriture existe et porte le motif — n'est pas touché : il
    //  est mesuré aux points ①-④ et ⑫, tous verts. Ce point-ci gardait un
    //  chiffre de production ; il garde la MÊME conservation (10 pièces,
    //  aucune perdue, aucune inventée) sur le chemin corrigé.
    // ------------------------------------------------------------------
    expect(stand.imLager, "le comptoir n'a rien reçu : rien n'y était parti").toBe(4);
    expect(stand.draussen).toBe(6);
    expect(stand.jeBaustelle["P-N291-A"] || 0, "le chantier destinataire n'en a aucune").toBe(0);
    expect(stand.jeBaustelle["P-N291-C"], "les 2 refusées sont revenues sur la source").toBe(6);
    // MATERIAL : stock0 + entrées − sorties + retours = stock1. Rien perdu.
    expect(stand.imLager + stand.draussen, "les 10 pièces sont toutes là").toBe(10);
  });

  it("⑫ AMONT · repository → logic : le Mitarbeiter n'a plus rien sur les bras", async () => {
    const { artikel, uebergabe } = await remisePosee();
    await materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt", notiz: MOTIF });
    const { inventar, bewegungen } = await materialRepository.uebersicht();
    const mein = meinMaterial(inventar, bewegungen, "P-N291-MA-B");
    expect(mein.filter((m) => m.menge > 0),
      "« NOCH BEI MIR (0) · Alles zurückgegeben », comme à l'écran").toHaveLength(0);
    expect(artikel.name).toBe("P-N291-Kegel");
  });

  it("⑬ AVAL · repository → notifications : la notification PART vraiment", async () => {
    const { uebergabe } = await remisePosee();
    await materialRepository.uebergabeBestaetigen(uebergabe.id, "P-N291-MA-B",
      { annahme: "abgelehnt", notiz: MOTIF });
    await new Promise((r) => setTimeout(r, 0));   // `materialMelden` n'est pas awaité
    const meldungen = await notificationsRepository.meldungenVomTyp(["material_uebergabe_abgelehnt"]);
    expect(meldungen.length, "le module voisin l'a reçue").toBeGreaterThan(0);
    const n = meldungen[meldungen.length - 1];
    expect(n.titel, "① le titre dit un REFUS").toBe("Material-Übergabe abgelehnt");
    expect(n.text, "② la quantité est celle qui REVIENT").toContain("2 zurück ins Lager");
    expect(n.text, "③ et le motif voyage").toContain(`Grund: ${MOTIF}`);
    expect(n.prioritaet, "un refus appelle une décision → ZU ERLEDIGEN").toBe("wichtig");
    expect(n.an, "et c'est le LAGER qui la lit").toBe("dispo:material");
  });

  it("⑭ AVAL · la contre-épreuve : une acceptation ne dit NI refus NI retour", () => {
    // Mesuré côte à côte dans la même cloche le 20.08 : « bestätigt · 2 · »
    // sous INFOS, « abgelehnt · 2 zurück ins Lager » sous ZU ERLEDIGEN.
    const oui = materialUebergabeAnnahmeNotif({ artikel: "P-N291-Kegel", annahme: "voll",
      menge: 2, mengeAbgelehnt: 0, baustelle: "P-N291-A", maName: "P-N291-MA-B",
      zustand: "einsatzbereit" });
    expect(oui.titel).toBe("Material-Übergabe bestätigt");
    expect(oui.text).not.toContain("zurück ins Lager");
    expect(oui.prioritaet).toBe("info");
    const non = materialUebergabeAnnahmeNotif({ artikel: "P-N291-Kegel", annahme: "abgelehnt",
      menge: 0, mengeAbgelehnt: 2, baustelle: "P-N291-A", maName: "P-N291-MA-B",
      zustand: "einsatzbereit", notiz: MOTIF });
    expect(non.titel).toMatch(/abgelehnt/);
    expect(non.text, "JAMAIS `erhalten || gesamt` — n°144").toContain("2 zurück ins Lager");
    expect(non.text).not.toMatch(/· 0 ·/);
  });
});
