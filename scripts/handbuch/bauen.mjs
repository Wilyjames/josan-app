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
  META, page, cover, sec, shot, suite, tuiles, tableau, chaine, proc, journee,
  veux, voisins, carte, grille, p, t, lead, pts, check, bq, att, ok, info, bilderFehlen,
} from "./gabarit.mjs";
import { PROFILE } from "./inhalt/profile.mjs";
import { GUIDE_GENERAL } from "./inhalt/general.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/handbuch");
mkdirSync(resolve(OUT, "bilder"), { recursive: true });

const logoSrc = resolve(ICI, "../../public/logo.png");
if (existsSync(logoSrc)) copyFileSync(logoSrc, resolve(OUT, "bilder/logo.png"));

const GLOSSAIRE_COMMUN = [
  ["**Schicht**", "un service : un jour, une plage horaire, un chantier, une fonction."],
  ["**Baustelle**", "le chantier. Dans le plan, il occupe un « Kasten » (bloc) couvrant sept jours."],
  ["**Einsatzplanung / Wochenplan**", "le tableau de planification de la semaine."],
  ["**Bestätigung**", "la réponse d'un Mitarbeiter à une Schicht : bestätigen, ablehnen ou pendeln."],
  ["**Leistungsnachweis (LN)**", "l'attestation de prestation signée par le client. Sans LN accepté, le chantier n'est pas facturable."],
  ["**Sakra**", "le Mitarbeiter désigné sur une Schicht pour fournir le LN (fonction 150 SA)."],
  ["**A-Nummer**", "le numéro de commande du client. Il sert de clé de rattachement des LN et des Rechnungen."],
  ["**Tankbeleg**", "le justificatif de carburant déposé par le Mitarbeiter."],
  ["**Datencenter**", "l'ensemble des pièces de l'application, classées par domaine."],
  ["**Verlauf**", "le journal des décisions : qui a fait quoi, quand."],
  ["**Stammdaten**", "les données de référence : fonctions, taux, majorations, pauses, consommations."],
];

/* ============================================================
   UNE NOTICE DE PROFIL
   ============================================================ */
