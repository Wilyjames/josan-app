// ============================================================
//  JOSAN Cockpit Academy — construction de la collection.
//    node scripts/handbuch/bauen.mjs
//  Lit scripts/handbuch/inhalt/*.mjs et écrit docs/handbuch/*.html.
//  Les captures sont produites séparément par aufnehmen.mjs.
// ============================================================
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  META, page, cover, sec, shot, suite, tuiles, tableau, chaine, proc, journee,
  veux, voisins, carte, grille, p, t, lead, pts, check, bq, att, ok, info,
} from "./gabarit.mjs";
import { PROFILE } from "./inhalt/profile.mjs";
import { GUIDE_GENERAL } from "./inhalt/general.mjs";
import { TRANSVERSAL } from "./inhalt/transversal.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/handbuch");
mkdirSync(OUT, { recursive: true });

// Le logo de la marque, à côté des captures (couvertures).
const logoSrc = resolve(ICI, "../../public/logo.png");
if (existsSync(logoSrc)) copyFileSync(logoSrc, resolve(OUT, "bilder/logo.png"));

const nav = (actif) => `<nav class="no-print" style="background:#0C1826;padding:9px 0;margin-bottom:0">
  <div style="max-width:186mm;margin:0 auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:9pt">
    <a href="index.html" style="color:#D4BC85;border:none;font-weight:900;letter-spacing:2px">JOSAN ACADEMY</a>
    <a href="guide-general.html" style="color:${actif === "general" ? "#fff" : "#8A97A6"};border:none;font-weight:700">Guide général</a>
    <a href="workflows.html" style="color:${actif === "wf" ? "#fff" : "#8A97A6"};border:none;font-weight:700">Workflows transversaux</a>
    <a href="index.html" style="color:#8A97A6;border:none;font-weight:700">Tous les guides</a>
  </div></nav>`;

/* ============================================================
   UN GUIDE COMPLET DE PROFIL
   ============================================================ */
