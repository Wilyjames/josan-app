// ============================================================
//  Notices d'utilisation Josan Cockpit — construction.
//    node scripts/handbuch/bauen.mjs
//
//  Une notice générale, et une notice séparée par profil. Rien d'autre.
//  Sortie : docs/handbuch/index.html + guide-general.html + <profil>.html
// ============================================================
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  META, page, cover, sec, shot, suite, tuiles, tableau, chaine, proc, journee, setLangue,
  veux, voisins, carte, grille, p, t, lead, pts, check, bq, att, ok, info, bilderFehlen,
} from "./gabarit.mjs";
import { PROFILE } from "./inhalt/profile.mjs";
import { GUIDE_GENERAL } from "./inhalt/general.mjs";
// Notices de module : transversales, elles ne suivent pas un profil mais un
// sujet — plusieurs profils y accedent, chacun selon ses droits.
import MOD_UNTERKUNFT from "./inhalt/m-unterkunft.mjs";
import MOD_FAHRGEMEINSCHAFT from "./inhalt/m-fahrgemeinschaft.mjs";
const MODULES = [MOD_UNTERKUNFT, MOD_FAHRGEMEINSCHAFT];
// Editions dans une autre langue : meme gabarit, contenu et captures propres.
import DE_MITARBEITER from "./inhalt/de-mitarbeiter.mjs";
const EDITIONS = [DE_MITARBEITER];

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/handbuch");
mkdirSync(resolve(OUT, "bilder"), { recursive: true });

const logoSrc = resolve(ICI, "../../public/logo.png");
if (existsSync(logoSrc)) copyFileSync(logoSrc, resolve(OUT, "bilder/logo.png"));

