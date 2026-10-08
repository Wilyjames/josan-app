// ============================================================
//  VT2609 · LAUF 3 · LE PUPITRE DU J0 (mercredi 25.11.2026 à l'horloge de test).
//
//  08.10.2026. Ce pupitre pose la veille du premier jour, « prêt à jouer, rien
//  joué » (KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §9, Phase 0,
//  points 2, 6 et 7). Il ne refait AUCUN semis de monde (§2 bis : « aucun
//  nouveau monde n'entre »), il complète par fusion ce qui existe déjà, puis
//  corrige à l'écran deux TÜV et sept Leistungszeitraum/Preise que la fusion
//  ne touche jamais (un scalaire sur un objet déjà semé ne se remplace pas par
//  fusion), puis clôt octobre, puis prend une photo de lecture seule du sol.
//
//  PAR DÉFAUT CE PUPITRE N'ÉCRIT RIEN. Il IMPRIME le plan : chaque étape, sa
//  commande exacte, ce qu'elle écrirait, et reste en attente de verdict
//  (`retour: null`). `--anwenden` seul ne suffit pas : la cible doit être
//  nommée EXPLICITEMENT par `--staging`, toute autre valeur (ou son absence)
//  fait REFUSER l'exécution avant la moindre étape — jamais de défaut vers la
//  production ([[deploiement-toujours-moi]], et la leçon du 08.10 où
//  `rollen-konten.mjs --help` a créé cinq comptes en production : un outil
//  d'écriture ne se lance jamais « pour voir »).
//
//  Les étapes d'ÉCRAN (B, C, D) attendent, avant d'être jouées : (1) qu'AUCUN
//  fichier `suite-*.start` de la coordination ne traîne sans son `.exit`
//  (scratchpad de coordination — une suite de bancs est peut-être en vol) ;
//  (2) que la mémoire libre dépasse 500 Mo, mesurée TROIS FOIS, espacées,
//  avant de risquer un navigateur ([[tout-en-fonction-de-la-ram]]). Un rouge
//  (FAIL) arrête la suite des étapes : aucune étape après un FAIL n'est jouée,
//  et le pupitre écrit ce qu'il a fait jusque-là.
//
//  Usage :
//    node scripts/v10/kampagne/j0.mjs                       (plan, RIEN n'est joué)
//    node scripts/v10/kampagne/j0.mjs --anwenden --staging  (joue, s'arrête au premier rouge)
//
//  Écrit (seulement sous --anwenden) : docs/AUTOPILOT/VT2609/J0-LAUF3.json
//  (une ligne par étape : id, commande, cible, statut, détail, horodatage).
// ============================================================
import { existsSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync, execFile } from "node:child_process";
import { freemem } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
export const REPO = join(ici, "..", "..", "..");
export const DOSSIER_VT2609 = join(REPO, "docs", "AUTOPILOT", "VT2609");
export const SCRATCHPAD_COORDINATION = process.env.JOSAN_V10_SCRATCHPAD_COORDINATION
  || "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad";

