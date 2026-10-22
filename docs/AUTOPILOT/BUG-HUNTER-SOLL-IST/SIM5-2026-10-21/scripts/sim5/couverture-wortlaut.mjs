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
function citations() {
  const par = new Map();
  let sortie = "";
  try {
    sortie = execFileSync(
      "git",
      ["grep", "-nIE", "(Wortlaut|clause)[ -]+[0-9]{1,3}", "--", "src"],
      { cwd: REPO, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
    );
  } catch (e) {
    if (e.status !== 1) throw e; // 1 = aucune correspondance, pas une panne
  }
  for (const ligne of sortie.split("\n")) {
    if (!ligne) continue;
    const sep = ligne.indexOf(":");
    const fichier = ligne.slice(0, sep);
    const reste = ligne.slice(sep + 1);
    for (const mm of reste.matchAll(/(?:Wortlaut|clause)[ -]+(\d{1,3})/g)) {
      const n = Number(mm[1]);
      if (n < REGISTRE_AB) continue;
      if (!par.has(n)) par.set(n, new Set());
      par.get(n).add(fichier);
    }
  }
  return par;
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
const DOMAINE_DE_MODULE = {
  material: "material", kraftstoff: "kraftstoff", fuhrpark: "fuhrpark",
  unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  ln: "ln", lohn: "lohn", qm: "qm",
  einsatzsteuerung: "planung", bestaetigung: "planung", durchfuehrung: "planung",
  zeitbefund: "lohn", abwesenheit: "lohn", abschluss: "lohn",
};

//  LE TRONC COMMUN — et pourquoi il ne doit JAMAIS compter comme un trou.
//  Premiere version de ce programme : 215 clauses classees « domaine non
//  rattache », avec la phrase « l'ecran SIM5 ne l'exerce par aucun chapitre ».
//  C'etait un CONTRESENS, attrape avant publication. Ces modules sont le tronc
//  ou vivent presque tous les ecrans — `src/legacy/App.jsx` fait 22 000 lignes
//  et porte la coque de tous les profils. Une clause citee la est exercee par
//  BEAUCOUP de chapitres, pas par aucun : elle n'est pas localisable a UN
//  train, ce qui est l'inverse d'un manque. Les envoyer aux trains comme des
//  trous, c'est faire semer des ecrans deja couverts.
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
const CHAPITRES_DU_DOMAINE = {
  planung: [6],            // « Nous construisons A B et C dans le planning »
  ma: [7, 8, 9, 10],       // reponses aux missions, conge, maladie, demandes et Check-in
  fuhrpark: [11],          // « Fuhrpark prepare puis reprend les vehicules »
  unterkunft: [12],        // « Unterkunft organise les sejours »
  fahrgemeinschaft: [13],  // « Fahrgemeinschaft organise puis adapte les trajets »
  material: [14],          // « Materialwirtschaft equipe les chantiers »
  kraftstoff: [15],        // « Kraftstoff traite une demande jusqu'au justificatif »
  lohn: [16, 26, 28],      // heures saisies, la paie, la cloture de semaine et de mois
  ln: [17, 18, 19],        // le LN signe, le papier et la correction, les factures
  qm: [21, 22],            // checklist et controle chantier, l'ecart QM et sa mesure
};

// ------------------------------------------------------------
//  ⑦ LES DEUX AUTRES SOURCES DE PREUVE, lues dans la couverture DEJA CALCULEE
//  (docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, produite par
//  scripts/v10/loi/wortlaut-abdeckung.mjs). Elle compte TROIS sources : les
//  citations au code, la revendication de Revier (ZUTEILUNG.json) et les
//  dossiers de Reviere. Ce programme ne lit mecaniquement que la premiere.
//  Ne pas croiser les deux autres ferait annoncer 173 clauses « sans preuve »
//  la ou la maison n'en compte que 3 — l'erreur exacte du 01.10, refaite.
// ------------------------------------------------------------
function abdeckungExistante() {
  const vide = { sansPreuve: new Set(), revierSeul: new Set(), compile: null, absente: true };
  const p = "docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md";
  if (!existsSync(join(REPO, p))) return vide;
  const txt = lire(p);
  const section = (titre) => {
    const i = txt.indexOf(titre);
    if (i < 0) return "";
    const j = txt.indexOf("\n## ", i + titre.length);
    return txt.slice(i, j < 0 ? undefined : j);
  };
  const nums = (s, motif) => new Set([...s.matchAll(motif)].map((m) => Number(m[1])).filter((n) => n >= REGISTRE_AB));
  const compile = (txt.match(/Compile le ([0-9T:\-\. ]+)/) || [])[1] || null;
  return {
    sansPreuve: nums(section("## Les regles sans preuve"), /^(\d{2,3}) : /gm),
    revierSeul: nums(section("## Les regles prouvees SEULEMENT par une revendication de Revier"), /^(\d{2,3}) · /gm),
    compile,
    absente: false,
  };
}

function main() {
  const lesClauses = clauses();
  const lesCitations = citations();
  const lesEtapes = soll();
  const lesTrains = trains();
  const lesMesures = mesures(lesTrains);
  const abd = abdeckungExistante();

  //  Le rattachement se fait par CHAPITRES_DU_DOMAINE (titres du Soll), jamais
  //  par le numero du nom de branche : trois trains n'en ont pas (defaut du 22.10).
  const etapesParDomaine = new Map();
  for (const d of Object.keys(CHAPITRES_DU_DOMAINE)) {
    const chs = CHAPITRES_DU_DOMAINE[d];
    etapesParDomaine.set(d, lesEtapes.filter((e) => chs.includes(e.chapitre)));
  }
  const domainesSansEtape = [...etapesParDomaine.entries()].filter(([, v]) => !v.length).map(([k]) => k);
  if (domainesSansEtape.length) {
    process.stderr.write(`ATTENTION domaine(s) sans aucune etape au Soll : ${domainesSansEtape.join(", ")}\n`);
  }

  const sortie = lesClauses.map((c) => {
    const fichiers = [...(lesCitations.get(c.n) || [])].sort();
    const modules = [...new Set(fichiers.map(moduleDe))].sort();
    const domaines = [...new Set(modules.map((m) => DOMAINE_DE_MODULE[m]).filter(Boolean))];

    const candidates = [];
    for (const d of domaines) {
      for (const e of etapesParDomaine.get(d) || []) {
        candidates.push({
          etape: e.id, chapitre: e.chapitre, titre: e.titre, scope: e.scope,
          acteurs: e.acteurs, instances_au_contrat: e.instances,
          domaine: d,
          mesure: lesMesures.get(e.id) || [],
        });
      }
    }

    const tronc = modules.filter((m) => TRONC_COMMUN.has(m));
    const preuveAilleurs = abd.revierSeul.has(c.n);
    const sansAucunePreuve = abd.sansPreuve.has(c.n);

    let verdict, confiance, pourquoi;
    if (fichiers.length === 0 && sansAucunePreuve) {
      verdict = "AUCUNE_PREUVE_DU_TOUT";
      confiance = "FAIT MECANIQUE, CROISE SUR LES TROIS SOURCES";
      pourquoi = "aucune citation au code, et la couverture calculee de la maison la compte elle aussi sans AUCUNE preuve (ni Revier, ni dossier). C'est une vraie dette.";
    } else if (fichiers.length === 0 && preuveAilleurs) {
      verdict = "PREUVE_HORS_DU_CODE";
      confiance = "FAIT MECANIQUE";
      pourquoi = "aucune citation dans src, mais la couverture calculee la rattache a une revendication de Revier. Clause 491 : le travail hors de src n'a pas d'autre preuve possible — ce n'est PAS un trou.";
    } else if (fichiers.length === 0) {
      verdict = "SANS_CITATION_AU_CODE";
      confiance = "UNE SEULE DES TROIS SOURCES LUE — a ne pas lire comme un trou";
      pourquoi = "aucune citation « Wortlaut n » ni « clause n » dans src. Ce programme ne lit que cette source : la couverture calculee de la maison lui trouve peut-etre un dossier de Revier. A verifier avant d'en faire un geste.";
    } else if (tronc.length && domaines.length === 0) {
      verdict = "NON_LOCALISABLE_TRONC_COMMUN";
      confiance = "FAIT MECANIQUE — ET L'INVERSE D'UN MANQUE";
      pourquoi = `citee dans le tronc commun (${tronc.join(", ")}), ou vivent presque tous les ecrans. Elle est donc exercee par BEAUCOUP de chapitres, pas par aucun : non localisable a un train. Ne pas distribuer comme un trou.`;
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
      aucune_instance: compte("AUCUNE_INSTANCE"),
      sans_citation_au_code: compte("SANS_CITATION_AU_CODE"),
      preuve_hors_du_code: compte("PREUVE_HORS_DU_CODE"),
      non_localisable_tronc_commun: compte("NON_LOCALISABLE_TRONC_COMMUN"),
      candidates_mesurees: compte("CANDIDATES_MESUREES"),
      candidates_non_mesurees: compte("CANDIDATES_NON_MESUREES"),
    },
    couverture_calculee_croisee: abd.absente
      ? "ABSENTE de cette branche — le croisement des trois sources n'a pas pu etre fait"
      : `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, compilee le ${abd.compile} : ${abd.sansPreuve.size} clause(s) sans AUCUNE preuve, ${abd.revierSeul.size} prouvees seulement par une revendication de Revier`,
    les_deux_fautes_de_ce_programme: [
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
        etat: "CORRIGE — le rattachement se lit desormais dans les TITRES DE CHAPITRE du Soll (table CHAPITRES_DU_DOMAINE, ecrite en clair dans la source)",
        consequence_a_relayer: "la liste des trous passe de 67 a 24 clauses (3 sans aucune preuve + 21 module hors train). Les 43 distribuees aux sept trains sont a RAPPELER : les envoyer semerait des ecrans deja couverts.",
      },
    ],
    trains_lus: lesTrains.map((t) => t.branche),
    modules_rattaches_a_un_domaine: DOMAINE_DE_MODULE,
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
  l.push(`| MODULE_HORS_TRAIN | ${resume.comptes.module_hors_train} | citee dans un module reel qu'aucun train SIM5 ne porte — **fait mecanique** |`);
  l.push(`| AUCUNE_INSTANCE | ${resume.comptes.aucune_instance} | son domaine n'a aucune etape au Soll — **fait mecanique** |`);
  l.push(`| SANS_CITATION_AU_CODE | ${resume.comptes.sans_citation_au_code} | pas de citation dans src, mais UNE SEULE des trois sources lue ici — **a verifier, pas un trou** |`);
  l.push(`| PREUVE_HORS_DU_CODE | ${resume.comptes.preuve_hors_du_code} | prouvee par une revendication de Revier (clause 491) — **pas un trou** |`);
  l.push(`| NON_LOCALISABLE_TRONC_COMMUN | ${resume.comptes.non_localisable_tronc_commun} | citee dans legacy/lib/components : exercee par BEAUCOUP de chapitres — **l'inverse d'un manque** |`);
  l.push(`| CANDIDATES_MESUREES | ${resume.comptes.candidates_mesurees} | des etapes de son domaine ont ete mesurees a l'ecran |`);
  l.push(`| CANDIDATES_NON_MESUREES | ${resume.comptes.candidates_non_mesurees} | son domaine a des etapes, aucune mesuree a ce jour |`);
  l.push("");
  l.push("Croisement : " + resume.couverture_calculee_croisee + ".");
  l.push("");
  l.push("Trains de mesure lus : " + resume.trains_lus.join(", ") + ".");
  l.push("");
  l.push("> **⚠ LES DEUX FAUTES DE CE PROGRAMME, ecrites ici pour qu'elles ne reviennent pas.**");
  for (const f of resume.les_deux_fautes_de_ce_programme) {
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
