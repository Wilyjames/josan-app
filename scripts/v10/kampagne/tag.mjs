// ============================================================
//  VT2609 · L'ORCHESTRATEUR DE JOURNÉE (11.09.2026, temps compressé).
//
//  Joue un jour du Drehbuch par les voies, dans l'ordre des dépendances
//  (KAMPAGNE.md §4) :
//    A. l'Einsatzleitung pose les Schichten du jour ;
//    B. les Mitarbeiter, un compte après l'autre : journées du matin
//       (Bestätigung, Check-in, Anträge, Vorschüsse), Anfragen Kraftstoff ;
//    C. en parallèle, un processus par profil : gf, lohn, verwaltung,
//       material, kraftstoff, fuhrpark, statistiker, lnb ;
//    B1-soir, après C : Tankbelege, Rückgaben, Abweichung melden ;
//    B3, après le soir (concept §8 point 5) : l'Einsatzleitung constate les
//       Durchführungen à l'heure de fin — jamais avant le soir de l'homme.
//  Chaque voie est un `spielen.mjs --tag <jour> --profil <profil>` ; les
//  gestes « frei » sont inscrits FREI au registre pour l'agent de la voie.
//
//    node scripts/v10/kampagne/tag.mjs --tag 2026-09-24
//    node scripts/v10/kampagne/tag.mjs --von 2026-09-24 --bis 2026-09-28   (plusieurs jours à la suite)
//  Journaux : docs/AUTOPILOT/VT2609/LAUF/<jour>-<profil>.log ; bilan sur la sortie.
// ============================================================
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, createWriteStream, existsSync } from "node:fs";
import { REPO_WURZEL } from "../repo-wurzel.mjs";
import { sql } from "../balayage/sql-mondes.mjs";
// LAUF 3 · rattrapage 08.10.2026 (chaîne 11, clause 452 et 516) — la pause
// AVANT laquelle les documents dérivés du plan n'ont pas encore de quoi
// exister, lue chez son producteur (jamais recopiée en dur ici).
import { PLANFOLGER_PAUSE_MS } from "../../../src/lib/dokument/planFolger.js";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
const LAUF = REPO + "/docs/AUTOPILOT/VT2609/LAUF";
const DOSSIER = REPO + "/docs/AUTOPILOT/VT2609";

// 08.10.2026 (LAUF 3, §4 de l'orchestre) — LA FENÊTRE NE S'ÉCRIT PLUS EN DUR.
// Avant, --von et --bis étaient obligatoires en ligne de commande ; un
// registre BEWEIS-<date>.jsonl d'un ancien lauf pouvait alors être relu sous
// un jour qui n'appartenait pas au Drehbuch courant. La période par défaut
// vient maintenant de DREHBUCH-14-TAGE.json (champ `periode`), et tout jour
// donné en argument doit exister dans `tage`, sinon l'outil refuse plutôt
// que de deviner.
export function lireDrehbuch(dossier = DOSSIER) {
  return JSON.parse(readFileSync(dossier + "/DREHBUCH-14-TAGE.json", "utf8"));
}

// 08.10.2026 (relecture de la phase 0) — LES DEUX BORNES NE SUFFISENT PAS.
// Le premier écrit ne contrôlait que `effVon` et `effBis` ; les jours
// DÉRIVÉS entre les deux étaient déroulés par le calendrier et rendus sans
// être cherchés dans `tage`. Un Drehbuch dont la liste des jours sauterait un
// jour de sa propre période (des dimanches écartés, par exemple) aurait donc
// rendu un jour que le lauf ne joue pas, sous un nom que l'outil déclare
// vérifié : exactement le registre d'un autre lauf relu sous ce nom, que
// cette garde existe pour refuser. Tout jour rendu est maintenant un jour de
// `tage`, borne ou non.
export function periodeEtJours(drehbuch, { tag, von, bis } = {}) {
  const joursDuDrehbuch = new Set(drehbuch.tage.map((t) => t.datum));
  const effVon = tag || von || drehbuch.periode.von;
  const effBis = tag || bis || drehbuch.periode.bis;
  const refus = (j, quoi) => new Error(`jour ${j} absent du Drehbuch (${quoi} ; periode ${drehbuch.periode.von} à ${drehbuch.periode.bis}) — un registre d'un autre lauf ne se relit jamais sous ce nom`);
  for (const j of [effVon, effBis]) if (!joursDuDrehbuch.has(j)) throw refus(j, "borne demandée");
  const out = [];
  for (let d = new Date(effVon + "T12:00:00Z"); d.toISOString().slice(0, 10) <= effBis; d.setUTCDate(d.getUTCDate() + 1)) {
    const j = d.toISOString().slice(0, 10);
    if (!joursDuDrehbuch.has(j)) throw refus(j, "jour dérivé de l'intervalle, jamais listé dans `tage`");
    out.push(j);
  }
  return out;
}

