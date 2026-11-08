// ============================================================
//  500 SCÉNARIOS — FAMILLE 17, « Sécurité, rôles et escalade »
//  (S401 → S425).
//
//  Contrôles obligatoires, mot pour mot :
//   · une restriction UI SEULE n'est jamais suffisante pour une action
//     critique ;
//   · les données MÉDICALES et SALARIALES doivent être cloisonnées ;
//   · un rôle ne doit pas pouvoir S'AUTO-ÉLEVER côté client ;
//   · Demo et Prod doivent être ÉTANCHES ;
//   · les actions critiques doivent être AUDITABLES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, setGlobalDemo, istGlobalDemo } from "../lib/storage.js";
import { DISPO_ALLOW, DROLE_ORDER, DROLE_LABEL, SCHREIB_BEREICHE, schreibRollen,
  darfSchreiben, schreibRechteFehler, DARF_RECHTE_AENDERN, STATS_BASE,
  ROLE_TOPICS, TOPICS, unentziehbar } from "../lib/roles.js";
import { rechteDienst } from "../lib/dienste.js";
import { kategorienFuer, ALLES_ROLLEN } from "../modules/datencenter/logic.js";
import { sicheresZiel, wirdGeliefert } from "../modules/notifications/logic.js";
import { projekteRepository } from "../modules/projekte/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { korrekturPruefen } from "../modules/durchfuehrung/abschluss.js";
import { verlaufListe } from "../lib/verlauf.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  _resetDemo && _resetDemo();
});
afterEach(() => setGlobalDemo(false));

// ============================================================
describe("S401/S402 · un Mitarbeiter n'ouvre ni Lohn ni Statistik financière", () => {
  it("le côté Mitarbeiter n'est pas un profil Dispo — il n'a aucune vue Dispo", () => {
    expect(DISPO_ALLOW.mitarbeiter, "un MA n'entre pas par la porte Dispo").toBeUndefined();
  });
  it("aucun profil Dispo ne reçoit « lohn » sans y avoir droit", () => {
    const avecLohn = Object.entries(DISPO_ALLOW)
      .filter(([, v]) => v.includes("lohn")).map(([k]) => k);
    expect(avecLohn.length).toBeGreaterThan(0);
    expect(avecLohn.length, "la paie n'est pas ouverte à tout le monde")
      .toBeLessThan(Object.keys(DISPO_ALLOW).length);
    for (const d of ["material", "kraftstoff", "fuhrpark"])
      expect(DISPO_ALLOW[d], d).not.toContain("lohn");
  });
  it("chaque profil possède AU MOINS le socle — jamais un écran vide", () => {
    for (const [d, allow] of Object.entries(DISPO_ALLOW)) {
      expect(allow.length, d).toBeGreaterThan(0);
      if (d !== "master") expect(STATS_BASE.some((v) => allow.includes(v)), d).toBe(true);
    }
  });
});

describe("S412 · Teamleiter et le MÉDICAL · S403 · note interne", () => {
  it("les arrêts maladie n'appartiennent qu'à la Verwaltung", () => {
    expect(kategorienFuer("verwaltung")).toContain("au");
    for (const d of DROLE_ORDER.filter((x) => x !== "verwaltung" && !ALLES_ROLLEN.includes(x)))
      expect(kategorienFuer(d), d).not.toContain("au");
  });
  it("les fiches de paie n'appartiennent qu'au Lohn", () => {
    for (const d of DROLE_ORDER.filter((x) => x !== "lohn" && !ALLES_ROLLEN.includes(x)))
      expect(kategorienFuer(d), d).not.toContain("lohn");
  });
  it("les sujets de discussion sont eux aussi cloisonnés par profil", () => {
    expect(ROLE_TOPICS.master).toEqual(Object.keys(TOPICS));
    for (const [d, topics] of Object.entries(ROLE_TOPICS))
      expect(topics.every((t) => t in TOPICS), d).toBe(true);
  });
});

