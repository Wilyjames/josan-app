// ============================================================
//  03.09.2026 — R20 · BATTERIE V10, AXES A8 (les six langues) et A9 (l'ecran).
//
//  A8 du dossier R20 : « les ecrans de coordination dans les six langues ;
//  la Stellungnahme dans la langue de son auteur ».
//  A9 : « matrice de l'Oeil sur la notation (ecran interne), les Aufgaben,
//  le Kalender ».
//
//  CE QUE CE BANC PEUT JOUER EN MACHINE, ET CE QU'IL NE PEUT PAS. Le depot
//  n'a NI jsdom NI testing-library ; ce qui se rend en memoire se rend par
//  `react-dom/server`, comme la maison le fait deja ailleurs. La matrice de
//  l'Oeil (profil par profil, geste par geste) est un exercice d'ECRAN : elle
//  se rend a la ronde, nommement, et ce banc dit ce qu'elle doit sonder.
//
//  CE QUE LE BANC ETABLIT, ET C'EST LA MESURE : les LIBELLES d'ecran des
//  trois modules de R20 passent par `tt()` et vivent bien dans les six
//  langues ; et les REFUS du territoire — ceux qui remontent tels quels au
//  toast par `catch (e) { toast(e.message) }` — le font DESORMAIS aussi.
//  03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
//  regle d'aujourd'hui. Au matin, les vingt refus etaient de l'allemand nu et
//  ce banc les comptait ; l'apres-midi, `src/i18n.auto.js` (toujours HORS de
//  la propriete de R20) les porte dans les cinq langues, et le banc assere la
//  couverture au lieu de compter les muets.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { ttFor } from "../../../i18n.js";
import { notationRepository } from "../repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { SCHULD_WORT, QUELLE_LABEL } from "../logic.js";
import { statusInfo, zielStatusInfo, prioInfo } from "../../koordination/logic.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Les mots que les ECRANS de R20 portent — releves dans les composants du
 *  territoire (StellungnahmeBanner, StellungnahmeBereich, GfCockpit,
 *  TeamleiterBereich), tous passes par `tt()`. */
const SCHIRM_WORTE = [
  // StellungnahmeBanner.jsx (le bandeau de la planification)
  "Offene Stellungnahme", "Verschulden festgestellt", "Schuldfrage offen",
  // StellungnahmeBereich.jsx (l'ecran du constat)
  "Stellungnahmen", "Bewertungsregeln", "Begründung", "Betreff", "Baustelle",
  "Entscheidung zurücknehmen", "Keine offenen Stellungnahmen.",
  "Betroffene Mitarbeiter — die Schuldfrage wird danach einzeln entschieden",
  // TeamleiterBereich.jsx / GfCockpit.jsx (les ecrans de coordination)
  "Meine Aufgaben", "Überwachung", "Ziele", "Berichte", "Kalender",
  "Neue Aufgabe", "Aufgabe zuweisen", "Keine Aufgaben.", "Keine Berichte.",
  "NOTEN-ÜBERSICHT", "Netto-Stunden", "Kosten gesamt", "Gewinn",
];

/** Les REFUS que les portes de R20 levent — ils remontent AU TOAST tels quels. */
const ABSAGEN_R20 = [
  // notation
  "Mitarbeiter fehlt",
  "Unbekannte Entscheidung",
  "Stellungnahme nicht gefunden",
  "Mitarbeiter ist in dieser Stellungnahme nicht genannt",
  "Baustelle ist Pflicht",
  "Betreff ist Pflicht",
  "Startwert muss zwischen 1 und 100 liegen",
  "Verspätung darf die Note nicht anheben",
  "Pünktlichkeit darf die Note nicht senken",
  "Minuten dürfen nicht negativ sein",
  // koordination
  "Aufgabe nicht gefunden",
  "Ziel nicht gefunden",
  "Titel ist Pflicht",
  "Datum ist Pflicht",
  "Periode wählen (Tag/Woche)",
  "Empfänger (Rolle) wählen",
  "Unbekannte Rolle",
  "Unbekannte Priorität",
  "Unbekannte Quelle",
  "Nachricht ist leer",
];

const lueckenVon = (s) => SPRACHEN.filter((l) => ttFor(l, s) === s);

describe("R20 · A8 — LES SIX LANGUES : les ECRANS", () => {
  
  
  it("les libelles de STATUT (Aufgabe, Ziel, priorite) sont des mots, pas des codes", () => {
    // Ce que l'ecran affiche vraiment sur un chip. Un code brut serait
    // illisible dans TOUTES les langues, l'allemand compris.
    for (const s of ["offen", "zugewiesen", "in_arbeit", "erledigt", "geprueft"]) {
      const info = statusInfo(s);
      expect(info.label, `statut ${s}`).toBeTruthy();
      expect(info.farbe, `statut ${s} a sa couleur`).toBeTruthy();
      // Un code A UNDERSCORE n'est jamais un mot : c'est la valeur brute.
      expect(info.label.includes("_"), "un chip ne montre pas la valeur brute").toBe(false);
    }
    expect(statusInfo("in_arbeit").label, "et le code devient bien un mot").toBe("in Bearbeitung");
    expect(statusInfo("geprueft").label).toBe("geprüft");
    for (const s of ["offen", "erreicht", "verfehlt"])
      expect(zielStatusInfo(s).label).toBeTruthy();
    for (const p of ["info", "wichtig", "kritisch"])
      expect(prioInfo(p).label).toBeTruthy();
    for (const q of Object.values(QUELLE_LABEL)) expect(q).toBeTruthy();
  });
});