// 08.10.2026 (LAUF 3, §8) — L'ORDRE DES VAGUES, EN DONNÉES, PAS SEULEMENT EN
// INSTRUCTIONS. Exportées pour que le banc lise le MÊME ordre que celui joué
// (jamais une copie qui pourrait diverger de l'exécution réelle) :
//   PROFILE_C : la voie parallèle (3, 4, 5 et 6 du concept §8), avec qm
//     ajouté et statistiker qui doit rester dernier (raison en bas de fichier) ;
//   VAGUE_DOCUMENTAIRE : les quatre pas de la vague documentaire (§8 point 6),
//     joués après B1 (Durchführungen) et avant la vague parallèle.
export const PROFILE_C = ["gf", "lohn", "verwaltung", "material", "kraftstoff", "fuhrpark", "lnb", "master", "teamleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "qm", "statistiker"];
// ============================================================
//  LAUF 3 · rattrapage 08.10.2026 — LA VAGUE DOCUMENTAIRE SE SÉLECTIONNE PAR
//  SA CLEF DU DREHBUCH (`kette` + `maillon`), PLUS UN NOM DE FAMILLE DEVINÉ.
//
//  CE QUI ÉTAIT MESURÉ. Les quatre entrées ci-dessous portaient un `familie`
//  deviné (« lnw-vorbereitung », « sakra-unterschrift »…) et RIEN D'AUTRE.
//  Or `klassifizieren` (spielen.mjs) classe un geste qui porte une `kette` du
//  Drehbuch v3 sous `kette-<kette>` (voie ②, « la lecture par ancre ») — le
//  geste T1 ⑦ (LNW-Vorbereitung) se classe donc `kette-T1`, jamais
//  `lnw-vorbereitung`. Le filtre `--familie lnw-vorbereitung` de spielen.mjs
//  ne trouvait donc RIEN, tous les jours, et ne le disait nulle part : un nom
//  qui ne joue rien restait un silence, exactement le défaut nommé par la
//  coordination.
//
//  LA CORRECTION : chaque entrée porte maintenant `kette` et `maillon`, lus
//  une fois dans le Drehbuch (`vagueDocumentaireTrouvee`, pur, testable) pour
//  savoir à QUEL JOUR elle existe, et spielen.mjs la joue par `--kette
//  --maillon` (jamais plus par nom de famille deviné). `familieDevine` reste
//  ÉCRIT ici pour mémoire — c'est le nom qui ne jouait rien — et sert de
//  repli si jamais kette/maillon venaient à manquer un jour.
//
//  LE BLOCKED N'EST PLUS UN SILENCE. `preflightVagueDocumentaire` (appelée
//  une fois avant la boucle des jours) cherche, dans TOUT le Drehbuch, le
//  jour où chaque (kette, maillon) existe réellement ; une entrée absente du
//  Drehbuch entier lève un avertissement NOMMÉ avant même de lancer le
//  premier jour, au lieu de tenter quatorze fois une sélection qui ne
//  trouvera jamais rien.
// ============================================================
export const VAGUE_DOCUMENTAIRE = [
  { profil: "lnb", kette: "T1", maillon: 7, familieDevine: "lnw-vorbereitung" },
  { profil: "mitarbeiter", kette: "T1", maillon: 9, familieDevine: "sakra-unterschrift" },
  { profil: "lnb", kette: "T1", maillon: 10, familieDevine: "postfach-zuordnung" },
  { profil: "master", kette: "T1", maillon: 11, familieDevine: "nachweis-paket" },
];

// 08.10.2026 (relecture de la phase 0) — LE PLAFOND DES VOIES, ET LA LOI QUI
// VIT DANS SON ARITHMÉTIQUE. Deux défauts se tenaient dans le découpage en
// paquets, et aucun ne se voyait :
//   ① `Number(process.env.JOSAN_V10_VOIES || 3)` rend NaN pour toute valeur
//      qui n'est pas un nombre (« drei », « 3 voies », une espace). Le
//      `slice(i, i + NaN)` rendait alors un paquet VIDE et `i += NaN` sortait
//      de la boucle au premier tour : les quatorze profils de la vague
//      parallèle n'étaient JAMAIS joués, et la journée se terminait sans
//      aucune ligne « C », sans un mot. Un zéro silencieux
//      ([[une-source-absente-et-un-zero-disent-deux-choses]]).
//   ② la loi « le Statistiker ferme la marche, après le Fuhrpark » n'était
//      écrite que dans l'ORDRE de PROFILE_C, que le banc relisait. Mais la loi
//      réelle est que les deux ne tombent pas dans le MÊME paquet, et cela
//      dépend du plafond : au-delà de 9 voies, fuhrpark (rang 6) et
//      statistiker (dernier) repartent ensemble, et le Statistiker relit de
//      nouveau un écran vide. Une loi écrite en arithmétique dérive
//      ([[une-loi-ecrite-en-arithmetique-derive]]).
// Le plafond se lit donc ici, borné à PLAFOND_MAX, et il REFUSE plutôt que de
// retomber en silence sur 3 : une valeur qu'on n'a pas comprise ne se devine
// pas. La clause 198 fixe le pool à 3 pour les deux fenêtres ensemble ; le
// concept §8 raisonne « quel que soit le nombre de voies (≤ 6) ».
export const PLAFOND_DEFAUT = 3;
export const PLAFOND_MAX = 6;

export function plafondDesVoies(brut) {
  if (brut === undefined || brut === null || String(brut).trim() === "") return PLAFOND_DEFAUT;
  const n = Number(String(brut).trim());
  if (!Number.isInteger(n) || n < 1 || n > PLAFOND_MAX)
    throw new Error(`JOSAN_V10_VOIES = « ${brut} » : attendu un entier de 1 à ${PLAFOND_MAX} (clause 198 : trois Chrome à la fois ; concept §8 : le Statistiker ferme la marche quel que soit le nombre de voies ≤ ${PLAFOND_MAX})`);
  return n;
}

/** Les paquets joués en parallèle, de `plafond` voies au plus, dans l'ordre. */
export function paquets(profils, plafond) {
  const p = plafondDesVoies(plafond);
  const out = [];
  for (let i = 0; i < profils.length; i += p) out.push(profils.slice(i, i + p));
  return out;
}

/** Le jour (datum) où une entrée de VAGUE_DOCUMENTAIRE existe réellement
 *  dans le Drehbuch, cherché par (profil, kette, maillon) — jamais par un
 *  nom de famille, qui ne correspond à aucune classification dynamique.
 *  Pur ; rend `null` si l'entrée n'existe nulle part (le geste a changé de
 *  rang, ou n'a jamais été écrit). */
export function vagueDocumentaireTrouvee(drehbuch, entry) {
  for (const t of drehbuch.tage || []) {
    const gs = (t.profile && t.profile[entry.profil]) || [];
    if (gs.some((g) => g.kette === entry.kette && g.maillon === entry.maillon)) return t.datum;
  }
  return null;
}

/** Vérifie les quatre entrées AVANT la boucle des jours ; rend la liste des
 *  entrées introuvables (jamais un silence — voir l'en-tête ci-dessus). */
export function preflightVagueDocumentaire(drehbuch, entries = VAGUE_DOCUMENTAIRE) {
  const manquantes = [];
  for (const entry of entries) {
    const jour = vagueDocumentaireTrouvee(drehbuch, entry);
    if (!jour) manquantes.push(entry);
  }
  return manquantes;
}

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };

// LAUF 3 · rattrapage 08.10.2026 — `options` porte `kette`/`maillon` (vague
// documentaire, sélection par clef du Drehbuch) et `moment` (voie 2, matin ou
// soir — voir MOMENT_PAR_FAMILIE dans spielen.mjs). Les trois sont optionnels
// et composables avec `familie`, sans rien changer aux appels existants qui
// ne les passent pas.
// ============================================================
//  08.10.2026, 22 h 30 — LA MACHINE EST PARTAGÉE, ET L'ORCHESTRATEUR ATTEND.
//  La fenêtre de coordination tient les chaînes de déploiement sur la même
//  machine (7,4 Go). Trois choses lui prennent la mémoire et le navigateur :
//  sa suite complète (`suite-<chaîne>.start` sans `.exit`), son build puis
//  son `deploy:beide` (`build-<chaîne>.log` sans `deploy-<chaîne>.exit`, six à
//  huit minutes, suivis d'une sonde de porte qui ouvre un Chrome headless).
//  Avant CHAQUE voie, l'orchestrateur attend que les trois soient fermés et
//  que la mémoire libre dépasse 500 Mo à trois lectures espacées
//  ([[tout-en-fonction-de-la-ram]]). Un marqueur ouvert depuis plus d'une
//  heure ne bloque pas : des chaînes anciennes ont laissé des `.log` sans
//  leur `.exit` (la 16 a fini à 21 h 50 et son marqueur est resté), et une
//  garde qui attendrait un fichier qui ne viendra jamais arrêterait le lauf
//  pour toujours. Demande de la coordination, 08.10 à 22 h 25.
// ============================================================
// ============================================================
//  LAUF 3 · jour 1 (09.10.2026, 00 h) — LE JOUR DOIT POUVOIR S'ANNONCER.
//
//  CE QUI S'EST PASSÉ. Le jour du 26.11 a été lancé à 23 h 40 ; la chaîne 19
//  de la coordination a démarré à 23 h 49, sur la même machine. Les deux ont
//  joué ensemble : la mémoire libre est tombée à 50 Mo et la voie 1 a rendu
//  onze rouges.
//
//  POURQUOI L'ANNONCE MANQUAIT. La garde ci-dessous compte TOUT
//  `suite-*.start` sans `.exit` comme « la coordination tient la machine ».
//  Un jour qui posait son propre marqueur dans ce dossier — ce que la clause
//  387 demande, annoncer son lot — se bloquait donc LUI-MÊME, pour toujours :
//  « … la coordination tient la machine (suite-l3-tag2-2026-11-26.start) ».
//  Le jour n'avait qu'un seul moyen de jouer : se taire. Et un lot qui se
//  taît est un lot que l'autre fenêtre ne voit pas
//  ([[annoncer-un-lot-avant-de-lancer-un-agent]],
//  [[deux-deploy-beide-ne-se-croisent-pas]]).
//
//  LE CORRECTIF. `maschineBelegt` reçoit le nom de SON propre marqueur et
//  l'écarte : le jour s'annonce dans le dossier que tout le monde lit, et
//  n'attend que sur les marqueurs des AUTRES. L'exclusion porte sur le
//  marqueur, pas sur le préfixe : deux jours différents se retiennent
//  toujours l'un l'autre, puisqu'un seul jour joue à la fois.
// ============================================================
export const SCRATCHPAD_COORDINATION = process.env.JOSAN_V10_SCRATCHPAD_COORDINATION
  || "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad";
