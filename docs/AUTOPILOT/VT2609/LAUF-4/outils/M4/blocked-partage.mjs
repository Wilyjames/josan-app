// ============================================================
//  M4 · LES 3 042 CELLULES `BLOCKED` — CE QUI EST UNE VRAIE
//       NON-JOUABILITÉ, ET CE QUI EST UN TROU QU'ON PEUT FERMER.
//
//  POURQUOI CET OUTIL. C'est la plus grosse masse non jugée de la campagne :
//  3 042 cellules du registre dont le banc n'a rendu NI vert NI rouge. Un
//  BLOCKED se lit facilement comme « rien à signaler », et il ne dit rien du
//  tout. La question n'est donc pas combien il y en a, mais LESQUELLES SE
//  FERMENT et lesquelles sont justes.
//
//  ET MON HYPOTHÈSE DE DÉPART ÉTAIT FAUSSE, JE L'ÉCRIS ICI. J'allais chercher
//  « les BLOCKED sans raison nommée », persuadé qu'un trou silencieux était la
//  grosse famille. Mesuré : **sur les 3 042, le `grund` est non vide 3 042
//  fois, et un geste est nommé 3 042 fois.** LE BANC NE BLOQUE JAMAIS EN
//  SILENCE. La famille que je cherchais a ZÉRO membre, et c'est à l'honneur de
//  l'instrument. Ce qui reste à faire est le PARTAGE, et c'est ce que voici.
//
//  ET LA RÈGLE SE PAIE ICI AUSSI (ma règle du 15.10, exigée par COORD) :
//      AVANT DE CONCLURE D'UN ZÉRO, PROUVER QUE LE LECTEUR VOIT QUELQUE CHOSE.
//  Les comptes de lecture sont rendus d'abord, et l'outil SORT À 1 s'ils sont
//  nuls — ou si UNE SEULE cellule n'entre dans aucune famille. IL REFUSE DE
//  DEVINER : une cellule non classée est une faute de l'outil, pas un reste.
//
//  Lecture seule. Aucun réseau, aucune base, aucun état.
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

/** LES FAMILLES, dans l'ordre où elles se reconnaissent. `ferme` dit si le trou
 *  SE FERME, et `chez` qui peut le fermer. Une famille sans `ferme` est une
 *  non-jouabilité JUSTE : le banc a raison de ne rien conclure. */