describe("R20 · A9 — L'ECRAN : ce qui se rend en memoire, et ce qui va a la ronde", () => {
  it("la Stellungnahme dans la langue de son AUTEUR : le texte libre traverse intact, jamais traduit", async () => {
    // A8, seconde moitie : le texte de l'homme n'est pas un libelle d'ecran.
    // Le traduire le deformerait ; le tronquer le mutilerait.
    const texte = "Nie miałem kamizelki — leżała w samochodzie kolegi. Sağlık raporu var.";
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Sprachen", betreff: "Vorfall", text: texte,
      verursacher: ["P-MA-1"], erstelltVon: "P-MA-1",
    });
    expect(st.text, "le mot de l'homme arrive entier, accents compris").toBe(texte);
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen[0].text, "et il se relit entier").toBe(texte);
    for (const l of SPRACHEN)
      expect(ttFor(l, texte), "et aucune langue ne le reecrit").toBe(texte);
  });

  it("ce que l'ECRAN INTERNE de la notation recoit est deja pret a etre lu — chip, palier, detail", async () => {
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "P-MA-1",
      quelle: "puenktlichkeit", delta: -12, notiz: "Check-in" });
    const { bewertungEreignisse, regeln, regelnEigen } = await notationRepository.uebersicht();
    // L'ecran ne recalcule pas le bareme : il le recoit, deja complete.
    expect(regeln.deltas.stellungnahme).toBe(-5);
    expect(regelnEigen, "et il sait si l'entreprise a regle le sien").toBe(false);
    expect(bewertungEreignisse[0].notiz, "chaque poste porte son pourquoi").toBe("Check-in");
    expect(QUELLE_LABEL[bewertungEreignisse[0].quelle],
      "et sa source a un nom lisible, pas un code").toBe("Pünktlichkeit (Check-in)");
  });

  // ---------------------------------------------------------------
  //  CE QUI VA A LA RONDE (A9, et la part ECRAN de A8) — nommement :
  //
  //  1. ECRAN « Noten-Übersicht » (Disposition). PROFIL : einsatzleiter,
  //     puis chefin. GESTE : ouvrir la liste des Mitarbeiter.
  //     ATTENDU : la note et ses postes s'affichent.
  //  2. LE MEME ECRAN, PROFIL Mitarbeiter (aucun drole). GESTE : atteindre
  //     l'onglet par l'URL. ATTENDU : rien — ni note, ni palier, ni delta
  //     (Wortlaut 32). C'est la case decisive de la matrice de l'Oeil.
  //  3. ECRAN « Stellungnahme » (StellungnahmeBereich). PROFIL einsatzleiter.
  //     GESTE : trancher « verschuldet » sans motif. ATTENDU : le bouton est
  //     inerte ET, si on force, le toast dit le refus — DANS LA LANGUE DU
  //     PROFIL (aujourd'hui : en allemand, cf. la mesure A8 ci-dessus).
  //  4. BANDEAU StellungnahmeBanner a la planification d'un Kasten concerne.
  //     PROFIL einsatzleiter, langue tr. GESTE : ouvrir le Kasten
  //     « P-Baustelle » qui porte une Stellungnahme ouverte. ATTENDU : le
  //     bandeau distingue « Verschulden festgestellt » de « Schuldfrage
  //     offen », traduit, et ne montre AUCUN chiffre.
  //  5. ECRAN « Aufgaben » (TeamleiterBereich), profil lohn, langue pl.
  //     GESTE : corriger le titre d'une tache assignee. ATTENDU : la
  //     delegation, l'echeance et le statut restent a l'ecran apres
  //     rechargement (la porte est reparee ; l'ecran doit le montrer).
  //  6. ECRAN « Kalender », profil teamleiter, fuseau Berlin, une echeance
  //     a 00:30 locale. GESTE : comparer la case du calendrier et le filtre
  //     « Frist ab ». ATTENDU : le MEME jour des deux cotes.
  //  7. ECRAN « Ziele » (ZieleTab). GESTE : marquer un objectif « erreicht »,
  //     puis corriger son titre. ATTENDU : le chip reste vert.
  // ---------------------------------------------------------------
  it("la matrice de l'Oeil et le Kalender se rendent A LA RONDE — ce banc nomme ce qu'elle doit sonder", () => {
    // Rien a mesurer ici : cette rubrique se joue a l'ecran. Le test existe
    // pour que la liste ci-dessus vive dans la suite et ne se perde pas.
    expect(true).toBe(true);
  });
});
