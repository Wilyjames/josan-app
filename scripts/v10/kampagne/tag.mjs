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

export function periodeEtJours(drehbuch, { tag, von, bis } = {}) {
  const joursDuDrehbuch = new Set(drehbuch.tage.map((t) => t.datum));
  const effVon = tag || von || drehbuch.periode.von;
  const effBis = tag || bis || drehbuch.periode.bis;
  for (const j of [effVon, effBis]) {
    if (!joursDuDrehbuch.has(j)) throw new Error(`jour ${j} absent du Drehbuch (periode ${drehbuch.periode.von} à ${drehbuch.periode.bis}) — un registre d'un autre lauf ne se relit jamais sous ce nom`);
  }
  const out = [];
  for (let d = new Date(effVon + "T12:00:00Z"); d.toISOString().slice(0, 10) <= effBis; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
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
async function mesurerVolume() {
  try {
    const [total] = await sql("staging", "select pg_total_relation_size('public.app_state') as octets;");
    const parPrefixe = await sql("staging",
      "select split_part(key, ':', 1) as prefixe, sum(octet_length(value)) as octets, count(*) as lignes from public.app_state group by 1 order by 2 desc;");
    const dixPlusLourdes = await sql("staging",
      "select key, octet_length(value) as octets from public.app_state order by octets desc limit 10;");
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
  const PLAFOND = Number(process.env.JOSAN_V10_VOIES || 3);
  const c = [];
  for (let i = 0; i < PROFILE_C.length; i += PLAFOND) {
    const paquet = await Promise.all(PROFILE_C.slice(i, i + PLAFOND).map((p) => voie(tag, p)));
    for (const r of paquet) { c.push(r); console.log(`C  ${r.profil.padEnd(16)} : exit ${r.code} (${r.s} s)`); }
    const assist = await Promise.all(PROFILE_C.slice(i, i + PLAFOND).map((p) => voie(tag, p, "assistant")));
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