// ------------------------------------------------------------
//  1. LE PLAN — données pures, banc-ables sans navigateur ni base.
// ------------------------------------------------------------
// Chaque étape : { id, titre, commande (tableau argv), ecrit (ce que
// l'étape écrit, pour le lecteur du plan), ecran (true si elle a besoin
// d'un navigateur et donc des gardes mémoire/coordination avant de jouer) }.
export function construirePlan({ repo = REPO } = {}) {
  const schirm = join(repo, "scripts", "v10", "schirm", "schirm.mjs");
  const url = "https://josan-app-staging.josan-cockpit.workers.dev";
  return [
    {
      id: "a-semis-welt",
      titre: "Verser le complément WELT-LAUF3-ERGAENZUNG.json par fusion (Kunden, Lohnkonditionen, Unterkunft)",
      commande: ["node", join(repo, "scripts", "v10", "balayage", "semis-staging.mjs"), "--welt", "docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json", "--anwenden"],
      planCommande: ["node", join(repo, "scripts", "v10", "balayage", "semis-staging.mjs"), "--welt", "docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json"],
      ecrit: "app_state (staging) : app:stammdaten, state:lohnkonditionen, state:unterkunft_vertraege, state:unterkunft_zuordnungen — fusion, sauvegarde automatique sous backup:semis-staging:*",
      ecran: false,
    },
    {
      id: "b-ecran-tuev",
      titre: "Corriger à l'écran les TÜV de vt2609-fz-04 (→ 03.12.2026) et vt2609-fz-07 (→ 07.12.2026), profil Fuhrpark",
      commande: ["node", schirm, "--url", url, "--profil", "C:\\Users\\wilfr\\JosanV10\\profil-vt2609-fuhrpark", "--filtre", "rz-l3-j0-tuev"],
      ecrit: "state:fuhrpark (staging), champ tuevBis de deux fiches, par l'écran Fuhrpark — refuse d'écrire si la date est déjà la bonne",
      ecran: true,
    },
    {
      id: "c-ecran-projekte",
      titre: "Compléter à l'écran le Leistungszeitraum et le prix des sept Projekte VT2609, profil Projektmanager",
      commande: ["node", schirm, "--url", url, "--profil", "C:\\Users\\wilfr\\JosanV10\\profil-vt2609-projektmanager", "--filtre", "rz-l3-j0-projekte"],
      ecrit: "state:projekte (staging), zeitraum.von/bis et preise de sept fiches, par l'écran Projekte",
      ecran: true,
    },
    {
      id: "d-ecran-oktober",
      titre: "Clore octobre 2026 (Lohn-Monat et Büro-Monat), profil Lohn",
      commande: ["node", schirm, "--url", url, "--profil", "C:\\Users\\wilfr\\JosanV10\\profil-vt2609-lohn", "--filtre", "rz-l3-j0-oktober"],
      ecrit: "state:monatsabschluss / state:bueroabschluss (staging), par l'écran Lohn — refuse de rejouer si déjà clos",
      ecran: true,
    },
    {
      id: "e-diagnose-d0",
      titre: "Diagnose D0 en lecture seule : semaines 12.10 et 19.10 du staging",
      commande: ["node", join(repo, "scripts", "v10", "kampagne", "diagnose-d0.mjs")],
      ecrit: "docs/AUTOPILOT/VT2609/DIAGNOSE-D0.json (lecture seule, aucune écriture sur app_state)",
      ecran: false,
    },
  ];
}

// ------------------------------------------------------------
//  2. LA CIBLE — refus sans --staging explicite, jamais de défaut.
// ------------------------------------------------------------
export function cibleDemandee(argv) {
  const aStaging = argv.includes("--staging");
  const autresMots = ["--production", "--prod", "--miroir"];
  const aAutre = autresMots.some((m) => argv.includes(m));
  if (aAutre) return { ok: false, grund: `cible refusée : ${autresMots.find((m) => argv.includes(m))} — ce pupitre ne joue que sur --staging` };
  if (!aStaging) return { ok: false, grund: "--staging absent : ce pupitre exige la cible explicite, jamais un défaut" };
  return { ok: true, cible: "staging" };
}

// ------------------------------------------------------------
//  3. LES GARDES AVANT UNE ÉTAPE D'ÉCRAN — pures sur les entrées données,
//     pour que le banc les prouve sans fichiers ni horloge réels.
// ------------------------------------------------------------
/** Aucun fichier `suite-*.start` de la liste donnée ne doit être sans son `.exit`. */
export function coordinationLibre(nomsFichiers) {
  const starts = nomsFichiers.filter((n) => /^suite-.*\.start$/.test(n));
  const exits = new Set(nomsFichiers.filter((n) => /^suite-.*\.exit$/.test(n)).map((n) => n.replace(/\.exit$/, ".start")));
  const enVol = starts.filter((s) => !exits.has(s));
  return { libre: enVol.length === 0, enVol };
}

/** Les trois lectures de mémoire libre (en octets) dépassent-elles toutes 500 Mo ? */
export function memoireSuffisante(lecturesOctets, seuilMo = 500) {
  const seuil = seuilMo * 1024 * 1024;
  return lecturesOctets.length >= 3 && lecturesOctets.every((o) => o > seuil);
}