function guide(x) {
  const B = [];

  // — index « je veux… »
  B.push(sec(1, "Je veux…", "l'index par intention",
    p("Cette page remplace la table des matières. Trouvez votre geste, sautez au bon endroit.") +
    veux(x.veux)));

  // — bienvenue + rôle
  B.push(sec(2, "Votre rôle dans Josan Cockpit", x.titel,
    lead(x.intro) +
    grille(2, [
      carte("✓", "Ce que vous portez", pts(x.darf, "oui")),
      carte("⛔", "Ce qui ne vous appartient pas", pts(x.darfNicht, "non")),
    ]) +
    (x.rolleNote ? bq("À retenir", p(x.rolleNote)) : "")));

  // — cockpit
  B.push(sec(3, "Votre cockpit en un coup d'œil", "l'écran d'accueil",
    p(x.cockpit.txt) +
    shot(x.cockpit.bild, x.cockpit.legende || "", x.cockpit.reperes) +
    (x.cockpit.apres ? bq("Ce que vous devez voir en 10 secondes", pts(x.cockpit.apres)) : "")));

  // — navigation
  B.push(sec(4, "Votre menu", "ce qui s'ouvre et pourquoi",
    p(x.navTxt || "Le menu de gauche ne montre que ce que votre profil a le droit de voir. Un écran absent n'est pas caché par erreur : il appartient à un autre service.") +
    x.navigation.map((g) => `<h4>${g.grp}</h4>` + tableau(["Écran", "À quoi il sert"], g.vues.map((v) => [`**${v.label}**`, v.txt]))).join("")));

  // — journée type
  B.push(sec(5, "Une journée type", "le rythme réel du poste",
    journee(x.arbeitstag)));

  // — écrans un par un
  B.push(sec(6, "Vos écrans, un par un", `${x.bereiche.length} écrans détaillés`,
    x.bereiche.map((b, i) => `<h3 id="b-${b.id}">${b.titel}</h3>` +
      shot(b.bild, b.legende || "", b.reperes || []) +
      `<h4>Ce que vous voyez ici</h4>${p(b.sehen)}` +
      `<h4>Ce que vous pouvez y faire</h4>${pts(b.tun)}` +
      (b.status && b.status.length ? `<h4>Ce que veulent dire les statuts</h4>${tableau(["Statut", "Signification"], b.status)}` : "") +
      (b.danach && b.danach.length ? bq("Et après ? ce que l'app enchaîne toute seule", pts(b.danach)) : "") +
      (b.att ? att("Attention", p(b.att)) : "")
    ).join('<div style="height:9mm"></div>')));

  // — procédures
  B.push(sec(7, "Les procédures, pas à pas", `${x.procedures.length} gestes du quotidien`,
    p("Chaque procédure suit le même plan : l'objectif, ce qu'il faut avant, les étapes, ce que l'application fait ensuite toute seule, et à quoi on reconnaît que c'est réussi.") +
    x.procedures.map(proc).join("")));

  // — coulisses
  B.push(sec(8, "Ce qui se passe en coulisse", "les chaînes de conséquences",
    p("Josan Cockpit est un système lié. Une action ne s'arrête presque jamais à l'écran où vous l'avez faite. Voici les chaînes que vos gestes déclenchent.") +
    x.hintergrund.map((h) => `<h3>${h.titre}</h3>${p(h.txt)}${chaine(h.chaine)}${h.geprueft ? bq("Vérifié automatiquement", pts(h.geprueft)) : ""}`).join("")));

  // — coopération
  B.push(sec(9, "Travailler avec les autres services", "qui reçoit quoi de vous",
    tableau(["Service", "Ce qui circule entre vous"], x.zusammen) +
    (x.voisins ? `<h4>Les guides voisins</h4>` + voisins(x.voisins) : "")));

  // — notifications, tâches, Verlauf
  B.push(sec(10, "Notifications, tâches et traçabilité", "la cloche, le coin todo, le Verlauf",
    `<h3>Ce que la cloche vous apporte</h3>` + tableau(["Notification", "Ce qu'elle attend de vous"], x.notifs.empfangen) +
    (x.notifs.ausgeloest && x.notifs.ausgeloest.length ? `<h3>Ce que vos gestes déclenchent chez les autres</h3>` + tableau(["Votre geste", "Qui est prévenu"], x.notifs.ausgeloest) : "") +
    `<h3>Vos tâches</h3>` + p(x.aufgabenTxt || "L'écran **Meine Aufgaben** rassemble trois sources : ce que vous vous notez, ce qu'un autre profil vous assigne, et ce que l'app détecte toute seule (les **System-Vorschläge**). Un calendrier, une liste, des échéances.") +
    `<h3>Le Verlauf</h3>` + p(x.verlaufTxt || "Chaque décision laisse une trace : qui, quand, quoi, l'état avant et après, avec le motif. Le Verlauf ne se corrige jamais — c'est ce qui lui donne sa valeur.")));

  // — erreurs fréquentes
  B.push(sec(11, "Erreurs fréquentes", "les reconnaître et les réparer",
    x.fehler.map((f) => `<div class="carte"><div class="carte-h"><span class="ic">⚠</span><b>${f.titre}</b></div>
      <h4>Comment la repérer</h4>${p(f.erkennen)}
      <h4>Comment la corriger</h4>${p(f.loesen)}
      ${f.danach ? bq("Ce qui se passe ensuite", p(f.danach)) : ""}</div>`).join("")));

  // — checklist
  B.push(sec(12, "Votre checklist quotidienne", "à cocher chaque jour",
    grille(2, [
      carte("☀", "Le matin", check(x.checkliste.morgens)),
      carte("🌙", "Avant de partir", check(x.checkliste.abends)),
    ])));

  // — quick reference + FAQ + glossaire
  B.push(sec(13, "Quick Reference", "l'essentiel sur une page",
    tableau(["Vous voulez", "Où", "Bon réflexe"], x.quickref)));

  B.push(sec(14, "Questions fréquentes", "",
    x.faq.map(([q, r]) => `<div class="carte"><b style="display:block;margin-bottom:5px">${q}</b>${p(r)}</div>`).join("")));

  B.push(sec(15, "Glossaire", "les mots de l'écran",
    tableau(["Mot allemand", "Ce que c'est"], (x.glossar || []).concat(GLOSSAR_COMMUN))));

  return page({
    titre: `JOSAN Cockpit Academy — ${x.titel}`,
    cover: nav() + cover({
      h1: x.h1 || `Benutzer-<em>handbuch</em>`,
      claim: `${x.titel} — ${x.claim}`,
      sous: x.mission,
      bild: x.cockpit.bild,
      kicker: "Josan Cockpit Academy · Guide complet",
    }),
    corps: B.join("\n"),
    pied: `Guide ${x.titel}`,
  });
}