// Intitulés des seize sections. Une édition dans une autre langue ne demande
// que cette table et un module de contenu — le gabarit ne change pas.
const SECTIONS = {
  fr: {
    index: ["Index par tâche", "trouver directement le geste recherché",
      "Cette page remplace la table des matières : elle renvoie à la section correspondant à chaque tâche."],
    prise: ["Prise en main", "l'essentiel pour commencer"],
    ecrans: "Écrans utilisés", regles: "Cinq règles", blocage: "En cas de blocage",
    matin: "Chaque matin", finJournee: "En fin de journée",
    role: "Rôle et périmètre", attributions: "Attributions", hors: "Hors périmètre",
    retenir: "Point à retenir",
    accueil: "Écran d'accueil", ouverture: "Points à contrôler à l'ouverture",
    menu: ["Menu", "les écrans accessibles à ce profil",
      "Le menu latéral n'affiche que les écrans autorisés pour ce profil. Un écran absent relève d'un autre service.",
      "Disposition de la fenêtre : menu à gauche, contenu à droite."],
    journee: ["Déroulé d'une journée", "répartition indicative des tâches"],
    detail: (n) => [`Écrans`, `${n} écrans détaillés`],
    contenu: "Contenu de l'écran", actions: "Actions disponibles", statuts: "Statuts",
    effets: "Effets automatiques", vigilance: "Point de vigilance",
    proc: (n) => ["Procédures", `${n} procédures`,
      "Chaque procédure indique l'objectif, les pré-requis, les étapes, la réaction du système, les modules concernés et le résultat attendu."],
    propagation: ["Effets sur les autres modules", "propagation des actions",
      "Une action est rarement limitée à l'écran où elle est effectuée. Les enchaînements ci-dessous décrivent ce que déclenche chaque geste."],
    controles: "Contrôles effectués par l'application",
    echanges: ["Échanges avec les autres services", "Service", "Objet des échanges", "Notices associées"],
    notifs: ["Notifications, tâches et journal", "Notifications reçues", "Notification", "Action attendue",
      "Notifications émises", "Action", "Destinataire", "Tâches", "Journal"],
    erreurs: ["Erreurs fréquentes", "Constat", "Correction", "Après correction"],
    quotidien: ["Contrôles quotidiens", "Le matin", "En fin de journée"],
    memo: ["Aide-mémoire", "Objectif", "Emplacement", "Remarque"],
    faq: "Questions fréquentes",
    glossaire: ["Glossaire", "Terme", "Définition"],
    colEcran: "Écran", colFonction: "Fonction", colStatut: "Statut", colSignification: "Signification",
    colSymptome: "Symptôme", colCause: "Cause et correction",
  },
  de: {
    index: ["Aufgaben-Index", "den gesuchten Handgriff direkt finden",
      "Diese Seite ersetzt das Inhaltsverzeichnis: sie verweist auf den Abschnitt, der zu jeder Aufgabe gehört."],
    prise: ["Erste Schritte", "das Wichtigste für den Anfang"],
    ecrans: "Verwendete Bildschirme", regles: "Fünf Regeln", blocage: "Wenn es hakt",
    matin: "Jeden Morgen", finJournee: "Am Ende des Tages",
    role: "Rolle und Umfang", attributions: "Aufgaben", hors: "Nicht im Umfang",
    retenir: "Zum Merken",
    accueil: "Startbildschirm", ouverture: "Beim Öffnen prüfen",
    menu: ["Menü", "die für dieses Profil freigegebenen Bildschirme",
      "Das seitliche Menü zeigt nur die für dieses Profil freigegebenen Bildschirme. Ein fehlender Bildschirm gehört zu einem anderen Bereich.",
      "Aufbau des Fensters: Menü links, Inhalt rechts."],
    journee: ["Ablauf eines Arbeitstags", "ungefähre Verteilung der Aufgaben"],
    detail: (n) => ["Bildschirme", `${n} Bildschirme im Detail`],
    contenu: "Was der Bildschirm zeigt", actions: "Mögliche Aktionen", statuts: "Status",
    effets: "Was automatisch passiert", vigilance: "Achtung",
    proc: (n) => ["Abläufe", `${n} Abläufe`,
      "Jeder Ablauf nennt das Ziel, die Voraussetzung, die Schritte, die Reaktion der App, die betroffenen Bereiche und das erwartete Ergebnis."],
    propagation: ["Wirkung auf andere Bereiche", "wie sich eine Aktion fortsetzt",
      "Eine Aktion bleibt selten auf dem Bildschirm, auf dem sie ausgeführt wird. Die folgenden Ketten zeigen, was jeder Handgriff auslöst."],
    controles: "Was die App dabei prüft",
    echanges: ["Zusammenarbeit mit anderen Bereichen", "Bereich", "Worum es geht", "Verwandte Handbücher"],
    notifs: ["Benachrichtigungen, Aufgaben und Protokoll", "Empfangene Benachrichtigungen", "Benachrichtigung", "Erwartete Handlung",
      "Ausgelöste Benachrichtigungen", "Aktion", "Empfänger", "Aufgaben", "Protokoll"],
    erreurs: ["Häufige Fehler", "Woran man es merkt", "Wie es behoben wird", "Nach der Korrektur"],
    quotidien: ["Tägliche Kontrollen", "Am Morgen", "Am Ende des Tages"],
    memo: ["Kurzübersicht", "Ziel", "Wo", "Hinweis"],
    faq: "Häufige Fragen",
    glossaire: ["Glossar", "Begriff", "Bedeutung"],
    colEcran: "Bildschirm", colFonction: "Funktion", colStatut: "Status", colSignification: "Bedeutung",
    colSymptome: "Symptom", colCause: "Ursache und Korrektur",
  },
};

