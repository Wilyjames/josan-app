// ============================================================
//  M4 · LES PORTES INCHANGÉES — la liste que K9 attend pour son
//       intersection, et SA DÉFINITION ÉCRITE AVANT SES NOMBRES.
//
//  POURQUOI CE FICHIER EXISTE, ET D'OÙ IL VIENT. COORD a demandé le 15.10 que
//  je pousse `porte-inchangee.mjs` pour débloquer K9, qui refuse de chiffrer sur
//  un fichier absent — et il a raison de refuser. MESURÉ : ce fichier
//  N'EXISTAIT SUR AUCUNE BRANCHE ni dans le socle. Ce n'était donc pas un
//  fichier de moi qui manquait au socle : c'était un fichier à écrire. JE
//  L'ÉCRIS, et j'écris sa définition avec, parce qu'une liste de portes
//  « inchangées » ne vaut rien sans la phrase qui dit DEPUIS QUAND et PAR
//  RAPPORT À QUOI.
//
//  LA DÉFINITION, ET ELLE EST CORRIGEABLE EN UNE LIGNE. Une porte est
//  INCHANGÉE lorsque le FICHIER que le registre lui attribue (`datei`) n'a reçu
//  aucun commit dans la fenêtre. La fenêtre est de 7 jours par défaut
//  (`M4_PORTE_FENETRE` la change), comptés depuis le dernier commit de la
//  branche et NON depuis l'heure de la machine : une liste qui bougerait selon
//  l'heure où on la lit ne serait pas une mesure.
//
//  CE QUE CETTE LISTE N'EST PAS, et il faut le dire avant que quelqu'un s'en
//  serve : « le fichier n'a pas bougé » N'EST PAS « la porte n'a pas bougé ».
//  Une porte peut DÉLÉGUER son corps à un autre fichier — c'est la leçon que
//  `belegPruefen` et les quatre lignes « aucun envoi dans le corps » m'ont
//  apprise trois fois cette nuit. Le `datei` du registre est la FAÇADE ; ce
//  qu'elle appelle vit souvent ailleurs. La liste est donc juste sur le
//  fichier qu'elle nomme, et seulement sur lui.
//
//  ET LA RÈGLE SE PAIE ICI AUSSI : les comptes de lecture d'abord, et l'outil
//  SORT À 1 si le dépôt ne rend aucun commit, si aucune porte n'a de fichier,
//  ou si un fichier nommé par le registre n'existe pas sur le disque. Un zéro
//  rendu par un lecteur aveugle ressemble trait pour trait à un zéro du monde.
//
//  Lecture seule : `git log` et le registre. Aucun réseau, aucune base.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const JOURS = Number(process.env.M4_PORTE_FENETRE || 7);
const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8" }).trim();

const g = JSON.parse(readFileSync(join(RACINE, "src/diagnose/gate-sweep.json"), "utf8"));
// LA BORNE : le dernier commit de la branche, pas l'heure de la machine.
const borneISO = git("log", "-1", "--format=%cI");
const borne = new Date(borneISO);
const depuis = new Date(borne.getTime() - JOURS * 86400000).toISOString();

// UN SEUL `git log` POUR TOUTE LA FENÊTRE : les fichiers qui ont bougé.
const bouges = new Set(git("log", `--since=${depuis}`, "--name-only", "--format=").split("\n")
  .map((x) => x.trim()).filter(Boolean));

const portes = [];
const sansFichier = [];
const fichiersAbsents = new Set();
for (const t of g.tore || []) {
  const f = t.datei || null;
  if (!f) { sansFichier.push(t.porte); continue; }
  if (!existsSync(join(RACINE, f))) fichiersAbsents.add(f);
  portes.push({ porte: t.porte, modul: t.modul || null, datei: f, zeile: t.zeile ?? null,
    inchangee: !bouges.has(f) });
}

const inchangees = portes.filter((p) => p.inchangee);
const vu = {
  commitsDansLaFenetre: Number(git("rev-list", "--count", `--since=${depuis}`, "HEAD")),
  fichiersBougesDansLaFenetre: bouges.size,
  portesDuRegistre: (g.tore || []).length,
  portesAvecUnFichier: portes.length,
  portesSansFichier: sansFichier.length,
  fichiersNommesMaisAbsentsDuDisque: [...fichiersAbsents],
};

const faits = {
  _quoi: "LES PORTES INCHANGÉES, pour l'intersection de K9. Écrit le 15.10.2026 par M4, à la demande de COORD — le fichier n'existait sur aucune branche.",
  _definition: `une porte est INCHANGÉE quand le fichier que le registre lui attribue (champ \`datei\`) n'a reçu AUCUN commit dans les ${JOURS} derniers jours, comptés depuis le DERNIER COMMIT DE LA BRANCHE (${borneISO}) et non depuis l'heure de la machine`,
  _ceQueCeNestPas: "« le fichier n'a pas bougé » N'EST PAS « la porte n'a pas bougé » : une porte peut DÉLÉGUER son corps à un autre fichier (leçon de belegPruefen et des quatre lignes « aucun envoi dans le corps »). Le `datei` du registre est la FAÇADE. Cette liste est juste sur le fichier qu'elle nomme, et seulement sur lui.",
  _fenetre: { jours: JOURS, de: depuis, a: borneISO },
  ceQueLeLecteurVoit: vu,
  resume: { portes: portes.length, inchangees: inchangees.length, changees: portes.length - inchangees.length,
    modulesInchangesEntierement: [...new Set(portes.map((p) => p.modul))]
      .filter((m) => m && portes.filter((p) => p.modul === m).every((p) => p.inchangee)).length },
  inchangees: inchangees.map((p) => p.porte).sort(),
  parModule: Object.fromEntries(Object.entries(inchangees.reduce((m, p) =>
    ({ ...m, [p.modul || "(sans module)"]: (m[p.modul || "(sans module)"] || 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1])),
};

const ecarts = [];
if (!vu.commitsDansLaFenetre) ecarts.push(`aucun commit dans la fenêtre de ${JOURS} jours : « inchangée » ne distinguerait rien, TOUTES les portes le seraient`);
if (!vu.portesAvecUnFichier) ecarts.push("aucune porte du registre ne nomme de fichier : la mesure ne porte sur rien");
if (!vu.fichiersBougesDansLaFenetre) ecarts.push("le dépôt ne rend aucun fichier bougé : mon lecteur de `git log` ne voit rien");
for (const f of fichiersAbsents) ecarts.push(`le registre nomme un fichier absent du disque : ${f} — « inchangé » y serait un artefact`);
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "LECTEUR NON PROUVÉ — la liste ne vaut pas" : "LECTEUR PROUVÉ — la liste vaut pour la fenêtre nommée";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