/* ============================================================
   QUICK START — une page, recto
   ============================================================ */
function quickstart(x) {
  const q = x.quickstart;
  const B = [];
  B.push(`<div class="bloc">${lead(q.intro || x.mission)}</div>`);
  B.push(sec(1, "Mes zones", "ce que j'ouvre chaque jour",
    tableau(["Écran", "Pour quoi faire"], q.bereiche)));
  B.push(sec(2, "Chaque matin", "",
    check(q.morgens)));
  B.push(sec(3, q.endeTitel || "En fin de journée", "",
    check(q.ende)));
  B.push(sec(4, "Les cinq règles à ne pas oublier", "",
    pts(q.regeln)));
  B.push(sec(5, "Si ça coince", "",
    tableau(["Symptôme", "Réflexe"], q.wenn)));
  B.push(`<p class="muted">Guide complet : <a href="${x.id}.html">${x.titel} — Benutzerhandbuch</a> · Guide général : <a href="guide-general.html">navigation, cloche, recherche, Verlauf</a>.</p>`);
  return page({
    titre: `Quick Start — ${x.titel}`,
    cover: nav() + cover({
      h1: `Quick <em>Start</em>`,
      claim: `${x.titel} — ${x.claim}`,
      sous: q.sous || "Une page pour commencer aujourd'hui, sans formation orale.",
      kicker: "Josan Cockpit Academy · Quick Start",
    }),
    corps: B.join("\n"),
    pied: `Quick Start ${x.titel}`,
  });
}

const GLOSSAR_COMMUN = [
  ["**Schicht**", "un service : un jour, une plage horaire, un chantier, une fonction."],
  ["**Baustelle**", "le chantier. Dans le plan, il porte un « Kasten » (bloc) avec ses sept jours."],
  ["**Einsatzplanung / Wochenplan**", "le tableau de planification de la semaine."],
  ["**Bestätigung**", "la confirmation d'un Mitarbeiter sur une Schicht : bestätigen / ablehnen / pendeln."],
  ["**Leistungsnachweis (LN)**", "l'attestation de prestation signée par le client — sans elle, pas de facture."],
  ["**Sakra**", "le Mitarbeiter désigné sur une Schicht pour rapporter le LN (fonction 150 SA)."],
  ["**A-Nummer**", "le numéro de commande du client, clé de rattachement des LN et des Rechnungen."],
  ["**Tankbeleg**", "le justificatif de carburant déposé par le Mitarbeiter."],
  ["**Datencenter**", "toutes les pièces de l'app, classées automatiquement par domaine."],
  ["**Verlauf**", "le journal « qui a fait quoi », en lecture seule."],
  ["**Stammdaten**", "les données de référence : fonctions, taux, majorations, pauses, consommations."],
];

/* ============================================================
   PORTAIL
   ============================================================ */