const FAMILLES = [
  { nom: "GESTE-REFUSE", test: /le geste est refusé|la porte a refusé|la première écriture est refusée|refus d'ABSENCE|le geste attendait un refus/,
    juste: true, quoi: "la porte a REFUSÉ le geste : il n'y a ni écriture à juger, ni rejeu à faire. Le banc a raison de ne rien conclure" },
  // ---------------------------------------------------------------
  //  LA PLUS GROSSE FAMILLE, ET J'EN AI ROUTÉ LE PROPRIÉTAIRE DEUX FOIS
  //  AVANT DE LE MESURER. C'est ma cinquième faute de la nuit sur la même
  //  forme, et je l'écris ici parce que les deux premières versions de cette
  //  ligne sont parties à la coordination.
  //
  //    ① D'ABORD j'ai écrit « K2 · écrivain du jour » sur les 605, sans
  //       trancher entre les deux.
  //    ② PUIS la mesure de K8 m'a fait scinder : 131 cellules sur portes
  //       EXPOSÉES → K2, et 474 → « écrivain du jour ». J'ai annoncé ce
  //       routage à la coordination, qui a commencé par `kraftstoff`.
  //    ③ ET LA TROISIÈME MESURE L'A RENVERSÉ EN ENTIER : les 605 cellules,
  //       À 100 %, portent sur des gestes qui vivent dans les fichiers
  //       `<jour>.kontrolle.json`. ET CES FICHIERS LE DISENT EUX-MÊMES, dans
  //       leur propre en-tête :
  //         « Engendré par scripts/v10/lauf4/kontrollen.mjs (lot K4) depuis
  //           src/diagnose/gate-sweep.json, src/lib/roles.js et la table
  //           FAKTEN. NE PAS ÉDITER À LA MAIN : relancer le générateur. »
  //       Donc PAS UNE de ces 605 cellules n'est de l'écrivain du jour, et
  //       « réécrire l'entrée du geste » — ce que j'avais recommandé — est
  //       INTERDIT PAR LE FICHIER LUI-MÊME.
  //
  //  LA LEÇON, LA MÊME QUE LES QUATRE AUTRES, ET JE NE LA PAIE PAS MOINS CHER
  //  POUR L'AVOIR DÉJÀ ÉCRITE : LE MOTIF NE NOMME PAS LE PROPRIÉTAIRE, LA
  //  SOURCE LE NOMME. J'avais joint le motif à la mesure de K8 et je m'étais
  //  arrêtée là, satisfaite d'avoir trouvé DEUX causes — sans poser la
  //  question d'après : d'où vient le geste ? C'est la dixième espèce
  //  appliquée à moi : mon fait était juste et la question d'après manquait.
  //
  //  LA SCISSION PAR K8 RESTE VRAIE, MAIS ELLE NE DIT PLUS LE PROPRIÉTAIRE :
  //  elle dit POURQUOI le générateur échoue. Sur une porte exposée il se
  //  trompe AUSSI de forme d'appel (la table d'adaptation, K2) ; sur une porte
  //  à objet unique, le gabarit n'est simplement jamais substitué (K4).
  // ---------------------------------------------------------------
  { nom: "ENTREE-QUI-DECRIT-PORTE-EXPOSEE", test: /décrit sa donnée au lieu de la porter/,
    quand: (c) => EXPOSEES.has(c.porte),
    ferme: "relancer le générateur après lui avoir donné DEUX choses : la substitution du gabarit, et l'entrée d'adaptateur de cette porte (sa déclaration prend 2 arguments ou plus et l'appel lui passe un objet unique)", chez: "K4 · kontrollen.mjs — ET K2 · aufrufer.mjs pour la forme d'appel",
    quoi: "geste ENGENDRÉ (`<jour>.kontrolle.json`) dont le gabarit n'est pas substitué, SUR UNE PORTE EXPOSÉE au sens de K8 : deux causes à la fois, le gabarit et la forme de l'appel" },
  { nom: "ENTREE-QUI-DECRIT-PORTE-A-UN-OBJET", test: /décrit sa donnée au lieu de la porter/,
    ferme: "substituer le gabarit dans le générateur et le relancer — l'édition à la main est INTERDITE par l'en-tête du fichier engendré", chez: "K4 · kontrollen.mjs",
    quoi: "geste ENGENDRÉ (`<jour>.kontrolle.json`) dont le gabarit n'est jamais substitué : la porte prend bien un objet unique, et le générateur y met le NOM du champ (`{belegId}`, 275 cellules / 20 gabarits) ou sa DESCRIPTION en prose (`<id de l'Aushang rendu par erstellen>`, 199 / 27) au lieu de l'identifiant que le geste antérieur de la même chaîne a créé. 13 noms de champ en tout, dont `id` 272 fois" },
  { nom: "RUCKWEG-SANS-INVERSE", test: /code R\d+ : le geste inverse se nomme dans kontrollParameter/,
    ferme: "nommer la porte inverse dans `kontrollParameter.RÜCKWEG`", chez: "K4 · le registre",
    quoi: "le contrôle du chemin de retour ne sait pas QUELLE porte défait celle-ci : le registre ne la nomme pas. UN CHAMP DE REGISTRE PAR PORTE, et le contrôle devient mesurable" },
  { nom: "VERSION-INERTE-EN-MEM", test: /en MEM la version du magasin est inerte/,
    ferme: "l'essai se juge à l'écran, pas au banc (famille déjà écrite dans la file : §TROU)", chez: "K9 à l'écran · K2 · K12",
    quoi: "la garde de collision vit derrière `if(!DEMO && istTeamModus())` (storage.js:682) et le banc pose `setDemo(true)` : elle ne peut JAMAIS être atteinte. Couverture NULLE, jamais verte ni rouge" },
  // ---- LES CODES QUE LE REGISTRE DÉCLARE LUI-MÊME. Ils se lisent `code X<n>`
  // et disent, du registre vers le banc, que ce contrôle ne s'applique pas ici.
  // DEUX SORTS, et il faut les séparer : celui qui dit « essai propre au code à
  // écrire » RÉCLAME un essai, les autres ferment la question.
  { nom: "CODE-QUI-RECLAME-UN-ESSAI", test: /code [A-Z]\d* ?: essai propre au code à écrire/,
    ferme: "écrire l'essai propre à ce code", chez: "K12 · K2",
    quoi: "le registre déclare un code dont le banc n'a pas l'essai : le contrôle est reconnu inapplicable TEL QUEL, et un essai particulier est dû" },
  { nom: "CODE-DECLARE-AU-REGISTRE", test: /^code [A-Z]\d* ?:/,
    juste: true, quoi: "le registre DÉCLARE que ce contrôle ne porte pas sur cette porte, et dit pourquoi : la porte EST le verrou, elle n'écrit pas elle-même au journal, le refus appartient à la porte qui l'appelle, la version est tenue ailleurs. Le banc a raison de ne rien conclure" },
  { nom: "TOUS-LES-PROFILS-ECRIVENT", test: /tous les profils écrivent dans/,
    juste: true, quoi: "le contrôle du MAUVAIS acteur sur un domaine où TOUT profil a le droit d'écrire : il n'existe pas de mauvais acteur à jouer" },
  { nom: "MODULE-SANS-L-EXPORT-ATTENDU", test: /n'exporte pas /,
    ferme: "nommer au registre l'export réel du module, ou l'ajouter au module", chez: "K4 · K2",
    quoi: "le banc cherche dans le module un export que le module ne porte pas : la porte n'est pas atteignable par le nom que le registre lui donne" },
  { nom: "GESTE-QUI-PORTE-UNDEFINED", test: /« undefined »/,
    ferme: "le geste porte le texte « undefined » là où un identifiant est attendu : corriger le geste", chez: "écrivain du jour",
    quoi: "le geste nomme son objet par le mot « undefined » : rien dans le monde ne peut lui répondre. Ce n'est pas un monde incomplet, c'est un geste fautif" },
  { nom: "REFUS-QUI-NE-PARLE-PAS-DU-MOIS", test: /refus qui ne parle pas du mois clos/,
    juste: true, quoi: "la porte a refusé pour une AUTRE raison que la clôture : le verrou du mois n'est ni confirmé ni démenti, et le banc a raison de ne pas trancher" },
  { nom: "GESTE-EST-UN-REFUS-ATTENDU", test: /le geste est lui-même un refus attendu/,
    juste: true, quoi: "le geste attend un refus : le bon acteur se joue dans un autre geste, pas dans celui-ci" },
  { nom: "MONDE-SANS-L-OBJET-DU-GESTE", test: /aucun conducteur|aucune Schicht|aucune Rückgabe|aucun .{0,24}nommé par le geste|ne nomme ni /,
    ferme: "porter dans le monde du jour l'objet que le geste nomme, ou nommer dans le geste un objet qui existe", chez: "K3 · écrivain du jour",
    quoi: "le geste nomme un objet que le monde du jour ne porte pas : le contrôle n'a rien sur quoi se poser" },
  { nom: "DROIT-INRETIRABLE-PAR-DESSEIN", test: /garde son droit dans .*unentziehbar/,
    juste: true, quoi: "le contrôle du DROIT RETIRÉ EN VOL sur un droit que la maison déclare INRETIRABLE (src/lib/roles.js, `unentziehbar`, décision Q9) : il n'y a rien à retirer. L'app est juste PAR DESSEIN ÉCRIT, et le contrôle n'avait pas à être posé là" },
  { nom: "REFUS-POUR-UNE-AUTRE-RAISON", test: /refusée sans collision|refus qui ne parle pas du motif|refus attendu sans trace/,
    juste: true, quoi: "la porte a refusé pour une raison ÉTRANGÈRE à ce que le contrôle éprouve (ni collision, ni motif, ni droit) : l'essai n'a pas d'objet, et le banc a raison de ne pas trancher" },
  { nom: "MONDE-SANS-L-OBJET-NOMME", test: /aucune? [A-Za-zÀ-ÿ]+ (« |de |pour |du |désigné|nommé)|n'existe pas au plan|ne nomme aucun|l'acteur n'est pas un Mitarbeiter du monde|aucune entrée /,
    ferme: "porter dans le monde du jour l'objet que le geste nomme, ou nommer dans le geste un objet qui existe", chez: "K3 · écrivain du jour",
    quoi: "le geste nomme un objet absent du monde du jour — une Aufgabe, un Mitarbeiter, une Zahlung, une semaine du plan, un fil. Plusieurs motifs le chiffrent eux-mêmes (« 5 au registre », « 0 en tout ») : l'objet est AU REGISTRE et pas AU MONDE" },
  { nom: "GESTE-SANS-EFFET", test: /n'ecrit rien dans l'etat|ne nomme pas l'écran|sans effet/,
    juste: true, quoi: "le geste rend « ok » sans rien écrire : il n'y a pas d'acte à juger" },
  { nom: "DREHBUCH-CHAMP-MANQUANT", test: /aucun champ de motif dans l'eingabe|absent du geste|ne nomme pas le véhicule|ne nomme pas/,
    ferme: "ajouter au geste le champ que le contrôle juge", chez: "écrivain du jour",
    quoi: "le geste ne porte pas le champ sur lequel le contrôle porte : c'est le Drehbuch, pas l'app" },
  { nom: "GARDE-DE-DOMAINE-INCONNU", test: /domaine de la garde inconnu/,
    ferme: "nommer le domaine de la garde au registre", chez: "K4 · le registre",
    quoi: "le contrôle de droits ne sait pas quel domaine la garde de cette porte juge" },
  { nom: "MONDE-SANS-LA-CONDITION", test: /ne se clôt pas au banc|aucune demande|n'est pas dans le monde|absente du monde|ne porte pas/,
    ferme: "porter la condition dans le monde du jour", chez: "K3 · K2",
    quoi: "le monde du banc ne porte pas l'état que le contrôle exige pour être jouable" },
];

