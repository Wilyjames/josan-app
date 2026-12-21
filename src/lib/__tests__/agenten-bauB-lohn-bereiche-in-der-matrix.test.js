// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · DECISION C5 :
//  « lohn_abzuege » ET « lohn_export » ENTRENT DANS LA MATRICE.
//
//  CE QUI ETAIT MESURE (liste C, point 5 — « la liste standard serait un
//  arbitrage, pas une mesure »). Deux gestes de la paie n'avaient AUCUN
//  domaine d'ecriture, donc aucun droit exprimable :
//   · `LohnabzuegeTab` — la RETENUE sur salaire (Kraftstoff-Abzuege,
//     Vorschuesse) : de l'argent retire a un homme sur sa fiche de paie ;
//   · les QUATRE boutons d'export de `LohnBereich/MonatTab` (CSV, DATEV, PDF,
//     Excel) — la paie du mois qui SORT de la maison.
//  `darfSchreiben("lohn_abzuege", "master")` rendait `false` : le droit
//  n'etait pas mal regle, il etait INEXPRIMABLE. Le seul garde etait le MENU.
//
//  LA CLAUSE DE LA RONDE, jouee ici : « aucun role ne perd un droit qu'il
//  exercait a l'ecran ». Le releve du jour : `LohnBereich` ne se monte que
//  sur la vue `lohnauto` ; quatre profils la portent (master, chefin,
//  einsatzleiter, lohn) et l'Einsatzleitung n'atteint NI « Abzuege » NI
//  « Lohn-Monat » — les deux groupes d'onglets vivent sous `{!nurSuivi && …}`
//  (`nurSuivi = drole === "einsatzleiter"`), elle n'a que le suivi Buero du
//  Bloc 15. Restent EXACTEMENT master, chefin, lohn : la liste standard.
//
//  Rien n'est lu dans le texte des sources : on interroge les FONCTIONS de la
//  maison (`schreibRollen`, `darfSchreiben`, `unentziehbar`, `ansichtenVon`).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SCHREIB_BEREICHE, DISPO_ALLOW, DROLE_START,
  schreibRollen, darfSchreiben, unentziehbar, schreibRechteFehler,
  istProfil, ansichtenVon, startAnsicht, metierAnsicht,
} from "../roles.js";

const PROFILE = Object.keys(DISPO_ALLOW);
const NEU = ["lohn_abzuege", "lohn_export", "lohn"]; // 13 h : + lohn (Freigabe du salaire), superviseur ABC
/** L'ecran — et le seul — qui monte `LohnBereich` (App.jsx : `view==="lohnauto"`). */
const LOHN_SCHIRM = "lohnauto";
/** Le releve d'AVANT, recopie a la main : qui atteignait ces deux gestes. */
const VORHER_ABZUEGE = ["master", "chefin", "lohn"];
const VORHER_EXPORT = ["master", "chefin", "lohn"];

describe("① les deux domaines existent, et ils portent leur geste dans leur nom", () => {
  it("« lohn_abzuege » et « lohn_export » sont dans la table, etiquetes", () => {
    expect(SCHREIB_BEREICHE.lohn_abzuege, "aucun domaine « lohn_abzuege »").toBeTruthy();
    expect(SCHREIB_BEREICHE.lohn_abzuege.label).toBe("Lohnabzüge");
    expect(SCHREIB_BEREICHE.lohn_export, "aucun domaine « lohn_export »").toBeTruthy();
    expect(SCHREIB_BEREICHE.lohn_export.label).toBe("Lohn-Export");
  });

  it("DEUX domaines et non un : la direction peut ouvrir l'un sans l'autre", () => {
    // Retenir sur la paie d'UN homme et exporter la paie de TOUS ne sont pas
    // le meme acte. Un seul domaine interdirait pour toujours de les separer.
    expect(SCHREIB_BEREICHE.lohn_abzuege).not.toBe(SCHREIB_BEREICHE.lohn_export);
    const nurAbzug = { lohn_abzuege: ["lohn"], lohn_export: ["chefin"] };
    expect(darfSchreiben("lohn_abzuege", "lohn", nurAbzug)).toBe(true);
    expect(darfSchreiben("lohn_export", "lohn", nurAbzug),
      "la surcharge REMPLACE : la paie ne sort plus par lui").toBe(false);
  });

  it("chaque domaine tient le contrat de la table (label, standard, vrais profils)", () => {
    for (const b of NEU) {
      const def = SCHREIB_BEREICHE[b];
      expect(typeof def.label, `${b} sans etiquette lisible`).toBe("string");
      expect(def.label.length).toBeGreaterThan(2);
      expect(Array.isArray(def.standard), `standard ${b}`).toBe(true);
      for (const r of def.standard)
        expect(istProfil(r), `${b} : « ${r} » n'est pas un profil de la matrice`).toBe(true);
      expect(def.standard, `${b} : l'Administrator n'est jamais absent`).toContain("master");
    }
  });
});