const GLOSSAIRE_COMMUN = [
  ["**Mission**", "un jour, une plage horaire, un chantier, une fonction."],
  ["**Chantier**", "le lieu d'intervention. Dans le planning, il occupe une « case » couvrant sept jours."],
  ["**Planning semaine**", "le tableau de planification de la semaine."],
  ["**Confirmation**", "la réponse d'un collaborateur à une mission : confirmer, refuser ou proposer un échange."],
  ["**Justificatif de prestation (LN)**", "l'attestation de prestation signée par le client. Sans justificatif accepté, le chantier n'est pas facturable."],
  ["**Sakra**", "le collaborateur désigné sur une mission pour fournir le justificatif de prestation (fonction 150 SA)."],
  ["**Numéro A**", "le numéro de commande du client. Il sert de clé de rattachement des justificatifs et des factures."],
  ["**Reçu de carburant**", "le justificatif de carburant déposé par le collaborateur."],
  ["**Centre de données**", "l'ensemble des pièces de l'application, classées par domaine."],
  ["**Historique**", "le journal des décisions : qui a fait quoi, quand."],
  ["**Données de base**", "les données de référence : fonctions, taux, majorations, pauses, consommations."],
];

const GLOSSAIRE_COMMUN_DE = [
  ["**Schicht**", "ein Tag, eine Zeitspanne, eine Baustelle, eine Funktion."],
  ["**Baustelle**", "der Einsatzort. Im Wochenplan belegt er einen « Kasten » über sieben Tage."],
  ["**Wochenplan**", "die Planungstabelle der Woche."],
  ["**Bestätigung**", "die Antwort eines Mitarbeiters auf eine Schicht: bestätigen, ablehnen oder pendeln."],
  ["**Leistungsnachweis (LN)**", "der vom Kunden unterschriebene Nachweis. Ohne akzeptierten LN ist die Baustelle nicht abrechenbar."],
  ["**Sakra**", "der auf einer Schicht benannte Mitarbeiter, der den Leistungsnachweis liefert (Funktion 150 SA)."],
  ["**A-Nummer**", "die Auftragsnummer des Kunden. Sie verbindet Leistungsnachweise und Rechnungen mit der Baustelle."],
  ["**Tankbeleg**", "der vom Mitarbeiter hochgeladene Kraftstoff-Nachweis."],
  ["**Datencenter**", "alle Dateien der Anwendung, nach Bereich geordnet."],
  ["**Verlauf**", "das Protokoll der Entscheidungen: wer hat was getan, und wann."],
  ["**Stammdaten**", "die Referenzdaten: Funktionen, Sätze, Zuschläge, Pausen, Verbräuche."],
];

/* ============================================================
   UNE NOTICE DE PROFIL
   ============================================================ */
