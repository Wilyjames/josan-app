// ============================================================
//  SIM5 · LA COUVERTURE DU WORTLAUT PAR L'ECRAN — CALCULEE, PAS TENUE A LA MAIN.
//
//  POURQUOI CE FICHIER EXISTE. Ordre de Wilfrid du 22.10 a 14 h 15 : « tout le
//  Wortlaut doit etre seme a l'ecran ». La question posee est : pour chaque
//  clause du registre, QUELLE instance du Soll SIM5 la joue a l'ecran, quel
//  train la porte, et — la sortie qui compte — quelles clauses AUCUNE instance
//  ne joue, avec le geste d'ecran minimal qui les semerait.
//
//  CE QU'IL NE FAIT PAS, ET C'EST LE POINT LE PLUS IMPORTANT.
//  `paket/02-SOLL-144-ETAPES.json` ne contient AUCUNE reference de clause :
//  zero « Wortlaut », zero « clause », zero « ANFORDERUNGEN » sur 1,5 Mo
//  (mesure du 22.10). Il n'existe donc AUCUNE clef de jointure entre les 525
//  clauses et les 436 instances. Tout appariement clause -> instance est un
//  JUGEMENT, jamais une lecture.
//
//  Ce programme refuse donc de deviner l'instance exacte. Il enchaine des
//  liens MECANIQUES et s'arrete ou ils s'arretent :
//    clause -> citations au code livre (git grep, vocabulaire de la maison)
//           -> module de src
//           -> domaine, puis chapitre(s) du Soll qui portent ce domaine
//           -> instances de ces chapitres, leurs acteurs, leur statut mesure
//  Chaque maillon est verifiable ; le dernier n'est pas une instance UNIQUE
//  mais un ENSEMBLE de candidates, et la confiance est ecrite.
//
//  LA LECON QU'ON NE REPAIE PAS (en-tete de scripts/v10/loi/wortlaut-abdeckung.mjs) :
//  le 01.10, le compilateur a declare quatorze entrees « sans preuve » parce
//  qu'il ne lisait qu'un des deux mots de la maison. Le vocabulaire accepte est
//  donc « Wortlaut n » ET « clause n » ; la forme « n°n » reste dehors, comme
//  la maison l'a tranche. Un faux « personne ne joue cette clause » envoie un
//  train semer un ecran deja couvert : ici, le faux negatif coute plus cher
//  que le trou manque, donc AUCUNE_INSTANCE n'est prononce que sur un fait
//  mecanique (aucune citation au code, ou un domaine qu'aucun chapitre ne
//  porte), jamais sur un echec d'appariement lexical.
//
//  Usage : node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/couverture-wortlaut.mjs
//  Sortie : RUN/COUVERTURE-WORTLAUT.json et RUN/COUVERTURE-WORTLAUT.md
//  Lecture seule : aucun compte, aucun navigateur, aucune ecriture hors des
//  deux fichiers de sortie.
// ============================================================
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { eintragMarken, REGISTRE_AB } from "../../../../../../scripts/wortlaut-registre.mjs";
//  Les deux AUTRES sources de preuve se lisent par le lecteur de la maison,
//  jamais recopie ici : « deux lecteurs, une seule verite » (la regle que le
//  Gate Sweep applique a son moteur). Le module est sur garde d'entree
//  (istEinstieg par chemin resolu), donc l'importer n'execute pas sa mesure.
import { zitateInDossiers, zitateImCode, kompiliere } from "../../../../../../scripts/v10/loi/wortlaut-abdeckung.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RUN = join(ICI, "..", "..");
const REPO = join(RUN, "..", "..", "..", "..");
const lire = (p) => readFileSync(join(REPO, p), "utf8");

// ------------------------------------------------------------
//  ① LES CLAUSES — par l'AUTORITE du registre, jamais renumerotees ici.
//  Le seuil REGISTRE_AB vient du registre lui-meme : en dessous de 10, ce
//  sont les SOUS-points (1)(2)(3) des vieux blocs, pas des numeros.
// ------------------------------------------------------------
function clauses() {
  const vus = new Map();
  for (const m of eintragMarken(lire("docs/ANFORDERUNGEN-WORTLAUT.md"))) {
    if (m.nummer < REGISTRE_AB) continue;
    const titre = m.kopf.slice(m.kopf.indexOf(")") + 1).trim();
    if (!vus.has(m.nummer)) vus.set(m.nummer, { n: m.nummer, titre, index: m.index });
  }
  return [...vus.values()].sort((a, b) => a.n - b.n);
}