async function attendreCoordinationEtMemoire({ dossierScratchpad = SCRATCHPAD_COORDINATION, pauseMs = 25_000 } = {}) {
  for (;;) {
    let fichiers = [];
    try { fichiers = existsSync(dossierScratchpad) ? readdirSync(dossierScratchpad) : []; } catch { fichiers = []; }
    const coord = coordinationLibre(fichiers);
    if (!coord.libre) { await new Promise((r) => setTimeout(r, pauseMs)); continue; }
    const lectures = [];
    for (let i = 0; i < 3; i += 1) {
      lectures.push(freemem());
      if (i < 2) await new Promise((r) => setTimeout(r, pauseMs));
    }
    if (memoireSuffisante(lectures)) return { ok: true, lectures };
    // mémoire insuffisante : on recommence la boucle entière (coordination
    // ET mémoire), jamais seulement la mémoire — une suite a pu démarrer
    // entre-temps.
  }
}

// ------------------------------------------------------------
//  4. L'EXÉCUTEUR — impur, non appelé par le banc.
// ------------------------------------------------------------
function executer(etape) {
  const cmd = etape.commande;
  try {
    const sortie = execFileSync(cmd[0], cmd.slice(1), { cwd: REPO, encoding: "utf8", timeout: 20 * 60_000 });
    return { statut: "PASS", detail: sortie.slice(-4000) };
  } catch (e) {
    const sortie = (e && (e.stdout || e.stderr) || String(e && e.message || e));
    return { statut: "FAIL", detail: String(sortie).slice(-4000) };
  }
}

async function jouer({ anwenden, cible }) {
  const plan = construirePlan();
  const resultats = [];
  for (const etape of plan) {
    const ligne = { id: etape.id, titre: etape.titre, commande: etape.commande.join(" "), ecrit: etape.ecrit, debut: new Date().toISOString() };
    if (!anwenden) { resultats.push({ ...ligne, statut: "PLAN", detail: null }); continue; }
    if (etape.ecran) {
      process.stderr.write(`[j0] attente coordination + mémoire avant « ${etape.id} »…\n`);
      await attendreCoordinationEtMemoire();
    }
    process.stderr.write(`[j0] étape « ${etape.id} » — ${etape.titre}\n`);
    const r = executer(etape);
    resultats.push({ ...ligne, fin: new Date().toISOString(), statut: r.statut, detail: r.detail });
    if (r.statut === "FAIL") {
      process.stderr.write(`[j0] ROUGE à « ${etape.id} » — arrêt, aucune étape suivante n'est jouée.\n`);
      break;
    }
  }
  return resultats;
}

// ------------------------------------------------------------
//  5. CLI
// ------------------------------------------------------------
async function main() {
  const argv = process.argv.slice(2);
  const anwenden = argv.includes("--anwenden");
  const plan = construirePlan();

  if (!anwenden) {
    console.log(JSON.stringify({
      _: "VT2609 LAUF 3 · J0 — PLAN SEUL, RIEN N'EST JOUÉ. --anwenden --staging pour exécuter.",
      cibleParDefaut: "aucune : --staging est obligatoire sous --anwenden",
      etapes: plan.map((e) => ({ id: e.id, titre: e.titre, commande: (e.planCommande || e.commande).join(" "), ecrit: e.ecrit, ecran: e.ecran })),
    }, null, 1));
    return;
  }

  const cible = cibleDemandee(argv);
  if (!cible.ok) {
    console.error(`[j0] REFUS : ${cible.grund}`);
    process.exitCode = 1;
    return;
  }

  const resultats = await jouer({ anwenden: true, cible: cible.cible });
  mkdirSync(DOSSIER_VT2609, { recursive: true });
  const sortie = join(DOSSIER_VT2609, "J0-LAUF3.json");
  writeFileSync(sortie, JSON.stringify({
    _: "VT2609 LAUF 3 · J0 — résultat du pupitre, une ligne par étape",
    erzeugt: new Date().toISOString(),
    cible: cible.cible,
    etapes: resultats,
  }, null, 1) + "\n");
  console.log(`[j0] écrit ${sortie}`);
  const rouge = resultats.find((r) => r.statut === "FAIL");
  if (rouge) process.exitCode = 1;
}

const estAppelDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (estAppelDirect) {
  main().catch((e) => { console.error(e); process.exitCode = 1; });
}