function notice(x) {
  const q = x.quickstart;
  const B = [];
  let n = 0;
  const S = (titre, sub, inner) => B.push(sec(++n, titre, sub, inner));

  S("Index par tâche", "trouver directement le geste recherché",
    p("Cette page remplace la table des matières : elle renvoie à la section correspondant à chaque tâche.") +
    veux(x.veux));

  S("Prise en main", "l'essentiel pour commencer",
    lead(q.intro) +
    `<h3>Écrans utilisés</h3>` + tableau(["Écran", "Fonction"], q.bereiche) +
    grille(2, [
      carte("1", "Chaque matin", check(q.morgens)),
      carte("2", q.endeTitel || "En fin de journée", check(q.ende)),
    ]) +
    `<h3>Cinq règles</h3>` + pts(q.regeln) +
    `<h3>En cas de blocage</h3>` + tableau(["Symptôme", "Cause et correction"], q.wenn));

  S("Rôle et périmètre", x.titel,
    lead(x.intro) +
    grille(2, [
      carte("✓", "Attributions", pts(x.darf, "oui")),
      carte("⛔", "Hors périmètre", pts(x.darfNicht, "non")),
    ]) +
    (x.rolleNote ? bq("Point à retenir", p(x.rolleNote)) : ""));

  S("Écran d'accueil", "",
    p(x.cockpit.txt) +
    shot(x.cockpit.bild, x.cockpit.legende || "", x.cockpit.reperes) +
    (x.cockpit.apres ? bq("Points à contrôler à l'ouverture", pts(x.cockpit.apres)) : ""));

  S("Menu", "les écrans accessibles à ce profil",
    p(x.navTxt || "Le menu latéral n'affiche que les écrans autorisés pour ce profil. Un écran absent relève d'un autre service.") +
    (x.fenster === false ? "" : shot(`${x.rolle}__fenster`, "Disposition de la fenêtre : menu à gauche, contenu à droite.")) +
    x.navigation.map((g) => `<h4>${g.grp}</h4>` + tableau(["Écran", "Fonction"], g.vues.map((v) => [`**${v.label}**`, v.txt]))).join(""));

  S("Déroulé d'une journée", "répartition indicative des tâches", journee(x.arbeitstag));

  S("Écrans", `${x.bereiche.length} écrans détaillés`,
    x.bereiche.map((b) => `<h3 id="b-${b.id}">${b.titel}</h3>` +
      shot(b.bild, b.legende || "", b.reperes || []) +
      `<h4>Contenu de l'écran</h4>${p(b.sehen)}` +
      `<h4>Actions disponibles</h4>${pts(b.tun)}` +
      (b.status && b.status.length ? `<h4>Statuts</h4>${tableau(["Statut", "Signification"], b.status)}` : "") +
      (b.danach && b.danach.length ? bq("Effets automatiques", pts(b.danach)) : "") +
      (b.att ? att("Point de vigilance", p(b.att)) : "")
    ).join(""));

  S("Procédures", `${x.procedures.length} procédures`,
    p("Chaque procédure indique l'objectif, les pré-requis, les étapes, la réaction du système, les modules concernés et le résultat attendu.") +
    x.procedures.map(proc).join(""));

  S("Effets sur les autres modules", "propagation des actions",
    p("Une action est rarement limitée à l'écran où elle est effectuée. Les enchaînements ci-dessous décrivent ce que déclenche chaque geste.") +
    x.hintergrund.map((h) => `<h3>${h.titre}</h3>${p(h.txt)}${chaine(h.chaine)}${h.geprueft ? bq("Contrôles effectués par l'application", pts(h.geprueft)) : ""}`).join(""));

  S("Échanges avec les autres services", "",
    tableau(["Service", "Objet des échanges"], x.zusammen) +
    (x.voisins ? `<h4>Notices associées</h4>` + voisins(x.voisins) : ""));

  S("Notifications, tâches et journal", "",
    `<h3>Notifications reçues</h3>` + tableau(["Notification", "Action attendue"], x.notifs.empfangen) +
    (x.notifs.ausgeloest && x.notifs.ausgeloest.length ? `<h3>Notifications émises</h3>` + tableau(["Action", "Destinataire"], x.notifs.ausgeloest) : "") +
    `<h3>Tâches</h3>` + p(x.aufgabenTxt || "L'écran **Meine Aufgaben** regroupe trois sources : les tâches saisies par l'utilisateur, celles assignées par un autre profil, et les **System-Vorschläge** détectés automatiquement par l'application. Affichage en calendrier ou en liste, avec échéances.") +
    `<h3>Journal (Verlauf)</h3>` + p(x.verlaufTxt || "Chaque décision est enregistrée avec son auteur, sa date, l'état avant et après, et le motif. Une ligne erronée n'est pas supprimée : elle est rectifiée par une nouvelle entrée, l'originale restant visible."));

  S("Erreurs fréquentes", "",
    x.fehler.map((f) => `<div class="carte"><div class="carte-h"><span class="ic">!</span><b>${f.titre}</b></div>
      <h4>Constat</h4>${p(f.erkennen)}
      <h4>Correction</h4>${p(f.loesen)}
      ${f.danach ? bq("Après correction", p(f.danach)) : ""}</div>`).join(""));

  S("Contrôles quotidiens", "",
    grille(2, [
      carte("1", "Le matin", check(x.checkliste.morgens)),
      carte("2", "En fin de journée", check(x.checkliste.abends)),
    ]));

  S("Aide-mémoire", "",
    tableau(["Objectif", "Emplacement", "Remarque"], x.quickref));

  S("Questions fréquentes", "",
    x.faq.map(([qq, r]) => `<div class="carte"><b style="display:block;margin-bottom:5px">${qq}</b>${p(r)}</div>`).join(""));

  S("Glossaire", "",
    tableau(["Terme", "Définition"], (x.glossar || []).concat(GLOSSAIRE_COMMUN)));

  return page({
    titre: `Notice d'utilisation — ${x.titel}`,
    description: x.mission,
    cover: cover({
      h1: `Notice <em>d'utilisation</em>`,
      claim: x.titel,
      sous: x.mission,
      // La page de connexion, et non l'écran d'accueil du profil : c'est le
      // seul écran commun à tous, et surtout le seul cliché complet. Les
      // captures d'écran d'accueil sont cadrées à la prise de vue, si bien
      // que la couverture s'ouvrait sur une image visiblement coupée.
      bild: "login",
      legende: "L'adresse de l'application ouvre sur cet écran.",
    }),
    corps: B.join("\n"),
    pied: `Notice ${x.titel}`,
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

  const corps = [
    sec(1, "Composition", `1 notice générale · ${PROFILE.length} notices de profil`,
      lead("Chaque profil dispose de sa propre notice. Elle décrit ses écrans, ses procédures et les effets de ses actions sur les autres modules. Les notices sont indépendantes : aucune ne suppose la lecture d'une autre.") +
      tuiles([
        { v: PROFILE.length + 1, l: "notices" },
        { v: PROFILE.length, l: "profils", c: "bleu" },
        { v: "500+", l: "captures d'écran", c: "vert" },
        { v: META.app, l: "version de l'application", c: "ambre" },
      ])),
    sec(2, "Par où commencer", "",
      grille(2, [
        carte("1", "Notice générale", p("Éléments communs à tous les profils : principes de fonctionnement, connexion, navigation, notifications, recherche, tâches, Datencenter, journal, sécurité, et enchaînements entre services.") + `<p><a href="guide-general.html">Ouvrir la notice générale</a></p>`),
        carte("2", "Notice de profil", p("Une notice par profil. Elle débute par une prise en main : écrans utilisés, contrôles quotidiens, cinq règles principales. Le reste se consulte à la demande.") + `<p class="muted">Voir la liste ci-dessous.</p>`),
      ])),
    sec(3, "Notices par profil", "",
      `<div class="portail">${cartes}</div>`),
    sec(4, "Structure d'une notice", "identique pour tous les profils",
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

const fehlen = bilderFehlen();
if (fehlen.length) console.log("\n⚠ captures introuvables :", fehlen.join(", "));
console.log(`\n✓ ${n} pages (sommaire + notice générale + ${PROFILE.length} notices de profil)`);