// ------------------------------------------------------------
//  ② LES CITATIONS AU CODE LIVRE — une passe, les deux mots de la maison.
// ------------------------------------------------------------
//  LA TROISIEME FAUTE DE CE PROGRAMME, ET LA LECON QUI LA CLOT.
//  Ce programme avait son PROPRE git grep. Il etait faux deux fois, en sens
//  contraires : sensible a la CASSE (donc aveugle a « WORTLAUT 517 » en
//  capitales, la forme la plus repandue du depot) et acceptant le TIRET (donc
//  comptant « wortlaut-474 », un nom de fichier de banc, comme une preuve).
//  Resultat : ONZE clauses du bloc 192-217 declarees sans AUCUNE preuve alors
//  qu'elles sont citees. C'est mot pour mot la lecon H5 du 08.10.2026, ecrite
//  DEUX PARAGRAPHES AU-DESSUS du code que je n'avais pas reutilise.
//  Donc : plus de lecteur a moi. `zitateImCode` est le lecteur de la maison,
//  il porte ses deux lecons (la casse ouverte, la forme « n°N » refusee parce
//  que son SENS est ambigu — elle designe le plus souvent un DEFAUT), et il
//  reste l'unique. Deux lecteurs, une seule verite.
function citations() {
  try { return zitateImCode(); } catch { return new Map(); }
}

