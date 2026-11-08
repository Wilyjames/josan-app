// ============================================================
//  BLOC BE · projektmanager · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S173  pm-projekt-anlegen  Projekte › Neues Projekt (créer une Maßnahme)
//   S174  pm-baustellen-uebernehmen  Projekte › Baustellen übernehmen (rattacher les numéros du plan)
//   S174  pm-projekt-bearbeiten  Projekte › Soll, Budget, Preise, Ist-Korrektur
//   S174  pm-katalog-preis  Projekte › Kundenkatalog — prix de vente par code, par client
//   S175  pm-projekt-loeschen  Projekte › Projekt löschen (avec ses Nachträge)
//   S175  pm-nachtrag-candidat  Nachträge › « Als Nachtrag erfassen » (le candidat détecté par la machine)
//   S175  pm-nachtrag-circuit  Nachträge › Faire avancer le circuit (Prüfung → Eingereicht)
//   S176  pm-nachtrag-decision  Nachträge › La décision du client — ce que le Projektmanager voit sans pouvoir trancher
//   S176  pm-nachtrag-abrechnen  Nachträge › Abrechnet (dernière étape, définitive)
//   S176  pm-pdf-export  Projekte / Nachträge › Export PDF
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. UN SEUL ECRAN, TROIS ETAGES. Tout ce lot vit dans « Projekte &
//     Nachträge » (groupe PROJEKTMANAGEMENT, vue projekte,
//     ProjekteBereich.jsx). Etage 1 : les cartes de projet, le
//     Baustellen-Register, le Preiskatalog. Etage 2 : UN projet ouvert, avec
//     ses sections Baustellen, Soll, Verlauf, Kandidaten, Nachtraege.
//     `wo()` dit lequel des deux est sous les yeux, et il le dit par la
//     PRESENCE de la section Soll, jamais par un titre traduit.
//
//  2. LA LANGUE DE L ECRAN N EST PAS UNE PREUVE. Tous les libelles de cet
//     ecran passent par tt() : un poste laisse en francais rendrait
//     « Enregistrer » la ou l allemand dit « Anlegen ». Chaque lecture vise
//     donc une CLASSE, un EMOJI ou une POSITION que la traduction ne touche
//     pas :
//       · les sections     → .sec-n porte 📁 🛠 🎯 📈 💡 ⚖ (jamais traduits)
//       · une carte projet → .kf-item.klickbar, ses .kf-chip, ses .pj-mz
//       · un Nachtrag      → .kf-item de la section ⚖ ; chips[0] = le numero,
//                            chips[1] = le STATUT, et c est la CLASSE de
//                            cette pastille qui tranche (grau/orange/gruen/
//                            rot/blau), jamais le mot du bouton d a cote
//       · une transition   → un bouton dont le texte commence par « → » ;
//                            leur NOMBRE et leur ORDRE viennent de
//                            NACHTRAG_UEBERGANG, donc ils se comptent au
//                            lieu de se lire
//       · la boite         → .modal-bg .modal.frage-box, .m-actions .btn-prim
//       · un toast         → [data-testid="toast"] et son data-typ ; le TEXTE
//                            est traduit, le TYPE (ok / warn / err) ne l est pas
//
//  3. ON MESURE L EFFET, JAMAIS LE CLIC. « Projekt löschen » et
//     « abgerechnet » passent par la boite de la maison (frage) : le clic sur
//     le bouton de la ligne n ouvre qu une question. Chaque geste confirme
//     DANS la boite, puis relit la liste jusqu a ce que le fait paraisse.
//
//  4. UN PIEGE DE REACT MESURE DANS CE COMPOSANT. Les formulaires de saisie
//     (Neues Projekt, Nachtrag frei, Begründung d un candidat) sont des
//     champs CONTROLES dont le gestionnaire ecrit { ...form, champ: valeur }
//     en fermeture sur l etat courant. Poser neuf champs dans un seul
//     page.evaluate ne garderait que le DERNIER : les neuf gestionnaires
//     partagent la meme fermeture, tant qu aucun rendu n a eu lieu. Chaque
//     champ se pose donc dans son propre appel, avec une respiration entre
//     deux. Les champs du SOLL, eux, sont NON controles et ecrivent au
//     `blur` : on leur donne le focus, on pose la valeur, on les quitte, et
//     on attend que l ecriture soit partie avant le champ suivant.
//
//  5. LES PRECONDITIONS SE FABRIQUENT A L ECRAN. Le monde des quatorze jours
//     ne porte aucune Maßnahme : ce lot cree la sienne (etage 1, formulaire
//     « Neues Projekt »), lui donne son Soll, son prix et sa correction d Ist
//     — et c est CE reglage qui fait naitre le candidat Nachtrag que le
//     document decrit. Rien ne passe par la base. Le projet porte le tampon
//     du lancement : deux lancements ne se marchent pas dessus.
//     Le candidat ne demande AUCUN chantier reel : `mitIstKorrektur`
//     (logic.js:221-231) pose la valeur saisie dans `ist.stunden[code]` meme
//     quand le plan n a rien a dire de ce projet, et `nachtragKandidaten`
//     (logic.js:308-317) en tire l ecart. Le projet de ce lot n a donc pas
//     besoin d un client de la campagne pour que les huit autres gestes
//     jouent.
//
//  6. CE QUE CE LOT S INTERDIT (ordre du 13.09 : « ne pas effacer les
//     donnees de test »), et ce qu il RENONCE a jouer plutot que d y
//     toucher.
//       · « Projekt löschen » n efface que le projet jetable que ce lot
//         vient de creer pour lui, sous un nom qui n appartient qu a ce
//         lancement.
//       · « abgerechnet » est un statut SANS RETOUR (NACHTRAG_UEBERGANG
//         .abgerechnet = [], aucun Papierkorb). Il ne se joue donc QUE sur
//         une ligne dont la Begründung porte la marque de ce lot
//         (« BE-PM … »), ou sur le numero que pm-nachtrag-circuit vient de
//         poser dans CE lancement. Le prefixe du PROJET ne suffit pas : le
//         lot gf-2 depose son propre temoin « BE-GF2 · Nachtrag » a 0,00 €
//         dans le PREMIER projet venu, qui est souvent un projet BE. Le
//         pousser a « abgerechnet » condamnerait sa recette pour toujours.
//         Quand aucune ligne ne porte la marque, ce geste rend BLOCKED en
//         nommant la precondition — il ne se rabat sur aucune autre.
//       · « Baustellen übernehmen » verse les A-Nummern et les noms de
//         chantier d un client DANS un projet. Fait avec un client de la
//         campagne, il annexe le plan des quatorze jours : `unbekannteNummern`
//         (logic.js:479-494) cesse de proposer ces numeros pour tout le
//         monde, `gehoertZuProjekt` (logic.js:62-69) rattache les Einsätze
//         reels au projet de la recette, et RIEN ne le defait. Le client du
//         projet de travail est donc choisi HORS de la campagne ; quand le
//         Baustellen-Register n en offre aucun — c est le cas du monde
//         VT2609, dont les sept chantiers portent six clients, tous de la
//         campagne —, le projet nait sous un client neuf et ce geste rend
//         BLOCKED faute de Vorschläge. Un BLOCKED honnete vaut mieux qu un
//         vert paye par une annexion.
//     Ce que ce lot LAISSE derriere lui : son projet de travail, son projet
//     jetable (supprime), son client de catalogue et ses Nachträge — tous
//     fabriques par lui, tous marques « BE-PM ». Rien n est remis « comme
//     avant » : ce lot ne le promet pas, il se contente de ne rien prendre.
//
//  7. LE CADRE : rien de ce lot ne touche septembre (ni paie, ni Schicht) —
//     la Monatssperre n a donc aucune prise ici, et aucun geste n a besoin de
//     deplacer l horloge.
// ============================================================
//  24.09.2026 — CE QUE LE TOUR 4 A MESURE, ET CE QUI CHANGE (deux ancres).
//
//  ⑧ « BAUSTELLEN ÜBERNEHMEN » A UN OBJET, ET IL N EST PAS A LA CAMPAGNE.
//     Le point 6 disait vrai : le monde VT2609 ne porte que des clients de la
//     campagne, et ce lot refuse de les annexer. Le bloc BE s est donc donne
//     un CONTRAT : le lot einsatzleiter-2 pose a chaque tour, AVANT ce profil,
//     le Kasten « BE-EL2 Probekasten 2026-10-07 » (jeudi 08.10, A-Nummer
//     BE-EL2-A1), et y ecrit le Kunde du contrat (KUNDE_STABIL, plus bas).
//     Le client de ce lot devient
//     STABLE (il changeait a chaque lancement : « BE-PM Kunde <tampon> », que
//     personne d autre ne pouvait porter), et le geste se joue dans un projet
//     A LUI, « BE-PM Kundenprojekt », cree une seule fois et repris par son
//     titre. Il rattache la SEULE vignette du contrat (« BE-EL2 … »), relit
//     le rattachement apres un rechargement, puis le RETIRE par les « × » de
//     « BAUSTELLEN DES PROJEKTS » et relit ce retrait apres un second
//     rechargement : la vignette doit etre revenue. Le PASS porte les deux
//     relectures ; le retrait est tente sur TOUS les chemins de sortie, et
//     ce qui resterait est nomme dans `rueckstand`. Tant que le Kasten ne
//     porte pas le Kunde, le geste rend BLOCKED en nommant la decision, et ne
//     cree rien.
//  ⑨ « ABGERECHNET » NE SE BRULE PAS SUR UN DELAI. La cible est sans retour :
//     45 s pour relire la pastille bleue, sous le balayage ou une ecriture met
//     une a trois minutes, faisaient d un Nachtrag facture un FAIL — et le
//     genehmigt etait consomme. L effet s attend 240 s par element, puis se
//     relit apres UN rechargement ; un FAIL ne se prononce qu apres lui.
// ============================================================
import { mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { warten, hatBetrag, schreibungenAbwarten, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";

// Le tampon de CE lancement : les objets fabriques ici s en servent pour
// porter un nom unique, relisible, et jamais confondu avec ceux d hier.
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
// LA MARQUE DE CE LOT. Elle ne sert pas a faire joli : c est elle, et rien
// d autre, qui autorise un geste sans retour (« abgerechnet ») a s exercer
// sur une ligne. Le lot gf-2 porte « BE-GF2 », la campagne n en porte
// aucune : un objet sans marque BE-PM n appartient pas a cette recette.
const MARKE = "BE-PM";
/** 24.09.2026 (tour 8) — LE CONTRAT DU KUNDE, NOMME LA OU IL MANQUE. La
 *  vignette « übernehmen » n existe que pour une Baustelle au plan dont le
 *  Kunde est celui du projet. Le moyeu du lot einsatzleiter-2 ecrit ce Kunde
 *  sur le jeudi du Kasten du contrat.
 *  La decision n°19 du pupitre — « faut-il accepter que la recette ajoute un
 *  Kunde au Kundenstamm ? » — n a plus d objet : le contrat prend un nom de
 *  `KUNDEN_STANDARD` (src/lib/stammdaten.js:4), que le Kundenstamm porte
 *  toujours. `kundeMerken` (App.jsx:4080) sort alors a sa premiere ligne, rien
 *  n est ecrit aux Stammdaten, et le groupe du Baustellen-Register s en va
 *  avec le Kasten (`beHubAbbauen`). Un nom NEUF aurait ete sans retour :
 *  `kunden:` n est ecrit qu en App.jsx:4081 et aucun ecran ne retire un
 *  Kunde. */
const KUNDE_VERTRAG = "CONTRAT DU BLOC BE : le Kunde du Kasten du moyeu est ecrit par le lot einsatzleiter-2 (semoir SAAT « be-hub »), sur le jeudi du « BE-EL2 Probekasten »";
const NOM_PROJEKT = `${MARKE} Massnahme ${LAUF}`;
const PNR_PROJEKT = `${MARKE}-${LAUF}`;
const SHARE_ID = `SHARE-${LAUF}`;
const SAP_NR = `SAP-${LAUF}`;
// Une periode LARGE : elle couvre toute la fenetre de la campagne, pour
// qu aucun Einsatz rattache ne tombe « ausserhalb des Zeitraums » et
// n ajoute un candidat que ce lot n a pas voulu.
const ZEIT_VON = "2026-09-01";
const ZEIT_BIS = "2026-12-31";
const BUDGET_ANLAGE = 20000;
const BUDGET_GEAENDERT = 24000;
// Le triplet qui fabrique le candidat du document : dix heures vendues,
// quarante faites (correction d Ist a la main), cinquante euros l heure.
// Ecart : trente heures, mille cinq cents euros.
const SOLL_H = 10;
const PREIS_H = 50;
const IST_H = 40;
const KANDIDAT_BETRAG = (IST_H - SOLL_H) * PREIS_H;
// Le catalogue se regle sur un Kunde A PART : un prix pose sur un client de
// la campagne deviendrait le prix par defaut de SES projets.
const KATALOG_KUNDE = `${MARKE} Katalog ${LAUF}`;
const KATALOG_PREIS = 88;
const NOM_LOESCH = `${MARKE} Loeschprobe ${LAUF}`;
// Le prefixe qui distingue les projets du bloc BE de ceux de la campagne.
const BE_PREFIX = "BE-";
// 24.09.2026 — LE CONTRAT DU BLOC BE (⑧ de l en-tete). Le Kunde est STABLE :
// c est lui que le lot einsatzleiter-2 ecrit dans le Kasten « BE-EL2
// Probekasten 2026-10-07 ». Le projet qui l accueille porte un titre stable
// lui aussi : il se reprend, il ne se recree pas.
// 24.09.2026 (tour 8) — CE N EST PAS UN NOM « BE- », ET C EST VOULU. Ecrire un
// Kunde INCONNU dans le champ Kunde d un jour declenche `kundeMerken`
// (App.jsx:6142 → 4081), le seul ecrivain de `stammdaten.kunden` de toute
// l app — et aucun ecran ne retire jamais un Kunde de cette liste. Un
// « BE-PM Kunde » serait donc une trace SANS RETOUR dans les Stammdaten du
// monde. On prend un nom de `KUNDEN_STANDARD` (src/lib/stammdaten.js:4), que
// `mitStandardStammdaten` refond dans `kunden` a chaque lecture : la liste
// `#k2-kunden` le porte toujours, `kundeMerken` sort a sa premiere ligne, et
// rien n est ecrit. « Fwd » n apparait nulle part dans le jeu de donnees de la
// campagne : le groupe du Baustellen-Register ne contient donc que le Kasten
// du contrat, et il s en va avec lui. La SEULE vignette cliquee reste celle
// qui porte EL2_MARKE (plus bas) : meme si ce groupe portait un jour autre
// chose, ce lot le refuserait en le nommant.
// Il DOIT valoir HUB_KUNDE de be/einsatzleiter-2.mjs ; le banc
// src/__tests__/v10.be-hub-kunde.test.js tient les deux ensemble.
const KUNDE_STABIL = "Fwd";
const KUNDEN_PROJEKT = `${MARKE} Kundenprojekt`;
const KUNDEN_PNR = `${MARKE}-KUNDE`;
// La seule vignette que ce lot a le droit de rattacher : celle du Kasten du
// contrat. Toute autre, meme sous le Kunde du contrat, est refusee.
const EL2_MARKE = "BE-EL2";
// REZEPTE et memoire du bloc BE : 240 s par element, jamais moins.
const ELEMENT_S = 240;

// Les emojis des sections, passes en ARGUMENT a chaque lecture de page :
// une chaine d argument traverse la serialisation sans surprise.
const IC = {
  kopf: "\u{1F4C1}",        // 📁 la liste, et l en-tete d un projet ouvert
  baustellen: "\u{1F6E0}",  // 🛠 BAUSTELLEN DES PROJEKTS
  soll: "\u{1F3AF}",        // 🎯 SOLL
  verlauf: "\u{1F4C8}",     // 📈 VERLAUF (les periodes)
  kandidaten: "\u{1F4A1}",  // 💡 NACHTRAG-KANDIDATEN
  nachtraege: "⚖",     // ⚖ NACHTRÄGE
  register: "\u{1F5C2}",    // 🗂 Baustellen-Register
  katalog: "\u{1F4B6}",     // 💶 Preiskatalog je Kunde
  pfeil: "→",          // → le prefixe de tout bouton de transition
  zurueck: "←",        // ← Alle Projekte
  pdf: "\u{1F4C4}",         // 📄 les deux boutons d export
};

// Ce que ce lancement a fabrique, pour que les gestes suivants le retrouvent
// sans le recreer. Un lancement partiel (be-lauf --anker …) les trouve vides
// et repart du projet BE le plus recent, ou en cree un.
let projektTitel = null;
let nachtragNr = null;

// ------------------------------------------------------------
//  Les outils de ce lot.
// ------------------------------------------------------------

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  REZEPTE §7.7 : on attend le FAIT, jamais une duree. */
async function bisWahr(lire, pruefen, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(400);
  }
}

/** La cle d un toast : son TYPE et son TEXTE. Le DOM n en porte aucun
 *  identifiant (App.jsx:1917 : la cle React ne sort pas), deux toasts au
 *  meme texte sont donc indiscernables — d ou `toastsRuhe` ci-dessous. */
const toastKey = (t) => t.typ + "|" + t.text;

/** Ce qui est A L ECRAN maintenant, en cles. A relever JUSTE avant le clic. */
async function toastSchluessel(page) {
  try {
    return new Set(await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
      .map((t) => (t.getAttribute("data-typ") || "") + "|" + (t.innerText || "").replace(/\s+/g, " ").trim())));
  } catch { return new Set(); }
}

/** Attend que l aire des toasts soit VIDE.
 *
 *  POURQUOI CE DETOUR. Un toast d erreur vit NEUF secondes (App.jsx:2289,
 *  TOAST_MS.err = 9000), un succes 2,6 s. Entre deux gestes de cette recette
 *  il s ecoule deux a trois secondes : sans ce silence, le toast du geste
 *  PRECEDENT est encore la quand on lit celui du geste courant, et la recette
 *  rend le compte rendu de l etape d avant pour celui de l etape en cours.
 *  Filtrer les cles deja vues ne suffit pas quand les deux gestes posent le
 *  MEME texte (deux exports PDF reussis de suite) : seul un ecran vide entre
 *  les deux rend la mesure univoque. */
async function toastsRuhe(page, sekunden = 14) {
  const r = await bisWahr(
    () => page.evaluate(() => ({ n: document.querySelectorAll('[data-testid="toast"]').length })),
    (x) => x.n === 0, sekunden);
  return r.ok;
}

/** Les toasts VUS pendant la fenetre : le texte est traduit, le TYPE ne l est
 *  pas (ok 2,6 s · warn 7 s · err 9 s, App.jsx TOAST_MS). On accumule, parce
 *  qu un toast de 2,6 s disparait entre deux relectures.
 *  `vorher` : l ensemble des cles relevees AVANT le geste ; elles sont
 *  ecartees, parce qu elles racontent ce qui s est passe avant lui. */
async function toaster(page, { sekunden = 10, bisEiner = true, vorher = null } = {}) {
  const fin = Date.now() + sekunden * 1000;
  const gesehen = new Map();
  for (;;) {
    let jetzt = [];
    try {
      jetzt = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
        .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));
    } catch { jetzt = []; }
    for (const t of jetzt) if (!(vorher && vorher.has(toastKey(t)))) gesehen.set(toastKey(t), t);
    const liste = [...gesehen.values()];
    if (bisEiner && liste.length) return liste;
    if (Date.now() > fin) return liste;
    await warten(250);
  }
}

/** Le nombre derriere un montant AFFICHE. `euro()` (lib/format.js) met une virgule decimale et,
 *  depuis AUD-D17-301 (04.11.2026), le point de milliers : « 1.500,00 € » (le point tombe ici).
 *  L espace qui precede l euro peut etre insecable — on ne garde donc que
 *  les chiffres, le signe et la virgule. */
const euroZahl = (txt) => {
  const s = String(txt || "").replace(/[^0-9,\-]/g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};

const fehlerToast = (liste) => (liste || []).find((t) => t.typ === "err") || null;
/** REZEPTE §6.4 : la collision d ecriture n est pas un defaut de l app. */
const istKollision = (liste) => (liste || []).some((t) => /zwischenzeitlich|geändert|geandert/i.test(t.text));

/** Ou sommes-nous : la liste des projets, ou UN projet ouvert ?
 *  La section 🎯 (SOLL) n existe qu a l etage 2 ; le Baustellen-Register 🗂
 *  n existe qu a l etage 1. Aucun titre traduit n entre dans ce jugement. */
const wo = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = (emoji) => [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(emoji);
  });
  const kopf = sek(E.kopf);
  const soll = sek(E.soll);
  const register = [...document.querySelectorAll(".kf-item")].some((k) => {
    const h = k.querySelector(".kf-item-h");
    return h && (h.innerText || "").includes(E.register);
  });
  return {
    stufe: soll ? "projekt" : (kopf && register ? "liste" : (kopf ? "liste?" : "?")),
    titel: kopf ? n((kopf.querySelector(".sec-t") || {}).innerText) : null,
    karten: document.querySelectorAll(".kf-item.klickbar").length,
    seite: n((document.querySelector(".content") || document.body).innerText).slice(0, 180),
  };
}, IC);

/** Atteint l ecran Projekte par le menu. Le groupe et l entree sont ceux de
 *  App.jsx l.2086 ; la vue « projekte » ne se traduit pas et tranche. */