describe("S404→S411 · chaque profil hors de son domaine", () => {
  // 03.09.2026 (Q25, Wilfrid) : la saisie des heures de bureau a son propre
  // domaine « buero » — quatorze domaines, tous nommes.
  // 03.09.2026, R21 (defaut ④) — LE QUINZIEME : `dateien`. `SCHREIB_BEREICHE`
  // n'avait aucun domaine fichiers/Postfach : `darfSchreiben("dateien", …)`
  // rendait `false` pour tous, master compris, et le seul garde du retrait
  // d'une photo de chantier etait `typeof updateWeek === "function"` — un
  // mode d'affichage, pas un droit. Comme pour `buero` (Q25) ce matin, le
  // chiffre monte parce qu'un droit qui existait DEJA de fait (les listes
  // DARF_LN/DARF_RECH/DARF_TANK/DARF_FOTO de BaustellenPostfach.jsx et les
  // categories de datencenter/logic.js) entre enfin dans le tableau ou on le
  // compte — personne ne gagne ni ne perd rien.
  // 04.09.2026 (ronde 7, constructeur lib) — DIX-SEPT : ln (invalider un Leistungsnachweis accepte ;
  // ln/managementRepository lisait deja schreibRechte.ln) et einsatz_freigabe (reprendre une Einsatz-Freigabe ;
  // la liste EINSATZ_FREIGABE_ROLLEN posee en dur a cote de la porte entre dans la matrice). Comme pour dateien
  // hier : des droits qui existaient DEJA de fait entrent la ou on les compte — personne ne gagne ni ne perd rien.
  // 04.09.2026, ronde ABC — DIX-NEUF : DECISION C5, tranchee sur recommandation
  // de la session. `lohn_abzuege` (la RETENUE sur salaire — LohnabzuegeTab) et
  // `lohn_export` (les QUATRE exports du mois — CSV/DATEV/PDF/Excel de
  // LohnBereich/MonatTab) n'avaient AUCUN domaine : `darfSchreiben` rendait
  // `false` pour tous, master compris. Leur seul garde etait le MENU (la vue
  // `lohnauto`, plus un `nurSuivi === "einsatzleiter"` recopie au milieu de
  // l'ecran). Les deux listes standard sont EXACTEMENT les profils qui les
  // atteignaient — master, chefin, lohn : le compte monte, les droits ne
  // bougent pas. Deux domaines et non un, parce que retenir sur la paie d'UN
  // homme et faire sortir la paie de TOUS ne sont pas le meme acte.
  it("les cinquante-huit domaines d'écriture sont NOMMÉS — rien n'est laissé au hasard", () => {   // 58 : + chat_gruppen (décision 07.11.2026, A, jetons ghbb, 899831549a ; migration 20261108203200_team_gruppen.sql) — écart nommé, ses quatre rôles vérifiés plus bas ; 57 (Vereinigung K3-TRAIN-2, roles.js gezaehlt) ; 30.10.2026 QCM A1 (K1-ERLOES) : + erloes_zuordnung (Rechnung → Schicht), après `kosten` dans roles.js ; 56
    const b = Object.keys(SCHREIB_BEREICHE);
    // 13 h (superviseur ABC) : + lohn — la Freigabe du salaire, 20 domaines.
    // 05.09 (S72, nuit des 100 scénarios) : + anschlaege — le Schwarzes Brett
    // est un DROIT réglable, plus un effet de bord d'`allTopics` ; 21 domaines.
    // 05.09 (09 h 05), ordre de Wilfrid : + berichte_lesen — « les Berichte ne
    // peuvent être lus que par ceux qui ont le droit de lire les Berichte » ;
    // la liste `BERICHT_LESER` gravée à côté de la porte entre dans la matrice
    // sans changer d'un nom, et devient réglable ; 22 domaines.
    // 11.09 (ordre de Wilfrid) : + dokumentation — « chaque Abteilung doit
    // pouvoir télécharger une documentation de tout ce qui se fait dans son
    // Abteilung … et pouvoir l'envoyer à la Chefin, au Teamleiter ou au
    // Master ». Produire une pièce et la faire SORTIR de la maison est un
    // acte : il se règle et se lit au tableau des droits ; 23 domaines.
    // 17.09 (ordre de Wilfrid, « GATE SWEEP · REPOSITORY-TORE … tout vert ») :
    // + douze. Le balayage du bloc BF a trouvé 267 portes d'écriture qui ne
    // demandaient aucun droit, et douze métiers entiers qui n'avaient AUCUN
    // domaine où le demander : Anträge, Abwesenheiten, Nachrichten, Sakra,
    // Koordination, Ziele, Notation, Projekte, Verlauf, Verwaltung, Meldungen,
    // Lesequittungen. Chaque liste est EXACTEMENT l'ensemble des profils qui
    // ouvraient déjà l'écran du métier (DISPO_ALLOW) : personne ne gagne ni ne
    // perd un droit ce jour, mais douze métiers deviennent réglables ;
    // 35 domaines ; 23.09 (bloc BE) : + entscheidung_vorschlag, 36 domaines.
    // 24.09 (bloc BE, decision de Wilfrid) : + tankbeleg_zuordnung — le
    // Kraftstoff pose la Zuordnung que son Leitstand lui offre ; 37 domaines.
    // 24.09 (bloc BE, decision de Wilfrid, « droit etroit ») : + ln_anforderung
    // — le Teamleiter reclame un LN, et rien d autre du LN ; 38 domaines.
    // 29.09 (Z1, clause 226) : + zeitbefund. 29.09 (Wortlaut 243, decision de
    // Wilfrid, « le bouton doit s'afficher pour tout le monde ») : + akte —
    // ouvrir le dossier d un chantier, pour les quatorze profils ; 40 domaines.
    // 30.09 (Wortlaut 251, decision de Wilfrid, « oui pour tous les profils ») :
    // + dokument-senden — envoyer un document dans l app aux concernes ; 41.
    // 30.09 au soir (Wortlaut 270 ④, decision de Wilfrid, « teamleiter ,
    // geschaftführen , administrateur ») : + qm_freigabe — liberer la version
    // d un modele QM (la Kontrolle), et retirer cette liberation ; 42.
    // 01.10 (mission S5, concept DB R13) : + nichtkonformitaet ; (S3) : + kette ; 44.
    // 01.10 (fusions du jour, releve de la suite sur 6ed1c25b) : + trois.
    // `dokument_archivieren` (decision 21-57 n°26, Geschaeftsfuehrung et
    // Administrator : retirer un Leistungsnachweis de la circulation par
    // archivage, jamais par effacement, motif obligatoire) ;
    // `nichtkonformitaet_melden` et `nichtkonformitaet_abschluss` (Q13, Q14,
    // fusion de QM1 23b5b61a : signaler est a tous, clore aux trois decideurs,
    // evaluer reste `nichtkonformitaet`). L ordre est celui de roles.js ; 47.
    // 02.10 (S6, fusion de fd2c8a05) : + `erfahrung` — valider, retirer ou
    // rouvrir une lecon de la memoire d experience (master, chefin,
    // teamleiter) ; 48.
    // 07.10 (lot Q4, ordre de Wilfrid : « Les abweichungen doivent etre
    // egalement envoyer au Einsatzlleiter...il les recoit et les bearbeiten
    // sous le controle du Qualitätsmanager ») : + nichtkonformitaet_massnahme
    // — poser la mesure immediate, la mesure avec son responsable et son
    // delai, et declarer la correction faite. Ni evaluer, ni verifier
    // l efficacite, ni clore : le quatrieme domaine du registre porte le
    // MILIEU de la chaine, et l Einsatzleitung le recoit ; 49.
    // 08.10 (clause 396, lot Q6 : « il doi avoir tout les outils necessaires
    // pour preparer un audit de la DB ») : + audit_mappe — tenir l Audit-Mappe
    // (perimetre, constats a la main, Gleissicherung saisie), aucun effet ;
    // master, chefin, qm ; 50.
    // 22.10.2026, 21 h 05 (§0 bis, ordre de Wilfrid, ses mots : « le qm doit
    // pouvoir nachfassen », l attente qui se rappelle sans decider) :
    // + nachfassen — relancer une demande restee sans reponse, SANS trancher.
    // Un domaine a part, et c est tout l ordre : la relance n est pas une
    // decision, et celui qui rappelle ne doit pas pouvoir repondre a la place
    // de celui qui decide. Porteurs : master, chefin, qm — le patron de
    // l Audit-Mappe, parce que l ordre nomme le QM. Il prend la place que lui
    // donne roles.js, apres qm_freigabe ; 51.
    //
    // 27.10.2026 (W4, A14 — coordination : Inhaber « QM behält seine Kontrollen » + Note 29
    // « la personne qui a contrôlé peut cocher elle-même ») : + checkliste_abzeichnen — cocher un
    // point de la Checkliste ; les porteurs de projekte + qm. Il suit `projekte` dans roles.js ; 52.
    //
    // 27.10.2026 R3.3 Inhaber-Entscheid : + lohnkosten_ablage — l agregat state:lohnkosten par son droit nomme (master, chefin, lohn), migration 20261029140000 ; il suit `kosten` dans roles.js ; 53. 28.10.2026 r35 Inhaber : + stammdaten_import (le Teamleiter garde l import, seul qm le perd), il suit `verwaltung` ; 54.
    // 28.10.2026 · Koordinator 28.10, 13:3x (PR #18) : neue Domäne `dossier`, qm verpasst vier statt drei Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen (20261030280000) ; les quatorze profils sans qm, il suit `audit_mappe` dans roles.js ; 55.
    //
    // ET LE TITRE DE CETTE CLAUSE DERIVAIT DEJA AVANT MOI : il disait
    // « quarante-neuf » quand la premisse en portait cinquante (audit_mappe
    // avait ete ajoute au tableau et au motif « ; 50 », pas au titre). Il dit
    // maintenant le nombre que la premisse mesure, et c est la seule facon
    // qu un titre serve a quelque chose.
    expect(b).toEqual(["plan","material","fuhrpark","bestaetigung","durchfuehrung","zeitbefund","nachtrag","nachtrag_entscheiden","abschluss","ln","ln_anforderung","einsatz_freigabe","buero","kraftstoff","tankbeleg_zuordnung","unterkunft","fahrgemeinschaft","dateien","anschlaege","kosten","erloes_zuordnung","lohnkosten_ablage","entscheidung","entscheidung_vorschlag","lohn","lohn_abzuege","lohn_export","berichte_lesen","dokumentation","antraege","abwesenheit","nachrichten","chat_gruppen","sakra","koordination","ziele","notation","projekte","checkliste_abzeichnen","akte","dokument-senden","qm_freigabe","nachfassen","dokument_archivieren","nichtkonformitaet_melden","nichtkonformitaet","nichtkonformitaet_massnahme","nichtkonformitaet_abschluss","audit_mappe","dossier","kette","erfahrung","verlauf","verwaltung","urlaubkonto","stammdaten_import","meldungen","lesequittung"]);
    // 07.11.2026 · DÉCISION A (jetons ghbb, commit 899831549a ; même liste semée par
    // 20261108203200_team_gruppen.sql) : schreiben.chat_gruppen — créer, renommer, gérer les
    // membres d'un groupe du Team-Chat — pour QUATRE rôles, ni plus ni moins. Il suit
    // `nachrichten` dans roles.js ; 58. Écart nommé, pas une borne montée.
    expect(SCHREIB_BEREICHE.chat_gruppen.standard.slice().sort(), "décision 07.11 : chat_gruppen = 4 rôles")
      .toEqual(["chefin", "einsatzleiter", "master", "teamleiter"]);
    for (const k of b) {
      expect(SCHREIB_BEREICHE[k].label, k).toBeTruthy();
      expect(Array.isArray(SCHREIB_BEREICHE[k].standard), k).toBe(true);
      expect(SCHREIB_BEREICHE[k].standard, k).toContain("master");
    }
  });
  it("S404 · l'Einsatzleiter ne touche pas au contrat d'Unterkunft... ou si", () => {
    // Le concept lui donne l'Unterkunft opérationnelle : le contrôle porte
    // sur le fait que la liste soit EXPLICITE, pas sur qui y figure.
    expect(schreibRollen("unterkunft")).toContain("verwaltung");
    expect(darfSchreiben("unterkunft", "material"), "le Material n'y est pas").toBe(false);
  });
  it("S405 · Kraftstoff ne modifie pas le Fuhrpark", () => {
    expect(darfSchreiben("fuhrpark", "kraftstoff")).toBe(false);
    expect(darfSchreiben("fuhrpark", "fuhrpark")).toBe(true);
  });
  it("S406 · le LN-Management ne modifie pas le Tankgeld", () => {
    expect(darfSchreiben("kraftstoff", "lnb")).toBe(false);
    expect(darfSchreiben("kraftstoff", "kraftstoff")).toBe(true);
  });
  it("S407 · la Materialwirtschaft ne modifie pas le planning", () => {
    expect(darfSchreiben("plan", "material")).toBe(false);
    expect(darfSchreiben("material", "material"), "son domaine, oui").toBe(true);
  });
  it("S410 · le Lohn ne modifie pas le planning", () => {
    expect(darfSchreiben("plan", "lohn")).toBe(false);
    expect(darfSchreiben("abschluss", "lohn"), "mais il clôture le mois").toBe(true);
  });
  // ------------------------------------------------------------
  //  06.09.2026 (03 h 15) · ORDRE DE WILFRID — « l onglet Praesenz doit
  //  egalement etre mieux formate, et CE MODULE DOIT EGALEMENT ETRE VU ET
  //  BEARBEITET PAR LE LOHN ».
  //
  //  Le banc de S410 disait ce que le Lohn NE fait pas ; il ne disait nulle
  //  part ce qu'il FAIT sur le constat d'apres-Schicht. Or c'est la meme
  //  matrice, le meme domaine (`durchfuehrung`, ouvert au Lohn le 11.08 —
  //  « vue ET bearbeitet ») et la meme vue. La ligne manquante entre ici :
  //  le droit se lit desormais dans les deux sens — qui ecrit la presence,
  //  et qui ne l'ecrit pas — et l'ordre du 06.09 a son banc.
  //  Aucun domaine neuf n'est ne ce jour : la liste des vingt-deux ci-dessus
  //  ne bouge pas d'un nom.
  // ------------------------------------------------------------
  it("06.09 · le Lohn VOIT et ÉCRIT la Präsenz — pas la Verwaltung", () => {
    // la vue qui porte l'onglet Präsenz-Kontrolle
    expect(DISPO_ALLOW.lohn, "l'écran du constat").toContain("durchfuehrung");
    expect(DISPO_ALLOW.verwaltung).not.toContain("durchfuehrung");
    // le domaine qui garde `anwesenSetzen` — un seul, celui du constat
    expect(schreibRollen("durchfuehrung")).toContain("lohn");
    expect(darfSchreiben("durchfuehrung", "lohn")).toBe(true);
    expect(darfSchreiben("durchfuehrung", "verwaltung")).toBe(false);
    // et le réglage de la Geschäftsführung est OPPOSABLE : le troisième
    // argument n'est pas décoratif, ici comme à l'écran.
    expect(darfSchreiben("durchfuehrung", "lohn",
      { durchfuehrung: ["master", "einsatzleiter"] })).toBe(false);
    expect(darfSchreiben("durchfuehrung", "verwaltung",
      { durchfuehrung: ["master", "verwaltung"] })).toBe(true);
  });
  it("S411 · le Statistiker affecte des coûts, il n'en invente pas la source", () => {
    expect(darfSchreiben("kosten", "statistiker")).toBe(true);
    expect(darfSchreiben("kraftstoff", "statistiker")).toBe(false);
    expect(darfSchreiben("plan", "statistiker")).toBe(false);
  });
  it("S409 · la Verwaltung ne coupe pas un Vorschuss du salaire", () => {
    expect(darfSchreiben("abschluss", "verwaltung")).toBe(false);
  });
  it("le refus DIT qui a essayé et où — un « nicht erlaubt » nu fait deviner", () => {
    expect(rechteDienst.darf("plan", "material")).toBe(false);
    const f = rechteDienst.fehler("plan", "material");
    expect(f).toMatch(/Materialwirtschaft/);
    // 01.10.2026 (Zeiterfassung ④, fenêtre 6) : le refus nomme l ÉCRAN
    // (« Einsatztabelle », le libellé de SCHREIB_BEREICHE), plus l identifiant.
    expect(f).toMatch(/Einsatztabelle/);
    expect(f).not.toMatch(/„plan“/);
    expect(rechteDienst.fehler("plan", "einsatzleiter"),
      "quand c'est permis, il n'y a rien à dire").toBeNull();
  });
});