export const MARQUEUR_FRAIS_MS = 60 * 60 * 1000;

/** Le marqueur que CE jour pose pour s'annoncer aux autres fenêtres. */
export const eigenerMarqueur = (tag) => `suite-l3-tag-${tag}.start`;

/** Pur : à partir des fichiers du scratchpad et de leur âge, ce qui retient la
 *  machine. `eigenes` est le nom du marqueur de l'appelant : il ne se retient
 *  jamais lui-même. */
export function maschineBelegt(fichiers, ageMs, eigenes = null) {
  const noms = new Set(fichiers);
  const frais = (n) => (ageMs[n] ?? Infinity) < MARQUEUR_FRAIS_MS;
  const offen = [];
  for (const n of fichiers) {
    if (eigenes && n === eigenes) continue;
    const s = n.match(/^suite-(.+)\.start$/);
    if (s && !noms.has(`suite-${s[1]}.exit`) && frais(n)) offen.push(n);
    const b = n.match(/^build-(.+)\.log$/);
    if (b && !noms.has(`deploy-${b[1]}.exit`) && frais(n)) offen.push(n);
  }
  return offen;
}

/** Le marqueur de CE jour, posé par `annoncerLeJour`, à écarter de l'attente. */
let MARQUEUR_DU_JOUR = null;

/** Pose le marqueur du jour dans le dossier que les autres fenêtres lisent, et
 *  rend la fonction qui le referme (`.exit`), à appeler quoi qu'il arrive. */
async function annoncerLeJour(tag) {
  const { writeFileSync } = await import("node:fs");
  const nom = eigenerMarqueur(tag);
  MARQUEUR_DU_JOUR = nom;
  const base = `${SCRATCHPAD_COORDINATION}/${nom.replace(/\.start$/, "")}`;
  try {
    writeFileSync(`${base}.start`, `START ${new Date().toISOString()} LAUF 3 jour ${tag} (navigateur pris)\n`);
    console.log(`marqueur posé : ${nom} (les autres fenêtres voient que ce jour joue)`);
  } catch (e) { console.log(`marqueur non posé (${e.message}) — le jour joue quand même, mais sans s'annoncer`); }
  return () => {
    try { writeFileSync(`${base}.exit`, `EXIT ${new Date().toISOString()}\n`); } catch { /* le dossier a disparu */ }
  };
}

async function maschineAbwarten() {
  const { readdirSync, statSync } = await import("node:fs");
  const { freemem } = await import("node:os");
  for (;;) {
    let fichiers = [];
    const age = {};
    try {
      fichiers = readdirSync(SCRATCHPAD_COORDINATION);
      for (const n of fichiers) { try { age[n] = Date.now() - statSync(`${SCRATCHPAD_COORDINATION}/${n}`).mtimeMs; } catch { /* disparu entre deux lectures */ } }
    } catch { fichiers = []; }
    const offen = maschineBelegt(fichiers, age, MARQUEUR_DU_JOUR);
    if (offen.length) { console.log(`… la coordination tient la machine (${offen.join(", ")}), attente`); await new Promise((r) => setTimeout(r, 60_000)); continue; }
    const lectures = [];
    for (let i = 0; i < 3; i++) { lectures.push(freemem() / 1048576); if (i < 2) await new Promise((r) => setTimeout(r, 25_000)); }
    if (lectures.every((m) => m > 500)) return;
    console.log(`… mémoire libre ${lectures.map((m) => Math.round(m)).join("/")} Mo, attente`);
    await new Promise((r) => setTimeout(r, 60_000));
  }
}