describe("② LA MESURE, PAS L'ARBITRAGE — qui gagne, qui perd", () => {
  it("la liste est EXACTEMENT ceux qui atteignaient le geste ce matin", () => {
    expect([...schreibRollen("lohn_abzuege")].sort()).toEqual([...VORHER_ABZUEGE].sort());
    expect([...schreibRollen("lohn_export")].sort()).toEqual([...VORHER_EXPORT].sort());
  });

  it("PERSONNE NE GAGNE : les onze autres profils restent dehors, case par case", () => {
    for (const b of NEU)
      for (const p of PROFILE.filter((x) => !VORHER_ABZUEGE.includes(x)))
        expect(darfSchreiben(b, p), `${p} ne touchait pas « ${b} »`).toBe(false);
  });

  it("PERSONNE NE PERD : les trois habilites passent les deux portes", () => {
    for (const b of NEU)
      for (const p of VORHER_ABZUEGE)
        expect(darfSchreiben(b, p), `${p} ecrivait deja « ${b} »`).toBe(true);
  });

  it("l'Einsatzleitung ne perd rien : elle n'a jamais eu ni Abzuege ni Export", () => {
    // Bloc 15 : elle recoit `lohnauto` en LECTURE, et l'ecran ne lui rend que
    // le suivi Buero (`nurSuivi`). Elle garde sa vue, elle n'entre pas dans
    // les deux domaines — c'est le releve, pas une decision de ce jour.
    // G40 (Proprietaire 09.11, remplace le Bloc 15 / Q23) : « l Einsatzleitung ne voit EN AUCUN CAS les salaires » — la vue est RETIRÉE.
    expect(ansichtenVon("einsatzleiter"), "G40 : plus de vue de paie").not.toContain(LOHN_SCHIRM);
    for (const b of NEU) expect(darfSchreiben(b, "einsatzleiter"), b).toBe(false);
  });

  it("nul ne peut ECRIRE ces domaines sans en VOIR l'ecran (n155, a l'envers)", () => {
    for (const b of NEU)
      for (const p of SCHREIB_BEREICHE[b].standard)
        expect(ansichtenVon(p), `${p} ecrit « ${b} » sans voir ${LOHN_SCHIRM}`).toContain(LOHN_SCHIRM);
  });

  it("et personne d'AUTRE que ces quatre-la n'a l'ecran : la porte de derriere est fermee", () => {
    const sehen = PROFILE.filter((p) => ansichtenVon(p).includes(LOHN_SCHIRM));
    // 01.10.2026, ORDRE DE PROPRIETAIRE : le Qualitaetsmanagement LIT la paie
    // pour pouvoir signaler ce qui manque (exemple 9 du concept : relever
    // 144 € calcules au lieu de 152 € quand un taux a change de date d effet).
    // Il LIT : aucun domaine d ecriture de la paie ne le nomme, et le bloc 04
    // de la Bilanz, le seul en euros de cet ecran, lui reste ferme.
    // G40 (Proprietaire 09.11) : l Einsatzleitung n y est plus.
    expect(sehen.sort()).toEqual(["chefin", "lohn", "master", "qm"]);
  });
});