function notice(x) {
  const lang = x.lang || "fr";
  setLangue(lang);
  const L = SECTIONS[lang];
  const GLOS = lang === "de" ? GLOSSAIRE_COMMUN_DE : GLOSSAIRE_COMMUN;
  const q = x.quickstart;
  const B = [];
  let n = 0;
  const S = (titre, sub, inner) => B.push(sec(++n, titre, sub, inner));

  S(L.index[0], L.index[1], p(L.index[2]) + veux(x.veux));

  S(L.prise[0], L.prise[1],
    lead(q.intro) +
    `<h3>${L.ecrans}</h3>` + tableau([L.colEcran, L.colFonction], q.bereiche) +
    grille(2, [
      carte("1", L.matin, check(q.morgens)),
      carte("2", q.endeTitel || L.finJournee, check(q.ende)),
    ]) +
    `<h3>${L.regles}</h3>` + pts(q.regeln) +
    `<h3>${L.blocage}</h3>` + tableau([L.colSymptome, L.colCause], q.wenn));

  S(L.role, x.titel,
    lead(x.intro) +
    grille(2, [
      carte("✓", L.attributions, pts(x.darf, "oui")),
      carte("⛔", L.hors, pts(x.darfNicht, "non")),
    ]) +
    (x.rolleNote ? bq(L.retenir, p(x.rolleNote)) : ""));

  S(L.accueil, "",
    p(x.cockpit.txt) +
    shot(x.cockpit.bild, x.cockpit.legende || "", x.cockpit.reperes) +
    (x.cockpit.apres ? bq(L.ouverture, pts(x.cockpit.apres)) : ""));

  S(L.menu[0], L.menu[1],
    p(x.navTxt || L.menu[2]) +
    (x.fenster === false ? "" : shot(`${x.rolle}__fenster`, L.menu[3])) +
    x.navigation.map((g) => `<h4>${g.grp}</h4>` + tableau([L.colEcran, L.colFonction], g.vues.map((v) => [`**${v.label}**`, v.txt]))).join(""));

  S(L.journee[0], L.journee[1], journee(x.arbeitstag));

  S(...L.detail(x.bereiche.length),
    x.bereiche.map((b) => `<h3 id="b-${b.id}">${b.titel}</h3>` +
      shot(b.bild, b.legende || "", b.reperes || []) +
      `<h4>${L.contenu}</h4>${p(b.sehen)}` +
      `<h4>${L.actions}</h4>${pts(b.tun)}` +
      (b.status && b.status.length ? `<h4>${L.statuts}</h4>${tableau([L.colStatut, L.colSignification], b.status)}` : "") +
      (b.danach && b.danach.length ? bq(L.effets, pts(b.danach)) : "") +
      (b.att ? att(L.vigilance, p(b.att)) : "")
    ).join(""));

  S(L.proc(x.procedures.length)[0], L.proc(x.procedures.length)[1],
    p(L.proc(x.procedures.length)[2]) + x.procedures.map(proc).join(""));

  S(L.propagation[0], L.propagation[1],
    p(L.propagation[2]) +
    x.hintergrund.map((h) => `<h3>${h.titre}</h3>${p(h.txt)}${chaine(h.chaine)}${h.geprueft ? bq(L.controles, pts(h.geprueft)) : ""}`).join(""));

  S(L.echanges[0], "",
    tableau([L.echanges[1], L.echanges[2]], x.zusammen) +
    (x.voisins ? `<h4>${L.echanges[3]}</h4>` + voisins(x.voisins) : ""));

  S(L.notifs[0], "",
    `<h3>${L.notifs[1]}</h3>` + tableau([L.notifs[2], L.notifs[3]], x.notifs.empfangen) +
    (x.notifs.ausgeloest && x.notifs.ausgeloest.length ? `<h3>${L.notifs[4]}</h3>` + tableau([L.notifs[5], L.notifs[6]], x.notifs.ausgeloest) : "") +
    `<h3>${L.notifs[7]}</h3>` + p(x.aufgabenTxt || "L'écran **Mes tâches** regroupe trois sources : les tâches saisies par l'utilisateur, celles assignées par un autre profil, et les **propositions du système** détectées automatiquement par l'application. Affichage en calendrier ou en liste, avec échéances.") +
    `<h3>${L.notifs[8]}</h3>` + p(x.verlaufTxt || "Chaque décision est enregistrée avec son auteur, sa date, l'état avant et après, et le motif. Une ligne erronée n'est pas supprimée : elle est rectifiée par une nouvelle entrée, l'originale restant visible."));

  S(L.erreurs[0], "",
    x.fehler.map((f) => `<div class="carte"><div class="carte-h"><span class="ic">!</span><b>${f.titre}</b></div>
      <h4>${L.erreurs[1]}</h4>${p(f.erkennen)}
      <h4>${L.erreurs[2]}</h4>${p(f.loesen)}
      ${f.danach ? bq(L.erreurs[3], p(f.danach)) : ""}</div>`).join(""));

  S(L.quotidien[0], "",
    grille(2, [
      carte("1", L.quotidien[1], check(x.checkliste.morgens)),
      carte("2", L.quotidien[2], check(x.checkliste.abends)),
    ]));

  S(L.memo[0], "", tableau([L.memo[1], L.memo[2], L.memo[3]], x.quickref));

  S(L.faq, "",
    x.faq.map(([qq, r]) => `<div class="carte"><b style="display:block;margin-bottom:5px">${qq}</b>${p(r)}</div>`).join(""));

  S(L.glossaire[0], "",
    tableau([L.glossaire[1], L.glossaire[2]], (x.glossar || []).concat(GLOS)));

  return page({
    titre: lang === "de" ? `Handbuch — ${x.titel}` : `Notice d'utilisation — ${x.titel}`,
    description: x.mission,
    cover: cover({
      h1: lang === "de" ? `<em>Handbuch</em>` : `Notice <em>d'utilisation</em>`,
      claim: x.titel,
      sous: x.mission,
      // La page de connexion, et non l'écran d'accueil du profil : c'est le
      // seul écran commun à tous, et surtout le seul cliché complet. Les
      // captures d'écran d'accueil sont cadrées à la prise de vue, si bien
      // que la couverture s'ouvrait sur une image visiblement coupée.
      bild: lang === "de" ? "login__de" : "login",
      legende: lang === "de"
        ? "Die Adresse der Anwendung öffnet auf diesem Bildschirm."
        : "L'adresse de l'application ouvre sur cet écran.",
    }),
    corps: B.join("\n"),
    pied: lang === "de" ? `Handbuch ${x.titel}` : `Notice ${x.titel}`,
    accent: x.farbe,
  });
}