async function voie(tag, profil, familie = null, options = {}) {
  await maschineAbwarten();
  const { kette = null, maillon = null, moment = null } = options;
  const suffixe = [familie, kette && `${kette}-${maillon}`, moment].filter(Boolean).join("-");
  return new Promise((resolve) => {
    mkdirSync(LAUF, { recursive: true });
    const log = createWriteStream(`${LAUF}/${tag}-${profil}${suffixe ? "-" + suffixe : ""}.log`, { flags: "a" });
    const args = [REPO + "/scripts/v10/kampagne/spielen.mjs", "--tag", tag, "--profil", profil,
      ...(familie ? ["--familie", familie] : []),
      ...(kette ? ["--kette", kette] : []),
      ...(maillon != null ? ["--maillon", String(maillon)] : []),
      ...(moment ? ["--moment", moment] : [])];
    const t0 = Date.now();
    const p = spawn(process.execPath, args, { cwd: REPO, env: process.env });
    p.stdout.pipe(log, { end: false }); p.stderr.pipe(log, { end: false });
    p.on("close", (code) => { log.end(); resolve({ profil, familie, kette, maillon, moment, code, s: Math.round((Date.now() - t0) / 1000) }); });
  });
}

function bilan(tag) {
  const f = `${REPO}/docs/AUTOPILOT/VT2609/BEWEIS-${tag}.jsonl`;
  if (!existsSync(f)) return { total: 0 };
  const lignes = readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  // la dernière ligne par id et pas (un rejeu remplace le verdict précédent)
  const dernier = new Map();
  for (const l of lignes) dernier.set(`${l.id}|${l.rezept || ""}|${l.spieler || ""}`, l);
  const compte = {};
  for (const l of dernier.values()) compte[l.statut] = (compte[l.statut] || 0) + 1;
  const rouges = [...dernier.values()].filter((l) => l.statut !== "PASS" && l.statut !== "FREI");
  return { total: dernier.size, compte, rouges };
}

// 08.10.2026 (LAUF 3, §8 de l'orchestre) — L'ASSISTANT SOUS CHAQUE PROFIL.
// Le concept range l'Assistant dans la voie 6, « sous chaque profil » : ce
// n'est pas un compte séparé mais une famille de gestes jouée dans la même
// session que le profil qui pose les dix questions. Le Drehbuch de
// septembre ne porte aucun geste de famille `assistant` : l'appel ci-dessous
// ne rend donc rien à jouer (`gestenDesTages` filtré à vide, spielen.mjs
// sort proprement) tant que le Drehbuch v3 n'écrit pas ces lignes ; il
// prépare la place sans inventer la donnée.
// 08.10.2026 (LAUF 3, §4 point 4 de l'orchestre) — LE VOLUME ÉCRIT DEVIENT
// UNE MESURE. Trois lectures EN LECTURE SEULE sur le staging (SELECT, jamais
// d'écriture — clause de l'orchestre) : la taille totale de la table, la
// somme des octets par préfixe de clef (les clefs sont `prefixe:reste`,
// convention déjà vue dans le code, ex. `state:lohnsaetze`), et les dix
// clefs les plus lourdes. Une lecture qui échoue SE DIT dans le JSON
// (`erreur`) ; elle ne devient jamais un zéro silencieux
// ([[une-source-absente-et-un-zero-disent-deux-choses]]).
// 08.10.2026 (relecture de la phase 0) — LES REQUÊTES SONT DES DONNÉES,
// ET LA LECTURE SEULE SE PROUVE. `sql()` de sql-mondes.mjs exécute la chaîne
// qu'on lui donne, quelle qu'elle soit : rien, dans la porte, n'empêche une
// écriture. La promesse « SELECT, jamais d'écriture » ne vivait donc que dans
// un commentaire. Les requêtes sortent ici en constante nommée, pour qu'un banc
// les relise mot pour mot et refuse tout verbe d'écriture — la garde est écrite
// là où le processus l'est ([[ecrire-le-garde-comme-s-il-etait-le-processus]]).
//
// LAUF 3 · rattrapage 08.10.2026 (chaîne 11 ; clauses 452 et 516) — LES
// DOCUMENTS DÉRIVÉS DU PLAN SE DISTINGUENT PAR LEUR CLEF, PAS SEULEMENT PAR
// LEUR PRÉFIXE. `planFolger.js` range Leistungsnachweise et Checklisten dans
// UNE clef, `state:dokumente` (lue chez son producteur) ; le `par_prefixe` les
// noie sous `state`. La mesure du jour la nomme donc à part. Une clef absente
// rend `octets: null` et `absent: true`, jamais un zéro
// ([[une-source-absente-et-un-zero-disent-deux-choses]]).
const DOKUMENTE_KEY = "state:dokumente";
export const REQUETES_VOLUME = {
  total: "select pg_total_relation_size('public.app_state') as octets;",
  par_prefixe: "select split_part(key, ':', 1) as prefixe, sum(octet_length(value)) as octets, count(*) as lignes from public.app_state group by 1 order by 2 desc;",
  dix_plus_lourdes: "select key, octet_length(value) as octets from public.app_state order by octets desc limit 10;",
  documents_derives: `select key, octet_length(value) as octets from public.app_state where key = '${DOKUMENTE_KEY}';`,
};