const moduleDe = (f) => {
  let m = f.match(/^src\/modules\/([^/]+)\//);
  if (m) return m[1];
  if (/^src\/legacy\//.test(f)) return "legacy";
  if (/^src\/lib\//.test(f)) return "lib";
  if (/^src\/components\//.test(f)) return "components";
  if (/^src\/data\//.test(f)) return "data";
  if (/^src\/__tests__\//.test(f)) return "bancs";
  return "src";
};

// ------------------------------------------------------------
//  ③ LE SOLL — 144 etapes, leurs instances, leurs acteurs.
// ------------------------------------------------------------
function soll() {
  const j = JSON.parse(lire("docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/paket/02-SOLL-144-ETAPES.json"));
  return j.steps.map((s) => ({
    id: s.id,
    chapitre: s.chapter,
    chapitre_titre: s.chapter_title || "",
    titre: s.title || "",
    scope: s.scope || "",
    acteurs: Array.isArray(s.actors) ? s.actors : [],
    instances: Array.isArray(s.instances) ? s.instances.length : 0,
    statut_contrat: s.status || "NOT_RUN",
  }));
}

// ------------------------------------------------------------
//  ④ LES TRAINS DE MESURE — les branches sim5/kap-*, et le domaine de chacune.
//  Le domaine est lu dans le NOM de la branche, pas devine.
// ------------------------------------------------------------
function trains() {
  let sortie = "";
  try {
    sortie = execFileSync("git", ["branch", "-r", "--format=%(refname:short)"], { cwd: REPO, encoding: "utf8" });
  } catch { return []; }
  return sortie
    .split("\n")
    .map((x) => x.trim())
    .filter((x) => /^origin\/sim5\/kap-/.test(x))
    .map((b) => {
      const queue = b.replace("origin/sim5/kap-", "");
      const m = queue.match(/^(\d+)-(.+)$/);
      return { branche: b, chapitre: m ? Number(m[1]) : null, domaine: m ? m[2] : queue };
    });
}

// ------------------------------------------------------------
//  ⑤ LES STATUTS MESURES — lus dans les ist/*.json de chaque train.
//  Jamais recopies d'un attendu : si un train n'a rien mesure, la case
//  reste vide et le dit.
// ------------------------------------------------------------
function mesures(lesTrains) {
  const par = new Map(); // id d'instance -> [{train, statut}]
  for (const t of lesTrains) {
    let fichiers = [];
    try {
      fichiers = execFileSync(
        "git",
        ["ls-tree", "-r", "--name-only", t.branche, "--", "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/ist/"],
        { cwd: REPO, encoding: "utf8" },
      ).split("\n").filter((x) => /kapitel-\d+\.json$/.test(x));
    } catch { continue; }
    for (const f of fichiers) {
      let j;
      try {
        j = JSON.parse(execFileSync("git", ["show", `${t.branche}:${f}`], { cwd: REPO, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
      } catch { continue; }
      for (const inst of j.instances || []) {
        const id = inst.id || inst.instance;
        if (!id) continue;
        const etape = String(id).match(/^(S\d+)/);
        const clef = etape ? etape[1] : String(id);
        if (!par.has(clef)) par.set(clef, []);
        par.get(clef).push({ train: t.branche.replace("origin/sim5/", ""), instance: id, statut: inst.status || inst.statut || "?" });
      }
    }
  }
  return par;
}

// ------------------------------------------------------------
//  ⑥ MODULE -> DOMAINE DE TRAIN. Le seul maillon de LECTURE de ce
//  programme, et il est ecrit en clair pour pouvoir etre relu et corrige.
//  Il vient de PERIMETRES-SIM5.md (table des lignes de correction O1..O8,
//  qui nomme les modules) croisee avec le nom des branches sim5/kap-*.
//  Un module absent de cette table n'est PAS devine : il rend null, et la
//  clause qui n'a que ce module reste « domaine non rattache ».
// ------------------------------------------------------------
//  MODULE -> CHAPITRES DU SOLL QUI L'EXERCENT.
//
//  QUATRIEME FAUTE DE CE PROGRAMME, trouvee en tranchant les clauses
//  192/193/200/203/217 a la demande du coordinateur. Les versions precedentes
//  ne rattachaient un module qu'aux DIX domaines ayant un train `sim5/kap-*`
//  dedie. Or le Soll a VINGT-NEUF chapitres : `chat` est joue par le chapitre
//  23 (« Les collegues communiquent et se passent le travail »),
//  `dokumentation` par le 20 (« Nous retrouvons le dossier commun et le
//  Datencenter »), et ainsi de suite. Les clauses qui ne citaient que ces
//  modules tombaient donc en MODULE_HORS_TRAIN — « aucun chapitre ne
//  l'exerce » — alors qu'un chapitre les exerce. Encore un faux trou, encore
//  la meme famille : avoir deduit la carte du monde de la liste des trains au
//  lieu de la lire dans le Soll.
//
//  La table est donc ecrite ici en clair, chaque ligne justifiee par le TITRE
//  du chapitre, pour pouvoir etre relue et corrigee. Un module absent de cette
//  table rend [] et sa clause reste nommee, jamais devinee.
const CHAPITRES_DU_MODULE = {
  // le monde se pose : metiers, acces, personnes, regles
  roles: [1], auth: [1], stammdaten: [2],
  // les documents reclames puis controles, les formations et les vetements
  verwaltung: [2, 3, 4], pflichten: [3, 4],
  dateien: [3, 20], datencenter: [3, 20], dokumentation: [20], dokumente: [3, 20],
  // les projets et la commande
  projekte: [5, 19],
  // le planning, puis les reponses des salaries
  einsatzsteuerung: [6], bestaetigung: [7],
  // les absences et les demandes
  abwesenheit: [8, 9], antraege: [8, 10], durchfuehrung: [10, 16],
  // les moyens
  fuhrpark: [11], unterkunft: [12], fahrgemeinschaft: [13],
  material: [14], kraftstoff: [15],
  // le constat du travail, puis la paie et la cloture
  zeitbefund: [16], lohn: [26], abschluss: [28], phasec: [28],
  // le LN, le papier, les factures
  ln: [17, 18, 19],
  // la checklist et le QM
  qm: [21, 22],
  // la Stellungnahme et les faits
  notation: [24], audit: [24],
  // les couts et la rentabilite
  statistik: [25],
  // les collegues communiquent et se passent le travail
  chat: [23], koordination: [23], todo: [23], anschlaege: [23],
  notifications: [23], verlauf: [23],
  // Lage Josan, l'assistant et les decisions
  smart: [27], assistent: [27], ketten: [27], erfahrung: [27],
};

//  LES MODULES QUE LA CAMPAGNE N'ATTRIBUE A PERSONNE, nommes par
//  PERIMETRES-SIM5.md : « Modules non attribues (demo, diagnose, gemeinsam,
//  pwa, tutorial, tutorial-integriert) : personne n'y touche sans que la
//  coordination l'ait dit. » Une clause qui ne cite QUE ceux-la n'est pas un
//  trou d'ecran du jeu : c'est de la machinerie hors scenario. Elle est rendue
//  a part, nommee, jamais comptee comme un geste a semer.
const MODULES_NON_ATTRIBUES = new Set([
  "demo", "diagnose", "gemeinsam", "pwa", "tutorial", "tutorial-integriert",
]);

const TRONC_COMMUN = new Set(["legacy", "lib", "components", "data", "bancs", "src"]);

//  DOMAINE -> CHAPITRES DU SOLL, et pourquoi cette table existe.
//  DEFAUT CORRIGE LE 22.10 APRES UNE PREMIERE PUBLICATION, ET DEJA DISTRIBUE :
//  la premiere version rattachait les etapes aux domaines par le NUMERO lu
//  dans le nom de la branche de train (`sim5/kap-14-material` -> 14). Trois
//  branches n'en portent pas — `kap-ln`, `kap-lohn`, `kap-ma` — donc AUCUNE
//  etape ne s'est rattachee aux domaines ln, lohn et ma, et toute clause dont
//  c'etait le seul domaine est tombee a tort en AUCUNE_INSTANCE. La clause 161
//  (« la Geschaftsfuhrung a vraiment voller Zugriff ») l'a montree : classee
//  sans instance alors que HUIT fichiers la citent, dont un banc qui porte son
//  nom (n304-die-geschaeftsfuehrung-hatte-keinen-vollen-zugriff.test.js).
//  Le rattachement se lit desormais dans les TITRES DE CHAPITRE du Soll, qui
//  nomment le domaine en clair. C'est une lecture, elle est donc ecrite ici
//  pour pouvoir etre relue et corrigee — pas cachee dans une expression.

// ------------------------------------------------------------
//  ⑦ LES DEUX AUTRES SOURCES DE PREUVE, lues dans la couverture DEJA CALCULEE
//  (docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, produite par
//  scripts/v10/loi/wortlaut-abdeckung.mjs). Elle compte TROIS sources : les
//  citations au code, la revendication de Revier (ZUTEILUNG.json) et les
//  dossiers de Reviere. Ce programme ne lit mecaniquement que la premiere.
//  Ne pas croiser les deux autres ferait annoncer 173 clauses « sans preuve »
//  la ou la maison n'en compte que 3 — l'erreur exacte du 01.10, refaite.
// ------------------------------------------------------------
function autresSources() {
  //  Source ② — la revendication de Revier, lue dans ZUTEILUNG.json meme,
  //  pas dans un markdown genere : un fichier calcule peut etre en retard
  //  sur sa source, et c'est la source qui fait foi.
  let revier = {};
  try { revier = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json")).wortlaut || {}; } catch { revier = {}; }
  //  Source ③ — les dossiers de Reviere, par le lecteur de la maison.
  let dossiers = new Map();
  try { dossiers = zitateInDossiers(); } catch { dossiers = new Map(); }
  //  LA COUVERTURE COMPILEE DE LA MAISON, telle qu'elle la calcule elle-meme.
  //  `schreiben: false` est EXPLICITE et ne doit jamais etre omis : le defaut de
  //  `kompiliere` est `true` (wortlaut-abdeckung.mjs l.138), et il reecrirait
  //  alors docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md — un document qui n'est pas
  //  a cet audit. Un audit LIT la maison, il ne la reecrit pas.
  //
  //  POURQUOI ELLE EST ICI. Ses deux nombres etaient ecrits EN DUR dans le
  //  recit des fautes ci-dessous (« 3 sans aucune preuve, 133 par Revier »).
  //  Un nombre fige accuse le code d'une derive qui est dans la regle, et la
  //  maison le paie deux fois : une fois pour le lire, une fois pour le
  //  recalibrer (sentinelle de scripts/v10/lauf4/liens.mjs, 13.10.2026). Donc
  //  la concordance se MESURE a chaque passage, et ne s'affirme plus.
  let maison = null;
  try { maison = kompiliere({ schreiben: false }); } catch { maison = null; }
  const nombre = (x) => (Array.isArray(x) ? x.length : Number.isFinite(Number(x)) ? Number(x) : null);
  return {
    revier: (n) => Boolean(revier[String(n)]) || Boolean(revier[n]),
    dossiers: (n) => [...(dossiers.get(n) || [])],
    compte_revier: Object.keys(revier).length,
    compte_dossiers: dossiers.size,
    maison: maison && {
      eintraege: nombre(maison.eintraege),
      sans_preuve: nombre(maison.ohneBeweis),
      par_revier_seule: nombre(maison.nurRevier),
      modules_sans_loi: nombre(maison.moduleOhneGesetz),
    },
  };
}

function main() {
  const lesClauses = clauses();
  const lesCitations = citations();
  const lesEtapes = soll();
  const lesTrains = trains();
  const lesMesures = mesures(lesTrains);
  const src = autresSources();

  //  GARDE DE COHERENCE. Un module de la table qui pointerait un chapitre
  //  inexistant au Soll est une faute de la table, pas un fait du monde : il
  //  se dit tout de suite. Le silence est ce qui a laisse passer les trois
  //  fautes precedentes.
  const chapitresDuSoll = new Set(lesEtapes.map((e) => e.chapitre));
  const faux = [];
  for (const [mod, chs] of Object.entries(CHAPITRES_DU_MODULE)) {
    for (const c of chs) if (!chapitresDuSoll.has(c)) faux.push(`${mod}->ch${c}`);
  }
  if (faux.length) process.stderr.write(`ATTENTION la table pointe des chapitres absents du Soll : ${faux.join(", ")}\n`);

  const sortie = lesClauses.map((c) => {
    const fichiers = [...(lesCitations.get(c.n) || [])].sort();
    const modules = [...new Set(fichiers.map(moduleDe))].sort();
    const domaines = [...new Set(modules.flatMap((m) => CHAPITRES_DU_MODULE[m] || []))].sort((a, b) => a - b);
    const nonAttribues = modules.filter((m) => MODULES_NON_ATTRIBUES.has(m));

    const candidates = [];
    for (const d of domaines) {
      for (const e of lesEtapes.filter((x) => x.chapitre === d)) {
        candidates.push({
          etape: e.id, chapitre: e.chapitre, titre: e.titre, scope: e.scope,
          acteurs: e.acteurs, instances_au_contrat: e.instances,
          domaine: d,
          mesure: lesMesures.get(e.id) || [],
        });
      }
    }

    const tronc = modules.filter((m) => TRONC_COMMUN.has(m));
    const lesDossiers = src.dossiers(c.n);
    const revendique = src.revier(c.n);

    let verdict, confiance, pourquoi;
    if (fichiers.length === 0 && lesDossiers.length === 0 && !revendique) {
      verdict = "AUCUNE_PREUVE_DU_TOUT";
      confiance = "FAIT MECANIQUE, CROISE SUR LES TROIS SOURCES EN PREMIERE MAIN";
      pourquoi = "ni citation au code, ni dossier de Revier qui la cite, ni revendication a ZUTEILUNG.json. C'est une vraie dette.";
    } else if (fichiers.length === 0 && lesDossiers.length) {
      verdict = "PREUVE_PAR_DOSSIER";
      confiance = "FAIT MECANIQUE";
      pourquoi = `aucune citation dans src, mais ${lesDossiers.length} dossier(s) de Revier la cite(nt) : ${lesDossiers.slice(0, 4).join(", ")}. Ce n'est PAS un trou.`;
    } else if (fichiers.length === 0 && revendique) {
      verdict = "PREUVE_HORS_DU_CODE";
      confiance = "FAIT MECANIQUE";
      pourquoi = "aucune citation dans src ni dossier, mais un Revier la revendique a ZUTEILUNG.json. Clause 491 : le travail qui vit hors de src n'a pas d'autre preuve possible — ce n'est pas un trou, mais ce n'est pas une preuve qu'on peut aller lire.";
    } else if (tronc.length && domaines.length === 0) {
      verdict = "NON_LOCALISABLE_TRONC_COMMUN";
      confiance = "FAIT MECANIQUE — ET L'INVERSE D'UN MANQUE";
      pourquoi = `citee dans le tronc commun (${tronc.join(", ")}), ou vivent presque tous les ecrans. Elle est donc exercee par BEAUCOUP de chapitres, pas par aucun : non localisable a un train. Ne pas distribuer comme un trou.`;
    } else if (domaines.length === 0 && nonAttribues.length && nonAttribues.length === modules.filter((m) => !TRONC_COMMUN.has(m)).length) {
      verdict = "MODULE_NON_ATTRIBUE";
      confiance = "FAIT MECANIQUE";
      pourquoi = `citee seulement dans ${nonAttribues.join(", ")}, que PERIMETRES-SIM5.md declare NON ATTRIBUE (« personne n'y touche sans que la coordination l'ait dit »). C'est de la machinerie hors scenario, pas un ecran du jeu : nommee, jamais a semer.`;
    } else if (domaines.length === 0) {
      verdict = "MODULE_HORS_TRAIN";
      confiance = "FAIT MECANIQUE";
      pourquoi = `citee dans ${modules.join(", ")}, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine.`;
    } else if (candidates.length === 0) {
      verdict = "AUCUNE_INSTANCE";
      confiance = "FAIT MECANIQUE";
      pourquoi = `domaine(s) ${domaines.join(", ")} sans aucune etape au Soll.`;
    } else {
      const mesurees = candidates.filter((x) => x.mesure.length > 0);
      verdict = mesurees.length ? "CANDIDATES_MESUREES" : "CANDIDATES_NON_MESUREES";
      confiance = "ENSEMBLE, PAS UNE INSTANCE UNIQUE — appariement par domaine";
      pourquoi = `${candidates.length} etape(s) du Soll portent le domaine de cette clause, ${mesurees.length} ont au moins une mesure. Laquelle JOUE la clause n'est pas une donnee : le Soll ne cite aucune clause.`;
    }

    return {
      n: c.n, titre: c.titre,
      source: { fichier: "docs/ANFORDERUNGEN-WORTLAUT.md", marque: `[→ (${c.n})` },
      citations_au_code: { nombre: fichiers.length, modules, fichiers: fichiers.slice(0, 12) },
      domaines, verdict, confiance, pourquoi,
      candidates,
    };
  });

  const compte = (v) => sortie.filter((x) => x.verdict === v).length;
  const resume = {
    schema: "sim5-couverture-wortlaut-v1",
    ecrit_le: new Date().toISOString(),
    ordre: "Wilfrid, 22.10.2026 14h15 — « tout le Wortlaut doit etre seme a l'ecran »",
    autorite_de_numerotation: "scripts/wortlaut-registre.mjs (defaut n°298 : le Wortlaut est le document de Wilfrid, lui seul le numerote)",
    clauses_du_registre: sortie.length,
    seuil_sous_points_ecartes: REGISTRE_AB,
    reserve_de_methode:
      "paket/02-SOLL-144-ETAPES.json ne contient AUCUNE reference de clause (zero « Wortlaut », zero « clause », zero « ANFORDERUNGEN » sur 1,5 Mo). Il n'existe donc aucune clef de jointure clause -> instance. Ce fichier ne nomme JAMAIS une instance unique comme jouant une clause : il rend un ENSEMBLE de candidates par domaine, et ne prononce un manque que sur un fait mecanique.",
    comptes: {
      aucune_preuve_du_tout: compte("AUCUNE_PREUVE_DU_TOUT"),
      module_hors_train: compte("MODULE_HORS_TRAIN"),
      module_non_attribue: compte("MODULE_NON_ATTRIBUE"),
      aucune_instance: compte("AUCUNE_INSTANCE"),
      preuve_par_dossier: compte("PREUVE_PAR_DOSSIER"),
      preuve_hors_du_code: compte("PREUVE_HORS_DU_CODE"),
      non_localisable_tronc_commun: compte("NON_LOCALISABLE_TRONC_COMMUN"),
      candidates_mesurees: compte("CANDIDATES_MESUREES"),
      candidates_non_mesurees: compte("CANDIDATES_NON_MESUREES"),
    },
    //  LA CONCORDANCE, MESUREE A CHAQUE PASSAGE ET NON AFFIRMEE. `kompiliere`
    //  est la couverture que la maison calcule elle-meme ; si l'un de ces
    //  accords tombe a `false`, c'est ce programme qui a recommence a se
    //  fabriquer ses propres yeux, et il faut le lire avant de lire le depot.
    concordance_avec_la_maison: src.maison
      ? {
        lecteur: "kompiliere({ schreiben: false }) de scripts/v10/loi/wortlaut-abdeckung.mjs",
        maison_sans_preuve: src.maison.sans_preuve,
        ici_aucune_preuve_du_tout: compte("AUCUNE_PREUVE_DU_TOUT"),
        accord_sans_preuve: src.maison.sans_preuve === compte("AUCUNE_PREUVE_DU_TOUT"),
        maison_par_revier_seule: src.maison.par_revier_seule,
        ici_preuve_hors_du_code: compte("PREUVE_HORS_DU_CODE"),
        accord_par_revier: src.maison.par_revier_seule === compte("PREUVE_HORS_DU_CODE"),
        //  L'ecart d'entrees n'est PAS un desaccord : ce programme ecarte les
        //  sous-points sous le seuil REGISTRE_AB, la maison les compte tous.
        ecart_entrees_explique_par_le_seuil: REGISTRE_AB,
        maison_entrees: src.maison.eintraege,
        ici_clauses_du_registre: sortie.length,
        maison_modules_sans_loi: src.maison.modules_sans_loi,
      }
      : { lecteur: "indisponible", note: "kompiliere n'a pas rendu : la concordance n'est PAS prouvee ce passage-ci, et aucun nombre d'ici ne doit etre presente comme concordant" },
    les_trois_sources_lues_en_premiere_main:
      `① citations au code : git grep sur src, vocabulaire « Wortlaut n » et « clause n ». ② revendication de Revier : docs/AUTOPILOT/V10/ZUTEILUNG.json#wortlaut, ${src.compte_revier} entrees — lue a la SOURCE, pas dans un markdown genere qui peut etre en retard sur elle. ③ dossiers de Reviere : docs/AUTOPILOT/V10/DOSSIERS/*.md, ${src.compte_dossiers} numeros cites, par zitateInDossiers() du lecteur de la maison (jamais recopie : deux lecteurs, une seule verite).`,
    les_trois_fautes_de_ce_programme: [
      {
        quand: "avant la premiere publication — attrapee a temps",
        quoi: "215 clauses classees « domaine non rattache » avec la phrase « l'ecran SIM5 ne l'exerce par aucun chapitre », et 173 « sans citation au code » presentees comme un trou.",
        pourquoi_c_etait_faux: "le tronc commun (legacy/lib/components) est exerce par BEAUCOUP de chapitres, pas par aucun ; et la maison compte TROIS sources de preuve la ou ce grep n'en lisait qu'une — elle ne trouve que 3 clauses sans aucune preuve.",
        etat: "CORRIGE avant publication",
      },
      {
        quand: "APRES la premiere publication, et APRES distribution a sept trains",
        quoi: "43 clauses classees AUCUNE_INSTANCE. Il n'en reste ZERO apres correction : les 43 etaient un defaut de ce programme, pas des trous.",
        pourquoi_c_etait_faux: "le rattachement etape -> domaine lisait le NUMERO dans le nom de la branche de train (sim5/kap-14-material -> 14). Trois branches n'en portent pas — kap-ln, kap-lohn, kap-ma — donc aucune etape ne s'est rattachee aux domaines ln, lohn et ma. La clause 161 l'a revelee : classee sans instance alors que HUIT fichiers la citent, dont un banc qui porte son nom.",
        etat: "CORRIGE — le rattachement se lit dans les TITRES DE CHAPITRE du Soll (table CHAPITRES_DU_MODULE, ecrite en clair dans la source)",
        consequence_a_relayer: "la liste des trous passe de 67 a 24 clauses (3 sans aucune preuve + 21 module hors train). Les 43 distribuees aux sept trains sont a RAPPELER : les envoyer semerait des ecrans deja couverts.",
      },
      {
        quand: "au troisieme passage, en repondant a la question (1) du coordinateur",
        quoi: "ONZE clauses du bloc 192-217 declarees sans AUCUNE preuve (14 au lieu de 3). Elles sont citees.",
        pourquoi_c_etait_faux: "ce programme avait son PROPRE git grep, faux deux fois en sens contraires : sensible a la CASSE, donc aveugle a « WORTLAUT 517 » en capitales — la forme la plus repandue du depot — et acceptant le TIRET, donc comptant « wortlaut-474 », un nom de fichier de banc, comme une preuve. C'est mot pour mot la lecon H5 du 08.10.2026, ecrite DEUX PARAGRAPHES AU-DESSUS du code que je n'avais pas reutilise.",
        etat: "CORRIGE — plus aucun lecteur a moi : zitateImCode et zitateInDossiers sont ceux de la maison, ZUTEILUNG.json est lu a sa source. Les deux nombres de reference concordaient alors exactement avec la couverture calculee de la maison (3 sans aucune preuve, 133 par revendication de Revier) — mais ce constat etait ECRIT EN DUR ici, donc perissable. Il est remplace par une mesure : voir `concordance_avec_la_maison` ci-dessus, que kompiliere({ schreiben: false }) recalcule a chaque passage. Un nombre fige se perime ; une mesure, non.",
        consequence_a_relayer: "la liste des trous passe de 24 a 26 clauses : les faux positifs du tiret disparus, deux clauses de plus se revelent sans citation reelle. 3 sans aucune preuve + 23 module hors train.",
        la_lecon: "les trois fautes sont la MEME faute : avoir re-derive ce que la maison avait deja, au lieu d'importer son lecteur. Un audit qui se fabrique ses propres yeux mesure ses yeux.",
      },
    ],
    trains_lus: lesTrains.map((t) => t.branche),
    chapitres_du_module: CHAPITRES_DU_MODULE,
    modules_non_attribues: [...MODULES_NON_ATTRIBUES],
  };

  writeFileSync(join(RUN, "COUVERTURE-WORTLAUT.json"), JSON.stringify({ resume, clauses: sortie }, null, 1) + "\n");
  writeFileSync(join(RUN, "COUVERTURE-WORTLAUT.md"), markdown(resume, sortie));
  process.stdout.write(`COUVERTURE_WORTLAUT=OK clauses=${sortie.length} ` + JSON.stringify(resume.comptes) + "\n");
}

function markdown(resume, sortie) {
  const l = [];
  l.push("# SIM5 · COUVERTURE DU WORTLAUT PAR L'ECRAN");
  l.push("");
  l.push("> **Ce fichier est un CALCUL, pas un registre tenu a la main.** Source :");
  l.push("> `scripts/sim5/couverture-wortlaut.mjs`. Ne pas l'editer : relancer l'outil.");
  l.push("");
  l.push(`Ordre : ${resume.ordre}`);
  l.push("");
  l.push(`Ecrit le ${resume.ecrit_le}. **${resume.clauses_du_registre} clauses** du registre`);
  l.push(`(numerotation : ${resume.autorite_de_numerotation} ; les sous-points sous ${resume.seuil_sous_points_ecartes} sont ecartes par la regle du registre lui-meme).`);
  l.push("");
  l.push("## ⚠ La reserve de methode, a lire avant tout chiffre");
  l.push("");
  l.push(resume.reserve_de_methode);
  l.push("");
  l.push("Et la lecon que la maison a deja payee : le 01.10, le compilateur du Wortlaut a");
  l.push("declare QUATORZE entrees « sans preuve » parce qu'il ne lisait qu'un des deux mots");
  l.push("de la maison. Ici, un faux « personne ne joue cette clause » enverrait un train");
  l.push("semer un ecran deja couvert. Le faux negatif coute donc plus cher que le trou");
  l.push("manque, et aucun manque n'est prononce sur un echec d'appariement lexical.");
  l.push("");
  l.push("## Le compte");
  l.push("");
  l.push("| verdict | clauses | ce que ca veut dire |");
  l.push("|---|---|---|");
  l.push(`| AUCUNE_PREUVE_DU_TOUT | ${resume.comptes.aucune_preuve_du_tout} | **la vraie dette** : aucune citation au code, et la couverture calculee ne lui trouve ni Revier ni dossier |`);
  l.push(`| MODULE_HORS_TRAIN | ${resume.comptes.module_hors_train} | citee dans un module reel qu'aucun chapitre du Soll n'exerce — **fait mecanique** |`);
  l.push(`| MODULE_NON_ATTRIBUE | ${resume.comptes.module_non_attribue} | citee seulement dans demo/diagnose/gemeinsam/pwa/tutorial — hors scenario par decision — **pas un trou** |`);
  l.push(`| AUCUNE_INSTANCE | ${resume.comptes.aucune_instance} | son domaine n'a aucune etape au Soll — **fait mecanique** |`);
  l.push(`| PREUVE_PAR_DOSSIER | ${resume.comptes.preuve_par_dossier} | pas de citation dans src, mais un dossier de Revier la cite — **pas un trou** |`);
  l.push(`| PREUVE_HORS_DU_CODE | ${resume.comptes.preuve_hors_du_code} | prouvee par une revendication de Revier (clause 491) — **pas un trou** |`);
  l.push(`| NON_LOCALISABLE_TRONC_COMMUN | ${resume.comptes.non_localisable_tronc_commun} | citee dans legacy/lib/components : exercee par BEAUCOUP de chapitres — **l'inverse d'un manque** |`);
  l.push(`| CANDIDATES_MESUREES | ${resume.comptes.candidates_mesurees} | des etapes de son domaine ont ete mesurees a l'ecran |`);
  l.push(`| CANDIDATES_NON_MESUREES | ${resume.comptes.candidates_non_mesurees} | son domaine a des etapes, aucune mesuree a ce jour |`);
  l.push("");
  l.push("Les trois sources, lues en premiere main : " + resume.les_trois_sources_lues_en_premiere_main);
  l.push("");
  l.push("Trains de mesure lus : " + resume.trains_lus.join(", ") + ".");
  l.push("");
  l.push("> **⚠ LES TROIS FAUTES DE CE PROGRAMME, ecrites ici pour qu'elles ne reviennent pas.**");
  for (const f of resume.les_trois_fautes_de_ce_programme) {
    l.push(">");
    l.push(`> **${f.quand}.** ${f.quoi} *Pourquoi c'etait faux :* ${f.pourquoi_c_etait_faux} **${f.etat}.**`);
    if (f.consequence_a_relayer) l.push(`> **A RELAYER :** ${f.consequence_a_relayer}`);
  }
  l.push("");
  l.push("## Les clauses qu'AUCUN ecran SIM5 n'atteint — la sortie qui compte");
  l.push("");
  l.push("Les trois verdicts ci-dessous sont des faits mecaniques croises sur les trois");
  l.push("sources de preuve, pas des appariements lexicaux. C'est la SEULE liste a");
  l.push("distribuer aux trains. Les trois autres verdicts ne sont PAS des trous.");
  l.push("");
  for (const v of ["AUCUNE_PREUVE_DU_TOUT", "MODULE_HORS_TRAIN", "AUCUNE_INSTANCE"]) {
    const lot = sortie.filter((x) => x.verdict === v);
    if (!lot.length) continue;
    l.push(`### ${v} — ${lot.length} clauses`);
    l.push("");
    l.push("| n | clause | modules cites | pourquoi |");
    l.push("|---|---|---|---|");
    for (const c of lot) {
      l.push(`| ${c.n} | ${c.titre.replace(/\|/g, "/").slice(0, 110)} | ${c.citations_au_code.modules.join(", ") || "—"} | ${c.pourquoi.replace(/\|/g, "/")} |`);
    }
    l.push("");
  }
  l.push("## Clause par clause");
  l.push("");
  l.push("| n | clause | verdict | domaines | etapes candidates | mesures |");
  l.push("|---|---|---|---|---|---|");
  for (const c of sortie) {
    const et = c.candidates.map((x) => x.etape).slice(0, 8).join(" ") + (c.candidates.length > 8 ? ` +${c.candidates.length - 8}` : "");
    const me = c.candidates.flatMap((x) => x.mesure.map((m) => `${m.instance}:${m.statut}`)).slice(0, 5).join(" ");
    l.push(`| ${c.n} | ${c.titre.replace(/\|/g, "/").slice(0, 90)} | ${c.verdict} | ${c.domaines.join(", ") || "—"} | ${et || "—"} | ${me || "—"} |`);
  }
  l.push("");
  return l.join("\n");
}

main();