function portail() {
  const cartes = PROFILE.map((x) => `<a class="tuile-g" href="${x.id}.html">
    <span class="ic">${x.ic}</span>
    <b>${x.titel}</b><span class="cl">${x.claim}</span>
    <p>${t(x.mission)}</p>
    <span class="liens"><span>Guide complet</span><span>Quick Start</span></span>
  </a>`).join("");

  const corps = [
    sec(1, "La collection", `${PROFILE.length} profils · ${PROFILE.length * 2 + 2} documents`,
      lead("Chaque personne qui ouvre Josan Cockpit a son guide. Il montre ses écrans, ses gestes, et surtout ce qui se passe ailleurs dans l'entreprise après chacune de ses actions. Aucun guide n'oblige à en lire un autre.") +
      tuiles([
        { v: PROFILE.length, l: "profils couverts", c: "" },
        { v: PROFILE.length * 2 + 2, l: "documents", c: "bleu" },
        { v: "460+", l: "captures réelles", c: "vert" },
        { v: META.app, l: "version de l'app", c: "ambre" },
      ])),
    sec(2, "Commencer", "trois portes d'entrée",
      grille(3, [
        carte("📘", "Guide général", p("La philosophie de l'app, la navigation, la cloche, la recherche, les tâches, le Verlauf et la sécurité. Valable pour tout le monde.") + `<p><a href="guide-general.html">Ouvrir le guide général →</a></p>`),
        carte("🔗", "Workflows transversaux", p("Ce qui relie les profils : une Schicht planifiée, confirmée, exécutée, prouvée, facturée, payée, analysée.") + `<p><a href="workflows.html">Voir les chaînes →</a></p>`),
        carte("⚡", "Quick Start", p("Une page par profil, pour commencer le matin même. Le guide complet peut attendre l'après-midi.") + `<p class="muted">Lien depuis chaque guide.</p>`),
      ])),
    sec(3, "Les guides par profil", "",
      `<div class="portail">${cartes}</div>`),
    sec(4, "Comment lire un guide", "la même structure partout",
      tableau(["Section", "Ce qu'elle vous donne"], [
        ["**Je veux…**", "l'index par intention : votre geste, pas un numéro de chapitre."],
        ["**Votre rôle**", "ce que vous portez, et ce qui ne vous appartient pas."],
        ["**Votre cockpit**", "l'écran d'accueil avec des repères numérotés."],
        ["**Votre menu**", "chaque entrée, à quoi elle sert."],
        ["**Une journée type**", "le rythme réel du poste, heure par heure."],
        ["**Vos écrans**", "capture, ce que vous voyez, ce que vous pouvez faire, ce que disent les statuts, ce qui suit."],
        ["**Les procédures**", "objectif, pré-requis, étapes, réaction du système, modules touchés, résultat."],
        ["**En coulisse**", "les chaînes de conséquences de vos actions."],
        ["**Erreurs fréquentes**", "les repérer, les réparer."],
        ["**Checklist · Quick Reference · FAQ · Glossaire**", "l'outil de travail quotidien."],
      ])),
  ].join("\n");

  return page({
    titre: "JOSAN Cockpit Academy",
    cover: cover({
      h1: `Cockpit <em>Academy</em>`,
      claim: "Benutzerhandbücher & Prozessguides",
      sous: "La collection complète des guides d'utilisation de Josan Cockpit — un par profil, avec les écrans réels de l'application.",
      kicker: "Josan-Bahnbetrieb",
    }),
    corps,
    pied: "Portail de la collection",
  });
}

/* ============================================================
   ÉCRITURE
   ============================================================ */
let n = 0;
const ecrire = (f, html) => { writeFileSync(resolve(OUT, f), html, "utf8"); n++; console.log("  ·", f); };

ecrire("index.html", portail());
ecrire("guide-general.html", GUIDE_GENERAL({ page, cover, sec, shot, tuiles, tableau, chaine, journee, carte, grille, p, lead, pts, check, bq, att, ok, info, veux, nav, proc, suite }));
ecrire("workflows.html", TRANSVERSAL({ page, cover, sec, shot, tuiles, tableau, chaine, carte, grille, p, lead, pts, bq, att, ok, info, nav }));
for (const x of PROFILE) {
  ecrire(`${x.id}.html`, guide(x));
  ecrire(`${x.id}-quickstart.html`, quickstart(x));
}
console.log(`\n✓ ${n} pages écrites dans docs/handbuch`);