async function mesurerVolume() {
  try {
    const [total] = await sql("staging", REQUETES_VOLUME.total);
    const parPrefixe = await sql("staging", REQUETES_VOLUME.par_prefixe);
    const dixPlusLourdes = await sql("staging", REQUETES_VOLUME.dix_plus_lourdes);
    const [docs] = await sql("staging", REQUETES_VOLUME.documents_derives);
    return {
      octets_total: Number(total.octets), par_prefixe: parPrefixe, dix_plus_lourdes: dixPlusLourdes,
      documents_derives: docs ? { clef: docs.key, octets: Number(docs.octets) } : { clef: DOKUMENTE_KEY, octets: null, absent: true },
    };
  } catch (e) {
    return { erreur: String(e && e.message || e) };
  }
}

function ecrireVolume(tag, cle, mesure) {
  mkdirSync(LAUF, { recursive: true });
  const fichier = `${LAUF}/VOLUMEN-${tag}.json`;
  const existant = existsSync(fichier) ? JSON.parse(readFileSync(fichier, "utf8")) : { tag };
  existant[cle] = { ...mesure, zeit: new Date().toISOString() };
  writeFileSync(fichier, JSON.stringify(existant, null, 1));
  return fichier;
}

async function avecAssistant(tag, profil, familie = null, options = {}) {
  const r = await voie(tag, profil, familie, options);
  const ra = await voie(tag, profil, "assistant");
  return { r, ra };
}

// 08.10.2026 — LA BOUCLE PRINCIPALE NE TOURNE QU'EN SCRIPT, JAMAIS À
// L'IMPORT. Un banc qui importe `lireDrehbuch`, `periodeEtJours`, `PROFILE_C`
// ou `VAGUE_DOCUMENTAIRE` ne doit ouvrir aucun Chrome ni lire le staging :
// même garde que spielen.mjs et deckung-plan.mjs (`process.argv[1]`).
if (process.argv[1] && /tag\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  const TAG = arg("--tag", "");
  const VON = arg("--von", "");
  const BIS = arg("--bis", "");
  const DREHBUCH_TAG = lireDrehbuch();
  const JOURS = periodeEtJours(DREHBUCH_TAG, { tag: TAG, von: VON, bis: BIS });
  // LAUF 3 · rattrapage 08.10.2026 — LE BLOCKED SE DIT AVANT LE PREMIER JOUR,
  // PAS APRÈS LE QUATORZIÈME. Un nom de famille deviné qui ne joue jamais
  // rien se découvrait auparavant seulement en lisant quatorze journaux vides
  // ; la vérification se fait maintenant une fois, ici, et s'affiche en
  // tête — un silence ne vaut jamais mieux qu'un motif nommé.
  const manquantes = preflightVagueDocumentaire(DREHBUCH_TAG);
  for (const m of manquantes) {
    console.error(`BLOCKED  vague documentaire · ${m.profil}/${m.kette} maillon ${m.maillon} (devinée « ${m.familieDevine} ») : introuvable dans tout le Drehbuch — le rang de la chaîne a changé, ou le maillon n'a jamais été écrit sous ce profil`);
  }
  // Le jour s'annonce AVANT la première voie, et referme son marqueur quoi
  // qu'il arrive — sans quoi le marqueur resterait ouvert et bloquerait la
  // coordination pendant une heure (jusqu'à MARQUEUR_FRAIS_MS).
  const refermer = await annoncerLeJour(JOURS[0] || TAG || "inconnu");
  try {
    await executerLesJours(JOURS);
  } finally {
    refermer();
  }
}