/* ============================================================
   SOMMAIRE DE LA COLLECTION
   ============================================================ */
function portail() {
  const cartes = PROFILE.map((x) => `<div class="tuile-g" style="--acc:${x.farbe}">
    <span class="ic">${x.ic}</span>
    <a href="${x.id}.html" class="titre"><b>${x.titel}</b></a>
    <p>${t(x.mission)}</p>
    <span class="liens"><a href="${x.id}.html">Notice</a><a href="pdf/${x.id}.pdf">PDF</a></span>
  </div>`).join("");

  const cartesModules = MODULES.map((x) => `<div class="tuile-g" style="--acc:${x.farbe}">
    <span class="ic">${x.ic}</span>
    <a href="${x.id}.html" class="titre"><b>${x.titel}</b></a>
    <p>${t(x.mission)}</p>
    <span class="liens"><a href="${x.id}.html">Notice</a><a href="pdf/${x.id}.pdf">PDF</a></span>
  </div>`).join("");

  const cartesEditions = EDITIONS.map((x) => `<div class="tuile-g" style="--acc:${x.farbe}">
    <span class="ic">${x.ic}</span>
    <a href="${x.id}.html" class="titre"><b>${x.titel} — Deutsch</b></a>
    <p>${t(x.mission)}</p>
    <span class="liens"><a href="${x.id}.html">Handbuch</a><a href="pdf/${x.id}.pdf">PDF</a></span>
  </div>`).join("");

  const corps = [
    sec(1, "Composition", `1 notice générale · ${PROFILE.length} notices de profil · ${MODULES.length} notices de module`,
      lead("Chaque profil dispose de sa propre notice. Elle décrit ses écrans, ses procédures et les effets de ses actions sur les autres modules. Les notices sont indépendantes : aucune ne suppose la lecture d'une autre.") +
      tuiles([
        { v: PROFILE.length + 1 + MODULES.length, l: "notices" },
        { v: PROFILE.length, l: "profils", c: "bleu" },
        { v: "500+", l: "captures d'écran", c: "vert" },
        { v: META.app, l: "version de l'application", c: "ambre" },
      ])),
    sec(2, "Par où commencer", "",
      grille(2, [
        carte("1", "Notice générale", p("Éléments communs à tous les profils : principes de fonctionnement, connexion, navigation, notifications, recherche, tâches, centre de données, journal, sécurité, et enchaînements entre services.") + `<p><a href="guide-general.html">Ouvrir la notice générale</a></p>`),
        carte("2", "Notice de profil", p("Une notice par profil. Elle débute par une prise en main : écrans utilisés, contrôles quotidiens, cinq règles principales. Le reste se consulte à la demande.") + `<p class="muted">Voir la liste ci-dessous.</p>`),
      ])),
    sec(3, "Notices par profil", "",
      `<div class="portail">${cartes}</div>`),
    sec(4, "Notices de module", "sujets transversaux, plusieurs profils concernés",
      p("Deux modules ne suivent pas un profil mais un sujet : plusieurs services y accèdent, chacun selon ses droits. Ils font l'objet d'une notice à part.") +
      `<div class="portail">${cartesModules}</div>`),
    sec(5, "Autres langues", "l'application parle six langues, les notices suivent",
      p("Une notice existe aussi dans la langue de l'application. Le contenu est identique, les captures sont prises dans la langue concernée : le texte nomme les choses exactement comme l'écran les nomme.") +
      `<div class="portail">${cartesEditions}</div>`),
    sec(6, "Unterweisungen", "les consignes qui se signent, une par profil, en allemand",
      p("À côté des notices, quatorze **Unterweisungen** disent ce qu'un profil doit faire, dans quel délai, et ce qu'un manquement coûte. Elles se terminent par dix questions de compréhension et une feuille de signatures. Elles sont en allemand, avec les écrans allemands, et se reconstruisent par `node scripts/handbuch/unterweisung.mjs`.") +
      `<div class="portail"><div class="tuile-g" style="--acc:#3C6598">
        <span class="ic">✍️</span>
        <a href="unterweisungen.html" class="titre"><b>Unterweisungen je Profil</b></a>
        <p>${t("Quatorze consignes signées : pflichten, fristen, Verständnisfragen, Unterweisungsnachweis.")}</p>
        <span class="liens"><a href="unterweisungen.html">Sommaire</a><a href="pdf/unterweisungen.pdf">PDF</a></span>
      </div></div>`),
    sec(7, "Structure d'une notice", "identique pour tous les profils",
      tableau(["Section", "Contenu"], [
        ["**Index par tâche**", "renvoi direct vers la section correspondant à un geste."],
        ["**Prise en main**", "écrans utilisés, contrôles quotidiens, cinq règles, blocages courants."],
        ["**Rôle et périmètre**", "attributions du profil et éléments hors de son périmètre."],
        ["**Écran d'accueil**", "capture annotée avec repères numérotés."],
        ["**Menu**", "liste des écrans accessibles et leur fonction."],
        ["**Déroulé d'une journée**", "répartition indicative des tâches."],
        ["**Écrans**", "pour chaque écran : contenu, actions, statuts, effets automatiques."],
        ["**Procédures**", "objectif, pré-requis, étapes, réaction du système, modules concernés, résultat."],
        ["**Effets sur les autres modules**", "enchaînements déclenchés par les actions du profil."],
        ["**Erreurs fréquentes**", "constat, correction, état après correction."],
        ["**Contrôles quotidiens · Aide-mémoire · FAQ · Glossaire**", "références d'usage courant."],
      ])),
  ].join("\n");

  return page({
    titre: "Notices d'utilisation — Josan Cockpit",
    description: "Notices d'utilisation de Josan Cockpit : une notice générale et une notice par profil.",
    cover: cover({
      h1: `Notices <em>d'utilisation</em>`,
      claim: "Josan Cockpit",
      sous: "Une notice générale et une notice par profil, illustrées par les écrans de l'application.",
      bild: "login",
      legende: "L'adresse de l'application ouvre sur cet écran.",
    }),
    corps,
    pied: "Sommaire",
    actif: "index",
  });
}

/* ============================================================
   ÉCRITURE
   ============================================================ */
let n = 0;
const ecrire = (f, html) => { writeFileSync(resolve(OUT, f), html, "utf8"); n++; console.log("  ·", f); };

ecrire("index.html", portail());
ecrire("guide-general.html", GUIDE_GENERAL({
  page, cover, sec, shot, tuiles, tableau, chaine, journee, carte, grille,
  p, lead, pts, check, bq, att, ok, info, veux, proc, suite,
}));
for (const x of PROFILE) ecrire(`${x.id}.html`, notice(x));
for (const x of MODULES) ecrire(`${x.id}.html`, notice(x));
for (const x of EDITIONS) ecrire(`${x.id}.html`, notice(x));

const fehlen = bilderFehlen();
if (fehlen.length) console.log("\n⚠ captures introuvables :", fehlen.join(", "));
console.log(`\n✓ ${n} pages (sommaire + notice générale + ${PROFILE.length} notices de profil + ${MODULES.length} notices de module + ${EDITIONS.length} edition(s) en langue etrangere)`);
