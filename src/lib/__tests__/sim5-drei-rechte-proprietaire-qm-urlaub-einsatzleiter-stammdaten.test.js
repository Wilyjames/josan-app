// ============================================================
//  SIM5 · LES TROIS DROITS DE LE PROPRIÉTAIRE — 22.10.2026
//
//  LA SOURCE, VERIFIEE AU TEXTE PRIMAIRE (et non sur parole) :
//  `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/CONSIGNES-SIM5.md`
//  §0 bis, branche `origin/sim5/kampagne` —
//    l.280, 23 h 20 : « le profil QM doit avoir acces au anfrage de tank
//                       et aux urlaub »
//    l.278, 23 h 25 : « le einsatzleiter doit pouvoir voir les stammdaten »
//    l.274, 23 h 30 : « il doit aussi voir les unterkunft »
//  l.276 (23 h 35) confie les trois a UNE SEULE main, en UN SEUL lot
//  `roles.js` et UN SEUL banc de matrice : « une seule main, une seule
//  liste ». Ce fichier est ce banc.
//
//  CE QUE LE PROPRIÉTAIRE A DIT, ET CE QU IL N A PAS DIT. Il a dit « acces » et
//  « voir ». La portee est donc la LECTURE, et la lecture seule : « lire »
//  et « decider » sont deux droits. Le texte source
//  (`docs/ANFORDERUNGEN-WORTLAUT.md`) ne nomme AUCUN geste d ecriture QM
//  sur les deux files (ses seules occurrences QM + Tank/Urlaub portent sur
//  la QM-Freigabe des Vorlagen, que le profil detient deja par
//  `qm_freigabe`) — l ecriture reste donc fermee, et la question part a
//  le propriétaire dans `fix/TROIS-DROITS-LE PROPRIÉTAIRE.md`.
//
//  OU VIT CE DROIT, ET POURQUOI PAS A LA PORTE. La maison l ecrit
//  elle-meme, dans le fichier de la garde (`src/lib/torwache.js:92-96`) :
//  « une LECTURE ne se refuse pas — le droit de regarder vit dans les vues
//  (DISPO_ALLOW), pas dans la matrice d ecriture, et un refus pose ici
//  viderait des ecrans entiers ». Un droit de LECTURE se code donc dans
//  `DISPO_ALLOW`, et les portes `torWache` ne bougent PAS : c est
//  precisement leur immobilite qui garde l ecriture fermee. Les clauses
//  ⑤ et ⑥ le mesurent au lieu de le supposer.
//
//  JAMAIS UNE SECONDE LISTE (l ordre, mot pour mot). Les quatre entrees
//  existent deja dans les tables de menu de `src/legacy/App.jsx` (l.3479
//  et suivantes), qui sont filtrees par `ansichtenVon`. Ajouter la vue a
//  la matrice fait donc paraitre l entree SANS toucher App.jsx : la clause
//  ⑨ le verifie, et c est elle qui repond « train 2 » a la question de la
//  coordination.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setVerlaufAkteur } from "../verlauf.js";
import {
  ansichtenVon, startAnsicht, darfSchreiben, setSchreibRechteAktuell,
  SCHREIB_BEREICHE, DROLE_LABEL, ALLE_PROFILE,
} from "../roles.js";
import { torWache } from "../torwache.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** L'expression qui suit une tete, jusqu'a son « ; » — JAMAIS une fenetre de
 *  taille fixe : N n'est pas une propriete de la regle (lecon du lot R08/A15).
 *  `darfEntscheiden` ne porte aucun « ; » interne ; la tete est verifiee. */
const expressionDe = (kopf) => {
  const d = APP.indexOf(kopf);
  if (d < 0) throw new Error("tete introuvable dans App.jsx : " + kopf);
  const fin = APP.indexOf(";", d);
  if (fin < 0) throw new Error("expression non close dans App.jsx : " + kopf);
  return APP.slice(d, fin + 1);
};

/** Le mot de la garde pour un domaine, sous le profil pose. */
const wortDerWache = (bereich, porte = "irgendeineSchreibung") =>
  torWache(bereich)(porte);

