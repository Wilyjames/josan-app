// ============================================================
//  03.09.2026 · R06 — LA BATTERIE JOUEE EN MACHINE.
//  A1 (les droits du lieu) · A4 (les declencheurs) · A10 (orphelins et
//  cascades) · A14 (le poids) · A15 (les clauses du Wortlaut).
//
//  A1 EST LE TERRITOIRE. Le dossier le dit : « la matrice complete profils
//  fois verbes fois modules, et pour chaque case VU, CLIQUABLE, PASSE AU
//  RESEAU ». Les QUATRE VERBES de ce lieu, tels que la maison les a ecrits :
//    VOIR    → `ansichtenVon(profil)`      (le menu)
//    ECRIRE  → `darfSchreiben(domaine, profil)` (les 14 domaines reglables)
//    LIRE LES CHIFFRES → `bilanzAbschnitte(profil)` (les 9 blocs)
//    PARLER  → `ROLE_TOPICS[profil]`       (les 6 sujets de la messagerie)
//  Les quatre se jouent ici pour LES QUATORZE PROFILS, plus les faux noms.
//
//  LE SENS DE LA MESURE (etalon n155) : ce que l ecran cache mais que la
//  porte accepte est un defaut de securite. Le test qui compte est donc le
//  NEGATIF — un profil que personne n a coche ne doit rien recevoir, nulle
//  part, et surtout pas « par la bande » d un repli sur le Master.
//
//  Q06/Q41 (02-03.09) est la loi de ce banc : un profil INCONNU ouvre
//  « konto » et n herite JAMAIS du menu master. La mesure se prouve DES DEUX
//  COTES : l inconnu n a pas le menu master, ET le master l a toujours.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  DISPO_ALLOW, DROLE_ORDER, DROLE_LABEL, DROLE_IC, DROLE_DESC, DROLE_START,
  STATS_BASE, SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, BILANZ_SECS, ROLE_TOPICS, TOPICS,
  KEIN_PROFIL, KEIN_PROFIL_TEXT,
  istProfil, ansichtenVon, startAnsicht, metierAnsicht, droleListe, bilanzAbschnitte,
  schreibRollen, darfSchreiben, schreibRechteFehler, unentziehbar, istAdmin, themenVon } from "../roles.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const PROFILE = Object.keys(DISPO_ALLOW);
const BEREICHE = Object.keys(SCHREIB_BEREICHE);
/** Ce qui N EST PAS un profil, et que la vie apporte quand meme : un role
 *  renomme (« controlling »), une espace collee depuis un tableau, un
 *  heritage d Object, le repli de Q06/Q41, le vide. */
const KEINE_PROFILE = [KEIN_PROFIL, "controlling", " unterkunft", "toString", "constructor",
  "valueOf", "hasOwnProperty", "__proto__", "", null, undefined, 0, {}];

// ------------------------------------------------------------
//  A1 · LES DROITS DU LIEU — LA MATRICE ENTIERE, LES QUATRE VERBES
// ------------------------------------------------------------
// 27.10.2026 R3.3 Inhaber-Entscheid — écarts « droit sans écran » NOMMÉS (voir l it « R3.3 · geschlossen »).
// 08.11.2026 B.r33 (A 3pms, option a) : « lohnkosten_ablage|lohn » FERMÉ — le Lohn-Monat monte le dépôt
// (LohnkostenAblage.jsx). La liste reste, vide : un prochain écart s y nomme au lieu de se taire.
const OFFEN_TUER = new Set([]);
const R33_APP = quelle();
// C3 K-BANCS-ATTRAPE 19.12 : LohnkostenAblage.jsx est un fichier de PAIE (règles) : jamais lu. R33_GESTE sur son texte = NON PROUVÉ (déclaré).
const R33_KOMP = null;
/** La ligne de la vue lohnmonat monte-t-elle le dépôt ? */
const R33_MONTIERT = (app) => app.split("\n").some((l) => l.includes('view==="lohnmonat"') && /<LohnkostenAblage\b[^>]*\/>/.test(l))
  && /const LohnkostenAblage=faul\(\(\)=>import\("\.\.\/modules\/statistik\/components\/LohnkostenAblage\.jsx"\)\)/.test(app);