/** LES PORTES EXPOSÉES, MESURE DE K8 — citée, pas recopiée (S-072) :
 *  « les portes dont la DÉCLARATION prend 2 arguments ou plus, et que le banc
 *  appelle pourtant avec un objet unique ». 189 portes, 1 216 lignes.
 *  ELLE SERT ICI À TRANCHER UN PROPRIÉTAIRE, et c'est tout son intérêt : quand
 *  une entrée « décrit au lieu de porter » sur une porte EXPOSÉE, la cause est
 *  la FORME DE L'APPEL et le remède est chez K2 ; quand la porte prend bien un
 *  objet unique, c'est l'entrée du geste qui est en faute et le remède est chez
 *  l'écrivain du jour. SANS CETTE JOINTURE J'AURAIS ENVOYÉ LES 605 CELLULES AU
 *  MÊME LOT, ET 131 D'ENTRE ELLES AU MAUVAIS. */
const EXPOSEES = new Set(JSON.parse(readFileSync(
  join(import.meta.dirname, "portes-exposees-K8.json"), "utf8")).portes);

const g = JSON.parse(readFileSync(join(RACINE, "src/diagnose/gate-sweep.json"), "utf8"));
const cellules = [];
for (const t of g.tore || []) {
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    const b = k.banc || {};
    if (b.stand !== "BLOCKED") continue;
    const w = b.beweis || {};
    cellules.push({ porte: t.porte, modul: t.modul || null, kontrolle: nom,
      statut: w.statut || null, grund: String(w.grund || ""), geste: w.geste || null });
  }
}