async function zuProjekte(page, o) {
  // Une boite restee ouverte (un geste interrompu au milieu de sa question)
  // couvre l ecran et ferait echouer TOUS les gestes suivants sur un clic
  // qui ne part pas. On la referme sans rien decider avant de naviguer :
  // annuler est le choix sans consequence.
  if (await boxOffen(page)) { await boxAbbrechen(page); await warten(400); }
  const r = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", { vue: "projekte" });
  await warten(700);
  return r;
}

/** L etage 1 (la liste des projets), quel que soit l endroit d ou l on part. */
async function zurListe(page, o) {
  const nav = await zuProjekte(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Projekte & Nachträge » non atteint : ${nav.grund || "?"}`, nav };
  let w = await wo(page);
  if (w.stufe === "projekt") {
    // Le bouton « ← Alle Projekte » de l en-tete du projet : la fleche ne se
    // traduit pas, le mot qui la suit, si.
    const zurueck = await page.evaluate((E) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(E.kopf);
      });
      const b = sek && [...sek.querySelectorAll(".sec-act button")].find((x) => n(x.innerText).startsWith(E.zurueck));
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, IC);
    if (zurueck) {
      const zu = await bisWahr(() => wo(page), (x) => x.stufe === "liste", 15);
      w = zu.wert || w;
    }
  }
  if (w.stufe !== "liste") {
    // Repli : sortir de la vue et y revenir REMONTE le composant, donc
    // l etage 1 (offenId repart a null). « Meine Aufgaben » est au socle
    // commun, ce profil l a toujours.
    await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben", { vue: "todos" });
    await warten(600);
    await zuProjekte(page, o);
    const zu = await bisWahr(() => wo(page), (x) => x.stufe === "liste", 15);
    w = zu.wert || w;
  }
  return { ok: w.stufe === "liste", w, grund: w.stufe === "liste" ? "" : `l ecran Projekte ne rend pas sa liste de projets (etat lu : ${w.stufe})` };
}

/** Les cartes de projet de l etage 1 — titre, pastilles, ligne meta. */
const kartenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item.klickbar")].map((k) => ({
    titel: n((k.querySelector(".kf-item-t") || {}).innerText),
    chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({
      text: n(c.innerText), klasse: n(c.className).replace("kf-chip", "").trim(),
    })),
    meta: [...k.querySelectorAll(".kf-item-z .pj-mz")].map((m) => n(m.innerText)),
    zeile: n(k.innerText).slice(0, 220),
  }));
});

/** Ouvre la carte dont le titre est exactement `titel`. */
async function karteOeffnen(page, titel) {
  const ok = await page.evaluate((t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".kf-item.klickbar")]
      .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText) === n(t));
    if (!k) return false;
    k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return true;
  }, titel);
  if (!ok) return { ok: false, grund: `aucune carte de projet ne porte le titre « ${titel} »` };
  const auf = await bisWahr(() => wo(page), (x) => x.stufe === "projekt", 20);
  return { ok: auf.ok, w: auf.wert, grund: auf.ok ? "" : "la carte a ete cliquee mais l etage 2 (section SOLL) ne se rend pas" };
}

/** L en-tete d un projet ouvert : ses numeros, ses six chiffres, sa jauge. */
const projektKopfLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.kopf);
  });
  if (!sek) return null;
  const balken = sek.querySelector(".pj-balken-t");
  return {
    titel: n((sek.querySelector(".sec-t") || {}).innerText),
    fakten: [...sek.querySelectorAll(".uk-fakten span")].map((s) => n(s.innerText)),
    zahlen: [...sek.querySelectorAll(".kf-item-z .pj-mz")].map((m) => n(m.innerText)),
    jauge: balken ? n(balken.innerText) : null,
    knoepfe: [...sek.querySelectorAll(".sec-act button")].map((b) => n(b.innerText)),
  };
}, IC);

// ------------------------------------------------------------
//  LE FORMULAIRE « NEUES PROJEKT » (etage 1).
//  Les champs se reconnaissent a leur FORME, jamais a leur etiquette :
//  le Kunde porte list="pj-kunden", les deux dates sont des input[type=date]
//  (DatumFeld couvre l input natif sans le remplacer), le budget est le seul
//  input[type=number]. Les six champs de texte suivent l ordre du JSX :
//  Titel, Kunde, Projekt-Nr, A-Nummern, Share-ID, SAP-Nr.
//
//  Rien ici ne fabrique de code a la volee (pas de new Function) : une page
//  qui porterait une politique de securite stricte le refuserait, et la
//  recette mourrait sur un detail qui n a rien a voir avec l ecran.
// ------------------------------------------------------------

/** Pose une valeur dans un champ CONTROLE du formulaire de creation.
 *  `art` vaut "text" (6 champs, dans l ordre du JSX), "datum" (2) ou "zahl"
 *  (le budget). Le champ suivant attend le rendu — point 4 de l en-tete. */
const formFeldSetzen = (page, art, index, wert) => page.evaluate(({ a, i, w }) => {
  const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
  if (!f) return { ok: false, grund: "le formulaire « Neues Projekt » n est pas ouvert" };
  const alle = [...f.querySelectorAll("input")];
  const liste = a === "datum" ? alle.filter((x) => x.type === "date")
    : a === "zahl" ? alle.filter((x) => x.type === "number")
      : alle.filter((x) => x.type !== "date" && x.type !== "number");
  const el = liste[i];
  if (!el) return { ok: false, grund: `le ${i + 1}e champ « ${a} » du formulaire est absent (${liste.length} presents)` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: el.value };
}, { a: art, i: index, w: wert });

/** Le meme geste pour le formulaire « Nachtrag frei erfassen » (section ⚖).
 *  `art` : "betreff", "menge", "betrag", "begruendung". */
const freiFeldSetzen = (page, art, wert) => page.evaluate(({ E, a, w }) => {
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.nachtraege);
  });
  const f = sek && sek.querySelector(".sec-b > .no-print .fgrid");
  if (!f) return { ok: false, grund: "le formulaire « Nachtrag frei erfassen » n est pas ouvert" };
  const breit = [...f.querySelectorAll(".f2 input.inp")];
  const el = a === "menge" ? f.querySelector("input.w-menge")
    : a === "betrag" ? f.querySelector("input.w-betrag")
      : a === "betreff" ? breit[0] : breit[1];
  if (!el) return { ok: false, grund: `le champ « ${a} » du formulaire libre est absent` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: el.value };
}, { E: IC, a: art, w: wert });

/** Ouvre le formulaire de creation et rend ce que l ecran offre. */
async function formularOeffnen(page) {
  const auf = await page.evaluate((E) => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes(E.kopf);
    });
    if (!sek) return { ok: false, grund: "aucune section « 📁 » (PROJEKTE & NACHTRÄGE) sur l ecran" };
    if (sek.querySelector(".sec-b > .fgrid.no-print.pj-abstand")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-act button");
    if (!b) return { ok: false, grund: "le bouton « ➕ Neues Projekt » de l en-tete est absent : le droit d ecriture (domaine nachtrag) manque a ce profil" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, schon: false };
  }, IC);
  if (!auf.ok) return auf;
  const da = await bisWahr(
    () => page.evaluate(() => {
      const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
      if (!f) return null;
      return {
        texte: [...f.querySelectorAll("input")].filter((x) => x.type !== "date" && x.type !== "number").length,
        daten: f.querySelectorAll('input[type="date"]').length,
        zahlen: f.querySelectorAll('input[type="number"]').length,
        kunde: !!f.querySelector('input[list="pj-kunden"]'),
        knoepfe: [...f.querySelectorAll(".fakt button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()),
      };
    }),
    (x) => x.texte >= 6 && x.daten >= 2 && x.zahlen >= 1, 15);
  if (!da.ok) return { ok: false, grund: `le formulaire « Neues Projekt » ne rend pas ses champs attendus (6 textes, 2 dates, 1 nombre) : ${JSON.stringify(da.wert)}` };
  return { ok: true, form: da.wert };
}

/** Remplit le formulaire champ par champ, puis clique « Anlegen ».
 *  Rend { ok, grund, toasts }. Aucun verdict ici : l appelant relit. */
async function projektAnlegen(page, felder) {
  const auf = await formularOeffnen(page);
  if (!auf.ok) return auf;
  // Le Kunde doit tomber dans le champ qui porte la liste du meme nom : si
  // l ordre du JSX changeait, on l apprendrait ici et non trois gestes plus loin.
  const kundeStelle = await page.evaluate(() => {
    const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
    const t = [...f.querySelectorAll("input")].filter((x) => x.type !== "date" && x.type !== "number");
    return t.findIndex((x) => x.getAttribute("list") === "pj-kunden");
  });
  if (kundeStelle !== 1) {
    return { ok: false, grund: `le champ « Kunde » (list=pj-kunden) n est pas le second champ de texte du formulaire mais le ${kundeStelle + 1}e : l ordre des champs a change, la recette ne pose plus au bon endroit` };
  }
  const paare = [
    ["text", 0, felder.titel],
    ["text", 1, felder.kunde],
    ["text", 2, felder.pnr],
    ["text", 3, felder.anrs || ""],
    ["text", 4, felder.shareId || ""],
    ["text", 5, felder.sap || ""],
    ["datum", 0, felder.von || ""],
    ["datum", 1, felder.bis || ""],
    ["zahl", 0, felder.budget == null ? "" : felder.budget],
  ];
  const gesetzt = [];
  for (const [art, index, wert] of paare) {
    if (wert === "" || wert == null) continue;
    const r = await formFeldSetzen(page, art, index, wert);
    gesetzt.push({ art, index, wert, ok: r.ok, gelesen: r.wert });
    if (!r.ok) return { ok: false, grund: `un champ du formulaire ne se laisse pas remplir (valeur « ${wert} ») : ${r.grund}`, gesetzt };
    // Le gestionnaire ecrit { ...form, champ } en fermeture : sans ce rendu,
    // le champ suivant effacerait celui-ci (point 4 de l en-tete).
    await warten(260);
  }
  // Ce qui traine A L ECRAN avant le clic n est PAS la reponse a ce clic.
  const vorherToasts = await toastSchluessel(page);
  const geklickt = await page.evaluate(() => {
    const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
    const b = f && f.querySelector(".fakt .btn-dark");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton « Anlegen » (.fakt .btn-dark) du formulaire est absent ou desactive", gesetzt };
  const toasts = await toaster(page, { sekunden: 20, vorher: vorherToasts });
  return { ok: true, gesetzt, toasts, toasts_vorher: [...vorherToasts] };
}

// ------------------------------------------------------------
//  LA TABLE DU SOLL (etage 2, section 🎯).
//  Une colonne par code de fonction ; trois lignes, dans cet ordre :
//  Soll (h), Preis €/h, Ist (h) ✎. On lit l en-tete pour connaitre les
//  codes — le catalogue des fonctions se regle dans les Stammdaten, il
//  n est donc PAS une constante de recette.
// ------------------------------------------------------------
const sollTabelleLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.soll);
  });
  const t = sek && sek.querySelector(".table-scroll table.tbl");
  if (!t) return null;
  // Le premier <th> est vide (il coiffe la colonne des etiquettes).
  const spalten = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)).slice(1);
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => ({
    label: n((tr.querySelector("td.b") || {}).innerText),
    felder: [...tr.querySelectorAll("td input")].map((i) => ({
      wert: i.value, platzhalter: i.placeholder, klasse: n(i.className), zu: !!i.disabled,
    })),
  }));
  const kopf = sek.querySelector(".fgrid.no-print");
  return {
    spalten, zeilen,
    budget: kopf ? (kopf.querySelector('input[type="number"]') || {}).value : null,
    // Le drapeau du Ist corrige : l en-tete de la 3e ligne porte « ✎ », que
    // la traduction ne touche pas.
    istZeileMarke: zeilen[2] ? zeilen[2].label : null,
  };
}, IC);

/** Pose une valeur dans une case de la table du Soll (ligne 0/1/2, colonne par
 *  index) : ces champs sont NON controles et ecrivent au blur. */
const sollFeldSetzen = (page, zeile, spalte, wert) => page.evaluate(({ E, z, s, w }) => {
  const sek = [...document.querySelectorAll("section.sec")].find((x) => {
    const y = x.querySelector(".sec-n");
    return y && (y.innerText || "").includes(E.soll);
  });
  const t = sek && sek.querySelector(".table-scroll table.tbl");
  const tr = t && [...t.querySelectorAll("tbody tr")][z];
  const el = tr && [...tr.querySelectorAll("td input")][s];
  if (!el) return { ok: false, grund: "la case visee n existe pas dans la table du Soll" };
  if (el.disabled) return { ok: false, grund: "la case du Soll est desactivee : le droit d ecriture manque a ce profil" };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  const hatte = document.activeElement === el;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (hatte) el.blur(); else el.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  return { ok: true, wert: el.value, fokussiert: hatte };
}, { E: IC, z: zeile, s: spalte, w: wert });

/** Le champ Budget de la section Soll (le seul input[type=number] de sa grille). */
const sollBudgetSetzen = (page, wert) => page.evaluate(({ E, w }) => {
  const sek = [...document.querySelectorAll("section.sec")].find((x) => {
    const y = x.querySelector(".sec-n");
    return y && (y.innerText || "").includes(E.soll);
  });
  const el = sek && sek.querySelector('.fgrid.no-print input[type="number"]');
  if (!el) return { ok: false, grund: "le champ « Budget (€, vom Kunden) » de la section SOLL est absent" };
  if (el.disabled) return { ok: false, grund: "le champ Budget est desactive : le droit d ecriture manque" };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  const hatte = document.activeElement === el;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (hatte) el.blur(); else el.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  return { ok: true, wert: el.value };
}, { E: IC, w: wert });

// ------------------------------------------------------------
//  LES CANDIDATS (section 💡) ET LES NACHTRAEGE (section ⚖).
// ------------------------------------------------------------
/** Les cartes de CANDIDAT : celles qui portent le bouton « Als Nachtrag
 *  erfassen ». Les constats de nachtragErkennen vivent dans la meme section
 *  et n ont pas ce bouton : c est lui qui les distingue, pas leur texte. */
const kandidatenLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.kandidaten);
  });
  if (!sek) return null;
  const karten = [...sek.querySelectorAll(".kf-item.orange")].filter((k) => k.querySelector(".btn-dark"));
  return {
    kopf: n((sek.querySelector(".sec-t") || {}).innerText),
    karten: karten.map((k) => ({
      typ: n((k.querySelector(".kf-chip") || {}).innerText),
      betreff: n((k.querySelector(".kf-item-t") || {}).innerText),
      betrag: n((k.querySelector(".pj-zahl b") || {}).innerText),
    })),
    konstate: [...sek.querySelectorAll(".kf-item.orange")].filter((k) => !k.querySelector(".btn-dark"))
      .map((k) => n(k.innerText).slice(0, 140)),
  };
}, IC);

/** Les lignes de la section NACHTRÄGE. chips[0] = le numero, chips[1] = le
 *  STATUT (sa classe tranche : grau/orange/gruen/rot/blau). Les boutons de
 *  transition sont ceux dont le texte commence par la fleche. */
const nachtraegeLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.nachtraege);
  });
  if (!sek) return null;
  const items = [...sek.querySelectorAll(".sec-b > .kf-liste > .kf-item")];
  return {
    kopf: n((sek.querySelector(".sec-t") || {}).innerText),
    uebersicht: n((sek.querySelector(".sec-act") || {}).innerText),
    zeilen: items.map((k) => {
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      const knoepfe = [...k.querySelectorAll(".kf-lt-akt button")]
        .map((b) => ({ text: n(b.innerText), zu: !!b.disabled }));
      return {
        nr: chips[0] ? n(chips[0].innerText) : null,
        status: chips[1] ? n(chips[1].innerText) : null,
        statusKlasse: chips[1] ? n(chips[1].className).replace("kf-chip", "").trim() : null,
        karteKlasse: n(k.className).replace("kf-item", "").trim(),
        betreff: n((k.querySelector(".kf-item-t") || {}).innerText),
        betrag: n((k.querySelector(".pj-zahl b") || {}).innerText),
        // La Begründung, rendue « 💬 <texte> » dans la ligne meta
        // (ProjekteBereich.jsx:993). C est la seule marque DURABLE qu une
        // recette peut poser sur un Nachtrag : le Betreff d un candidat est
        // ecrit par la machine, le numero repart a N-001 dans chaque projet.
        begruendung: (() => {
          const s = [...k.querySelectorAll(".kf-item-z .fns")].map((x) => n(x.innerText))
            .find((t) => t.startsWith("💬"));
          return s ? s.replace(/^💬\s*/, "") : null;
        })(),
        uebergaenge: knoepfe.filter((b) => b.text.startsWith(E.pfeil)).map((b) => b.text),
        pdfKnopf: knoepfe.some((b) => b.text.includes(E.pdf)),
        grundFeld: !!k.querySelector("label.lbl input.inp"),
        // La ligne qui RELIT le motif d une decision : un enfant direct
        // `.fns` de la carte, pose apres la barre d actions.
        entscheidung: [...k.children].filter((c) => c.classList && c.classList.contains("fns"))
          .map((c) => n(c.innerText)).join(" | ") || null,
        zeile: n(k.innerText).slice(0, 260),
      };
    }),
  };
}, IC);

/** Clique le n-ieme bouton de transition de la ligne `nr`. L ordre vient de
 *  NACHTRAG_UEBERGANG (nachtrag.js), donc il se compte au lieu de se lire. */
const uebergangKlicken = (page, nr, index) => page.evaluate(({ E, nr, index }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.nachtraege);
  });
  const k = sek && [...sek.querySelectorAll(".sec-b > .kf-liste > .kf-item")].find((z) => {
    const c = z.querySelector(".kf-item-h .kf-chip");
    return c && n(c.innerText) === n(nr);
  });
  if (!k) return { ok: false, grund: `aucune ligne de Nachtrag ne porte le numero ${nr}` };
  const knoepfe = [...k.querySelectorAll(".kf-lt-akt button")].filter((b) => n(b.innerText).startsWith(E.pfeil));
  const b = knoepfe[index];
  if (!b) return { ok: false, grund: `la ligne ${nr} n offre pas de ${index + 1}e bouton de transition (elle en porte ${knoepfe.length})`, angeboten: knoepfe.map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » de la ligne ${nr} est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText), angeboten: knoepfe.map((x) => n(x.innerText)) };
}, { E: IC, nr, index });

/** La ligne `nr`, relue jusqu a ce que sa pastille porte la classe attendue. */
async function statusAbwarten(page, nr, klasse, sekunden = 45) {
  return bisWahr(
    async () => {
      const l = await nachtraegeLesen(page);
      return (l && l.zeilen.find((z) => z.nr === nr)) || null;
    },
    (z) => String(z.statusKlasse || "").split(/\s+/).includes(klasse), sekunden);
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (frage) — Bestaetigen.jsx.
//  Deux champs peuvent porter la meme classe `.frage-voll` : d abord celui
//  de `eingabe` (le motif), ensuite celui de `wort` (le mot a taper). Le
//  second se reconnait a son placeholder, qui EST le mot.
// ------------------------------------------------------------
const boxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  const felder = [...m.querySelectorAll(".frage-voll")];
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    okTitel: ok ? n(ok.title) : null,
    // `marke` : le <b> de l etiquette du bloc — « Zum Bestätigen dieses Wort
    // eingeben: <b>X</b> ». Le champ du MOT est le seul dont le placeholder
    // EST ce <b> (Bestaetigen.jsx:114-123). Aucune langue n entre la-dedans.
    felder: felder.map((f) => {
      const blk = f.closest(".frage-blk");
      const b = blk && blk.querySelector(".frage-lbl b");
      return { platzhalter: f.placeholder || "", wert: f.value || "", marke: b ? n(b.innerText) : "" };
    }),
  };
});

const boxFeldSetzen = (page, index, wert) => page.evaluate(({ i, w }) => {
  const m = document.querySelector(".modal-bg .modal.frage-box");
  const el = m && [...m.querySelectorAll(".frage-voll")][i];
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { i: index, w: wert });

const boxOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.click(); return true;
});

const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const boxOffen = (page) => page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));

// ------------------------------------------------------------
//  24.09.2026 — QUATRE OUTILS POUR LES GESTES QUI SE RELISENT AU MAGASIN
//  (pm-baustellen-uebernehmen, pm-nachtrag-abrechnen).
//
//  ① LA GUETTE DES TOASTS est celle de la maison (`toastsHorchen`,
//     _rz-el-gemeinsam.mjs) : posee AVANT tout script de la page, elle
//     survit aux rechargements, et `toastsHolen` rend ce qui est ne depuis le
//     dernier releve. On la vide juste avant le clic : ce qui vient ensuite
//     appartient au clic.
//  ② L EFFET S ATTEND PAR ELEMENT, 240 s au plus (`effektAbwarten`) : le
//     fait relu, ou le refus cite, ou la collision (REZEPTE §6.4). Jamais une
//     duree devinee.
//  ③ UN SEUL RECHARGEMENT, APRES QUE LA PAGE A FINI D ECRIRE (§7.16) :
//     `schreibungenAbwarten(page, 240)` puis `page.reload`. Apres lui, la
//     requete relit le magasin : c est cette relecture qui tranche.
//  ④ LA BOITE, QUELLE QU ELLE SOIT (`boxBeantworten`). Une boite peut porter
//     un motif ET un mot a taper, sous la meme classe `.frage-voll` : le mot
//     est le champ dont le placeholder EST le <b> de son etiquette
//     (Bestaetigen.jsx), tout autre champ recoit le motif du lot. Un bouton
//     qui reste ferme se dit avec son titre ; on ne force rien.
// ------------------------------------------------------------
async function effektAbwarten(page, lesen, pruefen, sekunden = ELEMENT_S) {
  const t0 = Date.now();
  const toasts = [];
  for (;;) {
    let lu = null;
    try { lu = await lesen(); } catch { lu = null; }
    try { toasts.push(...(await toastsHolen(page))); } catch { /* page en cours de rendu */ }
    const dauer = Math.round((Date.now() - t0) / 100) / 10;
    if (lu != null && pruefen(lu)) return { art: "effekt", lu, toasts, sekunden: dauer };
    if (istKollision(toasts)) return { art: "kollision", lu, toasts, sekunden: dauer };
    const refus = fehlerToast(toasts);
    if (refus) return { art: "refus", refus, lu, toasts, sekunden: dauer };
    if (Date.now() - t0 > sekunden * 1000) return { art: "zeit", lu, toasts, sekunden: dauer };
    await warten(600);
  }
}

/** La file videe, puis UN rechargement, puis la barre laterale. La guette
 *  des toasts se rearme d elle-meme (evaluateOnNewDocument) ; on la rearme
 *  aussi dans le document courant, par prudence. */
async function nachSchreibenNeuLaden(page) {
  const schreibungen = await schreibungenAbwarten(page, ELEMENT_S);
  await page.reload({ waitUntil: "domcontentloaded" });
  const seite = await bisWahr(() => page.evaluate(() => !!document.querySelector(".side-nav")), (x) => x === true, 30);
  if (!seite.ok) return { ok: false, schreibungen, grund: "la barre laterale n est pas revenue 30 s apres le rechargement" };
  try { await toastsHorchen(page); } catch { /* la guette posee avant les scripts suffit */ }
  return { ok: true, schreibungen };
}

async function boxBeantworten(page, motif, sekunden = 15) {
  const auf = await bisWahr(() => boxLesen(page), (x) => !!x, sekunden);
  if (!auf.ok) return { ok: false, grund: "le clic n a ouvert aucune boite de confirmation" };
  const box = auf.wert;
  const wort = box.felder.findIndex((f) => f.platzhalter && f.marke && f.platzhalter === f.marke);
  for (let i = 0; i < box.felder.length; i++) {
    await boxFeldSetzen(page, i, i === wort ? box.felder[i].platzhalter : motif);
    await warten(250);
  }
  const frei = await bisWahr(() => boxLesen(page), (x) => !!x && x.okFrei, 10);
  if (!frei.ok) {
    return { ok: false, box: frei.wert || box,
      grund: `le bouton de la boite « ${box.kopf} » reste ferme apres que ses ${box.felder.length} champ(s) ont ete remplis (titre du bouton : « ${(frei.wert && frei.wert.okTitel) || "—"} »)` };
  }
  if (!(await boxOk(page))) return { ok: false, box, grund: "le bouton de confirmation de la boite ne se laisse pas cliquer" };
  const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 10);
  return { ok: true, box, geschlossen: zu.ok };
}

// ------------------------------------------------------------
//  LE PROJET DE TRAVAIL DE CE LOT.
//  Un lancement complet le cree au premier geste ; un rejeu partiel
//  (be-lauf --anker …) le retrouve par son prefixe, ou en refait un.
// ------------------------------------------------------------
async function arbeitsProjekt(page, o, { erzwingen = false } = {}) {
  const liste = await zurListe(page, o);
  if (!liste.ok) return { ok: false, grund: liste.grund };
  const karten = await kartenLesen(page);
  if (!erzwingen) {
    const gewollt = projektTitel && karten.find((k) => k.titel === projektTitel);
    // 24.09.2026 — le Kundenprojekt (⑧) n est PAS un projet de travail : il
    // porte le Kunde du contrat et ne recoit ni Soll, ni Ist, ni Nachtrag.
    const irgendein = gewollt || [...karten].reverse().find((k) => k.titel.startsWith(BE_PREFIX)
      && !k.titel.startsWith(NOM_LOESCH) && k.titel !== KUNDEN_PROJEKT);
    if (irgendein) {
      const auf = await karteOeffnen(page, irgendein.titel);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      projektTitel = irgendein.titel;
      return { ok: true, titel: projektTitel, neu: false };
    }
  }
  // Rien a reprendre : on fabrique la precondition A L ECRAN.
  const kunde = await kundeAusRegister(page);
  const a = await projektAnlegen(page, {
    titel: NOM_PROJEKT, kunde: kunde.kunde, pnr: PNR_PROJEKT, shareId: SHARE_ID, sap: SAP_NR,
    von: ZEIT_VON, bis: ZEIT_BIS, budget: BUDGET_ANLAGE,
  });
  if (!a.ok) return { ok: false, grund: a.grund };
  const auf = await bisWahr(() => wo(page), (x) => x.stufe === "projekt", 25);
  if (!auf.ok) return { ok: false, grund: "le projet a ete cree mais l ecran ne s ouvre pas dessus", toasts: a.toasts };
  projektTitel = NOM_PROJEKT;
  await schreibungenAbwarten(page, 45);
  return { ok: true, titel: projektTitel, neu: true, kunde: kunde.kunde, toasts: a.toasts };
}

/** Le Kunde du projet de travail — et le client de la campagne qu on REFUSE.
 *
 *  Ce choix a l air anodin et ne l est pas. Les Vorschläge de « Baustellen
 *  übernehmen » sont les chantiers du MEME client qui ne sont pas encore
 *  rattaches a CE projet (baustellenVorschlaegeFuerProjekt, logic.js:74-84).
 *  Donner au projet de la recette un client des quatorze jours rendrait donc
 *  le geste jouable — au prix d une annexion : « übernehmen » verse les
 *  A-Nummern et les noms de chantier de la campagne dans un projet factice
 *  (ProjekteBereich.jsx:241-248), `unbekannteNummern` (logic.js:479-494)
 *  cesse ensuite de proposer ces numeros A TOUT LE MONDE, `gehoertZuProjekt`
 *  (logic.js:62-69) rattache les Einsätze reels a ce projet dont le Soll
 *  vaut 10 h et le prix 50 €/h, et rien ne le defait — seul NOM_LOESCH est
 *  supprime, jamais NOM_PROJEKT.
 *  On classe donc les groupes du registre en ECARTANT les clients de la
 *  campagne. S il n en reste aucun — c est le cas du monde VT2609 —, le
 *  projet nait sous un client neuf, et « Baustellen übernehmen » rendra
 *  BLOCKED en nommant ce qui manque. Les huit autres gestes n ont besoin
 *  d aucun chantier reel (point 5 de l en-tete).
 *
 *  24.09.2026 — LE CLIENT EST DESORMAIS STABLE : `KUNDE_STABIL` (⑧). Il
 *  n est plus pioche dans le registre : un groupe « hors campagne » peut
 *  etre celui d un AUTRE lot du bloc BE, et le projet de travail aurait
 *  alors propose (et un jour rattache) le Kasten d un voisin. Le registre
 *  n est plus lu que pour le rapport. */
const registerLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const kf = [...document.querySelectorAll(".kf-item")].find((k) => {
    const h = k.querySelector(".kf-item-h");
    return h && (h.innerText || "").includes(E.register);
  });
  if (!kf) return null;
  return [...kf.querySelectorAll("button.linkbtn")].map((b) => {
    const zeile = n(b.innerText);
    const m = /(\d+)/.exec(zeile.replace(/^[^\s]+\s*/, ""));
    return { kunde: n((b.querySelector("b") || {}).innerText), zeile, anzahl: m ? +m[1] : 0 };
  });
}, IC);

async function kundeAusRegister(page) {
  const liste = ((await registerLesen(page)) || []).filter((g) => g.kunde);
  return {
    kunde: KUNDE_STABIL,
    herkunft: "client stable du bloc BE (contrat du Kasten « BE-EL2 Probekasten 2026-10-07 »)",
    weltKunde: false,
    im_register: liste.some((g) => g.kunde === KUNDE_STABIL),
    ausgeschlagen: liste.filter((g) => istWeltKunde(g.kunde)).map((g) => g.kunde).slice(0, 8),
    hinweis: "un client de la campagne aurait rendu « Baustellen übernehmen » jouable, mais en annexant les numeros et les chantiers du plan a un projet de recette, sans retour (ordre du 13.09)",
  };
}

// ------------------------------------------------------------
//  24.09.2026 — LE KUNDENPROJEKT ET SA SECTION 🛠 (⑧ de l en-tete).
// ------------------------------------------------------------
/** Ce que rend « BAUSTELLEN DES PROJEKTS » du projet ouvert : chaque
 *  Zuordnung (son texte, et si elle porte son « × »), les vignettes des
 *  Vorschläge, et le champ « von Hand zuordnen ». Les « × », les vignettes et
 *  ce champ vivent sous le MEME `darfSchreiben` (ProjekteBereich.jsx,
 *  section 🛠) : voir une vignette PROUVE que le « × » sera rendu. */
const baustellenAbschnittLesen = (page) => page.evaluate((E) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.baustellen);
  });
  if (!sek) return null;
  return {
    zugeordnet: [...sek.querySelectorAll(".uk-fakten > span")]
      .filter((s) => !s.classList.contains("fns"))
      .map((s) => ({ text: n(s.innerText), kreuz: !!s.querySelector("button.edp-del") })),
    vorschlaege: [...sek.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
    handFeld: !!sek.querySelector(".fgrid input.inp"),
  };
}, IC);

/** Le « × » d UNE Zuordnung, designee par son texte exact. */
const zuordnungKreuzKlicken = (page, text) => page.evaluate(({ E, t }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.baustellen);
  });
  const span = sek && [...sek.querySelectorAll(".uk-fakten > span")].find((s) => n(s.innerText) === n(t));
  if (!span) return { ok: false, grund: `aucune Zuordnung « ${t} » dans BAUSTELLEN DES PROJEKTS` };
  const b = span.querySelector("button.edp-del");
  if (!b || b.disabled) return { ok: false, grund: `la Zuordnung « ${t} » ne porte pas son « × » (button.edp-del) : le droit d ecriture manque` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { E: IC, t: text });

/** La vignette « übernehmen » au texte exact. */
const vignetteKlicken = (page, text) => page.evaluate(({ E, t }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(E.baustellen);
  });
  const b = sek && [...sek.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.innerText) === n(t));
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
}, { E: IC, t: text });

/** Le Kundenprojekt : repris par son titre, cree UNE fois s il manque. Il
 *  doit porter le Kunde du contrat, sinon ses Vorschläge ne sont pas ceux du
 *  contrat et rien n est joue. */
async function kundenProjektOeffnen(page, o) {
  const liste = await zurListe(page, o);
  if (!liste.ok) return { ok: false, grund: liste.grund };
  const vorbedingung = [];
  // ON NE CREE PAS SUR UNE LISTE QUI CHARGE ENCORE. Le monde porte deja une
  // douzaine de projets : une liste vide juste apres la navigation est une
  // requete pas encore revenue, et creer la-dessus doublerait le projet. On
  // attend des cartes, puis on laisse au titre le temps de paraitre.
  const geladen = await bisWahr(() => kartenLesen(page), (k) => Array.isArray(k) && k.length > 0, 20);
  if (!geladen.ok) {
    return { ok: false, grund: "la liste des projets reste vide 20 s apres la navigation : elle ne s est pas chargee, et le Kundenprojekt n est pas cree a l aveugle" };
  }
  const gefunden = await bisWahr(() => kartenLesen(page), (k) => k.some((x) => x.titel === KUNDEN_PROJEKT), 8);
  const karten = gefunden.wert || geladen.wert;
  const treffer = karten.filter((k) => k.titel === KUNDEN_PROJEKT);
  if (!treffer.length) {
    await toastsRuhe(page, 14);
    const a = await projektAnlegen(page, {
      titel: KUNDEN_PROJEKT, kunde: KUNDE_STABIL, pnr: KUNDEN_PNR, von: ZEIT_VON, bis: ZEIT_BIS,
    });
    if (!a.ok) return { ok: false, grund: `le projet « ${KUNDEN_PROJEKT} » ne peut pas etre cree : ${a.grund}` };
    if (istKollision(a.toasts)) return { ok: false, grund: "collision d ecriture sur state:projekte a la creation du Kundenprojekt (REZEPTE §6.4)" };
    const fehler = fehlerToast(a.toasts);
    if (fehler) return { ok: false, statut: "FAIL", lu: { toasts: a.toasts }, grund: `la creation du projet « ${KUNDEN_PROJEKT} » est refusee : « ${fehler.text} »` };
    const auf = await bisWahr(() => wo(page), (x) => x.stufe === "projekt", 25);
    if (!auf.ok) return { ok: false, grund: `le projet « ${KUNDEN_PROJEKT} » est cree mais l etage 2 ne s ouvre pas dessus` };
    await schreibungenAbwarten(page, ELEMENT_S);
    vorbedingung.push(`projet « ${KUNDEN_PROJEKT} » cree (Kunde « ${KUNDE_STABIL} », ${KUNDEN_PNR}) : il se reprend par son titre aux tours suivants, il ne se recree pas`);
  } else {
    if (treffer.length > 1) vorbedingung.push(`${treffer.length} cartes portent le titre « ${KUNDEN_PROJEKT} » : la premiere est reprise`);
    const auf = await karteOeffnen(page, KUNDEN_PROJEKT);
    if (!auf.ok) return { ok: false, grund: auf.grund };
  }
  const kopf = await projektKopfLesen(page);
  const fakten = (kopf && kopf.fakten) || [];
  if (!fakten.some((f) => f.replace(/^\S+\s*/, "") === KUNDE_STABIL)) {
    return { ok: false, lu: { kopf },
      grund: `le projet « ${KUNDEN_PROJEKT} » ne porte pas le Kunde « ${KUNDE_STABIL} » (en-tete : ${fakten.join(" | ") || "vide"}) : ses Vorschläge ne seraient pas ceux du contrat, rien n est rattache` };
  }
  return { ok: true, kopf, vorbedingung };
}

/** Retire, une par une, les Zuordnungen nommees : le « × », la boite, puis
 *  la ligne relue ABSENTE avant la suivante. Le patch de `zuordnungEntfernen`
 *  est calcule sur le projet du RENDU : deux clics sans relecture entre eux
 *  pourraient se marcher dessus. */
async function zuordnungenEntfernen(page, texte) {
  const weg = [];
  for (const t of texte) {
    try { await toastsHolen(page); } catch { /* guette vide */ }
    const k = await zuordnungKreuzKlicken(page, t);
    if (!k.ok) return { ok: false, weg, grund: k.grund };
    const b = await boxBeantworten(page, `${MARKE} ${LAUF} · pm-baustellen-uebernehmen : retrait de la Zuordnung posee par la recette`);
    if (!b.ok) {
      if (await boxOffen(page)) await boxAbbrechen(page);
      return { ok: false, weg, box: b.box || null, grund: `« Zuordnung aus dem Projekt entfernen? » : ${b.grund}` };
    }
    const r = await effektAbwarten(page, () => baustellenAbschnittLesen(page),
      (x) => !!x && !x.zugeordnet.some((z) => z.text === t));
    if (r.art !== "effekt") {
      return { ok: false, weg, toasts: r.toasts,
        grund: r.art === "refus" ? `le retrait de « ${t} » est refuse : « ${r.refus.text} »`
          : r.art === "kollision" ? `collision d ecriture sur state:projekte au retrait de « ${t} » (REZEPTE §6.4)`
            : `la Zuordnung « ${t} » est encore la ${r.sekunden} s apres « Zuordnung entfernen »` };
    }
    weg.push({ text: t, sekunden: r.sekunden });
  }
  return { ok: true, weg };
}

/** Les clients du monde des quatorze jours, tels que le jeu de donnees les
 *  nomme. Servent a REFUSER, jamais a choisir. */
const WELT_KUNDEN = [...new Set((DATENSATZ.baustellen || [])
  .map((b) => String(b.kunde || "").trim()).filter(Boolean))];
const istWeltKunde = (k) => WELT_KUNDEN.includes(String(k || "").trim());

/** Une respiration apres une ecriture, puis un aller-retour par la liste : le
 *  composant se remonte, useQuery relit le magasin (sGet, donc le serveur),
 *  et les champs non controles reprennent leur defaultValue. C est la
 *  relecture la plus severe qu offre cet ecran sans recharger la page. */
async function neuLesen(page, o) {
  await schreibungenAbwarten(page, 60);
  const liste = await zurListe(page, o);
  if (!liste.ok) return { ok: false, grund: liste.grund };
  const auf = await karteOeffnen(page, projektTitel);
  return auf.ok ? { ok: true } : { ok: false, grund: auf.grund };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit celui des pages du document, qui est
//  aussi l ordre utile : creer, rattacher, regler, tarifer, supprimer, puis
//  le circuit du Nachtrag, puis le document qui sort de la maison.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S173 · Projekte › Neues Projekt (creer une Maßnahme)
  //
  //  Fiche : bouton « ➕ Neues Projekt » visible seulement si darfSchreiben ;
  //  formulaire Titel, Kunde, Projekt-Nr, Share-ID/SAP, A-Nummern, periode,
  //  budget ; porte projekteRepository.anlegen ; Bords : « Titel oder
  //  Projekt-Nr angeben » quand les deux manquent.
  //
  //  On joue les DEUX moities, et les DEUX rendent un verdict. D abord le
  //  bord : formulaire vide, clic sur « Anlegen », et l ecran doit REFUSER
  //  par un toast d erreur — un refus qui ne se voit pas est un defaut (FAIL,
  //  et non une phrase dans `lu`), un formulaire qui accepte le vide en est
  //  un autre, et un bord qu on n a pas pu jouer rend BLOCKED au lieu de
  //  laisser passer un PASS qui ne l aurait pas joue. Ensuite la creation,
  //  precedee d un SILENCE de l aire des toasts : le refus du bord vit neuf
  //  secondes et repondrait sinon a la place de la creation. Elle est relue
  //  a l etage 2 (les six
  //  numeros de la fiche, l un apres l autre) puis a l etage 1 (la carte
  //  dans la liste, c est-a-dire le magasin relu par la requete).
  // ----------------------------------------------------------
  "pm-projekt-anlegen": async (page, o) => {
    const liste = await zurListe(page, o);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.w || null, grund: liste.grund };

    const auf = await formularOeffnen(page);
    if (!auf.ok) return { statut: "BLOCKED", lu: null, grund: auf.grund };

    // (1) LE BORD : ni titre ni Projekt-Nr. On VIDE les deux champs d abord —
    // un formulaire qui garderait une frappe d avant ferait creer un projet
    // la ou l on attend un refus, et le bord ne serait pas joue du tout.
    await formFeldSetzen(page, "text", 0, "");
    await warten(260);
    await formFeldSetzen(page, "text", 2, "");
    await warten(260);
    const leerVorher = await page.evaluate(() => {
      const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
      const t = [...f.querySelectorAll("input")].filter((x) => x.type !== "date" && x.type !== "number");
      return { titel: t[0] ? t[0].value : null, pnr: t[2] ? t[2].value : null };
    });
    // Un « vorher » se releve AVANT. Le compte des cartes sert de temoin :
    // un refus qui aurait quand meme cree quelque chose se verrait ici.
    const kartenVorher = await kartenLesen(page);
    await toastsRuhe(page, 14);
    const bordVorherToasts = await toastSchluessel(page);
    const leerGeklickt = leerVorher.titel === "" && leerVorher.pnr === "" && await page.evaluate(() => {
      const f = document.querySelector(".sec-b > .fgrid.no-print.pj-abstand");
      const b = f && f.querySelector(".fakt .btn-dark");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!leerGeklickt) {
      return { statut: "BLOCKED", lu: { leer_vorher: leerVorher, karten_vorher: kartenVorher.length },
        grund: `le bord de la fiche (« Ni titre ni Projekt-Nr → Titel oder Projekt-Nr angeben ») n a pas pu etre joue : les deux champs se relisent « ${leerVorher.titel} » / « ${leerVorher.pnr} » apres avoir ete vides, ou le bouton « Anlegen » est desactive. Un bord non joue ne se note pas dans un PASS` };
    }
    const bordToasts = await toaster(page, { sekunden: 12, vorher: bordVorherToasts });
    const bordFehler = fehlerToast(bordToasts);
    // Un formulaire vide ne doit RIEN creer : si l ecran avait bascule sur un
    // projet neuf, la porte aurait accepte « ni titre ni Projekt-Nr ».
    const nachBord = await wo(page);
    if (nachBord.stufe === "projekt") {
      return { statut: "FAIL", lu: { bordToasts, nachBord },
        grund: "« Anlegen » sur un formulaire vide a cree un projet : la porte doit refuser par « Titel oder Projekt-Nr angeben »" };
    }
    // LE REFUS SE VOIT, OU IL N EXISTE PAS. C est le cas le plus courant du
    // refus muet : la promesse tenue cote repository, le toast perdu cote
    // ecran. Sans ce verdict, ce lot le peindrait en vert.
    if (!bordFehler) {
      return { statut: "FAIL", lu: { bordToasts, nachBord, leer_vorher: leerVorher },
        grund: "le formulaire vide est refuse SANS LE DIRE : aucun toast de type « err » en douze secondes, alors que l aire des toasts avait ete videe avant le clic. La fiche annonce « Titel oder Projekt-Nr angeben », et un refus qui ne se voit pas est un defaut" };
    }
    const kartenNachBord = await kartenLesen(page);
    if (kartenNachBord.length !== kartenVorher.length) {
      return { statut: "FAIL", lu: { bordToasts, karten_vorher: kartenVorher.length, karten_nachher: kartenNachBord.length },
        grund: `le refus du formulaire vide a quand meme change la liste des projets : ${kartenVorher.length} carte(s) avant, ${kartenNachBord.length} apres` };
    }

    // (2) LA CREATION. Le toast rouge du bord vit NEUF secondes (App.jsx:2289,
    // TOAST_MS.err) et les huit respirations du formulaire n en durent que
    // trois : sans ce silence, c est LUI que la creation relirait, et la
    // recette rendrait FAIL « la creation est refusee par la porte » sur un
    // projet parfaitement cree.
    await toastsRuhe(page, 14);
    const kunde = await kundeAusRegister(page);
    const a = await projektAnlegen(page, {
      titel: NOM_PROJEKT, kunde: kunde.kunde, pnr: PNR_PROJEKT, shareId: SHARE_ID, sap: SAP_NR,
      von: ZEIT_VON, bis: ZEIT_BIS, budget: BUDGET_ANLAGE,
    });
    if (!a.ok) return { statut: "BLOCKED", lu: { bordToasts, kunde }, grund: a.grund };
    if (istKollision(a.toasts)) return { statut: "BLOCKED", lu: { toasts: a.toasts }, grund: "collision d ecriture sur state:projekte (REZEPTE §6.4) : l ecriture a renonce apres ses reprises" };
    const fehler = fehlerToast(a.toasts);
    if (fehler) return { statut: "FAIL", lu: { toasts: a.toasts, kunde }, grund: `la creation est refusee par la porte : « ${fehler.text} »` };

    // L EFFET : l ecran bascule tout seul sur le projet neuf (setOffenId).
    const offen = await bisWahr(() => wo(page), (x) => x.stufe === "projekt", 25);
    if (!offen.ok) return { statut: "FAIL", lu: { toasts: a.toasts, wo: offen.wert }, grund: "« Anlegen » n a pas ouvert le projet cree : l ecran reste sur la liste" };
    projektTitel = NOM_PROJEKT;
    await schreibungenAbwarten(page, 60);

    const kopf = await projektKopfLesen(page);
    const fakten = (kopf && kopf.fakten.join(" | ")) || "";
    const fehlt = [];
    if (!kopf || kopf.titel !== NOM_PROJEKT) fehlt.push("le titre de la Maßnahme");
    if (!fakten.includes(kunde.kunde)) fehlt.push("le Kunde");
    if (!fakten.includes(PNR_PROJEKT)) fehlt.push("la Projekt-Nr");
    if (!fakten.includes(SHARE_ID)) fehlt.push("la Share-ID");
    if (!fakten.includes(SAP_NR)) fehlt.push("le SAP-Nr");
    if (!fakten.includes(ZEIT_VON) && !fakten.includes("01.09.2026")) fehlt.push("le debut du Zeitraum");
    if (fehlt.length) {
      return { statut: "FAIL", lu: { kopf, kunde, toasts: a.toasts },
        grund: `le projet est cree mais son en-tete ne redit pas : ${fehlt.join(", ")}` };
    }
    const budgetDa = (kopf.zahlen || []).some((z) => hatBetrag(z, BUDGET_ANLAGE));
    if (!budgetDa) {
      return { statut: "FAIL", lu: { kopf, toasts: a.toasts },
        grund: `le budget saisi (${BUDGET_ANLAGE}) ne se relit pas dans la ligne des six chiffres du projet` };
    }

    // (3) LA LISTE : la carte existe, avec son client et son numero.
    const zurueck = await zurListe(page, o);
    const karten = zurueck.ok ? await kartenLesen(page) : [];
    const karte = karten.find((k) => k.titel === NOM_PROJEKT);
    if (!karte) {
      return { statut: "FAIL", lu: { kopf, karten: karten.slice(0, 6).map((k) => k.titel) },
        grund: "le projet cree ne reparait pas comme carte a l etage 1 (la requete relit pourtant le magasin)" };
    }

    return { statut: "PASS", lu: {
      titel: NOM_PROJEKT, pnr: PNR_PROJEKT, kunde,
      bord: { geklickt: leerGeklickt, leer_vorher: leerVorher, refus: bordFehler.text,
        karten_vorher: kartenVorher.length, karten_nach_dem_bord: kartenNachBord.length,
        hinweis: "formulaire vide : la porte refuse, le dit par un toast « err » pose apres un silence complet de l aire des toasts, et ne cree rien" },
      kopf, karte, toasts: a.toasts,
    } };
  },

  // ----------------------------------------------------------
  //  S174 · Projekte › Baustellen übernehmen (rattacher les numeros du plan)
  //
  //  Fiche : deux sources de suggestion. Celle de l etage 2 —
  //  « Passende Baustellen dieses Kunden » (baustellenVorschlaegeFuerProjekt,
  //  ProjekteBereich.jsx:715-723) — porte le clic « übernehmen », qui verse
  //  les A-Nummern et les noms dans le projet par projekteRepository.aendern.
  //  Bords : « rien ne se fait automatiquement » — c est toujours un clic.
  //
  //  On relit DEUX faits, et les DEUX tranchent : le chantier apparait dans
  //  « BAUSTELLEN DES PROJEKTS » (ligne .uk-fakten), et sa vignette DISPARAIT
  //  des Vorschläge (drin() est devenu vrai). Un rattachement qui laisserait
  //  sa proposition en place serait un demi-geste : un second clic
  //  rattacherait deux fois. Ce second fait etait mesure, puis range dans
  //  `lu` sans influencer le verdict — il est desormais un verdict.
  //
  //  LA GARDE D ENTREE. Ce geste ECRIT dans le projet les numeros et les
  //  noms de chantier d un client. Sur un client des quatorze jours, cette
  //  ecriture annexe le plan de la campagne et rien ne la defait (point 6 de
  //  l en-tete). On refuse donc de le jouer des que le projet de travail
  //  porte un client de la campagne — et le projet de travail n en porte
  //  plus, depuis que kundeAusRegister les ecarte ; la garde couvre le cas
  //  d un projet BE repris d un lancement plus ancien.
  //
  //  24.09.2026 — LE GESTE SE JOUE DANS LE KUNDENPROJEKT, SUR LE SEUL KASTEN
  //  DU CONTRAT, ET IL SE DEFAIT (⑧ de l en-tete). Quatre temps :
  //   (0) le registre porte le groupe du Kunde du contrat ; sinon le Kasten
  //       BE-EL2 n a pas (encore) son Kunde, et rien n est cree ;
  //   (1) « BE-PM Kundenprojekt » est repris par son titre, ou cree une fois ;
  //   (2) la vignette « BE-EL2 … » est cliquee, aucune autre ; le
  //       rattachement se relit par element, PUIS apres un rechargement ;
  //   (3) chaque Zuordnung posee se retire par son « × » (boite de la
  //       maison), et apres un second rechargement la section ne la porte
  //       plus et la vignette est revenue.
  //  La porte de retour est constatee AVANT le clic : les « × » vivent sous le
  //  meme `darfSchreiben` que les vignettes. Le retrait est tente sur TOUS les
  //  chemins de sortie ; ce qui resterait est nomme dans `rueckstand`. Le PASS
  //  porte les deux relectures, la pose et le retrait.
  // ----------------------------------------------------------
  "pm-baustellen-uebernehmen": async (page, o) => {
    const liste = await zurListe(page, o);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.w || null, grund: liste.grund };

    // (0) LE CONTRAT. Le registre se remplit du plan (Kunde + numeros du
    //     Kasten) : sans le groupe du Kunde du contrat, le Kasten du contrat
    //     n a pas son Kunde, et creer un projet ne servirait a rien.
    const gruppen = ((await registerLesen(page)) || []).filter((x) => x.kunde);
    const gruppe = gruppen.find((x) => x.kunde === KUNDE_STABIL);
    if (!gruppe) {
      return { statut: "BLOCKED", lu: { register: gruppen.map((x) => x.zeile).slice(0, 12), welt_kunden: WELT_KUNDEN },
        grund: `${KUNDE_VERTRAG}. Le Baustellen-Register ne porte aucun groupe « ${KUNDE_STABIL} » : le Kasten « ${EL2_MARKE} Probekasten 2026-10-07 » que le lot einsatzleiter-2 pose avant ce profil (jeudi 08.10, A-Nummer BE-EL2-A1) n a pas le Kunde du contrat. Precondition : « ${KUNDE_STABIL} » dans le champ Kunde du jour de ce Kasten — le semoir SAAT « einsatzleiter:be-hub » l ecrit et \`hubPruefen\` le relit ; un moyeu vert le garantit. Rien n a ete cree ni rattache` };
    }

    // (1) LE KUNDENPROJEKT.
    const kp = await kundenProjektOeffnen(page, o);
    if (!kp.ok) return { statut: kp.statut || "BLOCKED", lu: { gruppe, ...(kp.lu || {}) }, grund: kp.grund };
    const vorbedingung = [...kp.vorbedingung];

    const lesen = () => baustellenAbschnittLesen(page);
    let vorher = (await bisWahr(lesen, (x) => !!x, 20)).wert;
    if (!vorher) return { statut: "BLOCKED", lu: { projekt: KUNDEN_PROJEKT }, grund: "aucune section « 🛠 » (BAUSTELLEN DES PROJEKTS) dans le Kundenprojekt ouvert" };

    // Un reste d un tour precedent (rattachement pose, retrait rate) : c est
    // NOTRE Zuordnung, sur NOTRE projet ; elle se retire d abord.
    const altRest = vorher.zugeordnet.filter((z) => z.text.includes(EL2_MARKE)).map((z) => z.text);
    if (altRest.length) {
      const r = await zuordnungenEntfernen(page, altRest);
      if (!r.ok) {
        return { statut: "BLOCKED", lu: { projekt: KUNDEN_PROJEKT, vorher, rest: altRest, ruecknahme: r,
          rueckstand: `⚠ la Zuordnung d un tour precedent reste sur « ${KUNDEN_PROJEKT} » : ${altRest.join(" · ")} — a retirer par ses « × »` },
          grund: `un rattachement laisse par un tour precedent ne se retire pas : ${r.grund}` };
      }
      vorbedingung.push(`rattachement d un tour precedent retire d abord : ${altRest.join(" · ")}`);
      vorher = (await bisWahr(lesen, (x) => !!x, 20)).wert || vorher;
    }

    // (2) LA VIGNETTE DU CONTRAT, ET ELLE SEULE.
    const ziel = vorher.vorschlaege.find((v) => v.includes(EL2_MARKE));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { projekt: KUNDEN_PROJEKT, gruppe, vorher },
        grund: vorher.vorschlaege.length
          ? `le bloc « Passende Baustellen dieses Kunden » propose ${vorher.vorschlaege.length} vignette(s) sous « ${KUNDE_STABIL} », aucune du Kasten « ${EL2_MARKE} … » : ce lot ne rattache que le Kasten du contrat (${vorher.vorschlaege.join(" | ")})`
          : `le registre porte le groupe « ${KUNDE_STABIL} » (${gruppe.zeile}), mais « Passende Baustellen dieses Kunden » est vide pour « ${KUNDEN_PROJEKT} » : le Kasten du contrat y est deja rattache par un autre chemin (Projekt-Nr, A-Nummer ou nom)` };
    }
    // LA PORTE DE RETOUR, CONSTATEE AVANT DE POSER : les « × » de la section
    // sont rendus sous le MEME `darfSchreiben` que cette vignette et que le
    // champ « von Hand zuordnen ». Voir l une, c est savoir que l autre nait.
    const rueckweg = { vignette: true, handFeld: vorher.handFeld,
      beleg: "« × » (button.edp-del) rendu sous le meme darfSchreiben que la vignette (ProjekteBereich.jsx, section 🛠)" };
    const name = ziel.replace(/^\S+\s*/, "").split(" · ")[0].trim();
    const anrTeil = ziel.split(" · ").find((t) => t.startsWith("A-Nr "));
    const anrs = anrTeil ? anrTeil.slice(5).split(",").map((x) => x.trim()).filter(Boolean) : [];
    const vorherTexte = new Set(vorher.zugeordnet.map((z) => z.text));
    /** Les Zuordnungen que CE geste a posees : absentes avant, et portant le
     *  nom, une A-Nummer de la vignette, ou la marque du contrat. */
    const unsere = (x) => ((x && x.zugeordnet) || []).map((z) => z.text)
      .filter((t) => !vorherTexte.has(t) && (t.includes(name) || t.includes(EL2_MARKE) || anrs.some((a) => t.includes(a))));
    const drin = (x) => !!x && x.zugeordnet.some((z) => z.text.includes(name))
      && anrs.every((a) => x.zugeordnet.some((z) => z.text.includes(a)))
      && !x.vorschlaege.some((v) => v.includes(name));

    let ergebnis = null;
    try {
      await toastsHorchen(page);
      await toastsHolen(page);
      if (!(await vignetteKlicken(page, ziel))) {
        ergebnis = { statut: "FAIL", lu: { vorher, ziel }, grund: `la vignette « ${ziel} » ne se laisse pas cliquer` };
      } else {
        const a = await effektAbwarten(page, lesen, drin);
        if (a.art === "kollision") {
          ergebnis = { statut: "BLOCKED", lu: { vorher, toasts: a.toasts }, grund: "collision d ecriture sur state:projekte (REZEPTE §6.4)" };
        } else if (a.art === "refus") {
          ergebnis = { statut: "FAIL", lu: { vorher, toasts: a.toasts }, grund: `« übernehmen » est refuse : « ${a.refus.text} »` };
        } else {
          // UN rechargement, meme quand l ecran a deja redit le fait : il peut
          // peindre ce que le magasin n a pas garde (doctrine B).
          const nl = await nachSchreibenNeuLaden(page);
          const auf = nl.ok ? await kundenProjektOeffnen(page, o) : { ok: false, grund: nl.grund };
          const relu = auf.ok ? await bisWahr(lesen, (x) => drin(x), ELEMENT_S) : { ok: false, wert: null };
          if (!relu.ok) {
            ergebnis = { statut: "FAIL",
              lu: { vorher, am_schirm: a.lu, nach_dem_laden: relu.wert, anzeige_s: a.sekunden, schreibungen: nl.schreibungen, toasts: a.toasts },
              grund: a.art === "effekt"
                ? `le rattachement de « ${name} » se lisait a l ecran (${a.sekunden} s) et ne se relit plus apres le rechargement : state:projekte ne l a pas garde${auf.ok ? "" : ` (${auf.grund})`}`
                : `« ${name} » ne parait pas dans « BAUSTELLEN DES PROJEKTS » ${a.sekunden} s apres « übernehmen », ni apres le rechargement${auf.ok ? "" : ` (${auf.grund})`}` };
          } else {
            ergebnis = { statut: "PASS", lu: { angehaengt: { name, anrs, anzeige_s: a.sekunden,
              nach_dem_laden: relu.wert.zugeordnet.map((z) => z.text) } } };
          }
        }
      }
    } catch (e) {
      ergebnis = { statut: "FAIL", lu: null, grund: `exception pendant le rattachement : ${String((e && e.message) || e).slice(0, 200)}` };
    }

    // (3) LE RETRAIT — sur tous les chemins : un rattachement peut avoir ete
    //     ecrit meme quand sa relecture a echoue.
    let rueck = { ok: true, weg: [], noetig: false };
    let zurueck = null;
    try {
      if ((await wo(page)).stufe !== "projekt") {
        const wieder = await kundenProjektOeffnen(page, o);
        if (!wieder.ok) throw new Error(`le Kundenprojekt ne se rouvre pas pour le retrait : ${wieder.grund}`);
      }
      const jetzt = (await bisWahr(lesen, (x) => !!x, 20)).wert;
      const zuEntfernen = unsere(jetzt);
      if (zuEntfernen.length) {
        rueck = { ...(await zuordnungenEntfernen(page, zuEntfernen)), noetig: true, texte: zuEntfernen };
        if (rueck.ok) {
          const nl = await nachSchreibenNeuLaden(page);
          const auf = nl.ok ? await kundenProjektOeffnen(page, o) : { ok: false, grund: nl.grund };
          const relu = auf.ok
            ? await bisWahr(lesen, (x) => !!x && !unsere(x).length && x.vorschlaege.some((v) => v.includes(name)), ELEMENT_S)
            : { ok: false, wert: null };
          zurueck = relu.wert;
          if (!relu.ok) {
            rueck = { ...rueck, ok: false,
              grund: auf.ok
                ? `apres le retrait et un rechargement, la section ne revient pas a son etat d avant : Zuordnungen du lot encore la « ${unsere(relu.wert).join(" · ") || "aucune"} », vignette « ${name} » ${relu.wert && relu.wert.vorschlaege.some((v) => v.includes(name)) ? "revenue" : "absente"}`
                : `relecture du retrait impossible : ${auf.grund}` };
          }
        }
      }
    } catch (e) {
      rueck = { ...rueck, ok: false, grund: `exception pendant le retrait : ${String((e && e.message) || e).slice(0, 200)}` };
    }

    const rueckstand = rueck.ok
      ? `aucun rattachement : « ${KUNDEN_PROJEKT} » (Kunde « ${KUNDE_STABIL} », ${KUNDEN_PNR}) ne porte pas « ${name} » ; le projet reste, sans Zuordnung, et se reprend au tour suivant`
      : `⚠ « ${KUNDEN_PROJEKT} » porte PEUT-ETRE ENCORE ${(rueck.texte || unsere(zurueck)).join(" · ") || "le rattachement du Kasten du contrat"} — a retirer au pupitre par les « × » de « BAUSTELLEN DES PROJEKTS » : ${rueck.grund}`;

    if (ergebnis.statut !== "PASS") {
      return { statut: ergebnis.statut,
        lu: { ...(ergebnis.lu || {}), projekt: KUNDEN_PROJEKT, ziel, vorbedingung, ruecknahme: rueck, rueckstand },
        grund: ergebnis.grund };
    }
    if (!rueck.ok || !rueck.noetig) {
      return { statut: "FAIL",
        lu: { ...ergebnis.lu, projekt: KUNDEN_PROJEKT, ziel, vorbedingung, ruecknahme: rueck, rueckstand },
        grund: rueck.noetig
          ? `le rattachement est relu, mais son RETRAIT ne l est pas : ${rueck.grund}`
          : "le rattachement est relu, mais aucune Zuordnung du lot n est retrouvee a retirer : le retrait n a pas ete joue" };
    }
    return { statut: "PASS", lu: {
      projekt: KUNDEN_PROJEKT, kunde: KUNDE_STABIL, gruppe: gruppe.zeile, uebernommen: ziel, ...ergebnis.lu,
      rueckweg,
      retrait: { weg: rueck.weg, nach_dem_laden: zurueck ? zurueck.zugeordnet.map((z) => z.text) : null, vignette_zurueck: true },
      vorbedingung: vorbedingung.join(" ; ") || "aucune",
      rueckstand,
    } };
  },

  // ----------------------------------------------------------
  //  S174 · Projekte › Soll, Budget, Preise, Ist-Korrektur
  //
  //  Fiche : budget, heures vendues par code, prix de vente par code, et la
  //  correction du Ist a la main (n°109 : une valeur saisie REMPLACE celle du
  //  plan pour CE code ; champ vide = retour a l automatique). Porte
  //  projekteRepository.aendern, patch generique.
  //
  //  Quatre ecritures, quatre cles differentes (budget, sollStunden, preise,
  //  istKorrektur) : elles ne se marchent pas dessus. Chaque champ ecrit au
  //  BLUR, pas a la frappe. On relit apres un aller-retour par la liste, ou
  //  les champs non controles reprennent leur defaultValue depuis le
  //  magasin, et on verifie en plus les DEUX signes que la fiche annonce :
  //  la case du Ist porte la classe « korr », et l ecran dit en toutes
  //  lettres que le Ist a ete corrige a la main (le drapeau ✎).
  // ----------------------------------------------------------
  "pm-projekt-bearbeiten": async (page, o) => {
    const p = await arbeitsProjekt(page, o);
    if (!p.ok) return { statut: "BLOCKED", lu: null, grund: p.grund };

    const vorher = await sollTabelleLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune table dans la section « 🎯 » (SOLL) du projet ouvert" };
    if (vorher.zeilen.length < 3) return { statut: "FAIL", lu: vorher, grund: `la table du Soll ne rend que ${vorher.zeilen.length} ligne(s) : Soll (h), Preis €/h et Ist (h) ✎ sont attendues` };
    if (!String(vorher.istZeileMarke || "").includes("✎")) {
      return { statut: "FAIL", lu: vorher, grund: `la troisieme ligne de la table ne porte pas le drapeau « ✎ » qui designe le Ist editable (lu : « ${vorher.istZeileMarke} »)` };
    }
    if (!vorher.spalten.length) return { statut: "FAIL", lu: vorher, grund: "la table du Soll n a aucune colonne de code de fonction" };
    const code = vorher.spalten[0];

    const schritte = [];
    const b = await sollBudgetSetzen(page, BUDGET_GEAENDERT);
    schritte.push({ was: "budget", ...b });
    if (!b.ok) return { statut: "BLOCKED", lu: { vorher, schritte }, grund: b.grund };
    await warten(900); await schreibungenAbwarten(page, 45);

    const s1 = await sollFeldSetzen(page, 0, 0, SOLL_H);
    schritte.push({ was: "soll_h", code, ...s1 });
    if (!s1.ok) return { statut: "BLOCKED", lu: { vorher, schritte }, grund: s1.grund };
    await warten(900); await schreibungenAbwarten(page, 45);

    const s2 = await sollFeldSetzen(page, 1, 0, PREIS_H);
    schritte.push({ was: "preis", code, ...s2 });
    if (!s2.ok) return { statut: "BLOCKED", lu: { vorher, schritte }, grund: s2.grund };
    await warten(900); await schreibungenAbwarten(page, 45);

    const s3 = await sollFeldSetzen(page, 2, 0, IST_H);
    schritte.push({ was: "ist_korrektur", code, ...s3 });
    if (!s3.ok) return { statut: "BLOCKED", lu: { vorher, schritte }, grund: s3.grund };
    const toasts = await toaster(page, { sekunden: 6, bisEiner: false });
    if (istKollision(toasts)) return { statut: "BLOCKED", lu: { schritte, toasts }, grund: "collision d ecriture sur state:projekte (REZEPTE §6.4)" };
    const fehler = fehlerToast(toasts);
    if (fehler) return { statut: "FAIL", lu: { schritte, toasts }, grund: `une ecriture du Soll est refusee : « ${fehler.text} »` };

    const wieder = await neuLesen(page, o);
    if (!wieder.ok) return { statut: "FAIL", lu: { schritte }, grund: wieder.grund };
    const nach = await sollTabelleLesen(page);
    const kopf = await projektKopfLesen(page);
    if (!nach) return { statut: "FAIL", lu: { schritte }, grund: "la table du Soll a disparu apres la relecture" };

    const gelesen = {
      budget: nach.budget,
      soll: nach.zeilen[0].felder[0],
      preis: nach.zeilen[1].felder[0],
      ist: nach.zeilen[2].felder[0],
    };
    const falsch = [];
    if (Number(gelesen.budget) !== BUDGET_GEAENDERT) falsch.push(`le budget se relit « ${gelesen.budget} » au lieu de ${BUDGET_GEAENDERT}`);
    if (Number(gelesen.soll.wert) !== SOLL_H) falsch.push(`les heures vendues du code ${code} se relisent « ${gelesen.soll.wert} » au lieu de ${SOLL_H}`);
    if (Number(gelesen.preis.wert) !== PREIS_H) falsch.push(`le prix du code ${code} se relit « ${gelesen.preis.wert} » au lieu de ${PREIS_H}`);
    if (Number(gelesen.ist.wert) !== IST_H) falsch.push(`la correction d Ist du code ${code} se relit « ${gelesen.ist.wert} » au lieu de ${IST_H}`);
    if (falsch.length) return { statut: "FAIL", lu: { schritte, gelesen, kopf }, grund: falsch.join(" ; ") };

    // Les deux signes que la fiche annonce autour d un Ist corrige.
    if (!gelesen.ist.klasse.split(/\s+/).includes("korr")) {
      return { statut: "FAIL", lu: { gelesen, kopf },
        grund: `la case du Ist corrige ne porte pas la classe « korr » (lu : « ${gelesen.ist.klasse} ») : rien ne distingue a l oeil une valeur du plan d une valeur saisie` };
    }
    // ------------------------------------------------------------
    //  LES DEUX CHIFFRES DE L EN-TETE NE SONT PAS CEUX QU ON A ECRITS.
    //  Les comparer aux valeurs saisies etait un faux rouge qui attendait
    //  son jour :
    //   · `sollGesamtH` est la SOMME des heures de TOUS les codes
    //     (ProjekteBereich.jsx:192-195). Il ne vaut « 10,0 h » que si
    //     personne n a jamais saisi d heures sur un autre code de ce projet
    //     — or le projet de travail peut etre REPRIS d un lancement anterieur.
    //   · `stand.gesamt` n est PAS le budget saisi : depuis le n°114 il vaut
    //     `basis + Σ nachtragErloesCt` (logic.js:280-291), et la fiche le
    //     rappelle en toutes lettres. UN SEUL Nachtrag genehmigt sur ce
    //     projet — exactement ce que pm-nachtrag-abrechnen ira chercher deux
    //     ancres plus loin — et le controle rougissait sur une app qui se
    //     comporte comme sa propre fiche le prescrit.
    //  On compare donc a ce que l ecran PROMET : la somme lue de la ligne du
    //  Soll, et le budget augmente des Nachträge accordes, lus dans la
    //  section ⚖ juste a cote. Le verdict de fond, lui, tient deja sur les
    //  quatre champs relus apres remontage.
    // ------------------------------------------------------------
    const kopfZahlen = (kopf && kopf.zahlen.join(" | ")) || "";
    const sollSumme = nach.zeilen[0].felder
      .reduce((s, f) => s + (f.wert === "" || f.wert == null ? 0 : (Number(f.wert) || 0)), 0);
    const sollText = sollSumme.toFixed(1).replace(".", ",") + " h";
    if (!kopfZahlen.includes(sollText)) {
      return { statut: "FAIL", lu: { gelesen, kopf, soll_zeile: nach.zeilen[0].felder.map((f) => f.wert), summe: sollSumme },
        grund: `la ligne des six chiffres ne redit pas le Soll de la Maßnahme : la table porte ${sollText} en tout (somme de la ligne « Soll (h) », tous codes confondus), l en-tete dit « ${kopfZahlen} »` };
    }
    const nachtraegeJetzt = await nachtraegeLesen(page);
    const erloesZeilen = ((nachtraegeJetzt && nachtraegeJetzt.zeilen) || [])
      .filter((z) => ["gruen", "blau"].some((k) => String(z.statusKlasse || "").split(/\s+/).includes(k)));
    const erloesSumme = erloesZeilen.reduce((s, z) => s + euroZahl(z.betrag), 0);
    const budgetErwartet = Math.round((BUDGET_GEAENDERT + erloesSumme) * 100) / 100;
    if (!(kopf.zahlen || []).some((z) => hatBetrag(z, budgetErwartet))) {
      return { statut: "FAIL", lu: { gelesen, kopf, erloes: erloesZeilen.map((z) => ({ nr: z.nr, status: z.status, betrag: z.betrag })), erwartet: budgetErwartet },
        grund: `la ligne des six chiffres ne redit pas le cadre du jour : ${BUDGET_GEAENDERT} € saisis + ${erloesSumme} € de Nachträge accordes ou factures = ${budgetErwartet} € (budgetStand, logic.js:280-291), l en-tete dit « ${kopfZahlen} »` };
    }

    return { statut: "PASS", lu: {
      projekt: p.titel, code, schritte, gelesen,
      kopf_zahlen: kopf.zahlen, jauge: kopf.jauge,
      soll_summe_der_tabelle: sollText,
      budget_rahmen: { saisi: BUDGET_GEAENDERT, nachtraege_genehmigt_oder_abgerechnet: erloesSumme, erwartet: budgetErwartet },
      erwartet: { budget: BUDGET_GEAENDERT, soll_h: SOLL_H, preis: PREIS_H, ist_h: IST_H },
    } };
  },

  // ----------------------------------------------------------
  //  S174 · Projekte › Kundenkatalog (prix de vente par code, par client)
  //
  //  Fiche : panneau Katalog de l etage 1, choix du client, prix par code ;
  //  porte projekteRepository.katalogSetzen ; Bords : prix vide = entree
  //  SUPPRIMEE du catalogue.
  //
  //  Le client est un client A PART, cree pour ce lot : un prix pose sur un
  //  client de la campagne deviendrait le prix par defaut de TOUS ses
  //  projets (preisVon), donc un chiffre de la campagne changerait sans que
  //  personne l ait demande.
  //  Les deux sens se jouent : on pose, on relit, on vide, on relit le vide,
  //  on repose. Un « champ vide = suppression » ne se prouve qu en voyant
  //  d abord la valeur.
  // ----------------------------------------------------------
  "pm-katalog-preis": async (page, o) => {
    const liste = await zurListe(page, o);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.w || null, grund: liste.grund };

    const panel = () => page.evaluate((E) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kf = [...document.querySelectorAll(".kf-item")].find((k) => {
        const h = k.querySelector(".kf-item-h");
        return h && (h.innerText || "").includes(E.katalog);
      });
      if (!kf) return null;
      const t = kf.querySelector("table.tbl");
      return {
        kundeFeld: !!kf.querySelector(".kf-item-h input.inp"),
        kunde: (kf.querySelector(".kf-item-h input.inp") || {}).value || "",
        spalten: t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)) : null,
        // `standard` = l attribut `value` que React tient a jour avec la prop
        // `defaultValue` (react-dom 19.2.7, setDefaultValue) : c est ce que la
        // requete a relu du magasin. `wert` = ce que la case PEINT. Les deux
        // divergent quand la case a ete montee sur une valeur non vide (voir
        // « LA GUETTE » plus bas) : on lit les deux, on ne juge que leur accord.
        werte: t ? [...t.querySelectorAll("tbody td input")].map((i) => ({ wert: i.value, standard: i.defaultValue, zu: !!i.disabled })) : null,
      };
    }, IC);

    const vorher = await panel();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucun panneau « 💶 » (Preiskatalog je Kunde) a l etage 1 de l ecran Projekte" };
    if (!vorher.kundeFeld) return { statut: "BLOCKED", lu: vorher, grund: "le panneau du catalogue n offre pas son champ « Kunde wählen/tippen … »" };

    const kundeSetzen = (wert) => page.evaluate(({ E, w }) => {
      const kf = [...document.querySelectorAll(".kf-item")].find((k) => {
        const h = k.querySelector(".kf-item-h");
        return h && (h.innerText || "").includes(E.katalog);
      });
      const el = kf && kf.querySelector(".kf-item-h input.inp");
      if (!el) return false;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { E: IC, w: wert });

    // ------------------------------------------------------------
    //  23.09.2026, tour 3 — LA CASE DU PRIX N ECRIT QU AU `blur`.
    //  Depuis le 17.09 (ProjekteBereich.jsx, bloc « LE CATALOGUE S'ÉCRIVAIT
    //  À CHAQUE FRAPPE »), la case est NON controlee (`defaultValue`) et
    //  n appelle projekteRepository.katalogSetzen que dans son `onBlur` ;
    //  ni `input` ni `change` n y sont branches. Cette recette posait la
    //  valeur, envoyait `input` + `change`, et ne donnait ni ne retirait
    //  jamais le focus : la porte n etait PAS appelee, et la relecture
    //  rendait treize cases vides. Le rouge accusait un prix que personne
    //  n avait envoye.
    //  React 19 ecoute `onBlur` sur `focusout`, a la racine. On donne le
    //  focus, on pose, on quitte (patron de sollFeldSetzen) ; si le `blur()`
    //  natif ne fait naitre aucun `focusout` (fenetre sans focus systeme),
    //  on l envoie nous-memes — UNE fois, sinon la porte ecrirait deux
    //  lignes `katalog_preis` au Verlauf.
    // ------------------------------------------------------------
    const zelleSetzen = (spalte, wert) => page.evaluate(({ E, s, w }) => {
      const kf = [...document.querySelectorAll(".kf-item")].find((k) => {
        const h = k.querySelector(".kf-item-h");
        return h && (h.innerText || "").includes(E.katalog);
      });
      const t = kf && kf.querySelector("table.tbl");
      const el = t && [...t.querySelectorAll("tbody td input")][s];
      if (!el) return { ok: false, grund: "la case du catalogue visee n existe pas" };
      if (el.disabled) return { ok: false, grund: "la case du catalogue est desactivee : le droit d ecriture manque a ce profil" };
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus();
      const hatte = document.activeElement === el;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      let raus = false;
      el.addEventListener("focusout", () => { raus = true; }, { once: true });
      if (hatte) el.blur();
      const nativ = raus;
      if (!raus) el.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
      return { ok: true, wert: el.value, fokussiert: hatte, blur: nativ ? "natif" : "focusout envoye" };
    }, { E: IC, s: spalte, w: wert });

    if (!(await kundeSetzen(KATALOG_KUNDE))) return { statut: "FAIL", lu: vorher, grund: "le champ « Kunde » du catalogue ne se laisse pas remplir" };
    const tabelle = await bisWahr(panel, (x) => x.spalten && x.spalten.length, 15);
    if (!tabelle.ok) {
      return { statut: "FAIL", lu: { vorher, nachher: tabelle.wert },
        grund: `le client « ${KATALOG_KUNDE} » est saisi mais la table des prix par code ne se rend pas` };
    }
    const spalten = tabelle.wert.spalten;
    const code = spalten[0];

    // ------------------------------------------------------------
    //  LA GUETTE, PUIS LA REPONSE PAR ELEMENT (tour 3, 23.09).
    //  La case n a AUCUN toast de succes : seul un refus parle
    //  (`.catch((err) => toast(err.message, "err"))`), et sous le balayage
    //  il peut parler une a trois minutes apres le geste, bien apres les six
    //  secondes que l ancienne lecture lui laissait. La guette
    //  (MutationObserver + WeakSet, patron de be/lohn-2.mjs) s arme donc
    //  AVANT chaque geste et garde tout toast ne depuis, meme deja eteint.
    //  L effet se lit dans la case REMONTEE au retour du client.
    //
    //  24.09.2026 (tour 4) — LA CASE REMONTEE NE SUIT PAS TOUJOURS LE MAGASIN.
    //  Le tour 4 a rendu ③ rouge : « la case du code 100 porte encore « 88 »
    //  240 s apres le blur », geste natif, aucun toast, rien en vol. La phrase
    //  qui tenait lieu de preuve ici (« elle suit chaque nouvelle
    //  `defaultValue` tant que personne n y a tape ») est FAUSSE pour une case
    //  montee sur une valeur non vide : react-dom 19.2.7 `initInput` fait
    //  `element.value = value` des que la valeur initiale differe de celle de
    //  l element neuf, ce qui leve le drapeau « dirty » du DOM ; ensuite
    //  `updateInput` → `setDefaultValue` ne touche plus que l attribut
    //  `value` (`node.defaultValue`), et la case garde ce qu elle peint. Or
    //  `kundeWiederholen` remonte la table ~0,2 s apres le blur, bien avant
    //  que `katalogSetzen` (sSeriell, sSet, logEreignis, PUIS invalidiere) ait
    //  refait la requete : en ③ la case renait donc sur « 88 » perime et n en
    //  bouge plus. En ① et ④ elle renait vide (non dirty) et suit : c est
    //  pour cela que seul ③ mentait.
    //  On lit donc AUSSI l attribut (`standard`, ce que la requete a relu) :
    //  quand il dit le fait attendu et que la case peint autre chose, la case
    //  est perimee — on la REMONTE (au plus trois fois, comptees) et on juge
    //  sur la case neuve. L effet exige l ACCORD des deux : ce que l ecran
    //  peint et ce que la requete a relu.
    // ------------------------------------------------------------
    const ANTWORT_S = 240;
    const wacheArmen = () => page.evaluate(() => {
      if (window.__pmKatToastWache) return (window.__pmKatToasts || []).length;
      window.__pmKatToasts = [];
      window.__pmKatToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll('[data-testid="toast"]')) {
          if (window.__pmKatToastGesehen.has(t)) continue;
          const text = String(t.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300);
          if (!text) continue;
          window.__pmKatToastGesehen.add(t);
          window.__pmKatToasts.push({ typ: t.getAttribute("data-typ") || "", text });
        }
      };
      window.__pmKatToastWache = new MutationObserver(sammeln);
      window.__pmKatToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__pmKatToasts.length;
    }).catch(() => null);
    // `null` = la guette n est pas armee dans CETTE page : un silence lu ainsi
    // est un defaut d instrument, jamais un refus muet de l application.
    const toastsSeit = (rang) => (rang == null ? Promise.resolve(null)
      : page.evaluate((m) => (window.__pmKatToasts ? window.__pmKatToasts.slice(m) : null), rang).catch(() => null));
    const antwortAbwarten = async (rang, pruefen) => {
      const t0 = Date.now();
      const dauer = () => Math.round((Date.now() - t0) / 100) / 10;
      let kundeNeu = 0;
      let remontiert = 0;
      for (;;) {
        let lu = null;
        try { lu = await panel(); } catch { lu = null; }
        const toasts = await toastsSeit(rang);
        const z = lu && lu.kunde === KATALOG_KUNDE && lu.werte && lu.werte.length ? lu.werte[0] : null;
        if (z && pruefen(String(z.wert)) && String(z.standard) === String(z.wert)) {
          return { art: "effekt", lu, toasts, sekunden: dauer(), kundeNeu, remontiert };
        }
        if (istKollision(toasts)) return { art: "kollision", lu, toasts, sekunden: dauer(), kundeNeu, remontiert };
        const refus = fehlerToast(toasts);
        if (refus) return { art: "refus", refus, lu, toasts, sekunden: dauer(), kundeNeu, remontiert };
        if (Date.now() - t0 > ANTWORT_S * 1000) {
          const inFlight = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : 0)).catch(() => -1);
          return { art: "zeit", lu, toasts, sekunden: dauer(), kundeNeu, remontiert, inFlight, wache: rang != null };
        }
        // La requete a relu le fait attendu (`standard`) et la case peint
        // encore l ancien : case perimee (drapeau dirty, voir « LA GUETTE »).
        // On la remonte ; le verdict se prend sur la case neuve.
        if (z && pruefen(String(z.standard)) && !pruefen(String(z.wert)) && remontiert < 3) {
          remontiert++;
          await kundeWiederholen();
          continue;
        }
        // Le champ « Kunde » retombe parfois a vide (second tour, 17.09) : on
        // le redit, on le COMPTE, et le verdict ne se prend que sur la case de
        // CE client (lu.kunde === KATALOG_KUNDE ci-dessus).
        if (lu && lu.kundeFeld && lu.kunde !== KATALOG_KUNDE && kundeNeu < 3) {
          kundeNeu++;
          await kundeSetzen(KATALOG_KUNDE);
        }
        await warten(500);
      }
    };

    // Relecture : on quitte le client, on y revient, la requete a ete refaite.
    // Second tour (17.09) : le champ « Kunde » se relisait VIDE apres cette
    // reprise (kunde:"", spalten:null) et le rouge accusait le prix. Le vidage
    // lance sa propre recharge, qui peut retomber APRES la nouvelle saisie et
    // la remettre a vide : on attend que le champ REDISE le client (une
    // seconde saisie si la premiere est effacee), et un champ qui ne garde
    // pas sa valeur est nomme pour ce qu il est, jamais comme un prix perdu.
    const kundeWiederholen = async () => {
      await kundeSetzen("");
      await bisWahr(panel, (x) => !x.kunde, 5);
      await kundeSetzen(KATALOG_KUNDE);
      let echo = await bisWahr(panel, (x) => x.kunde === KATALOG_KUNDE, 5);
      if (!echo.ok) {
        await kundeSetzen(KATALOG_KUNDE);
        echo = await bisWahr(panel, (x) => x.kunde === KATALOG_KUNDE, 5);
      }
      return echo;
    };
    const kundeVerloren = (echo) => ({ statut: "FAIL", lu: { erwartet: KATALOG_PREIS, gelesen: echo.wert },
      grund: `a la relecture, le champ « Kunde » du catalogue ne garde pas « ${KATALOG_KUNDE} » : il se relit « ${(echo.wert && echo.wert.kunde) || ""} » apres deux saisies` });
    const kollision = (a) => ({ statut: "BLOCKED", lu: { toasts: a.toasts },
      grund: "collision d ecriture sur state:kundenkataloge (REZEPTE §6.4)" });

    // ① On pose le prix : guette armee AVANT, `blur` dans le geste, retour au
    // client, puis la case relue jusqu a ce qu elle redise le prix.
    const rang1 = await wacheArmen();
    const gesetzt = await zelleSetzen(0, KATALOG_PREIS);
    if (!gesetzt.ok) return { statut: "BLOCKED", lu: { tabelle: tabelle.wert }, grund: gesetzt.grund };
    const echo1 = await kundeWiederholen();
    if (!echo1.ok) return kundeVerloren(echo1);
    const a1 = await antwortAbwarten(rang1, (w) => Number(w) === KATALOG_PREIS);
    if (a1.art === "kollision") return kollision(a1);
    if (a1.art === "refus") {
      return { statut: "FAIL", lu: { geste: gesetzt, toasts: a1.toasts, sekunden: a1.sekunden },
        grund: `le prix du catalogue est refuse : « ${a1.refus.text} »` };
    }
    if (a1.art !== "effekt") {
      if (a1.lu && a1.lu.kunde !== KATALOG_KUNDE) return kundeVerloren({ wert: a1.lu });
      return { statut: "FAIL", lu: { erwartet: KATALOG_PREIS, geste: gesetzt, gelesen: a1.lu, toasts: a1.toasts,
        inFlight: a1.inFlight, wache: a1.wache, kunde_neu_gesetzt: a1.kundeNeu, remontiert: a1.remontiert },
        grund: `le prix ${KATALOG_PREIS} du code ${code} ne se relit pas dans le catalogue de « ${KATALOG_KUNDE} »`
          + ` — ${ANTWORT_S} s apres le blur, aucun refus lu${a1.wache ? "" : " (guette NON armee : silence d instrument)"}` };
    }

    // ② UN seul rechargement, apres que la page a fini d ecrire (§7.16) :
    // l ecran peut peindre ce que le serveur n a pas garde (doctrine B). Apres
    // lui, la requete relit le magasin ; le prix doit y etre.
    const vol1 = await schreibungenAbwarten(page, 240);
    await page.reload({ waitUntil: "domcontentloaded" });
    const seite = await bisWahr(() => page.evaluate(() => !!document.querySelector(".side-nav")), (x) => x === true, 20);
    if (!seite.ok) {
      return { statut: "BLOCKED", lu: { vor_dem_laden: a1.lu, schreibungen: vol1 },
        grund: "la barre laterale n est pas revenue 20 s apres le rechargement" };
    }
    const liste2 = await zurListe(page, o);
    if (!liste2.ok) return { statut: "BLOCKED", lu: liste2.w || null, grund: `apres le rechargement : ${liste2.grund}` };
    const echoL = await kundeWiederholen();
    if (!echoL.ok) return kundeVerloren(echoL);
    const gesetztGelesen = await bisWahr(panel,
      (x) => x.kunde === KATALOG_KUNDE && x.werte && x.werte.length && Number(x.werte[0].wert) === KATALOG_PREIS
        && String(x.werte[0].standard) === String(x.werte[0].wert), ANTWORT_S);
    if (!gesetztGelesen.ok) {
      if (gesetztGelesen.wert && gesetztGelesen.wert.kunde !== KATALOG_KUNDE) return kundeVerloren(gesetztGelesen);
      return { statut: "FAIL", lu: { erwartet: KATALOG_PREIS, vor_dem_laden: a1.lu, gelesen: gesetztGelesen.wert, schreibungen: vol1 },
        grund: `le prix ${KATALOG_PREIS} du code ${code} se relisait avant le rechargement et plus apres : l ecran l a peint, `
          + `state:kundenkataloge ne l a pas garde pour « ${KATALOG_KUNDE} »` };
    }

    // ③ LE BORD : prix vide = entree supprimee.
    const rang2 = await wacheArmen();
    const geleert = await zelleSetzen(0, "");
    if (!geleert.ok) return { statut: "FAIL", lu: { gelesen: gesetztGelesen.wert }, grund: geleert.grund };
    const echo2 = await kundeWiederholen();
    if (!echo2.ok) return kundeVerloren(echo2);
    const a2 = await antwortAbwarten(rang2, (w) => w === "");
    if (a2.art === "kollision") return kollision(a2);
    if (a2.art === "refus") {
      return { statut: "FAIL", lu: { geste: geleert, toasts: a2.toasts, sekunden: a2.sekunden },
        grund: `le prix vide est refuse : « ${a2.refus.text} »` };
    }
    if (a2.art !== "effekt") {
      if (a2.lu && a2.lu.kunde !== KATALOG_KUNDE) return kundeVerloren({ wert: a2.lu });
      return { statut: "FAIL", lu: { gelesen: a2.lu, geste: geleert, toasts: a2.toasts, inFlight: a2.inFlight, wache: a2.wache, remontiert: a2.remontiert },
        grund: `le prix vide ne supprime pas l entree du catalogue : la case du code ${code} porte encore « ${a2.lu && a2.lu.werte ? a2.lu.werte[0].wert : "?"} »`
          + ` ${ANTWORT_S} s apres le blur` };
    }
    await schreibungenAbwarten(page, 240);

    // ④ On repose la valeur : le catalogue de ce lot garde une entree lisible.
    // 24.09.2026 — UN PASS DEPEND DE LA RELECTURE DE SA REMISE EN ETAT. Cette
    // etape rendait PASS quoi qu il arrive : geste refuse, champ « Kunde »
    // perdu, prix jamais revenu — `wieder_gesetzt: null` dans `lu`, et le vert
    // quand meme. Elle se juge maintenant comme ① : l effet a l ecran, puis
    // UN rechargement apres la fin des ecritures, et le prix relu du magasin.
    const rang3 = await wacheArmen();
    const wiederGeste = await zelleSetzen(0, KATALOG_PREIS);
    if (!wiederGeste.ok) {
      return { statut: "FAIL", lu: { nach_leeren: a2.lu && a2.lu.werte[0] },
        grund: `la remise en etat ne se joue pas : ${wiederGeste.grund} — le catalogue de « ${KATALOG_KUNDE} » reste sans prix pour le code ${code}` };
    }
    const echo3 = await kundeWiederholen();
    if (!echo3.ok) return kundeVerloren(echo3);
    const wieder = await antwortAbwarten(rang3, (w) => Number(w) === KATALOG_PREIS);
    if (wieder.art === "kollision") return kollision(wieder);
    if (wieder.art !== "effekt") {
      if (wieder.lu && wieder.lu.kunde !== KATALOG_KUNDE) return kundeVerloren({ wert: wieder.lu });
      return { statut: "FAIL", lu: { geste: wiederGeste, gelesen: wieder.lu, toasts: wieder.toasts, sekunden: wieder.sekunden,
        inFlight: wieder.inFlight, wache: wieder.wache, remontiert: wieder.remontiert },
        grund: wieder.art === "refus"
          ? `la remise en etat (prix ${KATALOG_PREIS} repose sur le code ${code}) est refusee : « ${wieder.refus.text} »`
          : `la remise en etat ne se relit pas : le prix ${KATALOG_PREIS} repose sur le code ${code} ne revient pas dans la case `
            + `${ANTWORT_S} s apres le blur${wieder.wache ? "" : " (guette NON armee : silence d instrument)"}` };
    }
    const vol3 = await schreibungenAbwarten(page, 240);
    await page.reload({ waitUntil: "domcontentloaded" });
    const seite3 = await bisWahr(() => page.evaluate(() => !!document.querySelector(".side-nav")), (x) => x === true, 20);
    if (!seite3.ok) {
      return { statut: "BLOCKED", lu: { vor_dem_laden: wieder.lu, schreibungen: vol3 },
        grund: "apres la remise en etat, la barre laterale n est pas revenue 20 s apres le rechargement" };
    }
    const liste3 = await zurListe(page, o);
    if (!liste3.ok) return { statut: "BLOCKED", lu: liste3.w || null, grund: `apres le rechargement de la remise en etat : ${liste3.grund}` };
    const echoW = await kundeWiederholen();
    if (!echoW.ok) return kundeVerloren(echoW);
    const wiederGelesen = await bisWahr(panel,
      (x) => x.kunde === KATALOG_KUNDE && x.werte && x.werte.length && Number(x.werte[0].wert) === KATALOG_PREIS
        && String(x.werte[0].standard) === String(x.werte[0].wert), ANTWORT_S);
    if (!wiederGelesen.ok) {
      if (wiederGelesen.wert && wiederGelesen.wert.kunde !== KATALOG_KUNDE) return kundeVerloren(wiederGelesen);
      return { statut: "FAIL", lu: { erwartet: KATALOG_PREIS, vor_dem_laden: wieder.lu, gelesen: wiederGelesen.wert, schreibungen: vol3 },
        grund: `la remise en etat (prix ${KATALOG_PREIS}, code ${code}) se relisait avant le rechargement et plus apres : `
          + `state:kundenkataloge ne l a pas gardee pour « ${KATALOG_KUNDE} »` };
    }

    return { statut: "PASS", lu: {
      kunde: KATALOG_KUNDE, code, preis: KATALOG_PREIS,
      spalten: spalten.slice(0, 13),
      gesetzt: gesetztGelesen.wert && gesetztGelesen.wert.werte[0],
      nach_leeren: a2.lu && a2.lu.werte[0],
      wieder_gesetzt: wiederGelesen.wert && wiederGelesen.wert.werte[0],
      antwort_s: { setzen: a1.sekunden, leeren: a2.sekunden, wieder: wieder.sekunden },
      remontiert: { setzen: a1.remontiert, leeren: a2.remontiert, wieder: wieder.remontiert },
      blur: { setzen: gesetzt.blur, leeren: geleert.blur, wieder: wiederGeste.blur },
      hinweis: "client dedie au bloc BE : aucun projet de la campagne ne prend ce prix comme defaut",
    } };
  },

  // ----------------------------------------------------------
  //  S175 · Projekte › Projekt löschen (avec ses Nachträge)
  //
  //  Fiche : bouton de suppression, frage({ titel, gefahr }) — et, dans le
  //  code lu, DEUX gardes de plus que la fiche resume : le mot LÖSCHEN a
  //  taper et le MOTIF obligatoire, que le repository exige et qui part au
  //  Verlauf. Cascade : les Nachträge du projet partent AVEC lui (n°126).
  //
  //  Ce geste ne touche AUCUNE donnee de la campagne : il cree son propre
  //  projet jetable, lui donne un Nachtrag pour que la cascade ait un objet,
  //  et supprime ce projet-la. On mesure trois choses :
  //   · la boite NOMME ce qu on perd (elle compte les Nachträge) ;
  //   · le bouton reste FERME tant que le mot et le motif ne sont pas la
  //     (le bord « Motif vide → refus », lu sur l etat du bouton) ;
  //   · apres confirmation, la carte a disparu de la liste.
  //  Ce que l ecran ne peut PAS montrer : que les Nachträge sont partis avec
  //  lui. Aucun ecran ne rend un Nachtrag sans son projet ; la boite le
  //  promet, le repository le fait (repository.js:106-111), et la recette le
  //  dit au lieu de le peindre en vert.
  // ----------------------------------------------------------
  "pm-projekt-loeschen": async (page, o) => {
    const liste = await zurListe(page, o);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.w || null, grund: liste.grund };

    // (1) le projet jetable.
    const a = await projektAnlegen(page, { titel: NOM_LOESCH, kunde: KATALOG_KUNDE, pnr: `${PNR_PROJEKT}-X` });
    if (!a.ok) return { statut: "BLOCKED", lu: null, grund: `le projet jetable ne peut pas etre cree : ${a.grund}` };
    const offen = await bisWahr(() => wo(page), (x) => x.stufe === "projekt", 25);
    if (!offen.ok) return { statut: "BLOCKED", lu: { toasts: a.toasts }, grund: "le projet jetable est cree mais l ecran ne s ouvre pas dessus" };
    await schreibungenAbwarten(page, 45);

    // (2) un Nachtrag libre, pour que la cascade porte sur quelque chose.
    const frei = await freierNachtrag(page, `${MARKE} Kaskade ${LAUF}`, 1, 100);
    const nachtraege = await nachtraegeLesen(page);

    // (3) la porte de sortie.
    const geklickt = await page.evaluate((E) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(E.kopf);
      });
      const b = sek && [...sek.querySelectorAll(".sec-act button.danger")][0];
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, IC);
    if (!geklickt) {
      return { statut: "BLOCKED", lu: { nachtraege },
        grund: "le bouton « 🗑 Löschen » (.sec-act button.danger) de l en-tete du projet est absent : le droit d ecriture manque, ou l ecran ne l offre plus" };
    }

    const box0 = await bisWahr(() => boxLesen(page), (x) => !!x, 15);
    if (!box0.ok) return { statut: "FAIL", lu: { nachtraege }, grund: "le clic sur « Löschen » n ouvre aucune boite de confirmation" };
    const box = box0.wert;
    if (!box.text.includes(NOM_LOESCH)) {
      return { statut: "FAIL", lu: { box },
        grund: `la boite ne nomme pas le projet qu on supprime (lu : « ${box.text} »)` };
    }
    if (box.felder.length < 2) {
      return { statut: "FAIL", lu: { box },
        grund: `la boite ne porte que ${box.felder.length} champ(s) : le motif obligatoire ET le mot a taper sont attendus` };
    }
    // LE MOT EST TRADUIT : ne pas le chercher en dur. `wort: tt("LÖSCHEN")`
    // (ProjekteBereich.jsx:315) est pose tel quel en placeholder
    // (Bestaetigen.jsx:123) — en turc, la boite affiche « SİL », et une
    // expression reguliere sur « L[OÖ]SCHEN » rendrait FAIL sur une boite
    // parfaitement conforme. On reconnait le champ a sa FORME : c est celui
    // dont le placeholder est non vide et EGAL au <b> de son etiquette. Et,
    // a defaut, a sa POSITION : le bloc `eingabe` est rendu AVANT le bloc
    // `wort`, donc le mot est toujours le DERNIER `.frage-voll`.
    let wortFeld = box.felder.findIndex((f) => f.platzhalter && f.marke && f.platzhalter === f.marke);
    if (wortFeld < 0) wortFeld = box.felder.length - 1;
    if (!box.felder[wortFeld] || !box.felder[wortFeld].platzhalter) {
      return { statut: "FAIL", lu: { box },
        grund: `aucun champ de la boite ne demande le mot de confirmation : le dernier « .frage-voll » ne porte pas de placeholder, et aucun champ ne reprend le <b> de son etiquette (« Zum Bestätigen dieses Wort eingeben: … »)` };
    }
    const grundFeld = wortFeld === 0 ? 1 : 0;
    if (box.okFrei) {
      return { statut: "FAIL", lu: { box },
        grund: "le bouton de confirmation est deja ouvert alors que ni le mot ni le motif ne sont saisis" };
    }

    // Le bord : le mot SEUL ne suffit pas, le motif est Pflicht.
    await boxFeldSetzen(page, wortFeld, box.felder[wortFeld].platzhalter);
    await warten(500);
    const nurWort = await boxLesen(page);
    if (nurWort && nurWort.okFrei) {
      return { statut: "FAIL", lu: { box, nurWort },
        grund: "le bouton s ouvre avec le seul mot de confirmation : le motif obligatoire n est pas garde a l ecran" };
    }
    await boxFeldSetzen(page, grundFeld, `${MARKE} ${LAUF} : projet jetable du bloc BE, supprime par la recette`);
    await warten(500);
    const bereit = await bisWahr(() => boxLesen(page), (x) => x.okFrei, 15);
    if (!bereit.ok) {
      return { statut: "FAIL", lu: { box, bereit: bereit.wert },
        grund: `le bouton de confirmation reste ferme apres le mot ET le motif (titre du bouton : « ${bereit.wert && bereit.wert.okTitel} »)` };
    }
    const vorherToasts = await toastSchluessel(page);
    if (!(await boxOk(page))) return { statut: "FAIL", lu: { box }, grund: "le bouton de confirmation ne se laisse pas cliquer" };

    const toasts = await toaster(page, { sekunden: 25, vorher: vorherToasts });
    if (istKollision(toasts)) return { statut: "BLOCKED", lu: { toasts }, grund: "collision d ecriture sur state:projekte (REZEPTE §6.4)" };
    const fehler = fehlerToast(toasts);
    if (fehler) return { statut: "FAIL", lu: { box, toasts }, grund: `la suppression est refusee : « ${fehler.text} »` };

    // L EFFET : l ecran revient a la liste, et la carte n y est plus.
    const zurueck = await bisWahr(() => wo(page), (x) => x.stufe === "liste", 30);
    await schreibungenAbwarten(page, 60);
    if (!zurueck.ok) {
      const nochOffen = await boxOffen(page);
      return { statut: "FAIL", lu: { box, toasts, nochOffen },
        grund: "apres la confirmation, l ecran ne revient pas a la liste des projets" };
    }
    const karten = await kartenLesen(page);
    if (karten.some((k) => k.titel === NOM_LOESCH)) {
      return { statut: "FAIL", lu: { box, toasts, karten: karten.map((k) => k.titel).slice(0, 10) },
        grund: `le projet « ${NOM_LOESCH} » est encore dans la liste apres sa suppression` };
    }

    return { statut: "PASS", lu: {
      geloescht: NOM_LOESCH,
      nachtrag_vorher: frei.ok ? frei.nr : null,
      nachtraege_gezaehlt: nachtraege ? nachtraege.zeilen.length : null,
      box: { kopf: box.kopf, text: box.text, details: box.details, okLabel: box.okLabel },
      bord: { ohne_alles: box.okFrei, nur_wort: nurWort ? nurWort.okFrei : null, mit_wort_und_grund: true },
      toasts,
      kaskade: "la boite annonce les Nachträge emportes ; aucun ecran ne rend un Nachtrag sans son projet, la cascade elle-meme n est donc pas relisible ici (repository.js:106-111)",
    } };
  },

  // ----------------------------------------------------------
  //  S175 · Nachträge › « Als Nachtrag erfassen » (le candidat de la machine)
  //
  //  Fiche : la machine compare le Ist au Soll et propose ; « la machine
  //  detecte, l homme decide » (n°34) — rien n est cree automatiquement. Le
  //  candidat porte une ref deterministe qui EMPECHE le doublon : un
  //  candidat deja erfasst ne reapparait pas. Porte
  //  projekteRepository.nachtragErfassen, numero automatique N-001.
  //
  //  La precondition est celle du geste « Soll, Budget, Preise,
  //  Ist-Korrektur » : dix heures vendues, quarante faites, cinquante euros
  //  l heure. Le candidat attendu est donc chiffre AVANT d ouvrir l ecran —
  //  trente heures, mille cinq cents euros —, et c est ce chiffre-la qu on
  //  relit sur la ligne du Nachtrag. Un montant qu on decouvre a l ecran ne
  //  prouve rien ; un montant qu on a calcule d avance, si.
  //  Trois relectures : la ligne parait avec son numero et son montant, sa
  //  pastille est celle de « erfasst » (classe grau), et le candidat a
  //  DISPARU de la liste des candidats.
  // ----------------------------------------------------------
  "pm-nachtrag-candidat": async (page, o) => {
    const p = await arbeitsProjekt(page, o);
    if (!p.ok) return { statut: "BLOCKED", lu: null, grund: p.grund };

    let kandidaten = await kandidatenLesen(page);
    if (!kandidaten) return { statut: "BLOCKED", lu: null, grund: "aucune section « 💡 » (NACHTRAG-KANDIDATEN) dans le projet ouvert" };

    // La precondition : si rien n a ete regle (rejeu partiel), on la pose.
    if (!kandidaten.karten.length) {
      const t = await sollTabelleLesen(page);
      if (!t || !t.spalten.length) return { statut: "BLOCKED", lu: { kandidaten }, grund: "la table du Soll est absente : impossible de fabriquer l ecart qui fait naitre un candidat" };
      await sollFeldSetzen(page, 0, 0, SOLL_H); await warten(900); await schreibungenAbwarten(page, 45);
      await sollFeldSetzen(page, 1, 0, PREIS_H); await warten(900); await schreibungenAbwarten(page, 45);
      await sollFeldSetzen(page, 2, 0, IST_H); await warten(900); await schreibungenAbwarten(page, 45);
      const k2 = await bisWahr(() => kandidatenLesen(page), (x) => x && x.karten.length, 30);
      kandidaten = k2.wert || kandidaten;
    }
    if (!kandidaten.karten.length) {
      return { statut: "BLOCKED", lu: { kandidaten },
        grund: `la section des candidats reste vide alors que le Soll du premier code vaut ${SOLL_H} h et son Ist corrige ${IST_H} h : aucun ecart n est propose` };
    }

    // LE CANDIDAT DE L ECART FABRIQUE, ET AUCUN AUTRE. Prendre « le premier
    // venu » quand le chiffre attendu manque desarmerait le seul controle
    // chiffre du geste : un candidat funktion_fremd a 0,00 € rendrait alors
    // PASS sur « une ligne est apparue avec un numero et une pastille grise »,
    // ce qui serait vrai de n importe quel Nachtrag. Quand le montant n est
    // pas la, c est la PRECONDITION qui a manque, et on le dit.
    const ziel = kandidaten.karten.find((k) => hatBetrag(k.betrag, KANDIDAT_BETRAG));
    if (!ziel) {
      return { statut: "BLOCKED", lu: {
        erwarteter_betrag: KANDIDAT_BETRAG,
        angeboten: kandidaten.karten.map((k) => ({ typ: k.typ, betreff: k.betreff, betrag: k.betrag })),
        konstate: kandidaten.konstate,
      }, grund: `aucun candidat ne porte l ecart calcule d avance : ${KANDIDAT_BETRAG} € = (${IST_H} h − ${SOLL_H} h) × ${PREIS_H} €/h. La precondition n a donc pas pris — le Soll, le prix de vente ou la correction d Ist du premier code n est pas arrive dans le magasin (preisVon rend 0 quand ni le prix du projet ni le catalogue du client ne donnent de tarif, logic.js:51-56). Jouer l ancre pm-projekt-bearbeiten d abord, puis celle-ci` };
    }
    const vorherNr = (await nachtraegeLesen(page)) || { zeilen: [] };

    // La Begründung porte la MARQUE de ce lot : c est elle, relue plus tard
    // dans la ligne (« 💬 … »), qui autorisera pm-nachtrag-abrechnen a
    // facturer CE Nachtrag-la et aucun autre.
    const grundText = `${MARKE} ${LAUF} : ecart releve par la machine, erfasst a la main`;
    const gesetzt = await page.evaluate(({ E, b, g }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(E.kandidaten);
      });
      const k = sek && [...sek.querySelectorAll(".kf-item.orange")]
        .filter((z) => z.querySelector(".btn-dark"))
        .find((z) => n((z.querySelector(".kf-item-t") || {}).innerText) === n(b));
      const el = k && k.querySelector(".fgrid input.inp");
      if (!el) return false;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(g));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { E: IC, b: ziel.betreff, g: grundText });
    // Le champ est controle : sans ce rendu, le clic lirait une fermeture
    // ou la Begründung est encore vide (point 4 de l en-tete).
    await warten(500);

    const vorherToasts = await toastSchluessel(page);
    const geklickt = await page.evaluate(({ E, b }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(E.kandidaten);
      });
      const k = sek && [...sek.querySelectorAll(".kf-item.orange")]
        .filter((z) => z.querySelector(".btn-dark"))
        .find((z) => n((z.querySelector(".kf-item-t") || {}).innerText) === n(b));
      const knopf = k && k.querySelector(".fgrid .fakt .btn-dark");
      if (!knopf || knopf.disabled) return false;
      knopf.scrollIntoView({ block: "center", behavior: "instant" }); knopf.click(); return true;
    }, { E: IC, b: ziel.betreff });
    if (!geklickt) {
      return { statut: "FAIL", lu: { ziel, gesetzt },
        grund: "le bouton « ⚖ Als Nachtrag erfassen » de la carte du candidat est absent ou desactive" };
    }

    const toasts = await toaster(page, { sekunden: 25, vorher: vorherToasts });
    if (istKollision(toasts)) return { statut: "BLOCKED", lu: { ziel, toasts }, grund: "collision d ecriture sur state:nachtraege (REZEPTE §6.4)" };
    const fehler = fehlerToast(toasts);
    if (fehler) return { statut: "FAIL", lu: { ziel, toasts }, grund: `« Als Nachtrag erfassen » est refuse : « ${fehler.text} »` };

    const neu = await bisWahr(
      async () => {
        const l = await nachtraegeLesen(page);
        return (l && l.zeilen.find((z) => z.betreff === ziel.betreff)) || null;
      }, (z) => !!z, 45);
    await schreibungenAbwarten(page, 60);
    if (!neu.ok) {
      const l = await nachtraegeLesen(page);
      return { statut: "FAIL", lu: { ziel, nachtraege: l, toasts },
        grund: `la ligne du Nachtrag « ${ziel.betreff} » ne parait pas dans la section NACHTRÄGE apres le clic` };
    }
    const zeile = neu.wert;
    if (!/^N-\d{3}$/.test(String(zeile.nr || ""))) {
      return { statut: "FAIL", lu: { zeile, toasts }, grund: `le numero automatique n a pas la forme N-001 (lu : « ${zeile.nr} »)` };
    }
    // Le statut se lit dans sa pastille, jamais dans un bouton : « erfasst »
    // porte la classe grau (STATUS_CHIP, ProjekteBereich.jsx:41).
    if (!String(zeile.statusKlasse || "").split(/\s+/).includes("grau")) {
      return { statut: "FAIL", lu: { zeile, toasts },
        grund: `la pastille du Nachtrag neuf n est pas celle de « erfasst » (classe lue : « ${zeile.statusKlasse} »)` };
    }
    if (!hatBetrag(zeile.betrag, KANDIDAT_BETRAG)) {
      return { statut: "FAIL", lu: { zeile, erwartet: KANDIDAT_BETRAG, kandidat: ziel, toasts },
        grund: `le montant de la ligne (« ${zeile.betrag} ») ne redit pas l ecart calcule d avance (${KANDIDAT_BETRAG} €), que la carte du candidat portait pourtant (« ${ziel.betrag} ») : le candidat ne passe pas tel quel dans le Nachtrag` };
    }

    // Le doublon : le candidat erfasst ne doit plus etre propose.
    const nachher = await kandidatenLesen(page);
    const nochDa = (nachher && nachher.karten.some((k) => k.betreff === ziel.betreff)) || false;
    if (nochDa) {
      return { statut: "FAIL", lu: { zeile, kandidaten_nachher: nachher },
        grund: "le candidat deja erfasst est toujours propose : la ref deterministe n empeche pas le doublon" };
    }

    nachtragNr = zeile.nr;
    return { statut: "PASS", lu: {
      projekt: p.titel, kandidat: ziel, erwarteter_betrag: KANDIDAT_BETRAG,
      begruendung_gesetzt: gesetzt, zeile,
      kandidaten_vorher: kandidaten.karten.length, kandidaten_nachher: nachher ? nachher.karten.length : null,
      nachtraege_vorher: vorherNr.zeilen.length, toasts,
    } };
  },

  // ----------------------------------------------------------
  //  S175 · Nachträge › Faire avancer le circuit (Prüfung → Eingereicht)
  //
  //  Fiche : chemin STRICT erfasst → pruefung → eingereicht → decision, aucun
  //  saut direct. Les boutons portent AKTION_LABEL, traduits ; leur NOMBRE et
  //  leur ORDRE, eux, viennent de NACHTRAG_UEBERGANG et ne se traduisent pas.
  //  On vise donc le premier bouton « → » de la ligne, deux fois, et on relit
  //  la pastille entre les deux.
  //  Preuve supplementaire du chemin strict, sans jamais forcer une porte :
  //  depuis « erfasst » l ecran n offre QU UNE transition, et depuis
  //  « pruefung » il en offre deux (avancer, et revenir). Un ecran qui en
  //  offrirait trois laisserait sauter une etape.
  //  ET LE SECOND PAS SE JUGE COMME LE PREMIER. Depuis « pruefung » les deux
  //  suites sont « eingereicht » et « erfasst » : constater que le MOT de la
  //  pastille a change ne dit pas dans quel SENS. Le PAS 2 exige donc les
  //  trois faits a la fois — la pastille reste orange (un retour a
  //  « erfasst » la rendrait grise), le mot a change, et la ligne n offre
  //  plus qu une seule suite a ce profil.
  // ----------------------------------------------------------
  "pm-nachtrag-circuit": async (page, o) => {
    const p = await arbeitsProjekt(page, o);
    if (!p.ok) return { statut: "BLOCKED", lu: null, grund: p.grund };

    let liste = await nachtraegeLesen(page);
    if (!liste) return { statut: "BLOCKED", lu: null, grund: "aucune section « ⚖ » (NACHTRÄGE) dans le projet ouvert" };
    // La precondition : un Nachtrag « erfasst » (pastille grau, une seule
    // transition offerte). A defaut, on en saisit un librement — meme porte,
    // ref nulle, c est le cas que la fiche du candidat nomme en Bords.
    let ziel = liste.zeilen.find((z) => (nachtragNr && z.nr === nachtragNr && String(z.statusKlasse).includes("grau")))
      || liste.zeilen.find((z) => String(z.statusKlasse || "").split(/\s+/).includes("grau") && z.uebergaenge.length === 1);
    let freiGemacht = null;
    if (!ziel) {
      const frei = await freierNachtrag(page, `${MARKE} Kreislauf ${LAUF}`, 2, 200);
      if (!frei.ok) return { statut: "BLOCKED", lu: { liste }, grund: `aucun Nachtrag « erfasst » a faire avancer, et la saisie libre echoue : ${frei.grund}` };
      freiGemacht = frei.nr;
      liste = await nachtraegeLesen(page);
      ziel = liste.zeilen.find((z) => z.nr === frei.nr);
    }
    if (!ziel) return { statut: "BLOCKED", lu: { liste }, grund: "aucun Nachtrag au statut « erfasst » dans ce projet" };
    if (ziel.uebergaenge.length !== 1) {
      return { statut: "FAIL", lu: { ziel },
        grund: `un Nachtrag « erfasst » offre ${ziel.uebergaenge.length} transitions (${ziel.uebergaenge.join(" / ")}) alors que le chemin n en autorise qu une (pruefung)` };
    }

    // PAS 1 : erfasst → pruefung.
    await toastsRuhe(page, 14);
    const vorher1 = await toastSchluessel(page);
    const k1 = await uebergangKlicken(page, ziel.nr, 0);
    if (!k1.ok) return { statut: "FAIL", lu: { ziel, k1 }, grund: k1.grund };
    const t1 = await toaster(page, { sekunden: 20, vorher: vorher1 });
    if (istKollision(t1)) return { statut: "BLOCKED", lu: { ziel, toasts: t1 }, grund: "collision d ecriture sur state:nachtraege (REZEPTE §6.4)" };
    const f1 = fehlerToast(t1);
    if (f1) return { statut: "FAIL", lu: { ziel, toasts: t1 }, grund: `le pas vers la Prüfung est refuse : « ${f1.text} »` };
    const nach1 = await statusAbwarten(page, ziel.nr, "orange", 45);
    if (!nach1.ok) {
      return { statut: "FAIL", lu: { ziel, gelesen: nach1.wert, toasts: t1 },
        grund: `la pastille de ${ziel.nr} ne passe pas a la couleur de « pruefung » (classe lue : « ${nach1.wert && nach1.wert.statusKlasse} »)` };
    }
    const inPruefung = nach1.wert;
    if (inPruefung.uebergaenge.length !== 2) {
      return { statut: "FAIL", lu: { inPruefung },
        grund: `en Prüfung, l ecran offre ${inPruefung.uebergaenge.length} transition(s) (${inPruefung.uebergaenge.join(" / ")}) : le chemin en prevoit deux (einreichen, et le retour a erfasst)` };
    }
    await schreibungenAbwarten(page, 45);

    // PAS 2 : pruefung → eingereicht (le premier bouton, ordre de la table).
    // Le silence d abord : les deux pas posent le meme « Gespeichert ✓ », et
    // sans lui le toast du PAS 1 repondrait pour le PAS 2.
    await toastsRuhe(page, 14);
    const vorher2 = await toastSchluessel(page);
    const k2 = await uebergangKlicken(page, ziel.nr, 0);
    if (!k2.ok) return { statut: "FAIL", lu: { inPruefung, k2 }, grund: k2.grund };
    const t2 = await toaster(page, { sekunden: 20, vorher: vorher2 });
    if (istKollision(t2)) return { statut: "BLOCKED", lu: { inPruefung, toasts: t2 }, grund: "collision d ecriture sur state:nachtraege (REZEPTE §6.4)" };
    const f2 = fehlerToast(t2);
    if (f2) return { statut: "FAIL", lu: { inPruefung, toasts: t2 }, grund: `le pas « einreichen » est refuse : « ${f2.text} »` };

    const nach2 = await bisWahr(
      async () => {
        const l = await nachtraegeLesen(page);
        return (l && l.zeilen.find((z) => z.nr === ziel.nr)) || null;
      },
      (z) => String(z.status || "") !== String(inPruefung.status || ""), 45);
    await schreibungenAbwarten(page, 60);
    if (!nach2.ok) {
      return { statut: "FAIL", lu: { inPruefung, gelesen: nach2.wert, toasts: t2 },
        grund: `la pastille de ${ziel.nr} ne change pas apres « einreichen » (elle dit encore « ${inPruefung.status} »)` };
    }
    const eingereicht = nach2.wert;
    // « LE MOT A CHANGE » N EST PAS « EINGEREICHT ». Depuis « pruefung », le
    // chemin offre DEUX suites : ["eingereicht", "erfasst"] (nachtrag.js:141).
    // Un ordre de table different, ou un ecran qui reordonnerait `naechste`,
    // ferait tomber le clic sur « → zurück zu erfasst » : le mot changerait
    // aussi, et le dossier aurait RECULE. Trois faits ensemble ne laissent
    // aucun autre etat possible — la COULEUR (erfasst est grau, eingereicht
    // garde l orange de pruefung, STATUS_CHIP, ProjekteBereich.jsx:41), le
    // MOT qui a change, et le NOMBRE de suites offertes a ce profil.
    if (!String(eingereicht.statusKlasse || "").split(/\s+/).includes("orange")) {
      return { statut: "FAIL", lu: { inPruefung, eingereicht, geklickt: k2.text, angeboten: k2.angeboten, toasts: t2 },
        grund: `le premier bouton « → » d un Nachtrag en Prüfung n a pas soumis le dossier : la pastille de ${ziel.nr} passe a « ${eingereicht.status} » avec la classe « ${eingereicht.statusKlasse} », alors que « eingereicht » garde l orange de « pruefung ». Une pastille grise designe « erfasst » : le dossier a RECULE au lieu d avancer` };
    }
    if (eingereicht.uebergaenge.length !== 1) {
      return { statut: "FAIL", lu: { inPruefung, eingereicht, angeboten: k2.angeboten, toasts: t2 },
        grund: `apres « einreichen », la ligne ${ziel.nr} offre ${eingereicht.uebergaenge.length} transition(s) (${eingereicht.uebergaenge.join(" / ")}) alors que ce profil n en recoit qu une depuis « eingereicht » : le chemin en prevoit trois (genehmigt, abgelehnt, pruefung) et les deux decisions sont reservees a la Geschäftsführung` };
    }

    // Relecture severe : aller-retour par la liste, requete refaite.
    const wieder = await neuLesen(page, o);
    const endlich = wieder.ok ? await nachtraegeLesen(page) : null;
    const zeileEndlich = endlich && endlich.zeilen.find((z) => z.nr === ziel.nr);
    if (!zeileEndlich || zeileEndlich.status !== eingereicht.status) {
      return { statut: "FAIL", lu: { eingereicht, endlich: zeileEndlich },
        grund: "le statut « eingereicht » ne survit pas a la relecture du magasin" };
    }

    nachtragNr = ziel.nr;
    return { statut: "PASS", lu: {
      projekt: p.titel, nr: ziel.nr, frei_erfasst: freiGemacht,
      pas_1: { geklickt: k1.text, angeboten: k1.angeboten, status: inPruefung.status, klasse: inPruefung.statusKlasse },
      pas_2: { geklickt: k2.text, angeboten: k2.angeboten, status: eingereicht.status, klasse: eingereicht.statusKlasse },
      nach_relecture: zeileEndlich, toasts: [...t1, ...t2],
    } };
  },

  // ----------------------------------------------------------
  //  S176 · Nachträge › La decision du client — ce que le Projektmanager
  //  voit SANS pouvoir trancher.
  //
  //  Fiche : « nur die Geschäftsführung entscheidet über einen Nachtrag »
  //  (§9.3) ; darfEntscheiden vaut FAUX pour ce profil, et les boutons
  //  « genehmigt (Kunde) » / « abgelehnt (Kunde) » ne lui sont meme pas
  //  PROPOSES (le filtre de la ligne 979). C est une LECTURE, et elle se
  //  prouve sur un Nachtrag « eingereicht » : c est le seul etat ou la
  //  decision serait offerte a quelqu un.
  //
  //  COMMENT ON LE PROUVE SANS LIRE UN MOT TRADUIT. Le chemin
  //  (NACHTRAG_UEBERGANG) donne trois suites a « eingereicht » : genehmigt,
  //  abgelehnt, pruefung. L ecran de la GF montrerait donc TROIS boutons
  //  « → » ; celui du Projektmanager doit n en montrer QU UN. Et le champ
  //  « Grund der Entscheidung », qui n est rendu que si l une des deux
  //  decisions est offerte, doit etre ABSENT de la ligne.
  //  On lit aussi, sans agir, ce que la fiche annonce a cote : ce profil
  //  garde son bouton PDF et son pas vers la Prüfung.
  // ----------------------------------------------------------
  "pm-nachtrag-decision": async (page, o) => {
    const p = await arbeitsProjekt(page, o);
    if (!p.ok) return { statut: "BLOCKED", lu: null, grund: p.grund };

    const liste = await nachtraegeLesen(page);
    if (!liste) return { statut: "BLOCKED", lu: null, grund: "aucune section « ⚖ » (NACHTRÄGE) dans le projet ouvert" };
    // Un « eingereicht » : ni grau (erfasst), ni gruen/rot/blau (deja
    // decide). « pruefung » porte la MEME couleur orange ; ce qui les separe
    // sans lire un mot traduit, c est le nombre de suites du chemin — deux
    // depuis pruefung (avancer, revenir), une seule depuis eingereicht pour
    // ce profil, et TROIS si le filtre du droit tombait. On ne cherche donc
    // pas « une seule transition » (ce serait supposer ce qu on mesure) :
    // on ecarte le cas a deux, et on juge ensuite.
    const orange = (z) => String(z.statusKlasse || "").split(/\s+/).includes("orange");
    const kandidat = (nachtragNr && liste.zeilen.find((z) => z.nr === nachtragNr && orange(z) && z.uebergaenge.length !== 2))
      || liste.zeilen.find((z) => orange(z) && z.uebergaenge.length !== 2);
    if (!kandidat) {
      return { statut: "BLOCKED", lu: { liste },
        grund: "aucun Nachtrag « eingereicht » dans ce projet : jouer d abord l ancre pm-nachtrag-circuit, qui le depose" };
    }
    if (!String(kandidat.statusKlasse || "").split(/\s+/).includes("orange")) {
      return { statut: "BLOCKED", lu: { kandidat },
        grund: `le Nachtrag ${kandidat.nr} n est pas au statut « eingereicht » (pastille : « ${kandidat.statusKlasse} ») : la decision ne serait proposee a personne` };
    }

    const falsch = [];
    if (kandidat.uebergaenge.length !== 1) {
      falsch.push(`la ligne offre ${kandidat.uebergaenge.length} transitions (${kandidat.uebergaenge.join(" / ")}) alors que ce profil ne doit en recevoir qu une : le chemin en prevoit trois depuis « eingereicht », et deux sont reservees a la Geschäftsführung`);
    }
    if (kandidat.grundFeld) {
      falsch.push("la ligne porte le champ « Grund der Entscheidung », qui n est rendu que si une decision est offerte : ce profil ne doit pas le voir");
    }
    if (!kandidat.pdfKnopf) {
      falsch.push("la ligne n offre pas le bouton PDF, que ce profil garde pourtant sur un Nachtrag eingereicht");
    }
    if (falsch.length) {
      return { statut: "FAIL", lu: { kandidat, liste: liste.zeilen },
        grund: falsch.join(" ; ") };
    }

    return { statut: "PASS", lu: {
      projekt: p.titel, nr: kandidat.nr, status: kandidat.status, klasse: kandidat.statusKlasse,
      uebergaenge_angeboten: kandidat.uebergaenge,
      erwartet: "une seule transition (le retour a la Prüfung) ; genehmigt et abgelehnt ne sont pas proposes",
      grund_feld: kandidat.grundFeld, pdf_knopf: kandidat.pdfKnopf,
      uebersicht: liste.uebersicht, zeile: kandidat.zeile,
      hinweis: "la cloche de la decision (nachtrag_entschieden, puis nachtrag_abrechenbar) arrive par la Geschäftsführung : elle n est pas posee ici, et rien n a ete cliquee sur cette ligne",
    } };
  },

  // ----------------------------------------------------------
  //  S176 · Nachträge › Abgerechnet (derniere etape, definitive)
  //
  //  Fiche : ce pas part du SEUL statut « genehmigt »
  //  (NACHTRAG_UEBERGANG.genehmigt = ["abgerechnet"]), le Projektmanager a le
  //  droit de le poser, la boite porte le mot d irreversibilite, et
  //  « abgerechnet » n a plus aucune suite.
  //
  //  IL Y FAUT UN NACHTRAG GENEHMIGT, et ce profil ne peut pas en fabriquer
  //  un : accorder est reserve a la Geschäftsführung (geste precedent).
  //
  //  CE QU ON NE PREND PAS POUR CIBLE, ET POURQUOI. « abgerechnet » n a
  //  aucune suite (NACHTRAG_UEBERGANG.abgerechnet = []) et aucun Papierkorb :
  //  la ligne qu on y pousse ne revient jamais. Le prefixe du PROJET ne
  //  suffit donc pas a designer une cible. Le lot gf-2 fabrique son propre
  //  temoin — « BE-GF2 · Nachtrag », a 0,00 € — dans la PREMIERE carte de
  //  projet venue, souvent un projet BE, et le mene a « genehmigt » pour
  //  exercer la porte §9.3. Le facturer ici le condamnerait : a son rejeu,
  //  gf-2 ne trouverait plus ni « → Prüfung » ni « → einreichen » et
  //  resterait BLOCKED a jamais. La cible doit porter la marque de CE lot :
  //  la Begründung « BE-PM … », ou le numero que pm-nachtrag-circuit vient
  //  de poser dans CE lancement. Sinon : BLOCKED, et on nomme ce qui manque.
  //
  //  ET ON NE LIT PAS LE STATUT SUR LA CARTE. La pastille verte d une carte
  //  de projet vient de STUFE_FARBE (ProjekteBereich.jsx:38, 491) : elle dit
  //  « budget consomme a moins de 80 % », pas « Nachtrag accorde ». Et la
  //  pastille « ✓ … genehmigt » n est rendue que si genehmigtEur > 0
  //  (l.495) : un Nachtrag accorde a 0,00 € n en pose aucune. Filtrer les
  //  cartes la-dessus annoncerait au pupitre des accords qui n existent pas
  //  et cacherait ceux qui existent. On ouvre, et on lit la pastille de
  //  LIGNE dans la section ⚖ — la seule qui porte un statut de Nachtrag.
  //
  //  24.09.2026 — LA PAIRE SEMOIR / CONSOMMATEUR, ET LE DELAI QUI BRULAIT LA
  //  CIBLE (⑨ de l en-tete).
  //   · Ce geste CONSOMME un Nachtrag « genehmigt » marque BE-PM. Il nait de
  //     deux semoirs : pm-nachtrag-circuit (ce lot) le DEPOSE « eingereicht »,
  //     le maillon ⑦ de chefin-nachtrag (be/gf-2.mjs) l ACCORDE. Les deux
  //     sont PASS, donc `--nur-offen` ne les rejoue plus : le stock est ce
  //     qu ils ont laisse. Le tour 4 (23.09, 21:00) a accorde trois lignes
  //     « N-001 » (0917070430, 0917091532, 0917100639) : trois essais.
  //     Quand le stock est vide, le motif du BLOCKED le dit, compte les
  //     « eingereicht » marques qui attendent l accord, et nomme les deux
  //     lancements a rejouer — dans cet ordre.
  //   · La cible est sans retour : l effet s attend 240 s par element, puis
  //     se relit apres UN rechargement, et un FAIL ne se prononce qu apres
  //     lui. 45 s sous le balayage transformaient un Nachtrag bel et bien
  //     facture en FAIL, et le genehmigt etait perdu pour le tour suivant.
  // ----------------------------------------------------------
  "pm-nachtrag-abrechnen": async (page, o) => {
    const liste = await zurListe(page, o);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.w || null, grund: liste.grund };
    const karten = await kartenLesen(page);
    const beProjekte = karten.filter((k) => k.titel.startsWith(BE_PREFIX));

    const durchsucht = [];
    let ziel = null;
    for (const k of beProjekte.slice(0, 8)) {
      const auf = await karteOeffnen(page, k.titel);
      if (!auf.ok) {
        durchsucht.push({ projekt: k.titel, gelesen: false, grund: auf.grund });
        const z = await zurListe(page, o);
        if (!z.ok) break;
        continue;
      }
      const n = await nachtraegeLesen(page);
      const zeilen = (n && n.zeilen) || [];
      // La pastille verte, et elle seule : « abgerechnet » est bleue, un
      // refus est rouge. On ne trie pas sur le nombre de transitions, ce
      // serait supposer ce que ce geste va justement mesurer.
      const gruen = zeilen.filter((z) => String(z.statusKlasse || "").split(/\s+/).includes("gruen"));
      // Le stock du semoir : les lignes marquees qui attendent l accord de la
      // Geschäftsführung (orange, une seule suite offerte a ce profil).
      const wartend = zeilen.filter((z) => String(z.statusKlasse || "").split(/\s+/).includes("orange")
        && z.uebergaenge.length === 1 && String(z.begruendung || "").startsWith(MARKE));
      durchsucht.push({ projekt: k.titel, gelesen: true,
        genehmigt: gruen.map((z) => ({ nr: z.nr, betreff: z.betreff, begruendung: z.begruendung, betrag: z.betrag })),
        eingereicht_markiert: wartend.map((z) => ({ nr: z.nr, betreff: z.betreff })) });
      const meins = gruen.find((z) => (nachtragNr && z.nr === nachtragNr)
        || String(z.begruendung || "").startsWith(MARKE));
      if (meins) { ziel = { projekt: k.titel, zeile: meins }; break; }
      const zurueck = await zurListe(page, o);
      if (!zurueck.ok) break;
    }

    if (!ziel) {
      const wartend = durchsucht.reduce((s, d) => s + ((d.eingereicht_markiert || []).length), 0);
      return { statut: "BLOCKED", lu: {
        durchsucht,
        be_projekte: beProjekte.map((k) => k.titel),
        projekte_gesamt: karten.length,
        marke_verlangt: MARKE,
        stock: { genehmigt: 0, eingereicht_markiert: wartend },
      }, grund: `aucun Nachtrag « genehmigt » portant la marque « ${MARKE} » dans les huit premiers projets du bloc BE : le stock du semoir est vide. Ce pas part du seul statut « genehmigt » (NACHTRAG_UEBERGANG.genehmigt), et seule la Geschäftsführung accorde (SCHREIB_BEREICHE.nachtrag_entscheiden = master, chefin). `
        + (wartend
          ? `${wartend} ligne(s) « eingereicht » marquee(s) ${MARKE} attendent l accord : rejouer le maillon ⑦ de chefin-nachtrag (be-lauf --profil gf --anker chefin-nachtrag --register-nur PASS), puis cette ancre seule. `
          : `Aucune ligne « eingereicht » marquee ${MARKE} non plus : rejouer d abord le depot (be-lauf --profil projektmanager --anker pm-nachtrag-circuit --register-nur PASS), puis l accord (be-lauf --profil gf --anker chefin-nachtrag --register-nur PASS), puis cette ancre seule. `)
        + `Ce qui est vu et NON pris pour cible reste intact : ni les Nachträge de la campagne, ni le temoin « BE-GF2 » du lot gf-2 — « abgerechnet » est sans retour et sans Papierkorb` };
    }

    const vorher = ziel.zeile;
    if (vorher.uebergaenge.length !== 1) {
      return { statut: "FAIL", lu: { ziel },
        grund: `un Nachtrag « genehmigt » offre ${vorher.uebergaenge.length} transition(s) (${vorher.uebergaenge.join(" / ")}) alors que le chemin n en prevoit qu une : abgerechnet` };
    }
    await toastsHorchen(page);
    await toastsHolen(page);
    const k1 = await uebergangKlicken(page, vorher.nr, 0);
    if (!k1.ok) return { statut: "FAIL", lu: { ziel }, grund: k1.grund };

    // L EFFET passe par une question : le clic n a rien decide encore.
    const box0 = await bisWahr(() => boxLesen(page), (x) => !!x, 15);
    if (!box0.ok) {
      return { statut: "FAIL", lu: { ziel, k1 },
        grund: "le pas « abgerechnet » ne pose aucune question : la fiche lui reserve pourtant le mot d irreversibilite" };
    }
    const box = box0.wert;
    if (!box.text.includes(vorher.nr)) {
      await boxAbbrechen(page);
      return { statut: "FAIL", lu: { box, vorher },
        grund: `la boite ne nomme pas le Nachtrag ni son montant (lu : « ${box.text} ») — elle a ete refermee sans rien decider, le Nachtrag reste « genehmigt »` };
    }
    // Une boite qui demanderait un jour un motif ou un mot est servie telle
    // qu elle est : on remplit ce qu elle demande, on ne force aucun bouton.
    const antwort = await boxBeantworten(page, `${MARKE} ${LAUF} · pm-nachtrag-abrechnen : Rechnung gestellt (Funktionsprüfung)`);
    if (!antwort.ok) {
      if (await boxOffen(page)) await boxAbbrechen(page);
      return { statut: "FAIL", lu: { box: antwort.box || box, vorher },
        grund: `« Bist du sicher? » sur « abgerechnet » : ${antwort.grund} — rien n a ete decide, le Nachtrag reste « genehmigt »` };
    }

    // LA PASTILLE BLEUE, PAR ELEMENT, 240 s ; puis UN rechargement.
    const zeileLesen = async () => {
      const l = await nachtraegeLesen(page);
      return (l && l.zeilen.find((z) => z.nr === vorher.nr)) || null;
    };
    const blau = (z) => !!z && String(z.statusKlasse || "").split(/\s+/).includes("blau");
    const a = await effektAbwarten(page, zeileLesen, blau);
    if (a.art === "kollision") return { statut: "BLOCKED", lu: { box, toasts: a.toasts }, grund: "collision d ecriture sur state:nachtraege (REZEPTE §6.4)" };
    if (a.art === "refus") return { statut: "FAIL", lu: { box, toasts: a.toasts }, grund: `le pas « abgerechnet » est refuse : « ${a.refus.text} »` };
    const nl = await nachSchreibenNeuLaden(page);
    let relu = { ok: false, wert: null };
    let wiederAuf = { ok: false, grund: nl.grund };
    if (nl.ok) {
      const l2 = await zurListe(page, o);
      wiederAuf = l2.ok ? await karteOeffnen(page, ziel.projekt) : { ok: false, grund: l2.grund };
      if (wiederAuf.ok) relu = await bisWahr(zeileLesen, blau, ELEMENT_S);
    }
    if (!relu.ok) {
      return { statut: "FAIL", lu: { vorher, am_schirm: a.lu, anzeige_s: a.sekunden, nach_dem_laden: relu.wert, schreibungen: nl.schreibungen, box, toasts: a.toasts },
        grund: a.art === "effekt"
          ? `la pastille de ${vorher.nr} est passee au bleu a l ecran (${a.sekunden} s) mais ne se relit plus bleue apres le rechargement${wiederAuf.ok ? "" : ` (${wiederAuf.grund})`} : state:nachtraege n a pas garde « abgerechnet »`
          : `la pastille de ${vorher.nr} ne passe pas a la couleur de « abgerechnet » (classe lue : « ${a.lu && a.lu.statusKlasse} », ${a.sekunden} s), ni apres le rechargement${wiederAuf.ok ? "" : ` (${wiederAuf.grund})`}` };
    }
    const zeile = relu.wert;
    if (zeile.uebergaenge.length) {
      return { statut: "FAIL", lu: { zeile },
        grund: `« abgerechnet » offre encore ${zeile.uebergaenge.length} transition(s) (${zeile.uebergaenge.join(" / ")}) : c est le seul statut terminal du circuit` };
    }

    return { statut: "PASS", lu: {
      projekt: ziel.projekt, nr: vorher.nr,
      vorher: { status: vorher.status, klasse: vorher.statusKlasse, betrag: vorher.betrag },
      box: { kopf: box.kopf, text: box.text, details: box.details, okLabel: box.okLabel },
      nachher: { status: zeile.status, klasse: zeile.statusKlasse, uebergaenge: zeile.uebergaenge, anzeige_s: a.art === "effekt" ? a.sekunden : null, nach_dem_laden: true },
      marke: { verlangt: MARKE, begruendung: vorher.begruendung, nummer_des_laufs: nachtragNr },
      durchsucht, toasts: a.toasts,
      rueckstand: `le Nachtrag ${vorher.nr} de « ${ziel.projekt} » (objet du bloc BE, marque ${MARKE}) est « abgerechnet » : c est le geste, et il est sans retour. Les autres lignes « genehmigt » marquees restent en stock pour un rejeu`,
      hinweis: "seuls les projets du bloc BE ont ete ouverts, et seule une ligne portant la marque de ce lot a ete facturee : ce qui a ete VU ailleurs figure sous « durchsucht » et n a pas ete touche",
    } };
  },

  // ----------------------------------------------------------
  //  S176 · Projekte / Nachträge › Export PDF
  //
  //  Fiche : deux documents, tous deux sans droit d ecriture — le PDF d un
  //  Nachtrag (nachtragDokument) et celui du projet (projektDokument), rendus
  //  par erzeugePremiumPdf ; Bords : un echec de generation donne un toast
  //  d erreur et n ecrit rien dans les donnees.
  //
  //  CE QU ON MESURE, ET POURQUOI. erzeugePremiumPdf compose le document
  //  ENTIER puis appelle doc.save() ; le toast de succes n est pose qu APRES
  //  cette promesse (ProjekteBereich.jsx:384-398). Un toast sans erreur est
  //  donc l effet, pas le clic. Mais un toast reste une parole de l app : on
  //  demande en plus au navigateur de DEPOSER ses telechargements dans un
  //  dossier, et on compte les fichiers qui y tombent.
  //
  //  DEUX PIEGES QUE CE GESTE A PORTES, ET CE QUI LES FERME.
  //   · Le TEXTE du toast est traduit (tt) : on ne peut pas le comparer a
  //     « PDF exportiert ». Le verdict portait donc sur « il existe un toast
  //     qui n est pas err » — ce qu un toast reste d un geste anterieur
  //     suffisait a fabriquer. On attend desormais le SILENCE de l aire des
  //     toasts avant chaque clic, et on ecarte en plus les cles deja vues :
  //     ce qui parait ensuite ne peut appartenir qu au clic qu on vient de
  //     faire.
  //   · Deux exports reussis posent le MEME texte : sans ce silence, le
  //     toast du premier repondait pour le second, qui pouvait avoir echoue.
  //  ET LE FAIT LE PLUS SOLIDE EST LE FICHIER. Quand le navigateur accepte
  //  le dossier de depot, c est lui qui tranche, export par export : un
  //  document qui ne tombe nulle part n est pas sorti de la maison, quoi que
  //  l app en dise. Le toast ne redevient le critere que lorsque le
  //  protocole a refuse le dossier — et le rapport le dit alors en clair.
  // ----------------------------------------------------------
  "pm-pdf-export": async (page, o) => {
    const p = await arbeitsProjekt(page, o);
    if (!p.ok) return { statut: "BLOCKED", lu: null, grund: p.grund };

    // Le dossier de depot, quand le navigateur veut bien le recevoir.
    const ordner = join(tmpdir(), "josan-be-pm-pdf");
    let ablage = { ok: false, grund: "non tente" };
    try {
      mkdirSync(ordner, { recursive: true });
      // Le geste de la maison (lohn-export-bleibt-deutsch.schirm.mjs:199) :
      // une session CDP de la PAGE, et Page.setDownloadBehavior.
      const cdp = typeof page.createCDPSession === "function"
        ? await page.createCDPSession() : await page.target().createCDPSession();
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: ordner });
      ablage = { ok: true, wie: "Page.setDownloadBehavior", ordner };
    } catch (e) {
      ablage = { ok: false, grund: String((e && e.message) || e).slice(0, 140) };
    }
    const dateien = () => { try { return readdirSync(ordner); } catch { return []; } };
    // Le depot n est un temoin que si l on part d un etat connu : les
    // fichiers d un lancement precedent ne sont pas les notres.
    let bekannteDateien = dateien();
    /** Ce qui est tombe DEPUIS le dernier releve. Rend [] quand le
     *  navigateur a refuse le dossier (aucune attente inutile). */
    const neueDateien = async (sekunden) => {
      const r = await bisWahr(async () => dateien().filter((d) => !bekannteDateien.includes(d)),
        (l) => l.length > 0, ablage.ok ? sekunden : 1);
      const neu = r.wert || [];
      bekannteDateien = dateien();
      return neu;
    };

    // (1) LE PDF DU PROJET — le bouton « 📄 » de l en-tete.
    const ruhe1 = await toastsRuhe(page, 14);
    const vorher1 = await toastSchluessel(page);
    const k1 = await page.evaluate((E) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(E.kopf);
      });
      const b = sek && [...sek.querySelectorAll(".sec-act button")].find((x) => n(x.innerText).includes(E.pdf));
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, IC);
    if (!k1) return { statut: "BLOCKED", lu: { ablage }, grund: "le bouton « 📄 PDF » de l en-tete du projet est absent" };
    // Fenetre PLEINE, sans sortie au premier toast : la composition d un
    // document premium peut poser son erreur apres un avertissement.
    const t1 = await toaster(page, { sekunden: 30, bisEiner: false, vorher: vorher1 });
    const d1 = await neueDateien(25);
    const f1 = fehlerToast(t1);
    if (f1) {
      return { statut: "FAIL", lu: { toasts: t1, ablage, dateien: d1 },
        grund: `l export du projet echoue : « ${f1.text} »` };
    }
    if (!t1.length) {
      return { statut: "FAIL", lu: { ablage, ruhe_vor_dem_klick: ruhe1, dateien: d1 },
        grund: "l export du projet ne dit rien en trente secondes : ni succes, ni erreur — et l aire des toasts etait vide avant le clic, donc ce silence est bien le sien. Le document n a pas ete compose" };
    }
    if (ablage.ok && !d1.length) {
      return { statut: "FAIL", lu: { toasts: t1, ablage },
        grund: `l app annonce l export du projet, mais aucun fichier n est tombe dans le dossier de depot « ${ordner} » en vingt-cinq secondes, alors que le navigateur l avait accepte (Page.setDownloadBehavior). Le document n est pas sorti de la maison` };
    }

    // (2) LE PDF D UN NACHTRAG — le bouton « 📄 » de sa ligne. S il n y a
    // aucun Nachtrag (rejeu de cette seule ancre sur un projet neuf), on en
    // saisit un librement : c est une precondition fabriquee a l ecran, pas
    // une preuve — le verdict porte sur les deux exports, pas sur la saisie.
    let liste = await nachtraegeLesen(page);
    if (liste && !liste.zeilen.length) {
      await freierNachtrag(page, `${MARKE} Export ${LAUF}`, 1, 150);
      liste = await nachtraegeLesen(page);
    }
    const zeile = liste && liste.zeilen.find((z) => z.pdfKnopf);
    let t2 = [], d2 = [], nachtragPdf = null;
    if (!zeile) {
      nachtragPdf = { gespielt: false, grund: "aucune ligne de Nachtrag dans ce projet : seul l export du projet a pu etre joue" };
    } else {
      // Le silence, encore : les deux exports posent le MEME texte de
      // succes, et sans lui le premier repondrait pour le second.
      const ruhe2 = await toastsRuhe(page, 14);
      const vorher2 = await toastSchluessel(page);
      const k2 = await page.evaluate(({ E, nr }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")].find((s) => {
          const x = s.querySelector(".sec-n");
          return x && (x.innerText || "").includes(E.nachtraege);
        });
        const k = sek && [...sek.querySelectorAll(".sec-b > .kf-liste > .kf-item")].find((z) => {
          const c = z.querySelector(".kf-item-h .kf-chip");
          return c && n(c.innerText) === n(nr);
        });
        const b = k && [...k.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.innerText).includes(E.pdf));
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, { E: IC, nr: zeile.nr });
      if (!k2) {
        nachtragPdf = { gespielt: false, grund: `le bouton PDF de la ligne ${zeile.nr} ne se laisse pas cliquer` };
      } else {
        t2 = await toaster(page, { sekunden: 30, bisEiner: false, vorher: vorher2 });
        d2 = await neueDateien(25);
        const f2 = fehlerToast(t2);
        if (f2) {
          return { statut: "FAIL", lu: { toasts_projekt: t1, toasts_nachtrag: t2, ablage, dateien: { projekt: d1, nachtrag: d2 } },
            grund: `l export du Nachtrag ${zeile.nr} echoue : « ${f2.text} »` };
        }
        if (!t2.length) {
          return { statut: "FAIL", lu: { toasts_projekt: t1, ablage, ruhe_vor_dem_klick: ruhe2, dateien: { projekt: d1, nachtrag: d2 } },
            grund: `l export du Nachtrag ${zeile.nr} ne dit rien en trente secondes : ni succes, ni erreur. L aire des toasts etait vide avant le clic, ce silence est donc le sien et non celui de l export precedent` };
        }
        if (ablage.ok && !d2.length) {
          return { statut: "FAIL", lu: { toasts_projekt: t1, toasts_nachtrag: t2, ablage, dateien: { projekt: d1, nachtrag: d2 } },
            grund: `l app annonce l export du Nachtrag ${zeile.nr}, mais aucun fichier NOUVEAU n est tombe dans le dossier de depot « ${ordner} » : le premier export y avait pourtant depose le sien. Le document du Nachtrag n est pas sorti de la maison` };
        }
        nachtragPdf = { gespielt: true, nr: zeile.nr, toasts: t2, dateien: d2 };
      }
    }

    if (!zeile) {
      return { statut: "BLOCKED", lu: {
        projekt: p.titel, toasts_projekt: t1, ablage,
        dateien: { projekt: d1 }, nachtrag_pdf: nachtragPdf,
      }, grund: `l export du projet est joue et relu, mais la moitie « Nachtrag » ne l est pas : ${nachtragPdf.grund}` };
    }

    return { statut: "PASS", lu: {
      projekt: p.titel,
      projekt_pdf: { toasts: t1, dateien: d1 },
      nachtrag_pdf: nachtragPdf,
      ablage, neue_dateien: [...d1, ...d2],
      hinweis: ablage.ok
        ? "chaque export a ete juge sur SON fichier : un document depose dans le dossier apres un clic dont l aire des toasts etait vide"
        : "le navigateur n a pas accepte le dossier de depot : aucun fichier n a pu etre compte, et le fait relu est le toast de succes — pose seulement apres la composition complete du document, et seulement apres un silence complet de l aire des toasts, donc imputable a ce clic-la",
    } };
  },
};