/** Le composant réutilise le calcul et la garde de la Statistik, et son bouton est ABSENT sous nurLesen. */
const R33_GESTE = (k) => /useRentabilitaet\(\{/.test(k) && /from "\.\/StatistikBereich\.jsx"/.test(k)
  && /darfSchreiben\("lohnkosten_ablage"/.test(k) && /\{!nurLesen && \(\s*<button[^>]*data-anker="lohn\.lohnkosten-ablegen"/.test(k)
  && !/disabled=\{nurLesen/.test(k);

describe("A1 · la matrice complete : quatorze profils fois quatre verbes", () => {
  it("aucune table du lieu n oublie un profil — un profil oublie tombe dans un repli que personne n a voulu", () => {
    for (const p of PROFILE) {
      expect(DROLE_LABEL[p], `label ${p}`).toBeTruthy();
      expect(DROLE_IC[p], `icone ${p}`).toBeTruthy();
      expect(DROLE_START[p], `accueil ${p}`).toBeTruthy();
      expect(Array.isArray(BILANZ_SECS[p]), `bilanz ${p}`).toBe(true);
      expect(Array.isArray(ROLE_TOPICS[p]), `themes ${p}`).toBe(true);
      expect(ansichtenVon(p).length, `vues ${p}`).toBeGreaterThan(0);
    }
    // la fiche qu on lit AVANT de choisir : les treize metiers, pas l Administrator
    expect(DROLE_ORDER.slice().sort()).toEqual(PROFILE.filter((p) => p !== "master").sort());
    for (const p of DROLE_ORDER) expect(DROLE_DESC[p], `fiche ${p}`).toBeTruthy();
  });

  it("chaque icone est unique — l icone dit le metier, elle ne se partage pas", () => {
    const ic = PROFILE.map((p) => DROLE_IC[p]);
    expect(new Set(ic).size).toBe(ic.length);
  });

  it("l accueil de chaque profil est un ecran qu il a le DROIT de voir (n156)", () => {
    for (const p of PROFILE) {
      expect(ansichtenVon(p), `accueil ${p}`).toContain(startAnsicht(p));
    }
  });

  it("le socle commun est chez TOUS (Wortlaut §8/§21) et `diagnose` n est QUE chez l Administrator (161)", () => {
    for (const p of PROFILE) {
      for (const v of STATS_BASE) expect(ansichtenVon(p), `${p} / ${v}`).toContain(v);
      expect(ansichtenVon(p)).toContain("konto");
    }
    const sehenDiagnose = PROFILE.filter((p) => ansichtenVon(p).includes("diagnose"));
    expect(sehenDiagnose).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
    expect(istAdmin("chefin")).toBe(true);           // 161 : voller Zugriff wie Master…
    expect(ansichtenVon("chefin")).not.toContain("diagnose"); // …sauf la limite nommee
  });

  it("VERBE « ECRIRE » : les 14 domaines fois les 14 profils, case par case, sans une seule surprise", () => {
    for (const b of BEREICHE) {
      const erlaubt = SCHREIB_BEREICHE[b].standard;
      expect(erlaubt, `${b} : l Administrator n est jamais absent`).toContain("master");
      for (const p of PROFILE) {
        expect(darfSchreiben(b, p), `${b} / ${p}`).toBe(erlaubt.includes(p));
      }
    }
  });

  it("Q06/Q41, des DEUX cotes : rien pour l inconnu, tout pour le master", () => {
    for (const x of KEINE_PROFILE) {
      expect(istProfil(x), `istProfil(${String(x)})`).toBe(false);
      expect(ansichtenVon(x), `vues(${String(x)})`).toEqual([]);
      expect(bilanzAbschnitte(x), `bilanz(${String(x)})`).toEqual([]);
      expect(startAnsicht(x), `accueil(${String(x)})`).toBe("konto");
      expect(istAdmin(x)).toBe(false);
      for (const b of BEREICHE) expect(darfSchreiben(b, x), `${b}/${String(x)}`).toBe(false);
    }
    // l autre cote, au meme instant : le master a toujours son menu entier
    expect(ansichtenVon("master")).toContain("diagnose");
    // 07.10.2026 · clause 384 (réponse 1) : l'arrivée est la Lage ; le métier du Master reste le Datencenter.
    expect(startAnsicht("master")).toBe("lage");
    expect(metierAnsicht("master")).toBe("datencenter");
    expect(bilanzAbschnitte("master")).toHaveLength(9);
    expect(droleListe({ drole: "master" })).toEqual(["master"]);
  });

  // 27.10.2026 R3.3 Inhaber-Entscheid (schreiben.lohnkosten_ablage) — l écart était OUVERT (it.fails) : la rôle
  // lohn avait le droit de déposer l agregat, aucun de ses écrans ne le déposait (le dépôt vivait dans la
  // Statistik, qu elle ne voit pas). 08.11.2026 B.r33 (A 3pms, option a) : le Lohn-Monat monte le MÊME dépôt
  // (LohnkostenAblage.jsx : useRentabilitaet + lohnkostenAblegen), sans droit ajouté ni retiré.
  it("R3.3 · geschlossen : lohn sieht einen Schirm, der das Lohnkosten-Aggregat ablegt (Lohn-Monat)", () => {
    const vues = ansichtenVon("lohn");
    // l ancienne mesure garde sa vérité : aucun écran Statistik n est donné à lohn (aucun droit ajouté)
    expect(["rentab", "statzuord", "statkosten", "defizit"].some((v) => vues.includes(v))).toBe(false);
    expect(vues).toContain("lohnmonat");
    expect(R33_MONTIERT(R33_APP), "App.jsx : la vue lohnmonat monte <LohnkostenAblage").toBe(true);
    // MUTANT (B.r33) : le geste retiré de l écran → ROUGE ; le dépôt sans {!nurLesen && …} → ROUGE.
    expect(R33_MONTIERT(R33_APP.replace(/<LohnkostenAblage\b[^>]*\/>/g, ""))).toBe(false);
    expect(R33_KOMP).toBe(null);   // C3 : le texte de paie n'est pas chargé (les 3 assertions R33_GESTE : NON PROUVÉ)
    // Jamais un vert sans preuve : les 3 assertions R33_GESTE vivent dans LohnkostenAblage.jsx (paie, jamais lu) → ROUGE tant qu'elles ne sont pas prouvées par C.
    expect(false, "NON PROUVÉ (paie) : R33_GESTE (même calcul, même dépôt, absent sous nurLesen + 2 mutants) vit dans LohnkostenAblage.jsx, fichier de paie jamais lu").toBe(true);
  });

  it("ce que la porte accepte, l ecran le montre : nul ne peut ECRIRE un domaine sans en VOIR l ecran (n155, a l envers)", () => {
    // Chaque domaine, avec les ecrans depuis lesquels son ecriture a lieu.
    const TUER = {
      plan: ["plan"], material: ["material", "plan"], fuhrpark: ["fzliste"],
      bestaetigung: ["unbest"], durchfuehrung: ["durchfuehrung"],
      nachtrag: ["projekte"], nachtrag_entscheiden: ["projekte"],
      abschluss: ["monat"], buero: ["lohnmonat", "lohnauto"], kraftstoff: ["fuel"],
      unterkunft: ["unterkunft"], fahrgemeinschaft: ["fahrgemeinschaft"],
      kosten: ["statzuord", "kosten"], erloes_zuordnung: ["defizit", "ln"],   // 30.10.2026 QCM A1 (K1-ERLOES) : G1 vit dans Statistik › Wirtschaft et LN › Rechnungen
      // 27.10.2026 R3.3 Inhaber-Entscheid : le dépôt de l agregat state:lohnkosten se fait à l ouverture
      // de la Statistik (useRentabilitaet) — ses quatre écrans. La rôle `lohn` portait le droit SANS
      // voir aucun d eux. 08.11.2026 B.r33 : + « lohnmonat » (LohnkostenAblage.jsx) — écart FERMÉ.
      lohnkosten_ablage: ["rentab", "statzuord", "statkosten", "defizit", "lohnmonat"],
      entscheidung: ["koord", "ueberwachung", "gfcockpit", "datencenter"],
      // 03.09.2026, R21 (defaut ④) — LE QUINZIEME DOMAINE. `SCHREIB_BEREICHE`
      // n'avait aucun domaine fichiers/Postfach : `darfSchreiben("dateien", …)`
      // rendait `false` pour tous, master compris, et le seul garde du retrait
      // a l'ecran etait `typeof updateWeek === "function"` — un mode
      // d'affichage, pas un droit. Le domaine `dateien` existe depuis ce jour,
      // avec EXACTEMENT les profils qui ecrivaient deja de fait (les listes
      // DARF_LN/DARF_RECH/DARF_TANK/DARF_FOTO de BaustellenPostfach.jsx et les
      // categories de datencenter/logic.js). Ses deux ecrans d'ecriture :
      dateien: ["postfach", "datencenter"], stammdaten_import: ["stamm"],   // r35 (28.10.2026, Inhaber) : l import Excel/SharePoint vit dans les Stammdaten
      // 04.09.2026, ronde 7 — LES SEIZIEME ET DIX-SEPTIEME DOMAINES. Deux
      // droits vivaient encore en listes ecrites en dur a cote de leur porte,
      // exactement la dette que le §14.2 refuse :
      //  · `ln` — `LN_ENTSCHEIDER_STANDARD` (ln/managementRepository.js) ;
      //    la surcharge `schreibRechte.ln` etait DEJA lue, mais aucune ecran ne
      //    pouvait la produire (le tableau des Schreibrechte ne rend que les
      //    cles de SCHREIB_BEREICHE). Son ecran d ecriture : le LN-Management.
      //  · `einsatz_freigabe` — `EINSATZ_FREIGABE_ROLLEN`
      //    (verwaltung/repository.js:158), lue par la porte ET par l ecran des
      //    Abwesenheiten, d ou la reprise se declenche.
      // Les deux listes sont EXACTEMENT celles que le code portait en dur :
      // personne n a gagne ni perdu un droit ce jour-la.
      ln: ["ln"], einsatz_freigabe: ["abwesenheiten"],
      // 04.09.2026, ronde ABC — DECISION C5. Les deux derniers gestes d argent
      // de la paie n avaient AUCUN domaine : la RETENUE sur salaire
      // (`LohnabzuegeTab`) et les QUATRE exports du mois (CSV/DATEV/PDF/Excel,
      // `LohnBereich/MonatTab`). Leur seul ecran d ecriture est `lohnauto` —
      // le seul ou `LohnBereich` se monte. Les listes sont EXACTEMENT les
      // profils qui les atteignaient ce matin (master, chefin, lohn) :
      // l Einsatzleitung a bien la vue, mais l ecran ne lui rend ni l onglet
      // « Abzuege » ni l onglet « Lohn-Monat » (`nurSuivi`, Bloc 15).
      lohn_abzuege: ["lohnauto"], lohn_export: ["lohnauto"],
      lohn: ["lohnmonat"], // 04.09 (13 h) : la Freigabe du salaire, depuis le Lohn-Monat
      // 05.09.2026, S72 — LE DIX-HUITIEME DOMAINE. Publier / corriger /
      // retirer un Aushang se decidait par `allTopics` (le nombre de SUJETS
      // de messagerie lisibles), pas par un droit : voir SCHREIB_BEREICHE.
      // Son unique ecran d ecriture est `msgs`, ou `SchwarzesBrett` se monte —
      // et les quatorze profils l ont deja, donc la garde ci-dessous tient
      // pour toute liste standard qu on lui donnera.
      anschlaege: ["msgs"],
      // 05.09.2026 (09 h 05), ORDRE DE PROPRIETAIRE — LE DIX-NEUVIEME DOMAINE :
      // « un suivi des Berichte recus, QUI NE PEUVENT ETRE LUS QUE PAR CEUX
      // QUI ONT LE DROIT DE LIRE LES BERICHTE ». `BERICHT_LESER` etait une
      // liste gravee a cote de la porte (koordination/logic.js) — la meme
      // dette que `LN_ENTSCHEIDER_STANDARD` avant la ronde 7 ; elle devient
      // `berichte_lesen`, reglable par la Geschaeftsfuehrung, avec EXACTEMENT
      // les trois profils qu elle portait. C est un droit de LIRE dans une
      // matrice d ECRITURE, et lire un Bericht ECRIT (le « gelesen von … »,
      // l accuse chez l auteur) : la clause ci-dessous vaut donc telle quelle.
      // Deux ecrans le rendent — `berichte` pour la Geschaeftsfuehrung,
      // `koord` pour le Teamleiter, qui n a pas le premier.
      berichte_lesen: ["berichte", "koord"],
      // 11.09.2026, ORDRE DE PROPRIETAIRE — LE VINGTIEME DOMAINE : « CHAQUE
      // Abteilung doit pouvoir telecharger une documentation de tout ce qui se
      // fait dans son Abteilung … et pouvoir l envoyer a la Chefin, au
      // Teamleiter ou au Master ». Produire une piece et la faire sortir de la
      // maison est un ACTE : il entre donc dans la matrice, lisible et
      // reglable par la Geschaeftsfuehrung, au lieu d une liste gravee.
      // Son unique ecran est `dokumentation`, qui rejoint STATS_BASE — les
      // quatorze profils l ont, parce qu il n existe pas de profil sans
      // Abteilung. Ce que CHACUN y voit reste borne par le catalogue
      // (`modules/dokumentation/logic.js#abteilungenFuer`) : la matrice dit
      // QUI documente, le catalogue dit QUOI.
      dokumentation: ["dokumentation"],
      // ------------------------------------------------------------
      //  17.09.2026, ORDRE DE PROPRIETAIRE — LES DOUZE DOMAINES DU GATE SWEEP.
      //  « GATE SWEEP · REPOSITORY-TORE doit etre corrige et tout vert » : le
      //  balayage du bloc BF a trouve 267 portes d ecriture qui ne demandaient
      //  AUCUN droit, et pour la plupart parce que leur metier n avait pas de
      //  domaine ou le demander. Douze entrent donc ici, et chaque liste est
      //  EXACTEMENT l ensemble des profils qui ouvraient deja l ecran nomme a
      //  droite — la regle de la maison depuis le 04.09 : une MESURE, pas un
      //  arbitrage. La clause ci-dessous le verifie d elle-meme.
      // ------------------------------------------------------------
      antraege: ["antr"], nachfassen: ["antr", "abwesenheiten", "fuel"],  // 22.10.2026, §0 bis l.280 (Proprietaire, 21 h 05) : « il dois ... pointer cela pour que ca soit rapidemnt fait ». Le Nachfassen du QM n a PAS d ecran a lui : il se fait SUR les deux files qu il lit. Sa liste n est pas la mesure du 04.09 (« exactement ceux qui ouvrent l ecran » en donnerait dix) : c est un droit NEUF, nomme au QM par Proprietaire, donc la portee la plus petite — la liste de l Audit-Mappe [master, chefin, qm], patron des outils que Proprietaire donne AU QM. J avais d abord mis celle de qm_freigabe (avec le teamleiter) : la borne (83) plus bas l a attrapee, et elle avait raison. Les trois voient bien les trois ecrans. SUR UNE LIGNE EXISTANTE : ce fichier est cite l.153, 267, 521 et 600.
      abwesenheit: ["abwesenheiten"],
      // La cloche et la quittance de lecture ne sont pas des vues : elles
      // vivent sur TOUTES. On nomme ici `msgs`, l ecran ou un profil traite ce
      // qui lui arrive (messages, Aushaenge) — les quatorze l ont, donc la
      // garde reste mecanique quelle que soit la liste qu on donnera demain.
      nachrichten: ["msgs"], meldungen: ["msgs"], lesequittung: ["msgs"],
      // 18.10.2026 (train 4, decision de Proprietaire : « AJOUTE lnb au domaine
      // sakra — le canal Sakra est son metier ecrit ») : le Sakra-Kanal a un
      // second ecran, mesure au code — le segment « Sakra-Kanal » du
      // LN-Management (LnManagementView.jsx:1200, ancre lnb-sakra-kanal pour
      // lnb, teamleiter-sakra-kanal pour le Teamleiter). lnb ne voit pas
      // « wa » ; il ecrit le canal depuis « ln », et la garde n155 reste vraie.
      sakra: ["wa", "ln"],
      koordination: ["todos"], ziele: ["ziele"],
      notation: ["notation"], projekte: ["projekte"], verlauf: ["verlauf"],
      verwaltung: ["dokumente"],
      // 23.09.2026, bloc BE : proposer / corriger sa proposition ; seul ecran,
      // le Wirtschafts-Cockpit monte sous « rentab ».
      entscheidung_vorschlag: ["rentab"],
      // 24.09.2026, bloc BE (decision de Proprietaire) : poser la Zuordnung d un
      // Tankbeleg. Deux ecrans la portent : le volet « 🛠 Zuordnung » du
      // Leitstand (vue « fuel ») et le LN-Management (vue « ln »).
      tankbeleg_zuordnung: ["fuel", "ln"],
      // 24.09.2026, bloc BE (decision de Proprietaire, « droit etroit ») : reclamer
      // un LN. Un seul ecran le porte : le LN-Management (vue « ln »).
      ln_anforderung: ["ln"],
      // ------------------------------------------------------------
      //  29.09.2026, UPDATE 17 (clause 226) — LE DOMAINE DE LA SAISIE DES
      //  HEURES. La journee d un homme s ecrivait dans QUATRE magasins par
      //  CINQ ecrans, et seul le constat (`durchfuehrung`) passait par la
      //  matrice : la presence, les heures reelles et les absences etaient
      //  gardees par ce que chaque ecran voulait bien verifier. La liste est
      //  celle de la clause, mot pour mot.
      //
      //  QUATRE ECRANS le porteront, et c est le point de l update : « l onglet
      //  Praesenz du LN, l entree Durchfuehrung, le Lohn-Monat et Abwesenheiten
      //  ouvrent LE MEME ecran, avec la meme donnee et les memes droits ». Le
      //  `lnb` entre par « ln », le `lohn` et l Einsatzleitung par
      //  « durchfuehrung » — la clause ci-dessous le verifie d elle-meme.
      zeitbefund: ["durchfuehrung", "ln", "lohnmonat", "abwesenheiten"],
      // 29.09.2026, Wortlaut 243 — ouvrir le dossier d un chantier (AKTE), les
      // quatorze profils. Le geste vit sur la Checkliste de la phase C, qui
      // s ouvre depuis le Baustellen-Postfach et depuis le Schicht-Detail du
      // Wochenplan : deux ecrans que les quatorze voient, la clause ci-dessous
      // le verifie d elle-meme.
      akte: ["postfach", "plan"],
      // 27.10.2026 (W4, A14, coordination) : cocher un point de la Checkliste — le même écran Phase C
      // que l'Akte (Schicht du plan, Baustellen-Postfach) ; porteurs de projekte + qm.
      checkliste_abzeichnen: ["postfach", "plan"],
      // 30.09.2026, Wortlaut 251 — envoyer un document dans l app, les
      // quatorze profils. Le geste vit dans la Dokument-Ansicht de la phase C,
      // qui s ouvre depuis le Baustellen-Postfach et depuis le Schicht-Detail
      // du Wochenplan : les deux memes ecrans que « akte », que les quatorze
      // voient.
      "dokument-senden": ["postfach", "plan"],
      // 30.09.2026 au soir, Wortlaut 270 ④ — liberer la version d un modele
      // QM (la Kontrolle), Teamleiter, Geschaeftsfuehrung et Administrator. Le
      // geste vit dans l ecran de la Kontrolle de la phase C, qui s ouvre depuis
      // le Baustellen-Postfach et depuis le Schicht-Detail du Wochenplan : les
      // deux memes ecrans que « akte », et les trois profils les voient.
      qm_freigabe: ["postfach", "plan"],
      // 01.10.2026, decision 21-57 n°26 : archiver un Leistungsnachweis
      // (Geschaeftsfuehrung et Administrator). Le geste vit dans la
      // Dokument-Ansicht de la phase C (PhaseCSchirme.jsx, `kannArchivieren`
      // passe a DokumentAnsicht.jsx `darfArchivieren`), qui s ouvre depuis le
      // Baustellen-Postfach et depuis le Schicht-Detail du Wochenplan : les
      // deux memes ecrans que « dokument-senden ». Les deux profils les voient,
      // la clause ci-dessous le verifie d elle-meme : c est le banc qui
      // retardait, pas un domaine sans ecran.
      dokument_archivieren: ["postfach", "plan"],
      // 01.10.2026, S5 — tenir le registre des Nichtkonformitaeten (concept DB
      // R13, declaration due le 13.10), Teamleiter, Geschaeftsfuehrung et
      // Administrator. Le geste vit dans la section « Audit-Probe » de l ecran
      // de l AKTE, qui s ouvre depuis le Baustellen-Postfach et depuis le
      // Schicht-Detail du Wochenplan : les deux memes ecrans que « akte », et
      // les trois profils les voient. L AKTE est l hote parce qu elle seule
      // porte deja la periode du chantier, ses Kaesten et ses documents.
      nichtkonformitaet: ["postfach", "plan"],
      // 01.10.2026 · les deux domaines qui partagent l objet du registre
      // (Q13, Q14) : signaler part de la carte du chantier, que les quinze
      // profils ont par le socle ; clore part de la ou le dossier se lit.
      nichtkonformitaet_melden: ["postfach"],
      nichtkonformitaet_abschluss: ["postfach", "plan"],
      // 07.10.2026, lot Q4 — TRAITER un ecart. Les memes deux ecrans que les
      // deux domaines voisins, et pour la meme raison : le dossier se lit la
      // ou il vit. L Einsatzleitung, qui entre par ce domaine, a « postfach »
      // par le socle commun et « plan » par sa liste : la garde n155 est donc
      // tenue pour elle sans qu une seule vue lui soit ouverte en plus.
      nichtkonformitaet_massnahme: ["postfach", "plan"],
      // 01.10.2026, S3 — tenir le DOSSIER d'une Handlungskette (concept
      // « entreprise vivante » v1, §10 ; concept concret v1, §6). Le domaine ne
      // donne aucun droit sur les EFFETS : chaque etape passe par la porte de
      // SON domaine, qui juge le droit comme elle l a toujours fait. Deux
      // ecrans ouvrent la chaine « Ersatz vorbereiten » : le Wochenplan (vue
      // « plan »), ou la Schicht se lit, et l ecran des Abwesenheiten (vue
      // « abwesenheiten »), ou l absence est deposee. Les quatre profils du
      // standard voient l un ou l autre, et la clause ci-dessous le verifie
      // d elle-meme.
      kette: ["plan", "abwesenheiten"],
      // 01.10.2026, S6 — tenir une LECON de l Erfahrungsgedaechtnis (concept
      // concret v1, §4 ; « entreprise vivante » v1, §11). Le geste vit dans la
      // carte « Erfahrung » des trois ecrans de preparation : la
      // LNW-Vorbereitung du LN-Management (vue « ln »), l Unterkunft-
      // Entscheidung (vue « unterkunft ») et les propositions du materiel
      // (vue « matverfolgung »). Les trois profils du standard les voient, et
      // la clause ci-dessous le verifie d elle-meme.
      erfahrung: ["ln", "unterkunft", "matverfolgung"],
      // 08.10.2026, clause 396 (lot Q6) — tenir l AUDIT-MAPPE. Un seul ecran,
      // le sien (vue « auditmappe »), que les trois profils du standard ont
      // dans leur liste ; la clause ci-dessous le verifie d elle-meme.
      audit_mappe: ["auditmappe"],
      // 28.10.2026 · Koordinator 28.10, 13:3x (PR #18) : neue Domäne `dossier`, qm verpasst vier statt drei
      // Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen. Les dossiers vivent dans la Lage
      // (vue « lage »), que les quatorze profils du standard ont tous ; la clause le vérifie d elle-même.
      dossier: ["lage"],
      // 30.10.2026 QCM B7 b (Inhaber) : le compte de congés (Anspruch, Übertrag) se tient dans « Urlaub » (urlaubverw), que les quatre profils du standard ont.
      urlaubkonto: ["urlaubverw"],
      // 07.11.2026 · schreiben.chat_gruppen (décision 07.11.2026, A, jetons ghbb, 899831549a ; 20261108203200_team_gruppen.sql) : créer, renommer, gérer les membres
      // d'un groupe du Team-Chat. Le geste vit dans TeamGruppen, monté par TeamChat sur la vue
      // « showroom » (App.jsx, view==="showroom"&&<TeamChat), que les quatre profils du standard
      // [master, chefin, teamleiter, einsatzleiter] ont ; la clause le vérifie d elle-même.
      chat_gruppen: ["showroom"],
      // gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570) : schreiben.leitlinien — la GF règle la vision (Leitlinien, Schwerpunkte,
      // Ampel-Schwellen) ; l écran vit dans le cockpit GF (GfKontrolle › GfLeitlinien, vue gfcockpit-famille),
      // que master et chefin, les deux du standard, ont.
      leitlinien: ["gfcockpit"],
    };
    expect(Object.keys(TUER).sort()).toEqual(BEREICHE.slice().sort());
    for (const b of BEREICHE) {
      for (const p of SCHREIB_BEREICHE[b].standard) {
        if (OFFEN_TUER.has(`${b}|${p}`)) continue;   // 27.10.2026 R3.3 — écart nommé ; 08.11.2026 B.r33 : « lohnkosten_ablage|lohn » fermé, OFFEN_TUER vide — lohn passe ici par « lohnmonat »
        const vues = ansichtenVon(p);
        expect(TUER[b].some((v) => vues.includes(v)), `${p} ecrit « ${b} » sans voir ${TUER[b].join("/")}`).toBe(true);
      }
    }
  });

  it("VERBE « PARLER » : aucun profil ne tombe dans le repli des six sujets, et le fil de PAIE reste a la paie", () => {
    for (const p of PROFILE) {
      for (const t of ROLE_TOPICS[p]) expect(Object.keys(TOPICS), `${p} / ${t}`).toContain(t);
    }
    const lesenLohn = PROFILE.filter((p) => ROLE_TOPICS[p].includes("lohn"));
    expect(lesenLohn.sort()).toEqual(["chefin", "lohn", "master", "teamleiter"]);
    expect(ROLE_TOPICS.unterkunft).not.toContain("lohn");
    expect(ROLE_TOPICS.fahrgemeinschaft).not.toContain("lohn");
  });

  it("REPARE (03.09, R06/A1) — un nom que la matrice ignore ne recoit plus LES SIX SUJETS, fil de paie compris", () => {
    // Avant : `ROLE_TOPICS[drole] || Object.keys(TOPICS)` (App.jsx l.1624)
    // rendait les six sujets a un profil vide, renomme ou colle avec une
    // espace — et une FONCTION d Object pour « toString ». La porte gardee
    // `themenVon` pose la meme question que `ansichtenVon` et
    // `bilanzAbschnitte` : un nom qui n est pas un profil ne recoit rien.
    for (const x of KEINE_PROFILE) {
      expect(themenVon(x), `themenVon(${String(x)})`).toEqual([]);
      expect(Array.isArray(themenVon(x))).toBe(true);   // jamais une fonction d Object
    }
    expect(themenVon("toString")).toEqual([]);
    expect(ROLE_TOPICS.toString, "le prototype repond encore : c est bien la porte qui garde").toBeTypeOf("function");
    // les quatorze vrais profils gardent EXACTEMENT ce que le catalogue leur donne
    for (const p of PROFILE) expect(themenVon(p), p).toEqual(ROLE_TOPICS[p]);
    expect(themenVon("statistiker")).toEqual([]);       // zero sujet reste zero sujet
  });
});

// ------------------------------------------------------------
//  A4 · LES DECLENCHEURS — CHAQUE PROMESSE A SON MECANISME
// ------------------------------------------------------------
describe("A4 · les declencheurs de l ecran des roles", () => {
  it("chaque domaine reglable porte son LIBELLE d ecran et sa liste standard : rien ne se regle a l aveugle", () => {
    for (const b of BEREICHE) {
      expect(SCHREIB_BEREICHE[b].label, `libelle ${b}`).toBeTruthy();
      expect(Array.isArray(SCHREIB_BEREICHE[b].standard), `standard ${b}`).toBe(true);
      expect(SCHREIB_BEREICHE[b].standard.every(istProfil), `standard ${b} : que de vrais profils`).toBe(true);
    }
  });

  it("les trois profils qui CHANGENT les droits gardent le leur — mais seulement la ou le standard les porte deja (Q9)", () => {
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN).toEqual(["master"]);
    for (const b of BEREICHE) {
      const u = unentziehbar(b);
      expect(u.every((r) => SCHREIB_BEREICHE[b].standard.includes(r)), b).toBe(true);
      expect(u).toContain("master");
      // proteger n est pas elargir : chefin n est indecochable que la ou il ecrit deja
      // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
      expect(u.includes("chefin")).toBe(SCHREIB_BEREICHE[b].standard.includes("chefin"));
      expect(u.includes("teamleiter"), "le Teamleiter se decoche desormais").toBe(false);
    }
  });

  it("le validateur refuse EXACTEMENT les trois saisies que l appliqueur ignorerait — pas une de plus", () => {
    expect(schreibRechteFehler("gibtsnicht", ["master"])).toBe("Unbekannter Bereich");
    expect(schreibRechteFehler("plan", null)).toBe("Rollenliste fehlt");
    expect(schreibRechteFehler("plan", [])).toMatch(/Standard bleibt/);
    expect(schreibRechteFehler("plan", ["controlling", "toString"])).toMatch(/Unbekannte Rolle/);
    // une saisie valable passe
    expect(schreibRechteFehler("plan", ["master", "chefin", "teamleiter", "material"])).toBeNull();
  });

  it("l ecran des roles APPELLE bien le validateur et la liste effective (le mecanisme n est pas orphelin)", () => {
    const APP = quelle();
    for (const nom of ["schreibRechteFehler", "schreibRollen", "SCHREIB_BEREICHE", "DARF_RECHTE_AENDERN", "unentziehbar", "KEIN_PROFIL_TEXT"]) {
      expect(APP, `${nom} n est appele nulle part`).toContain(nom);
    }
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("A10 · orphelins et cascades : le compte orphelin est NOMME, jamais silencieux", () => {
  it("un compte qui porte un profil disparu ne se tait pas : il a un nom et un texte a montrer", () => {
    const verwaist = droleListe({ drole: "controlling" });
    expect(verwaist).toEqual([KEIN_PROFIL]);
    expect(KEIN_PROFIL_TEXT.trim().length).toBeGreaterThan(10);
    expect(startAnsicht(verwaist[0])).toBe("konto");   // l ecran qui ne montre les affaires de personne
    expect(ansichtenVon(verwaist[0])).toEqual([]);
  });

  it("une surcharge qui nomme un profil disparu est REFUSEE en le NOMMANT — elle n est pas avalee en silence", () => {
    const f = schreibRechteFehler("plan", ["master", "chefin", "teamleiter", "controlling"]);
    expect(f).toMatch(/controlling/);
    // et si elle etait deja en base (ecrite avant la disparition), l appliqueur ne
    // donne pas le droit au fantome, et ne ferme la porte a personne
    const eff = schreibRollen("plan", { plan: ["controlling"] });
    expect(eff).toEqual(SCHREIB_BEREICHE.plan.standard);   // repli sur le standard, jamais « personne »
    expect(darfSchreiben("plan", "controlling", { plan: ["controlling"] })).toBe(false);
  });

  it("retirer un droit dans un domaine ne cascade pas dans les autres — un domaine, une decision", () => {
    const ov = { abschluss: ["master", "chefin"] };
    expect(darfSchreiben("abschluss", "lohn", ov)).toBe(false);
    expect(darfSchreiben("buero", "lohn", ov)).toBe(true);        // l autre domaine de la paie n a pas bouge
    expect(darfSchreiben("durchfuehrung", "lohn", ov)).toBe(true);
    expect(ansichtenVon("lohn")).toContain("loehne");             // ni le menu
  });

  it("un compte multi-profils qui perd UN profil garde les autres, sans passer par le repli", () => {
    expect(droleListe({ droles: ["lohn", "controlling", "verwaltung"] })).toEqual(["lohn", "verwaltung"]);
    expect(droleListe({ droles: ["controlling", "toString"] })).toEqual([KEIN_PROFIL]);
    expect(droleListe({ droles: ["lohn", "lohn"] })).toEqual(["lohn"]);   // dedoublonne
  });
});

// ------------------------------------------------------------
//  A14 · LE POIDS — TREIZE PROFILS, SOIXANTE-NEUF COMPTES
// ------------------------------------------------------------
describe("A14 · le poids : la matrice s ouvre vite", () => {
  it("soixante-neuf comptes fois quatorze profils fois quatorze domaines : la matrice entiere se calcule d un trait", () => {
    const konten = Array.from({ length: 69 }, (_, i) => ({
      email: `p${i}@josan.de`,
      droles: [PROFILE[i % PROFILE.length], PROFILE[(i + 5) % PROFILE.length]],
    }));
    const t0 = Date.now();
    let cases = 0;
    for (const k of konten) {
      for (const d of droleListe(k)) {
        ansichtenVon(d); bilanzAbschnitte(d); startAnsicht(d);
        for (const b of BEREICHE) { darfSchreiben(b, d); cases++; }
      }
    }
    const ms = Date.now() - t0;
    expect(cases).toBeGreaterThan(1900);
    expect(ms, `la matrice entiere a pris ${ms} ms`).toBeLessThan(1000);
  });

  it("la liste standard sort en COPIE : mille lectures ne deforment pas la matrice de la maison", () => {
    const a = schreibRollen("plan", null);
    expect(a).not.toBe(SCHREIB_BEREICHE.plan.standard);
    a.push("controlling"); a.sort();
    for (let i = 0; i < 1000; i++) schreibRollen("plan", null).pop();
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) ; il garde la VUE. Clause remplacee 1:1.
    expect(schreibRollen("plan", null)).toEqual(["master", "chefin", "einsatzleiter"]);
    expect(darfSchreiben("plan", "controlling")).toBe(false);
  });
});

// ------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE, VERBATIM A LA SOURCE
// ------------------------------------------------------------
describe("A15 · les charnieres du Wortlaut : 52, 139, 161, 162, 83", () => {
  const WORTLAUT = readFileSync(new URL("../../../docs/ANFORDERUNGEN-WORTLAUT.md", import.meta.url), "utf8");
  /** Le texte d une entree, lu VERBATIM a la source (loi 1bis : jamais resume). */
  const eintrag = (n) => {
    const i = WORTLAUT.indexOf(`[→ (${n})`);
    expect(i, `entree ${n} introuvable`).toBeGreaterThan(-1);
    return WORTLAUT.slice(i, WORTLAUT.indexOf("]", i) + 1);
  };

  it("(52) TOUS LES MODULES, TOUS LES ROLES — les onze roles cites y sont, et les trois que l entree ajoute aussi", () => {
    const t = eintrag(52);
    expect(t).toContain("TOUS LES MODULES, TOUS LES RÔLES DE L'APP");
    for (const r of ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"]) {
      expect(t, `(52) nomme ${r}`).toContain(r);
      expect(istProfil(r), `${r} est un profil vivant`).toBe(true);
    }
    // « Statistiker, Unterkunft, Fahrgemeinschaft … Datencenter, Todos, Diagnose »
    for (const m of ["Unterkunft", "Fahrgemeinschaft", "Datencenter", "Diagnose"]) expect(t).toContain(m);
    expect(istProfil("unterkunft") && istProfil("fahrgemeinschaft") && istProfil("projektmanager")).toBe(true);
    // 01.10.2026 : quinze depuis la creation du Qualitatsmanagement (Wortlaut 286).
    expect(PROFILE).toHaveLength(15);
  });

  it("(139) §14.2 — LA MATRICE TENAIT EN TROIS DOMAINES ; elle en porte quinze, tous reglables", () => {
    const t = eintrag(139);
    expect(t).toMatch(/TROIS DOMAINES/);
    // 03.09.2026, R21 (defaut ④) : quatorze + `dateien`. La clause du Wortlaut
    // ne compte pas les domaines, elle refuse qu'un droit vive en liste ecrite
    // en dur au milieu d'un ecran — c'est exactement la dette que le
    // quinzieme solde (BaustellenPostfach.jsx, datencenter/logic.js).
    // 04.09.2026, ronde 7 : quinze + `ln` + `einsatz_freigabe`. Le compte n est
    // pas la clause — la clause est « aucun droit ne vit en liste ecrite en dur
    // au milieu d un ecran ou a cote d une porte ». Les deux nouveaux soldent
    // `LN_ENTSCHEIDER_STANDARD` et `EINSATZ_FREIGABE_ROLLEN`, avec EXACTEMENT
    // les memes profils : le compte monte, les droits ne bougent pas.
    // 04.09.2026, ronde ABC (decision C5) : dix-sept + `lohn_abzuege` +
    // `lohn_export`. Meme clause, meme retenue — deux droits qui vivaient
    // derriere un MENU (la vue `lohnauto` et un `nurSuivi` recopie au milieu
    // de l ecran) entrent la ou on les compte, avec EXACTEMENT les profils qui
    // les exercaient : le compte monte, les droits ne bougent pas.
    // 13 h (superviseur ABC) : + `lohn`, la Freigabe du salaire par la matrice — vingt.
    // 05.09.2026, S72 : + `anschlaege` — vingt-et-un. Le droit de publier au
    // Schwarzen Brett n etait pas ecrit en dur : il etait DEDUIT d un droit
    // voisin (`allTopics`, le nombre de sujets de messagerie lisibles). C est
    // la meme dette sous une forme pire, et c est le seul domaine ou le compte
    // qui monte fait AUSSI bouger des droits : cinq profils que les scenarios
    // terrain nomment au Brett (einsatzleiter, material, unterkunft,
    // verwaltung, projektmanager) le recoivent — voir SCHREIB_BEREICHE.
    // 05.09.2026 (09 h 05), ordre de Proprietaire : + `berichte_lesen` — vingt-deux.
    // Meme clause, meme retenue : la liste `BERICHT_LESER` (chefin, master,
    // teamleiter) entre dans la matrice SANS changer d un nom ; ce qui change,
    // c est que la Geschaeftsfuehrung peut desormais l ouvrir ou la fermer, et
    // que la porte de lecture des Berichte s y adosse au lieu d une constante.
    // 11.09.2026, ordre de Proprietaire : + `dokumentation` — vingt-trois. Meme
    // clause, meme retenue : produire la documentation de son Abteilung et la
    // faire SORTIR de la maison est un acte, il se lit et se regle au tableau
    // des droits comme les vingt-deux autres. La liste standard porte les
    // quatorze profils — « CHAQUE Abteilung », mot pour mot — et le catalogue
    // des Abteilungen borne ce que chacun documente.
    // 17.09.2026 : de vingt-trois a trente-cinq. Le chiffre monte parce que
    // douze metiers qui ecrivaient DEJA — Antraege, Abwesenheiten,
    // Nachrichten, Sakra-Kanal, Koordination, Ziele, Notation, Projekte,
    // Verlauf, Verwaltung, Meldungen, Lesequittungen — entrent dans le
    // tableau ou on les compte, pas parce qu un droit a ete donne.
    // 23.09.2026 : trente-six, + `entscheidung_vorschlag` (bloc BE, proposer n est pas trancher).
    // 24.09.2026 : trente-sept, + `tankbeleg_zuordnung` (bloc BE, le Kraftstoff pose la Zuordnung de son Leitstand).
    // 24.09.2026 : trente-huit, + `ln_anforderung` (bloc BE, le Teamleiter reclame un LN, rien d autre du LN).
    // 29.09.2026 : trente-neuf, + `zeitbefund` (update 17, clause 226). Le
    // chiffre monte parce que la SAISIE DES HEURES entre dans le tableau ou on
    // la compte, pas parce qu un droit a ete donne : la presence, les heures
    // reelles et les absences s ecrivaient deja, par cinq ecrans et quatre
    // magasins, sans qu aucune ligne de la matrice ne le dise. Seul le constat
    // (`durchfuehrung`) y etait. La liste standard est celle de la clause, mot
    // pour mot — et elle n elargit RIEN a l ecran : `durchfuehrung` garde son
    // domaine, et `zeitbefund/repository.js` l appelle au lieu de le recopier.
    // 29.09.2026 : quarante, + `akte` (Wortlaut 243). Cette fois le chiffre
    // monte parce que Proprietaire a DONNE un droit, et c est ecrit : « le bouton
    // doit s afficher pour tout le monde » — ouvrir le dossier d un chantier,
    // pour les quatorze profils, retirable par la Geschaeftsfuehrung.
    // 30.09.2026 : quarante et un, + `dokument-senden` (Wortlaut 251). Le
    // chiffre monte parce que Proprietaire a DONNE un droit, et c est ecrit : « oui
    // pour tous les profils, continue » — envoyer un document dans l app,
    // retirable par la Geschaeftsfuehrung.
    // 30.09.2026 au soir : quarante-deux, + `qm_freigabe` (Wortlaut 270 ④).
    // Le chiffre monte parce que Proprietaire a DONNE un droit, et c est ecrit :
    // « teamleiter , geschaftführen , administrateur » — liberer la version
    // d un modele QM, retirable avec son motif.
    // 01.10.2026 : quarante-trois, + `nichtkonformitaet` (concept DB R13,
    // mission S5). Le chiffre monte parce que la lettre de la DB l exige :
    // « toute non-conformite, d ou qu elle vienne, entre dans UN SEUL
    // registre ». Le standard reprend les trois profils du Wortlaut 270 ④,
    // faute d un ordre propre a R13 ; qui a le droit de SAISIR est une
    // question posee a Proprietaire, et la Geschaeftsfuehrung peut de toute facon
    // y ajouter un profil comme a tout autre domaine.
    // 01.10.2026, S3 : quarante-quatre, + `kette` (les Handlungsketten du §10
    // du concept « entreprise vivante » v1). Le chiffre monte, et AUCUN droit
    // ne s elargit : le domaine garde le DOSSIER d une chaine, et chaque effet
    // reste garde par le domaine de sa propre porte (plan, meldungen, dateien,
    // dokument-senden). Son standard est EXACTEMENT celui de `plan`, plus le
    // Teamleiter qui porte deja `entscheidung`.
    // 01.10.2026, S6 : quarante-huit (02.10.2026, fusion de S6), + `erfahrung` (l Erfahrungsgedaechtnis,
    // §4 du concept concret v1, §11 de « entreprise vivante » v1). Le domaine
    // garde la LECON seule — la tenir, la clore et la rouvrir avec motif — et
    // aucun effet : l action d une lecon OUVRE un contact, une offre ou une
    // Checkliste, elle n ecrit rien. Son standard est celui du texte (« Le
    // Teamleiter ecrit alors une lecon »), plus les deux qui ecrivent partout.
    // 01.10.2026 : quarante-six, + `nichtkonformitaet_melden` et
    // `nichtkonformitaet_abschluss` (Q13 et Q14) : trois actes qui n engagent
    // pas la meme chose se partagent en trois domaines, comme `nachtrag`
    // contre `nachtrag_entscheiden`. Signaler est a tous, evaluer au
    // Qualitaetsmanagement, clore aux trois decideurs.
    // 01.10.2026 (fusions du jour, releve de la suite sur 6ed1c25b) :
    // quarante-sept, + `dokument_archivieren` (decision 21-57 n°26). Le chiffre
    // monte parce qu une regle juste que rien n appelait recoit son domaine,
    // ETROIT expres : la Geschaeftsfuehrung et l Administrator seuls, et il ne
    // se confond pas avec `dateien`.
    // 07.10.2026 (lot Q4) : quarante-neuf, + `nichtkonformitaet_massnahme`.
    // Ordre de Proprietaire le meme jour : « Les abweichungen doivent etre
    // egalement envoyer au Einsatzlleiter...il les recoit et les bearbeiten
    // sous le controle du Qualitätsmanager. » Le quatrieme domaine du registre
    // porte le MILIEU de la chaine — Sofortmassnahme, Massnahme avec son
    // responsable et son delai, correction declaree faite — et rien d autre :
    // ni l evaluation, ni la verification d efficacite, ni la cloture. C est
    // la meme logique que les trois premiers, poussee d un cran : des actes
    // qui n engagent pas la meme chose ne partagent pas un domaine.
    // 08.10.2026 (clause 396, lot Q6) : cinquante, + `audit_mappe`. Proprietaire :
    // « il doi avoir tout les outils necessaires pour preparer un audit de la
    // DB ». Le domaine garde la Mappe seule (perimetre, constats a la main,
    // Gleissicherung saisie) et aucun effet ; master, chefin, qm.
    // 27.10.2026 (W4, A14) : cinquante-deux, + `checkliste_abzeichnen` (Note 29, « QM behält seine Kontrollen »).
    // 07.11.2026 : cinquante-huit, + `chat_gruppen` (décision 07.11.2026, A, jetons ghbb, 899831549a ; 20261108203200_team_gruppen.sql) — écart NOMMÉ, quatre rôles exacts :
    expect(SCHREIB_BEREICHE.chat_gruppen.standard.slice().sort(), "décision 07.11 : chat_gruppen = 4 rôles").toEqual(["chefin", "einsatzleiter", "master", "teamleiter"]);
    expect(BEREICHE.length).toBe(59);  // 59 : + leitlinien (gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570), master + chefin) ; 58 : + chat_gruppen (07.11.2026, décision A) ; 57 (Vereinigung K3-TRAIN-2, roles.js gezaehlt) ; 56 le 30.10.2026 (QCM B7 b, Inhaber : + urlaubkonto) ; 54 le 28.10.2026 (r35, Inhaber : + stammdaten_import) ; 55 le 28.10.2026 (Koordinator 13:3x : + dossier, Lücke state:dossiers ohne Matrixzeile geschlossen, qm verpasst vier statt drei) ; 51 depuis « nachfassen » (22.10, §0 bis l.280), 52 le 27.10 ; 53 le 27.10.2026 (R3.3 Inhaber-Entscheid : + lohnkosten_ablage)  +  56 le 30.10.2026 (QCM A1, K1-ERLOES : + erloes_zuordnung) ; 54 le 28.10.2026 (r35, Inhaber : + stammdaten_import) ; 55 le 28.10.2026 (Koordinator 13:3x : + dossier, Lücke state:dossiers ohne Matrixzeile geschlossen, qm verpasst vier statt drei) ; 51 depuis « nachfassen » (22.10, §0 bis l.280), 52 le 27.10 ; 53 le 27.10.2026 (R3.3 Inhaber-Entscheid : + lohnkosten_ablage)
    expect(BEREICHE).toContain("checkliste_abzeichnen");
    expect(BEREICHE).toContain("audit_mappe");
    expect(BEREICHE).toContain("nichtkonformitaet_massnahme");
    expect(BEREICHE).toContain("dokument_archivieren");
    expect(BEREICHE).toContain("nichtkonformitaet_melden");
    expect(BEREICHE).toContain("nichtkonformitaet_abschluss");
    expect(BEREICHE).toContain("erfahrung");
    expect(BEREICHE).toContain("kette");
    expect(BEREICHE).toContain("nichtkonformitaet");
    expect(BEREICHE).toContain("qm_freigabe");
    expect(BEREICHE).toContain("akte");
    expect(BEREICHE).toContain("dokument-senden");
    expect(BEREICHE).toContain("zeitbefund");
    expect(BEREICHE).toContain("anschlaege");
    expect(BEREICHE).toContain("berichte_lesen");
    for (const b of ["plan", "material", "fuhrpark"]) expect(BEREICHE).toContain(b);   // les trois d hier
    // et les quatorze qui vivaient en listes ecrites en dur au milieu des ecrans
    for (const b of ["bestaetigung", "durchfuehrung", "nachtrag", "nachtrag_entscheiden", "abschluss", "buero", "kraftstoff", "unterkunft", "fahrgemeinschaft", "kosten", "entscheidung", "dateien", "ln", "einsatz_freigabe", "lohn_abzuege", "lohn_export"]) {
      expect(BEREICHE).toContain(b);
    }
  });

  it("(161) LA GESCHAEFTSFUEHRUNG A VRAIMENT « VOLLER ZUGRIFF (WIE MASTER) » — et la limite nommee tient", () => {
    const t = eintrag(161);
    // le texte source se lit VERBATIM — la phrase y est coupee par le retour
    // a la ligne de l entree ; on la lit telle qu elle est ecrite.
    expect(t).toContain("voller Zugriff (wie\n   Master)");
    expect(t).toContain("`diagnose` reste réservé à l'Administrator");
    expect(DROLE_DESC.chefin).toBe("voller Zugriff (wie Master)");
    expect(istAdmin("chefin")).toBe(true);
    // la promesse mesuree : la GF a tout le menu du master, sauf `diagnose`
    const fehlt = DISPO_ALLOW.master.filter((v) => !DISPO_ALLOW.chefin.includes(v));
    expect(fehlt).toEqual(["diagnose"]);
    // et rien de plus que le master
    expect(DISPO_ALLOW.chefin.filter((v) => !DISPO_ALLOW.master.includes(v))).toEqual([]);
  });

  it("(162) LA MITARBEITER-ANSICHT REGARDE — la regle est ecrite, et le mot qui dit pourquoi existe", async () => {
    const t = eintrag(162);
    expect(t).toContain("la vue empruntée est une vue de LECTURE");
    expect(t).toContain("Aucun contrôle\n   n'y écrit un fait au nom du salarié");
    const R = await import("../roles.js");
    expect(R.maAnsichtSchreibrecht(true).darfSchreiben).toBe(false);
    expect(R.MA_ANSICHT_SPERRWORT.trim().length).toBeGreaterThan(10);
    expect(R.maAnsichtAustritt(true).art).toBe("zurueck");     // n297 : la sortie dit son acte
    expect(R.maAnsichtAustritt(false).art).toBe("abmelden");
  });

  it("(83) L AUDIT SE FAIT PAR PROFIL — les quatorze profils sont auditables un par un, chacun avec sa reponse", () => {
    const t = eintrag(83);
    expect(t).toContain("L'AUDIT SE FAIT PAR PROFIL");
    const audit = PROFILE.map((p) => ({
      profil: p, vues: ansichtenVon(p).length,
      schreibt: BEREICHE.filter((b) => darfSchreiben(b, p)).length,
      bilanz: bilanzAbschnitte(p).length, themen: ROLE_TOPICS[p].length,
    }));
    // 01.10.2026 : quinze profils auditables, le Qualitatsmanagement compris.
    expect(audit).toHaveLength(15);
    for (const a of audit) expect(a.vues, a.profil).toBeGreaterThan(0);
    // l Administrator ecrit partout ; personne d autre
    // (03.09.2026, R21 : quinze domaines depuis l entree de `dateien` ;
    //  04.09.2026, ronde 7 : dix-sept depuis `ln` et `einsatz_freigabe` ;
    //  04.09.2026, ronde ABC (C5) : dix-neuf depuis `lohn_abzuege` et
    //  `lohn_export` — les deux gestes d argent de la paie que seul le MENU
    //  gardait. La clause qu on lit ici ne change pas d un mot : l Administrator
    //  ecrit partout, la Geschaeftsfuehrung avec lui, et personne d autre.)
    // 13 h : vingt depuis `lohn` (Freigabe du salaire, superviseur ABC) — meme clause.
    // 05.09.2026, S72 : vingt-et-un depuis `anschlaege` — meme clause.
    // 05.09.2026 (09 h 05), ordre de Proprietaire : vingt-deux depuis `berichte_lesen` —
    // meme clause, et elle tient : le Teamleiter, troisieme lecteur des Berichte,
    // n en tire qu un domaine de plus, pas la matrice entiere.
    // 11.09.2026, ordre de Proprietaire : vingt-trois depuis `dokumentation` — et
    // ici la clause SE DEPLACE, en toutes lettres : ce domaine-la, les QUATORZE
    // profils le portent (« chaque Abteilung doit pouvoir telecharger une
    // documentation »). L Administrator ecrit toujours partout ; ce qui cesse
    // d etre vrai, c est que lui seul ecrive partout SUR CE DOMAINE — et c est
    // l ordre qui le veut. Ce que chacun documente reste borne par le catalogue.
    // 24.09.2026 : trente-sept depuis `tankbeleg_zuordnung` — meme clause.
    // 24.09.2026 : trente-huit depuis `ln_anforderung` — meme clause.
    // 29.09.2026 : trente-neuf depuis `zeitbefund` (update 17) — meme clause.
    // 29.09.2026 : quarante depuis `akte` (Wortlaut 243) — meme clause.
    // 30.09.2026 : quarante et un depuis `dokument-senden` (Wortlaut 251).
    // 30.09.2026 au soir : quarante-deux depuis `qm_freigabe` (Wortlaut 270).
    // 01.10.2026 : quarante-trois depuis `nichtkonformitaet` (concept DB R13).
    // 01.10.2026, S3 : quarante-quatre depuis `kette` (les Handlungsketten).
    // 02.10.2026, fusion de S6 : quarante-huit depuis `erfahrung` (les lecons).
    // 01.10.2026 (fusions du jour) : quarante-six puis quarante-sept, avec
    // `nichtkonformitaet_melden`, `nichtkonformitaet_abschluss` (Q13, Q14) et
    // `dokument_archivieren` (decision 21-57 n°26), meme clause.
    // 07.10.2026, lot Q4 : quarante-neuf depuis `nichtkonformitaet_massnahme`
    // — traiter un ecart revient a qui commande le chantier. Ordre de Proprietaire
    // du jour : « il les recoit et les bearbeiten sous le controle du
    // Qualitätsmanager. »
    // 08.10.2026, clause 396 : cinquante depuis `audit_mappe` (l Audit-Mappe).
    // 07.11.2026 : + `chat_gruppen` (décision 07.11.2026, A, jetons ghbb, 899831549a ; 20261108203200_team_gruppen.sql) — master et chefin en sont, donc 58.
    expect(audit.find((a) => a.profil === "master").schreibt).toBe(59);  // 59 : + leitlinien (gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570)) ; 58 : + chat_gruppen (07.11.2026, décision A) ; 57 (Vereinigung K3-TRAIN-2, roles.js gezaehlt) ; + urlaubkonto (30.10.2026, QCM B7 b) ; + dossier (28.10.2026, Koordinator 13:3x) ; + stammdaten_import (28.10.2026 r35, Inhaber) ; +« nachfassen », + checkliste_abzeichnen (27.10.2026), + lohnkosten_ablage (27.10.2026 R3.3 Inhaber-Entscheid)  +  + erloes_zuordnung (30.10.2026, QCM A1) ; + dossier (28.10.2026, Koordinator 13:3x) ; + stammdaten_import (28.10.2026 r35, Inhaber) ; +« nachfassen », + checkliste_abzeichnen (27.10.2026), + lohnkosten_ablage (27.10.2026 R3.3 Inhaber-Entscheid)
    // Les deux qui ecrivent PARTOUT sont donc a 50, et ce sont toujours les memes deux.
    expect(audit.filter((a) => a.schreibt === 59).map((a) => a.profil)).toEqual(["master", "chefin"]);  // 59 : + leitlinien (gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570)) ; 58 : + chat_gruppen (07.11.2026, décision A) ; 57 (Vereinigung K3-TRAIN-2, roles.js gezaehlt) ; 30.10.2026 QCM B7 b : 56 (+ urlaubkonto) ; r35 : 54 ; 28.10.2026 (Koordinator 13:3x, + dossier) : 55  +  QCM A1 : 56 ; r35 : 54 ; 28.10.2026 (Koordinator 13:3x, + dossier) : 55
    // …et personne d autre ne s en approche : le troisieme au classement reste
    // loin derriere,  ne lui ayant valu qu UN domaine de plus.
    // 29.09.2026, update 17 : le Teamleiter passe de vingt-deux a vingt-trois
    // — `zeitbefund` est le domaine que la clause 226 lui donne, mot pour mot.
    // LA CLAUSE NE SE DEPLACE PAS : ce qu elle garde, c est que personne ne
    // S APPROCHE des deux qui ecrivent partout, et ceux-la sont a TRENTE-NEUF.
    // Le troisieme reste a moins de deux tiers du premier, exactement comme
    // hier. Le nombre monte d un parce qu un domaine est ne, pas parce qu un
    // droit a ete elargi : `durchfuehrung` garde ses cinq profils, et
    // `zeitbefund/repository.js` l appelle au lieu de le recopier.
    // 29.09.2026, Wortlaut 243 : le Teamleiter passe de vingt-trois a
    // vingt-quatre. `akte` est donne aux QUATORZE, master et chefin compris :
    // tous montent d un, personne ne se rapproche des deux qui ecrivent
    // partout, et la proportion ci-dessous tient (24 < 40 x 2/3).
    // 30.09.2026, Wortlaut 251 : le Teamleiter passe de vingt-quatre a
    // vingt-cinq. `dokument-senden` est DONNE aux quatorze, master et chefin
    // compris : tous montent d un encore, personne ne se rapproche, et la
    // proportion tient (25 < 41 x 2/3). La borne suit le don, la proportion
    // reste la garde.
    // 30.09.2026 au soir, Wortlaut 270 ④ : le Teamleiter passe de vingt-cinq a
    // vingt-six. `qm_freigabe` lui est DONNE, avec la Geschaeftsfuehrung et
    // l Administrator (« teamleiter , geschaftführen , administrateur ») ; la
    // proportion tient toujours (26 < 42 x 2/3 = 28).
    // 01.10.2026, concept DB R13 (mission S5) : le Teamleiter passe de
    // vingt-six a vingt-sept. `nichtkonformitaet` lui est donne avec la
    // Geschaeftsfuehrung et l Administrator, comme `qm_freigabe` et faute d un
    // ordre propre a R13 ; la proportion tient toujours (27 < 43 x 2/3 =
    // 28,67). La borne absolue suit le don, la proportion reste la garde.
    // 01.10.2026, S3 (§10 du concept « entreprise vivante ») : le Teamleiter
    // passe de vingt-sept a vingt-huit. `kette` lui est donne avec
    // l Einsatzleitung, la Geschaeftsfuehrung et l Administrator — le standard
    // de `plan` plus lui, parce qu il porte deja la mise en oeuvre des
    // decisions (`entscheidung`). Le domaine ne donne AUCUN droit sur les
    // effets : il garde le dossier, et chaque etape passe par la porte de son
    // propre domaine. La proportion tient (28 < 44 x 2/3 = 29,33) ; la borne
    // absolue suit le don, la proportion reste la garde.
    // 01.10.2026, S6 (§4 du concept concret v1) : le Teamleiter passe de
    // vingt-huit a vingt-neuf. `erfahrung` lui est donne parce que le texte le
    // nomme, lui seul : « Le Teamleiter ecrit alors une lecon ». Le domaine ne
    // donne AUCUN droit sur un effet : une lecon propose un geste qui ouvre, et
    // la porte de ce geste juge comme avant. La proportion tient (29 < 45 x 2/3
    // = 30) ; la borne absolue suit le don, la proportion reste la garde, et
    // elle n est pas touchee.
    const dritter = Math.max(...audit.filter((a) => !istAdmin(a.profil)).map((a) => a.schreibt));
    // 01.10.2026 : quarante-six domaines, donc deux tiers = 30,67. Le
    // troisieme profil en porte trente : la PROPORTION est la garde, et la
    // borne absolue suit le don, comme elle l a toujours fait ici.
    // 01.10.2026 (fusions du jour) : quarante-sept, deux tiers = 31,33.
    // `dokument_archivieren` ne va qu a la Geschaeftsfuehrung et a
    // l Administrator : le troisieme reste a trente, la borne ne bouge pas.
    // 02.10.2026 (fusion de S6) : quarante-huit, deux tiers = 32. `erfahrung`
    // va au Teamleiter (« Le Teamleiter ecrit alors une lecon ») : le troisieme
    // passe a trente et un, et la borne suit le don, comme toujours ici.
    // 07.10.2026 (lot Q4) : quarante-neuf, deux tiers = 32,67.
    // `nichtkonformitaet_massnahme` va au Teamleiter comme les trois autres
    // domaines du registre, et a l Einsatzleitung qui commande le chantier :
    // le troisieme passe a trente-deux, et la borne absolue suit le don. La
    // PROPORTION, elle, ne bouge toujours pas — 32 reste sous 32,67 — et
    // c est elle qui garde vraiment la clause (83).
    expect(dritter).toBeLessThan(33);
    // La clause ecrite en PROPORTION, pour qu elle ne se relache plus a chaque
    // domaine neuf : le troisieme reste sous les deux tiers du premier.
    expect(dritter, "le troisieme reste loin derriere les deux qui ecrivent partout")
      .toBeLessThan((audit.find((a) => a.profil === "master").schreibt * 2) / 3);
  });
});