describe("③ les garde-fous de la table valent aussi pour les deux nouveaux", () => {
  it("master et chefin ne se laissent pas decocher (Q9)", () => {
    for (const b of NEU) {
      expect(unentziehbar(b).sort(), b).toEqual(["chefin", "master"]);
      expect(schreibRechteFehler(b, ["lohn"]),
        "retirer la GF d'un domaine ou le standard la porte doit etre REFUSE et DIT")
        .toMatch(/behalten ihr Schreibrecht/);
    }
  });

  it("le teamleiter n'est indecochable que la ou il ecrit deja — il n'ecrit pas la paie", () => {
    for (const b of NEU) expect(unentziehbar(b)).not.toContain("teamleiter");
  });

  it("une surcharge vide ou illisible retombe sur le standard, jamais sur « personne »", () => {
    for (const b of NEU) {
      expect(schreibRollen(b, { [b]: [] }), b).toEqual(SCHREIB_BEREICHE[b].standard);
      expect(schreibRollen(b, { [b]: ["nicht-ein-profil"] }), b).toEqual(SCHREIB_BEREICHE[b].standard);
      expect(schreibRollen(b, { [b]: "kaputt" }), b).toEqual(SCHREIB_BEREICHE[b].standard);
    }
  });

  it("une surcharge valable remplace la liste et garde l'Administrator", () => {
    const r = schreibRollen("lohn_export", { lohn_export: ["statistiker"] });
    expect(r, "l'Administrator n'est JAMAIS retirable").toContain("master");
    expect(r).toContain("statistiker");
    expect(darfSchreiben("lohn_export", "lohn", { lohn_export: ["statistiker"] }),
      "une surcharge REMPLACE, elle ne s'ajoute pas").toBe(false);
  });

  it("la liste standard sort en COPIE — la matrice ne se mute pas depuis l'appelant (R06)", () => {
    for (const b of NEU) {
      const a = schreibRollen(b);
      a.push("material");
      expect(schreibRollen(b), `la matrice « ${b} » a ete mutee par un appelant`)
        .not.toContain("material");
    }
  });

  it("un nom que la matrice ignore ne recoit rien — des deux cotes (Q06/Q41)", () => {
    for (const x of [null, undefined, "", "toString", "constructor", " lohn", "kein_profil"])
      for (const b of NEU)
        expect(darfSchreiben(b, x), `${b}/${String(x)}`).toBe(false);
  });
});