describe("S408 · le Projektmanager décide-t-il son PROPRE Nachtrag ?", () => {
  it("il dépose — il ne décide pas", () => {
    expect(darfSchreiben("nachtrag", "projektmanager"), "déposer : oui").toBe(true);
    expect(darfSchreiben("nachtrag_entscheiden", "projektmanager"), "décider : non")
      .toBe(false);
    expect(schreibRollen("nachtrag_entscheiden"), "seule la direction tranche")
      .toEqual(["master", "chefin"]);
  });
  it("et le REPOSITORY refuse pour de vrai, pas seulement l'écran", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "Projektmanager");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "Projektmanager"),
      "c'est le contrôle mot pour mot : l'UI seule ne suffit pas")
      .rejects.toThrow(/nur die Geschäftsführung/);
  });
});

describe("S415 · action CACHÉE mais repository appelable", () => {
  it("la Durchführung d'un mois clos est refusée AU REPOSITORY, pas à l'écran", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await expect(durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-07-12" }))
      .rejects.toThrow(/darf eine abgeschlossene Schicht nicht ändern/);
  });
  it("le même refus existe en logique PURE — deux barrières, pas une", () => {
    expect(korrekturPruefen({ rolle: "mitarbeiter", grund: "x",
      schichtDatum: "2026-07-12", monatsabschlussBis: "2026-07-31" }).erlaubt).toBe(false);
  });
  it("un statut inventé n'entre pas par la porte de derrière", async () => {
    await expect(durchfuehrungRepository.setzen({ tag: "2026-08-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "erledigt_vielleicht", akteur: "EL" }))
      .rejects.toThrow(/Unbekannter Status/);
  });
});

describe("S417 · modification du rôle CÔTÉ CLIENT · S422 · policy trop large", () => {
  it("un rôle INVENTÉ n'a aucun droit d'écriture", () => {
    for (const b of Object.keys(SCHREIB_BEREICHE))
      expect(darfSchreiben(b, "superadmin"), b).toBe(false);
    expect(darfSchreiben("plan", ""), "ni le rôle vide").toBe(false);
    expect(darfSchreiben("plan", undefined)).toBe(false);
  });
  it("un DOMAINE inventé n'ouvre rien à personne", () => {
    for (const d of [...DROLE_ORDER, "master"])
      expect(darfSchreiben("bereich-der-nicht-existiert", d), d).toBe(false);
    expect(schreibRollen("erfunden")).toEqual([]);
  });
  it("une surcharge de droits ne peut contenir que des rôles CONNUS", () => {
    // Q9 (03.09) : la liste garde les profils unentziehbar du domaine.
    expect(schreibRechteFehler("plan", [...unentziehbar("plan"), "einsatzleiter"])).toBeNull();
    expect(schreibRechteFehler("plan", ["superadmin"])).toMatch(/Unbekannte Rolle/);
    expect(schreibRechteFehler("erfunden", ["einsatzleiter"])).toBe("Unbekannter Bereich");
    expect(schreibRechteFehler("plan", "einsatzleiter")).toBe("Rollenliste fehlt");
  });
  it("une surcharge INEXPLOITABLE retombe sur le standard — jamais sur « tout »", () => {
    expect(schreibRollen("plan", { plan: ["superadmin"] }),
      "une liste de rôles inconnus ne vide pas le verrou")
      .toEqual(SCHREIB_BEREICHE.plan.standard);
    expect(schreibRollen("plan", { plan: [] })).toEqual(SCHREIB_BEREICHE.plan.standard);
    expect(schreibRollen("plan", { plan: "einsatzleiter" })).toEqual(SCHREIB_BEREICHE.plan.standard);
  });
  it("une surcharge valable garde TOUJOURS le Master — on ne se ferme pas dehors", () => {
    expect(schreibRollen("plan", { plan: ["lohn"] })).toEqual(["master", "lohn"]);
    expect(schreibRollen("plan", { plan: ["master", "lohn"] })).toEqual(["master", "lohn"]);
  });
  it("changer les droits est lui-même un droit RESTREINT", () => {
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN).toEqual(["master"]);
    for (const d of ["lohn", "material", "kraftstoff", "projektmanager"])
      expect(DARF_RECHTE_AENDERN, d).not.toContain(d);
  });
});

describe("S416 · notification vers route INTERDITE · S419/S420 · données d'autrui", () => {
  it("un clic vers une vue interdite est REPLIÉ, jamais laissé mort", () => {
    const z = sicheresZiel({ an: "dispo:material", ziel: { view: "lohn" } },
      { art: "dispo", drole: "material" });
    expect(DISPO_ALLOW.material).toContain(z.view);
    expect(z.view).not.toBe("lohn");
  });
  it("la notification d'un autre Mitarbeiter n'est pas livrée", () => {
    const n = { an: "ma:m1", typ: "beleg_fehlt" };
    expect(wirdGeliefert(n, { art: "ma", id: "m1" })).toBe(true);
    expect(wirdGeliefert(n, { art: "ma", id: "m2" })).toBe(false);
    expect(wirdGeliefert(n, { art: "dispo", drole: "master" }),
      "et pas davantage à un profil Dispo").toBe(false);
  });
});

describe("S423 · Demo écrit vers Prod — ÉTANCHÉITÉ", () => {
  it("en monde démo, les clés métier sont PRÉFIXÉES", async () => {
    setDemo(false);
    setGlobalDemo(true);
    expect(istGlobalDemo()).toBe(true);
    await sSet("state:material", { demo: true });
    expect(MEM["demo:state:material"], "l'écriture part dans le monde démo").toBeTruthy();
    expect(MEM["state:material"], "et le vrai magasin n'est pas touché").toBeUndefined();
  });
  it("hors démo, la même clé retrouve le VRAI magasin", async () => {
    setDemo(false);
    setGlobalDemo(true);
    await sSet("state:material", { demo: true });
    setGlobalDemo(false);
    await sSet("state:material", { echt: true });
    expect(MEM["state:material"]).toEqual({ echt: true });
    expect(MEM["demo:state:material"], "les deux mondes coexistent sans se mélanger")
      .toEqual({ demo: true });
  });
  it("les fichiers et les photos sont isolés AUSSI", async () => {
    setDemo(false);
    setGlobalDemo(true);
    await sSet("file:x1", "demo");
    await sSet("foto:d:anna", "demo");
    expect(MEM["demo:file:x1"]).toBe("demo");
    expect(MEM["demo:foto:d:anna"],
      "une photo de profil de démo n'écrase pas la vraie").toBe("demo");
    expect(MEM["file:x1"]).toBeUndefined();
  });
  it("une clé HORS périmètre n'est pas préfixée — la démo ne détourne pas tout", async () => {
    setDemo(false);
    setGlobalDemo(true);
    await sSet("diag:errors", ["x"]);
    expect(MEM["diag:errors"]).toEqual(["x"]);
    expect(MEM["demo:diag:errors"]).toBeUndefined();
  });
  it("une clé DÉJÀ préfixée ne l'est pas deux fois", async () => {
    setDemo(false);
    setGlobalDemo(true);
    await sSet("demo:state:material", { x: 1 });
    expect(MEM["demo:demo:state:material"]).toBeUndefined();
    expect(MEM["demo:state:material"]).toEqual({ x: 1 });
  });
});

describe("S425 · action critique SANS entrée Verlauf — AUDITABILITÉ", () => {
  it("une correction sur mois clos écrit une trace NOMMÉE", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await durchfuehrungRepository.setzen({ tag: "2026-07-12", name: "Anna",
      schichtKey: "b0:t3:p0", status: "durchgefuehrt", akteur: "EL",
      rolle: "einsatzleiter", notiz: "Stunden nachgetragen", schichtDatum: "2026-07-12" });
    const v = await verlaufListe();
    const k = (v || []).filter((e) => String(e.aktion || "").startsWith("korrektur_"));
    expect(k, "une correction tardive porte son nom dans l'histoire").toHaveLength(1);
    expect(k[0].akteur).toBe("EL");
    expect(k[0].grund).toBe("Stunden nachgetragen");
    expect(k[0].details.art, "et sa nature — Nachtrag, pas simple correction")
      .toBe("nachtrag");
  });
  it("la clôture et la réouverture d'un mois laissent chacune leur trace", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF",
      grund: "Nachtrag Kunde" });
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet"]);
    expect(a.verlauf[0].akteur).toBe("GF");
    expect(a.verlauf[1].grund, "rouvrir sans motif est impossible").toBe("Nachtrag Kunde");
  });
  it("une décision de Nachtrag garde QUI, QUOI et POURQUOI", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM", "geprüft");
    const g = await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    expect(g.verlauf[0]).toMatchObject({ von: "erfasst", nach: "pruefung",
      akteur: "PM", notiz: "geprüft" });
    expect(g.verlauf[0].ts, "et QUAND").toBeTruthy();
  });
});

describe("S413 · la GF voit tout · S414 · l'Administrator accède à Diagnose", () => {
  it("les profils de direction ont un accès complet, nommément", () => {
    expect(ALLES_ROLLEN).toContain("chefin");
    expect(DROLE_LABEL.chefin).toBe("Geschäftsführung");
    expect(DROLE_LABEL.master).toBe("Administrator");
  });
  it("le Master peut écrire dans TOUS les domaines", () => {
    for (const b of Object.keys(SCHREIB_BEREICHE))
      expect(darfSchreiben(b, "master"), b).toBe(true);
  });
  it("aucun autre profil ne peut écrire partout", () => {
    for (const d of DROLE_ORDER.filter((x) => x !== "chefin")) {
      const alle = Object.keys(SCHREIB_BEREICHE).every((b) => darfSchreiben(b, d));
      expect(alle, d).toBe(false);
    }
  });
});