async function executerLesJours(jours) {
for (const tag of jours) {
  console.log(`\n===== ${tag} =====`);
  const t0 = Date.now();
  const volDebut = await mesurerVolume();
  ecrireVolume(tag, "debut", volDebut);
  console.log(`volume début ${tag} : ${volDebut.erreur ? "ERREUR : " + volDebut.erreur : volDebut.octets_total + " octets"}`);
  // `moment: "matin"` sur la vague A : la famille « schicht » porte, pour les
  // vingt-deux Ausgleich, un troisième pas qui est le CONSTAT (§8 point 5). Il
  // ne part donc pas ici mais dans la vague B3, avec les autres constats.
  const { r: a, ra: aAssist } = await avecAssistant(tag, "einsatzleiter", "schicht", { moment: "matin" });
  console.log(`A  einsatzleiter/schicht (pose du plan, sans les constats) : exit ${a.code} (${a.s} s) ; assistant : exit ${aAssist.code} (${aAssist.s} s)`);
  // ============================================================
  //  LAUF 3 · rattrapage 08.10.2026 (concept §8, points 2 et 4) — LE MATIN ET
  //  LE SOIR DU MITARBEITER (voie 2).
  //
  //  AVANT CE CORRECTIF : « B1 mitarbeiter » jouait TOUTE la journée (dont les
  //  Tankbelege et les Rückgaben) en un seul bloc, avant même la voie C — le
  //  Kraftstoff et le Material n'avaient pas encore eu leur propre tour que
  //  le Mitarbeiter avait déjà déposé ses Belege et rendu son matériel.
  //
  //  MAINTENANT : B1-matin (Bestätigung, Check-in, Anträge, Vorschuss) joue
  //  ICI, avant la voie C ; B2 (Kraftstoff-Anfrage, Schicht confirmée
  //  obligatoire) juste après, comme avant. B1-soir (Tankbelege, Rückgaben,
  //  Abweichung melden) est déplacé APRÈS la voie C (plus bas), pour jouer une
  //  fois que le Kraftstoff, le Material et la Statistik ont eu leur tour.
  //
  //  08.10.2026 (jour 1 et soir) — LA DURCHFÜHRUNG N'EST PLUS DANS CETTE
  //  VAGUE. Elle était « bundlée au même pas que la confirmation » et partait
  //  donc au matin, alors que le §8 point 5 la place APRÈS le soir. Le moment
  //  est devenu un attribut du PAS (`MOMENT_PAR_REZEPT` dans spielen.mjs) :
  //  les constats forment la vague B3, plus bas.
  // ============================================================
  const { r: b1, ra: b1Assist } = await avecAssistant(tag, "mitarbeiter", null, { moment: "matin" });
  console.log(`B1-matin mitarbeiter (Bestätigung, Check-in, Anträge, Vorschuss) : exit ${b1.code} (${b1.s} s) ; assistant : exit ${b1Assist.code} (${b1Assist.s} s)`);
  const { r: b2, ra: b2Assist } = await avecAssistant(tag, "einsatzleiter", "ks-anfrage");
  console.log(`B2 Anfragen de carburant (posées par le Mitarbeiter, Schicht confirmée) : exit ${b2.code} (${b2.s} s) ; assistant : exit ${b2Assist.code} (${b2Assist.s} s)`);

  // 11.09.2026 — TROIS NAVIGATEURS À LA FOIS, PAS TREIZE. Chaque voie ouvre
  // son Chrome ; la machine a 7,2 Go et l'écluse d'origine existait justement
  // parce qu'au-delà le worker manque de mémoire et rend « vert » ce qu'il n'a
  // pas joué. Les profils écrivent chacun son domaine, donc rien ne les oblige
  // à se suivre : ce plafond est une affaire de mémoire, pas de dépendance.
  // 08.10.2026 (LAUF 3, §8) — LA VOIE 6 (QUALITÄTSMANAGER) REJOINT LE
  // PAQUET PARALLÈLE. Le concept la joue en parallèle des voies 3, 4 et 5
  // (point 3) ; elle entre donc dans la même liste que gf, lohn, etc.,
  // avant le Statistiker qui doit rester dernier (raison ci-dessous).
  // 11.09.2026 — LAUF 2, jours 6 et 7 : le Statistiker affecte les Kfz-Kosten que le
  // Fuhrpark pose LE MÊME JOUR (« Vorschlag offen ») ; joué dans le même paquet, il
  // lisait un écran vide (huit BLOCKED le 30.09). Il ferme donc la marche : dernier
  // du dernier paquet, après le Fuhrpark quel que soit le nombre de voies (≤ 6).
  const PLAFOND = plafondDesVoies(process.env.JOSAN_V10_VOIES);
  const c = [];
  for (const groupe of paquets(PROFILE_C, PLAFOND)) {
    const paquet = await Promise.all(groupe.map((p) => voie(tag, p)));
    for (const r of paquet) { c.push(r); console.log(`C  ${r.profil.padEnd(16)} : exit ${r.code} (${r.s} s)`); }
    const assist = await Promise.all(groupe.map((p) => voie(tag, p, "assistant")));
    for (const r of assist) console.log(`C  ${r.profil.padEnd(16)} (assistant) : exit ${r.code} (${r.s} s)`);
  }

  // LAUF 3 · rattrapage 08.10.2026 (concept §8 point 4) — B1-SOIR, APRÈS LA
  // VOIE C : Tankbelege, Rückgaben, Abweichung melden (voir l'en-tête plus
  // haut pour le motif du déplacement).
  const { r: b1Soir, ra: b1SoirAssist } = await avecAssistant(tag, "mitarbeiter", null, { moment: "soir" });
  console.log(`B1-soir mitarbeiter (Tankbelege, Rückgaben, Abweichung melden) : exit ${b1Soir.code} (${b1Soir.s} s) ; assistant : exit ${b1SoirAssist.code} (${b1SoirAssist.s} s)`);

  // ============================================================
  //  LAUF 3 · 08.10.2026 (jour 1 et soir) — B3, LE CONSTAT, APRÈS LE SOIR.
  //
  //  Concept §8 : « 4. La voie 2 joue le soir : Feierabend, Tankbelege,
  //  Rückgaben, Abweichung melden. 5. La voie 1 constate les Durchführungen à
  //  l'heure de fin, puis la Zeiterfassung. » Le constat est donc ICI : après
  //  B1-soir, avant la vague documentaire (point 6, plus bas), qui lit les
  //  documents que le constat a rendus complets.
  //
  //  DEUX APPELS, PARCE QUE DEUX FAMILLES PORTENT UN CONSTAT. La famille
  //  « ma-tag » (geste rangé sous le profil mitarbeiter, 140 Schichten) et la
  //  famille « schicht » pour ses vingt-deux Ausgleich (geste rangé sous le
  //  profil einsatzleiter). Le JOUEUR est l'Einsatzleitung dans les deux cas :
  //  `--profil` nomme le profil du GESTE au Drehbuch, pas celui qui joue.
  //  Un jour sans Ausgleich ne rend rien à jouer pour le second, et c'est
  //  normal — spielen.mjs sort proprement.
  // ============================================================
  const b3 = await voie(tag, "mitarbeiter", null, { moment: "konstat" });
  console.log(`B3-konstat einsatzleiter constate les Durchführungen des Schichten (§8 point 5) : exit ${b3.code} (${b3.s} s)`);
  const b3a = await voie(tag, "einsatzleiter", "schicht", { moment: "konstat" });
  console.log(`B3-konstat einsatzleiter constate les Ausgleich du jour : exit ${b3a.code} (${b3a.s} s)`);

  // ============================================================
  //  08.10.2026 (LAUF 3, §8 point 6), rattrapage du 08.10 — VAGUE
  //  DOCUMENTAIRE, SÉLECTIONNÉE PAR KETTE ET MAILLON (voir l'en-tête de
  //  VAGUE_DOCUMENTAIRE dans ce fichier). Chaque entrée ne joue QUE le jour où
  //  son (kette, maillon) existe réellement dans le Drehbuch — le préflight
  //  (avant la boucle des jours) a déjà dit, une fois pour toutes, si l'une
  //  d'elles n'existe NULLE PART ; ici, ne rien jouer un jour donné est
  //  normal pour les treize jours où le maillon n'a pas lieu.
  //
  //  CHAÎNE 11 (08.10, 14 h 31) — LES DOCUMENTS DÉRIVÉS DU PLAN. Le premier
  //  maillon joué ici (T1 ⑦, LNW-Vorbereitung, lnb) est celui qui PROUVE que
  //  `planFolger` a dérivé le Leistungsnachweis et la Checkliste du
  //  Wochenplan : on attend sa pause (`PLANFOLGER_PAUSE_MS`, lue chez
  //  `planFolger.js`) avant de le jouer, pour laisser le document NAÎTRE
  //  plutôt que de le créer à sa place — le geste et la recette ATTENDENT et
  //  COMPTENT le document, ils ne le posent plus eux-mêmes.
  // ============================================================
  for (const entry of VAGUE_DOCUMENTAIRE) {
    if (entry.kette === "T1" && entry.maillon === 7) {
      console.log(`D  attente de planFolger (${PLANFOLGER_PAUSE_MS} ms) avant de lire la LNW-Vorbereitung dérivée du plan…`);
      await new Promise((r) => setTimeout(r, PLANFOLGER_PAUSE_MS));
    }
    const d = await voie(tag, entry.profil, null, { kette: entry.kette, maillon: entry.maillon });
    console.log(`D  ${entry.profil}/${entry.kette}·${entry.maillon} (devinée « ${entry.familieDevine} ») : exit ${d.code} (${d.s} s)`);
  }
  // La mesure du volume de fin COMPTE les documents dérivés (clef et octets,
  // voir mesurerVolume) : elle vient après la vague documentaire, jamais
  // avant, sinon elle photographierait l'état d'HIER.
  const volFin = await mesurerVolume();
  ecrireVolume(tag, "fin", volFin);
  console.log(`volume fin ${tag} : ${volFin.erreur ? "ERREUR : " + volFin.erreur : volFin.octets_total + " octets"}`
    + (volFin.documents_derives ? ` (dont ${volFin.documents_derives.clef} : ${volFin.documents_derives.octets} octets${volFin.documents_derives.absent ? ", absente" : ""})` : ""));
  const bl = bilan(tag);
  console.log(`bilan ${tag} : ${JSON.stringify(bl.compte || {})} sur ${bl.total} pas, en ${Math.round((Date.now() - t0) / 60000)} min`);
  for (const r of (bl.rouges || []).slice(0, 40)) console.log(`   ${r.statut.padEnd(7)} ${r.id}  ${String(r.text).slice(0, 60)}  — ${String(r.grund).slice(0, 120)}`);
}
}