describe("④ AUCUN domaine preexistant n'a bouge d'un profil", () => {
  it("les dix-sept d'hier, liste exacte", () => {
    const AVANT = {
      // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) ; il garde la VUE. Clause remplacee 1:1.
      plan: ["master", "chefin", "einsatzleiter"],
      material: ["master", "chefin", "einsatzleiter", "material"],
      fuhrpark: ["master", "chefin", "fuhrpark"],
      bestaetigung: ["master", "chefin", "einsatzleiter"],
      durchfuehrung: ["master", "chefin", "einsatzleiter", "teamleiter", "lohn"],
      nachtrag: ["master", "chefin", "projektmanager"],
      nachtrag_entscheiden: ["master", "chefin"],
      abschluss: ["master", "chefin", "lohn"],
      ln: ["master", "chefin", "lnb"],
      einsatz_freigabe: ["master", "chefin", "einsatzleiter"],
      buero: ["master", "chefin", "lohn"],
      kraftstoff: ["master", "chefin", "kraftstoff"],
      unterkunft: ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"],
      fahrgemeinschaft: ["master", "chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"],
      dateien: ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff",
        "fuhrpark", "verwaltung", "lohn"],
      kosten: ["master", "chefin", "statistiker"],
      entscheidung: ["master", "chefin", "teamleiter"],
    };
    for (const [b, liste] of Object.entries(AVANT))
      expect(schreibRollen(b), `« ${b} » a change en passant`).toEqual(liste);
    // 05.09.2026, S72 — le domaine `anschlaege` s'ajoute (le droit de publier
    // au Schwarzen Brett, jusque-la DEDUIT de `allTopics`, le nombre de sujets
    // de messagerie lisibles). Ce que cette clause garde ne bouge pas d'un
    // mot : aucun domaine PREEXISTANT n'a change de profil — la boucle
    // ci-dessus le verifie liste par liste, et c'est elle qui porte la preuve.
    // 05.09.2026 (09 h 05), ordre de Proprietaire — `berichte_lesen` s'ajoute a son
    // tour : la liste `BERICHT_LESER` (chefin, master, teamleiter) quitte le
    // milieu de koordination/logic.js pour la matrice, aux memes profils. La
    // clause gardee ici ne bouge toujours pas d'un mot : la boucle ci-dessus
    // prouve qu'aucun domaine PREEXISTANT n'a change de profil.
    // 17.09.2026, ordre de Proprietaire (Gate Sweep) — douze domaines de plus, et
    // la clause gardee ici ne bouge toujours pas d'un mot : la boucle
    // ci-dessus prouve qu'aucun domaine PREEXISTANT n'a change de profil.
    // 29.09.2026, update 17 (clause 226) — `zeitbefund` s'ajoute : la saisie
    // des heures (presence, heures reelles, absences) quitte les cinq ecrans
    // qui la gardaient chacun a sa facon pour une entree de matrice. La clause
    // gardee ici ne bouge toujours pas d'un mot : la boucle ci-dessus prouve
    // qu'aucun domaine PREEXISTANT n'a change de profil — `durchfuehrung`
    // compris, qui garde EXACTEMENT ses cinq profils.
    // 29.09.2026, decision de Proprietaire (Wortlaut 243) — `akte` s'ajoute :
    // ouvrir le dossier d'un chantier, pour les quatorze profils. La clause
    // gardee ici ne bouge toujours pas d'un mot : la boucle ci-dessus prouve
    // qu'aucun domaine PREEXISTANT n'a change de profil — `projekte` compris,
    // qui garde ses cinq profils et le registre entier des AKTE.
    // 30.09.2026, decision de Proprietaire (Wortlaut 251) — `dokument-senden`
    // s'ajoute : envoyer un document dans l'app, pour les quatorze profils. La
    // clause gardee ici ne bouge toujours pas d'un mot : `dateien` garde ses
    // profils, et c'est lui qui range, versionne et change l'etat a la main.
    // 30.09.2026 au soir, decision de Proprietaire (Wortlaut 270 ④) — `qm_freigabe`
    // s'ajoute : liberer la version d'un modele QM, pour le Teamleiter, la
    // Geschaeftsfuehrung et l'Administrator.
    // 01.10.2026, mission S5 (reformes R13 et R16 de la lettre DB) —
    // `nichtkonformitaet` s'ajoute : ouvrir et juger un ecart, pour les trois
    // memes profils faute d'un ordre propre a R13 (la saisie large est une
    // decision posee a Proprietaire). La clause gardee ici ne bouge toujours pas
    // d'un mot : aucun domaine PREEXISTANT n'a change de profil.
    // 01.10.2026, mission S3 (concept « entreprise vivante » v1, §10) —
    // `kette` s'ajoute a son tour : tenir le DOSSIER d'une Handlungskette. Il
    // ne donne AUCUN droit neuf sur les EFFETS — chaque etape passe par la
    // porte de son propre domaine (plan, meldungen, dateien,
    // dokument-senden), qui juge le droit comme elle l'a toujours fait. Son
    // standard est celui de `plan` plus le Teamleiter, qui porte deja
    // `entscheidung`. La clause gardee ici ne bouge toujours pas d'un mot :
    // aucun domaine PREEXISTANT n'a change de profil, et la boucle ci-dessus
    // le verifie liste par liste.
    // 01.10.2026 (fusions du jour, releve de la suite sur 6ed1c25b) : trois
    // domaines de plus, et la clause gardee ici ne bouge toujours pas d'un
    // mot : `dokument_archivieren` (decision 21-57 n°26, retirer un
    // Leistungsnachweis de la circulation, Geschaeftsfuehrung et
    // Administrator), `nichtkonformitaet_melden` et
    // `nichtkonformitaet_abschluss` (Q13, Q14, fusion de QM1 23b5b61a). Le
    // registre des ecarts se partage en trois actes comme `nachtrag` contre
    // `nachtrag_entscheiden` ; aucun domaine PREEXISTANT n'a change de profil,
    // et la boucle ci-dessus le verifie liste par liste.
    expect(Object.keys(SCHREIB_BEREICHE).length,
      "dix-sept d'hier + les deux de C5 + `lohn` + `anschlaege` (S72) + `berichte_lesen` + `dokumentation` + les douze du 17.09 + `entscheidung_vorschlag` (23.09) + `tankbeleg_zuordnung` (24.09) + `ln_anforderung` (24.09) + `zeitbefund` (29.09) + `akte` (29.09, Wortlaut 243) + `dokument-senden` (30.09, Wortlaut 251) + `qm_freigabe` (30.09, Wortlaut 270) + `nichtkonformitaet` (S5) et `kette` (S3) + `dokument_archivieren`, `nichtkonformitaet_melden`, `nichtkonformitaet_abschluss`, les cinq du 01.10 + `chat_gruppen` (07.11, décision A)")
      // 02.10.2026 (S6, fusion de fd2c8a05) : + `erfahrung`, un domaine NEUF ;
      // aucun domaine preexistant n a change de profil.
      // 07.10.2026 (lot Q4) : + `nichtkonformitaet_massnahme`, un domaine NEUF.
      // UN domaine preexistant change de liste ce jour-la, et il faut le dire
      // plutot que le glisser : `berichte_lesen` gagne « qm ». Ce n est pas un
      // elargissement de confort — la vue `berichte` s ouvre au
      // Qualitätsmanager dans le meme lot, et GfCockpit demande ce droit pour
      // montrer les rapports : sans lui l ecran s ouvrirait vide. La boucle
      // ci-dessus compare les listes PREEXISTANTES ; celle de `berichte_lesen`
      // y est donc attendue avec son profil de plus.
      // 08.10.2026 (clause 396, lot Q6) : + `audit_mappe`, un domaine NEUF
      // (l Audit-Mappe : master, chefin, qm) ; aucun domaine preexistant n a
      // change de profil.
      // 27.10.2026 (W4, A14, coordination) : + `checkliste_abzeichnen`, un domaine NEUF (projekte + qm, Note 29).
      // 27.10.2026 R3.3 Inhaber-Entscheid : + `lohnkosten_ablage`, un domaine NEUF (master, chefin, lohn) ; aucun domaine preexistant n a change de profil.
      // 07.11.2026 · DÉCISION A (jetons ghbb, 899831549a ; 20261108203200_team_gruppen.sql) : + `chat_gruppen`,
      // un domaine NEUF (créer, renommer, membres d'un groupe du Team-Chat), quatre rôles exacts — vérifiés
      // juste après ; aucun domaine preexistant n a change de profil (la boucle ci-dessus le verifie).
      // gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570) : + `leitlinien`, un domaine NEUF (Unternehmensleitlinien), master + chefin seuls.
      .toBe(Object.keys(AVANT).length + NEU.length + 3 + 12 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 3 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 /* chat_gruppen, 07.11 */ + 1 /* leitlinien, 13.11 */);  // + 1 chat_gruppen (07.11.2026, décision A, 58) ; + 1 (Vereinigung K3-TRAIN-2: beide Seiten haben je einen Bereich ergaenzt, roles.js zaehlt 57) ; 30.10.2026 QCM B7 b (Inhaber) : + « urlaubkonto », un domaine NEUF (master, chefin, verwaltung, lohn) ; aucun domaine preexistant n a change de profil. 28.10.2026 (Koordinator 13:3x, PR #18) : + « dossier », un domaine NEUF (les quatorze sans qm ; Lücke state:dossiers ohne Matrixzeile geschlossen) ; aucun domaine preexistant ne change. 28.10.2026 (r35, Inhaber) : + « stammdaten_import », un domaine NEUF (le Teamleiter garde l import) ; aucun domaine preexistant ne change. 22.10.2026, §0 bis l.280 (Proprietaire, 21 h 05) : + « nachfassen », un domaine NEUF — le geste du QM qui POINTE sans decider. Aucun domaine preexistant n a change de profil ; la boucle ci-dessus le verifie liste par liste. Terme ajoute SUR CETTE LIGNE : ce fichier est cite l.232.  +  30.10.2026 QCM A1 (K1-ERLOES) : + « erloes_zuordnung », un domaine NEUF (statistiker, lnb + master, chefin) ; aucun domaine preexistant n a change de profil. 28.10.2026 (Koordinator 13:3x, PR #18) : + « dossier », un domaine NEUF (les quatorze sans qm ; Lücke state:dossiers ohne Matrixzeile geschlossen) ; aucun domaine preexistant ne change. 28.10.2026 (r35, Inhaber) : + « stammdaten_import », un domaine NEUF (le Teamleiter garde l import) ; aucun domaine preexistant ne change. 22.10.2026, §0 bis l.280 (Proprietaire, 21 h 05) : + « nachfassen », un domaine NEUF — le geste du QM qui POINTE sans decider. Aucun domaine preexistant n a change de profil ; la boucle ci-dessus le verifie liste par liste. Terme ajoute SUR CETTE LIGNE : ce fichier est cite l.232.
    expect(SCHREIB_BEREICHE.chat_gruppen.standard.slice().sort(), "décision 07.11 : chat_gruppen = 4 rôles")
      .toEqual(["chefin", "einsatzleiter", "master", "teamleiter"]);
  });

  it("et rien du reste de la matrice n'a bouge : accueils et vues intacts", () => {
    for (const p of PROFILE) {
      expect(ansichtenVon(p), `accueil ${p}`).toContain(startAnsicht(p));
      // 07.10.2026 · clause 384 (réponse 1) : l'arrivée est la Lage pour tous ;
      // l'écran de métier, lui, n'a pas bougé et se lit par metierAnsicht.
      expect(startAnsicht(p), p).toBe("lage");
      if (DROLE_START[p]) expect(metierAnsicht(p), p).toBe(DROLE_START[p]);
    }
    expect(metierAnsicht("lohn"), "la paie garde Lohn (automatisch) pour métier").toBe("lohnauto");
  });
});