/** Le refus, EXACTEMENT comme `torwache.js` le forme — pas une paraphrase. */
const refusVon = (drole, bereich) =>
  `Keine Berechtigung: Rolle „${DROLE_LABEL[drole] || drole}“`
  + ` darf im Bereich „${(SCHREIB_BEREICHE[bereich] && SCHREIB_BEREICHE[bereich].label) || bereich}“`
  + ` nicht schreiben`;

// Les vues de chaque profil AVANT ce lot, relevees par appel direct sur
// HEAD (903776dbc). Elles servent la clause ⑧ : un droit donne ne doit
// RIEN retirer a personne.
const QM_AVANT = ["qmcockpit","postfach","lage","plan","quartal","bilanz","monat","datencenter",
  "dokumentation","abweichungen","assistent","projekte","entscheidungen","ln","bestaetigungen",
  "durchfuehrung","dokumente","schulungen","psakleidung","material","fzliste","unterkunft",
  "fahrgemeinschaft","fuel","lohnauto","loehne","berichte","verlauf","msgs","todos","konto",
  "showroom","auditmappe"];
const EL_AVANT = ["cockpit","lage","plan","quartal","bilanz","monat","postfach","datencenter",
  "dokumentation","abweichungen","assistent","material","matverfolgung","unterkunft",
  "fahrgemeinschaft","fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac",
  "fzwartung","fzereignis","fzfahrten","wa","unbest","durchfuehrung","msgs","antr",
  "abwesenheiten","lohnauto","notation","todos","konto","showroom"];
// 09.11.2026 · G40 (le propriétaire) : la seule vue d avant RETIRÉE à l Einsatzleitung, sur décision explicite — elle ne voit en aucun cas les salaires.
const EL_ENTZOGEN_G40 = ["lohnauto"];

beforeEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("SIM5 · les trois droits de le propriétaire (§0 bis, 23 h 20 / 23 h 25 / 23 h 30)", () => {

  it("① QM — l'entree Tank est dans son menu (elle y etait deja : ce lot ne la perd pas)", () => {
    expect(ansichtenVon("qm"), "Tankanfragen / Tankbelege / Konten = la vue « fuel »")
      .toContain("fuel");
  });

  it("② QM — les DEUX entrees Urlaub sont dans son menu et se lisent", () => {
    const vues = ansichtenVon("qm");
    expect(vues, "les demandes elles-memes (Urlaub, Krank, Tausch) = « antr »").toContain("antr");
    expect(vues, "l'Uebersicht des absences (qui manque quand) = « abwesenheiten »")
      .toContain("abwesenheiten");
  });

  it("③ Einsatzleiter — « voir les stammdaten » : l'ecran du registre est dans son menu", () => {
    expect(ansichtenVon("einsatzleiter"), "les fiches MA/Kunden/Baustellen = la vue « stamm »")
      .toContain("stamm");
  });

  it("④ Einsatzleiter — « voir les unterkunft » : l'ecran y etait deja, ce lot ne le perd pas", () => {
    expect(ansichtenVon("einsatzleiter"), "le domaine Unterkunft").toContain("unterkunft");
  });

  it("⑤ QM — un geste d'ECRITURE sur les deux files est refuse, AVEC MOTIF", () => {
    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    for (const b of ["kraftstoff", "tankbeleg_zuordnung", "antraege", "abwesenheit"]) {
      expect(darfSchreiben(b, "qm", null), `la matrice ferme « ${b} » au QM`).toBe(false);
      expect(wortDerWache(b), `la garde de « ${b} » refuse, et elle le DIT`).toBe(refusVon("qm", b));
    }
  });

  it("⑥ Einsatzleiter — « voir » n'est pas « modifier » : ecrire le registre est refuse avec motif", () => {
    setVerlaufAkteur({ name: "EL SIM5", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    expect(darfSchreiben("verwaltung", "einsatzleiter", null),
      "le domaine du registre reste [master, chefin, verwaltung]").toBe(false);
    expect(wortDerWache("verwaltung"), "et le refus porte le motif")
      .toBe(refusVon("einsatzleiter", "verwaltung"));
  });

  it("⑦ l'atterrissage ne bouge pour personne (une vue ajoutee en fin de liste, jamais en tete)", () => {
    expect(startAnsicht("qm"), "QM atterrit ou il atterrissait hier").toBe("lage");
    expect(startAnsicht("einsatzleiter"), "l'Einsatzleiter aussi").toBe("lage");
  });

  it("⑧ un droit donne ne RETIRE rien : toutes les vues d'avant sont encore la", () => {
    const qm = ansichtenVon("qm");
    for (const v of QM_AVANT) expect(qm, `QM gardait « ${v} »`).toContain(v);
    const el = ansichtenVon("einsatzleiter");
    for (const v of EL_AVANT.filter((x) => !EL_ENTZOGEN_G40.includes(x))) expect(el, `l'Einsatzleiter gardait « ${v} »`).toContain(v);
    for (const v of EL_ENTZOGEN_G40) expect(el, `G40 : l'Einsatzleiter ne voit plus « ${v} »`).not.toContain(v);
  });

  it("⑨ jamais une seconde liste : les entrees vivent deja dans les tables de menu d'App.jsx", () => {
    // Les tables de menu d'App.jsx (l.3479 et suivantes) sont GLOBALES et
    // filtrees par `ansichtenVon` : la vue ajoutee a la matrice y trouve
    // deja son libelle et son icone. C'est ce qui rend App.jsx inutile a ce
    // lot — et donc la reponse « train 2 » a la coordination.
    for (const v of ["fuel", "antr", "abwesenheiten", "stamm", "unterkunft"])
      expect(APP, `le libelle de « ${v} » est deja dans une table de menu`).toContain(`["${v}",`);
    // Et le droit de DECIDER un Antrag ne s'ouvre pas. On mesure la REGLE,
    // pas sa lettre : epingler l'ordre des profils dans la liste ferait
    // rougir ce banc au premier reordonnancement legitime, sans defaut
    // (c'est la lecon des assertions epinglees du lot R08/A15).
    const regleDecision = expressionDe("const darfEntscheiden=");
    // W4 · 27.10.2026 : la règle juge le drole par droit NOMMÉ (`sonder.antrag_*`,
    // role_permissions) ; sa liste de repli reste écrite dans l'appel.
    expect(regleDecision, "la regle de decision existe et juge bien un drole")
      .toMatch(/includes\(drole\)|rechtOderStandard\("sonder\.antrag_[a-z]+",drole,/);
    expect(regleDecision, "AUCUN type d'Antrag n'est decidable par le QM — « lire » n'est pas « decider »")
      .not.toContain("qm");
  });

  it("⑪ LE CAS TEMOIN — ce qui s'ECRIVAIT ailleurs ne bouge pas, et personne ne gagne rien hors de l'ordre", () => {
    // Releve par arbre de travail detache sur le commit PRECEDENT (HEAD~1,
    // 903776dbc) : les ensembles ci-dessous sont ceux d'AVANT ce lot, et non
    // une copie de l'etat courant — une liste recopiee depuis « apres » ne
    // prouverait rien.
    //
    // Ce lot ne touche que DISPO_ALLOW (les VUES). `darfSchreiben` ne lit pas
    // DISPO_ALLOW : les ecritures sont donc inchangees par construction, et
    // cette clause le VERIFIE au lieu de le supposer.
    const ecrit = (profil) =>
      Object.keys(SCHREIB_BEREICHE).filter((b) => darfSchreiben(b, profil, null)).sort();

    expect(ecrit("einsatzleiter"), "les 24 domaines que l'Einsatzleiter ECRIVAIT deja (+ dossier le 28.10.2026 : 25 ; + chat_gruppen le 07.11.2026, jeton ghbb, 899831549a : 26)").toEqual([
      "abwesenheit", "akte", "anschlaege", "antraege", "bestaetigung", "chat_gruppen" /* ghbb (A, 07.11.2026) : schreiben.chat_gruppen, migration 20261108203200 */, "checkliste_abzeichnen", "dateien", // + R34 (27.10.2026, Note 29, Inhaber) : Einsatzleitung zeichnet ab
      "dokument-senden", "dokumentation", "dossier", "durchfuehrung", "einsatz_freigabe", // 28.10.2026 · Koordinator 28.10, 13:3x : neue Domäne `dossier`, qm verpasst vier statt drei Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen (l Einsatzleitung tenait déjà ses dossiers) "durchfuehrung", "einsatz_freigabe",
      "fahrgemeinschaft", "kette", "koordination", "lesequittung", "material",
      "meldungen", "nachrichten", "nichtkonformitaet_massnahme", "nichtkonformitaet_melden",
      "notation", "plan", "sakra", "unterkunft", "zeitbefund",
    ]);
    // 22.10.2026 : QUINZE depuis « nachfassen ». Les quatorze d'avant sont
    // tous la — le droit de POINTER (§0 bis l.280, 21 h 05) s'ajoute, il ne
    // remplace rien. C'est la seule ecriture que l'ordre donne au QM.
    // 27.10.2026 (Inhaber via coordination) : « QM schreibt NUR QM-Bereiche » — `dokument-senden` et
    // `ln_anforderung` partent ; dokumentation et koordination restent (Audit-Probe, Nachfassen, rapport).
    // 27.10.2026 R3.3 Inhaber-Entscheid (Migration 20261029144000) : QM verliert `akte` (Akte anlegen/konsolidieren) ;
    //  Abzeichnen bleibt (checkliste_abzeichnen), Freigabe, Abweichungen & Massnahmen, Nachfassen bleiben.
    expect(ecrit("qm"), "les 14 domaines d avant, plus « nachfassen », moins les deux du 27.10, moins akte (R3.3)").toEqual([
      "audit_mappe", "berichte_lesen", "checkliste_abzeichnen", "dokumentation",   // + A14 (27.10.2026, Note 29)
      "koordination", "lesequittung", "meldungen", "nachfassen",
      "nachrichten", "nichtkonformitaet", "nichtkonformitaet_massnahme",
      "nichtkonformitaet_melden", "qm_freigabe",
    ]);
    expect(SCHREIB_BEREICHE.chat_gruppen.standard.slice().sort(), "décision 07.11 : chat_gruppen = 4 rôles")
      .toEqual(["chefin", "einsatzleiter", "master", "teamleiter"]);

    // PAS DE DROIT GAGNE HORS DE L'ORDRE : chaque vue donnee ne gagne QUE le
    // profil que le propriétaire a nomme, et n'en perd aucun.
    const porteurs = (v) => ALLE_PROFILE.filter((p) => ansichtenVon(p).includes(v)).sort();
    expect(porteurs("antr"), "« antr » : les six d'avant, plus le QM")
      .toEqual(["chefin", "einsatzleiter", "lohn", "master", "qm", "teamleiter", "verwaltung"]);
    expect(porteurs("abwesenheiten"), "« abwesenheiten » : les huit d'avant, plus le QM")
      .toEqual(["chefin", "einsatzleiter", "fahrgemeinschaft", "lohn", "master", "qm",
                "teamleiter", "unterkunft", "verwaltung"]);
    expect(porteurs("stamm"), "« stamm » : les quatre d'avant, plus l'Einsatzleiter")
      .toEqual(["chefin", "einsatzleiter", "master", "qm", "teamleiter", "verwaltung"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });

  it("⑩ LE FAIT A SIGNALER : l'Einsatzleiter ECRIVAIT deja Unterkunft — ce n'est pas ce lot", () => {
    // le propriétaire a dit « voir ». La matrice, elle, lui donne l'ECRITURE du
    // domaine depuis le 08.08 (`SCHREIB_BEREICHE.unterkunft`). Ce lot n'y
    // touche pas : RETIRER un droit existant n'est pas « en donner un », et
    // personne ne m'a demande de restreindre. Le fait est epingle ici pour
    // qu'il soit lisible, et la question part a le propriétaire dans le fix.
    expect(darfSchreiben("unterkunft", "einsatzleiter", null),
      "preexistant, hors de ce lot — a arbitrer par le propriétaire").toBe(true);
  });
});