// ------------------------------------------------------------
//  UN NACHTRAG SAISI LIBREMENT — la porte que la fiche du candidat nomme en
//  Bords (« un Nachtrag peut aussi naitre frei, meme porte, ref:null »).
//  Elle sert ici de FABRIQUE DE PRECONDITION, jamais de preuve : le verdict
//  d une ancre ne repose jamais sur ce qu elle a fabrique pour elle-meme.
// ------------------------------------------------------------
async function freierNachtrag(page, betreff, menge, betrag) {
  const auf = await page.evaluate((E) => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes(E.nachtraege);
    });
    if (!sek) return { ok: false, grund: "aucune section « ⚖ » (NACHTRÄGE)" };
    if (sek.querySelector(".sec-b > .no-print .fgrid")) return { ok: true };
    const b = sek.querySelector(".sec-b > .no-print > button");
    if (!b) return { ok: false, grund: "le bouton « ➕ Nachtrag frei erfassen » est absent : le droit d ecriture manque" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, IC);
  if (!auf.ok) return auf;
  await warten(500);

  const paare = [
    ["betreff", betreff],
    ["menge", menge],
    ["betrag", betrag],
    // La MARQUE de ce lot dans la Begründung : c est elle qui distinguera
    // plus tard cette ligne du temoin « BE-GF2 » et de ceux de la campagne.
    ["begruendung", `${MARKE} ${LAUF}`],
  ];
  for (const [art, wert] of paare) {
    const r = await freiFeldSetzen(page, art, wert);
    if (!r.ok) return { ok: false, grund: `formulaire « Nachtrag frei erfassen » : ${r.grund}` };
    // Champs controles : chacun attend son rendu (point 4 de l en-tete).
    await warten(260);
  }
  const vorherToasts = await toastSchluessel(page);
  const geklickt = await page.evaluate((E) => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes(E.nachtraege);
    });
    const b = sek && sek.querySelector(".sec-b > .no-print .fgrid .fakt .btn-dark");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, IC);
  if (!geklickt) return { ok: false, grund: "le bouton « ⚖ Erfassen » du formulaire libre est absent ou desactive" };

  const toasts = await toaster(page, { sekunden: 20, vorher: vorherToasts });
  const fehler = fehlerToast(toasts);
  if (fehler) return { ok: false, grund: `la saisie libre est refusee : « ${fehler.text} »`, toasts };
  const neu = await bisWahr(
    async () => {
      const l = await nachtraegeLesen(page);
      return (l && l.zeilen.find((z) => z.betreff === betreff)) || null;
    }, (z) => !!z, 45);
  await schreibungenAbwarten(page, 60);
  if (!neu.ok) return { ok: false, grund: `le Nachtrag libre « ${betreff} » ne parait pas dans la liste`, toasts };
  return { ok: true, nr: neu.wert.nr, zeile: neu.wert, toasts };
}
