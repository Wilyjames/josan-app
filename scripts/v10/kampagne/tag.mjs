// ============================================================
//  VT2609 · L'ORCHESTRATEUR DE JOURNÉE (11.09.2026, temps compressé).
//
//  Joue un jour du Drehbuch par les voies, dans l'ordre des dépendances
//  (KAMPAGNE.md §4) :
//    A. l'Einsatzleitung pose les Schichten du jour ;
//    B. les Mitarbeiter, un compte après l'autre : Anfragen Kraftstoff,
//       journées (Bestätigung, Check-in, Feierabend), Anträge, Vorschüsse,
//       Tankbelege, Rückgaben ; puis l'Einsatzleitung constate les
//       Durchführungen (second pas de ma-tag) ;
//    C. en parallèle, un processus par profil : gf, lohn, verwaltung,
//       material, kraftstoff, fuhrpark, statistiker, lnb.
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
export const VAGUE_DOCUMENTAIRE = [
  { profil: "lnb", familie: "lnw-vorbereitung" },
  { profil: "mitarbeiter", familie: "sakra-unterschrift" },
  { profil: "lnb", familie: "postfach-zuordnung" },
  { profil: "master", familie: "nachweis-paket" },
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

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };

function voie(tag, profil, familie = null) {
  return new Promise((resolve) => {
    mkdirSync(LAUF, { recursive: true });
    const log = createWriteStream(`${LAUF}/${tag}-${profil}${familie ? "-" + familie : ""}.log`, { flags: "a" });
    const args = [REPO + "/scripts/v10/kampagne/spielen.mjs", "--tag", tag, "--profil", profil, ...(familie ? ["--familie", familie] : [])];
    const t0 = Date.now();
    const p = spawn(process.execPath, args, { cwd: REPO, env: process.env });
    p.stdout.pipe(log, { end: false }); p.stderr.pipe(log, { end: false });
    p.on("close", (code) => { log.end(); resolve({ profil, familie, code, s: Math.round((Date.now() - t0) / 1000) }); });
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
// 08.10.2026 (relecture de la phase 0) — LES TROIS REQUÊTES SONT DES DONNÉES,
// ET LA LECTURE SEULE SE PROUVE. `sql()` de sql-mondes.mjs exécute la chaîne
// qu'on lui donne, quelle qu'elle soit : rien, dans la porte, n'empêche une
// écriture. La promesse « SELECT, jamais d'écriture » ne vivait donc que dans
// un commentaire. Les trois requêtes sortent ici en constante nommée, pour
// qu'un banc les relise mot pour mot et refuse tout verbe d'écriture — la
// garde est écrite là où le processus l'est ([[ecrire-le-garde-comme-s-il-etait-le-processus]]).
export const REQUETES_VOLUME = {
  total: "select pg_total_relation_size('public.app_state') as octets;",
  par_prefixe: "select split_part(key, ':', 1) as prefixe, sum(octet_length(value)) as octets, count(*) as lignes from public.app_state group by 1 order by 2 desc;",
  dix_plus_lourdes: "select key, octet_length(value) as octets from public.app_state order by octets desc limit 10;",
};

async function mesurerVolume() {
  try {
    const [total] = await sql("staging", REQUETES_VOLUME.total);
    const parPrefixe = await sql("staging", REQUETES_VOLUME.par_prefixe);
    const dixPlusLourdes = await sql("staging", REQUETES_VOLUME.dix_plus_lourdes);
    return { octets_total: Number(total.octets), par_prefixe: parPrefixe, dix_plus_lourdes: dixPlusLourdes };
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

async function avecAssistant(tag, profil, familie = null) {
  const r = await voie(tag, profil, familie);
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
  await executerLesJours(JOURS);
}

async function executerLesJours(jours) {
for (const tag of jours) {
  console.log(`\n===== ${tag} =====`);
  const t0 = Date.now();
  const volDebut = await mesurerVolume();
  ecrireVolume(tag, "debut", volDebut);
  console.log(`volume début ${tag} : ${volDebut.erreur ? "ERREUR : " + volDebut.erreur : volDebut.octets_total + " octets"}`);
  const { r: a, ra: aAssist } = await avecAssistant(tag, "einsatzleiter", "schicht");
  console.log(`A  einsatzleiter/schicht : exit ${a.code} (${a.s} s) ; assistant : exit ${aAssist.code} (${aAssist.s} s)`);
  // 11.09.2026 — L'ORDRE DE LA MATINÉE, MESURÉ LE PREMIER JOUR. La demande de
  // carburant exige une Schicht CONFIRMÉE (bloc 17 : « confirmed shift
  // obligatoire ») : jouée avant la Bestätigung, elle est refusée six fois sur
  // six, et l'app a raison. Le Mitarbeiter confirme d'abord, il demande ensuite.
  const { r: b1, ra: b1Assist } = await avecAssistant(tag, "mitarbeiter");
  console.log(`B1 mitarbeiter (journées, Anträge, Belege, Rückgaben, puis Durchführungen) : exit ${b1.code} (${b1.s} s) ; assistant : exit ${b1Assist.code} (${b1Assist.s} s)`);
  const { r: b2, ra: b2Assist } = await avecAssistant(tag, "einsatzleiter", "ks-anfrage");
  console.log(`B2 Anfragen de carburant (posées par le Mitarbeiter, Schicht confirmée) : exit ${b2.code} (${b2.s} s) ; assistant : exit ${b2Assist.code} (${b2Assist.s} s)`);

  // 08.10.2026 (LAUF 3, §8 point 6) — VAGUE DOCUMENTAIRE, APRÈS LES
  // DURCHFÜHRUNGEN. Le concept la place après que la voie 1 constate les
  // Durchführungen (fait au sein même du pas B1 : `ma-tag` joue dans la même
  // phase la confirmation du Mitarbeiter ET la Durchführung de
  // l'Einsatzleiter, cf. FAMILIEN dans spielen.mjs) et avant la vague
  // Statistiker. Les quatre familles visées (LNW-Vorbereitung, signature de
  // la Sakra, Postfach et Zuordnung, Nachweis-Paket) n'existent pas encore
  // dans le Drehbuch de septembre : les noms de famille ci-dessous suivent
  // la convention déjà en usage (`stat-zuordnung`) et seront à confirmer par
  // l'agent du Drehbuch v3 qui les écrira ; en attendant, l'appel ne rend
  // rien à jouer et ne rejoue donc jamais une famille déjà close.
  for (const { profil, familie } of VAGUE_DOCUMENTAIRE) {
    const d = await voie(tag, profil, familie);
    console.log(`D  ${profil}/${familie} : exit ${d.code} (${d.s} s)`);
  }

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
  const volFin = await mesurerVolume();
  ecrireVolume(tag, "fin", volFin);
  console.log(`volume fin ${tag} : ${volFin.erreur ? "ERREUR : " + volFin.erreur : volFin.octets_total + " octets"}`);
  const bl = bilan(tag);
  console.log(`bilan ${tag} : ${JSON.stringify(bl.compte || {})} sur ${bl.total} pas, en ${Math.round((Date.now() - t0) / 60000)} min`);
  for (const r of (bl.rouges || []).slice(0, 40)) console.log(`   ${r.statut.padEnd(7)} ${r.id}  ${String(r.text).slice(0, 60)}  — ${String(r.grund).slice(0, 120)}`);
}
}