// ---- CE QUE LE LECTEUR VOIT, avant toute conclusion. ----
const vu = {
  cellulesBLOCKED: cellules.length,
  avecStatutNichtSpielbar: cellules.filter((c) => c.statut === "NICHT_SPIELBAR").length,
  avecUnGrundNonVide: cellules.filter((c) => c.grund.trim()).length,
  avecUnGrundVide: cellules.filter((c) => !c.grund.trim()).length,
  portantUnGeste: cellules.filter((c) => c.geste).length,
  controlesTouches: new Set(cellules.map((c) => c.kontrolle)).size,
  portesTouchees: new Set(cellules.map((c) => c.porte)).size,
};

// ---- LE PARTAGE. Chaque cellule dans UNE famille, ou l'outil sort à 1. ----
const parFamille = new Map();
const sansFamille = [];
for (const c of cellules) {
  const f = FAMILLES.find((x) => x.test.test(c.grund) && (!x.quand || x.quand(c)));
  if (!f) { sansFamille.push(c); continue; }
  if (!parFamille.has(f.nom)) parFamille.set(f.nom, []);
  parFamille.get(f.nom).push(c);
}

const familles = FAMILLES.map((f) => {
  const l = parFamille.get(f.nom) || [];
  return { famille: f.nom, cellules: l.length,
    // LA CELLULE N'EST PAS L'UNITÉ DU TRAVAIL. 605 cellules ne valent pas 605
    // corrections : un geste porte plusieurs contrôles, et une porte plusieurs
    // gestes. Les trois comptes sont donc rendus ensemble.
    gestes: new Set(l.map((c) => c.geste)).size,
    portes: new Set(l.map((c) => c.porte)).size,
    modules: new Set(l.map((c) => c.modul)).size,
    controles: Object.fromEntries(Object.entries(l.reduce((m, c) => ({ ...m, [c.kontrolle]: (m[c.kontrolle] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1])),
    ...(f.juste ? { verdict: "NON-JOUABILITÉ JUSTE — le banc a raison de ne rien conclure" }
      : { verdict: "TROU QUI SE FERME", ferme: f.ferme, chez: f.chez }),
    quoi: f.quoi };
}).filter((x) => x.cellules);

const ferme = familles.filter((f) => f.ferme).reduce((n, f) => n + f.cellules, 0);
const juste = familles.filter((f) => !f.ferme).reduce((n, f) => n + f.cellules, 0);

const faits = {
  _quoi: "LE PARTAGE DES 3 042 CELLULES BLOCKED : ce qui est une vraie non-jouabilité, et ce qui est un trou qu'on peut fermer. Instruit le 15.10.2026 par M4.",
  _monHypotheseEtaitFausse: "Je cherchais « les BLOCKED sans raison nommée », persuadé qu'un trou silencieux était la grosse famille. Mesuré : le grund est NON VIDE 3 042 fois sur 3 042, et un geste est nommé 3 042 fois. LE BANC NE BLOQUE JAMAIS EN SILENCE. La famille que je cherchais a ZÉRO membre, et c'est à l'honneur de l'instrument.",
  ceQueLeLecteurVoit: vu,
  familles,
  resume: { trousQuiSeFerment: ferme, nonJouabiliteJuste: juste, total: ferme + juste },
};

// ---- LA RÉFUTATION : l'outil refuse de deviner. ----
const ecarts = [];
if (!vu.cellulesBLOCKED) ecarts.push("aucune cellule BLOCKED lue : le lecteur ne voit rien, aucune conclusion ne vaut");
if (!vu.avecUnGrundNonVide) ecarts.push("aucun grund lu : mon lecteur ne voit pas les raisons qu'il prétend classer");
for (const c of sansFamille.slice(0, 12)) ecarts.push(`NON CLASSÉE — ${c.porte} · ${c.kontrolle} · « ${c.grund.slice(0, 90)} »`);
if (sansFamille.length > 12) ecarts.push(`… et ${sansFamille.length - 12} autres cellules non classées`);
faits.nonClassees = sansFamille.length;
if (process.env.M4_BLOCKED_RESTE) faits._reste = sansFamille.map((c) => `${c.kontrolle} · ${c.grund.replace(/\s+/g, " ").slice(0, 100)}`);
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "PARTAGE INCOMPLET — l'outil refuse de deviner" : "PARTAGE COMPLET — les 3 042 sont dans une famille nommée";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
