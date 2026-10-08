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
import { readFileSync, mkdirSync, createWriteStream, existsSync } from "node:fs";
import { REPO_WURZEL } from "../repo-wurzel.mjs";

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

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const TAG = arg("--tag", "");
const VON = arg("--von", "");
const BIS = arg("--bis", "");

const DREHBUCH_TAG = lireDrehbuch();
const JOURS = periodeEtJours(DREHBUCH_TAG, { tag: TAG, von: VON, bis: BIS });
const jours = () => JOURS;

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

for (const tag of jours()) {
  console.log(`\n===== ${tag} =====`);
  const t0 = Date.now();
  const a = await voie(tag, "einsatzleiter", "schicht");
  console.log(`A  einsatzleiter/schicht : exit ${a.code} (${a.s} s)`);
  // 11.09.2026 — L'ORDRE DE LA MATINÉE, MESURÉ LE PREMIER JOUR. La demande de
  // carburant exige une Schicht CONFIRMÉE (bloc 17 : « confirmed shift
  // obligatoire ») : jouée avant la Bestätigung, elle est refusée six fois sur
  // six, et l'app a raison. Le Mitarbeiter confirme d'abord, il demande ensuite.
  const b1 = await voie(tag, "mitarbeiter");
  console.log(`B1 mitarbeiter (journées, Anträge, Belege, Rückgaben, puis Durchführungen) : exit ${b1.code} (${b1.s} s)`);
  const b2 = await voie(tag, "einsatzleiter", "ks-anfrage");
  console.log(`B2 Anfragen de carburant (posées par le Mitarbeiter, Schicht confirmée) : exit ${b2.code} (${b2.s} s)`);
  // 11.09.2026 — TROIS NAVIGATEURS À LA FOIS, PAS TREIZE. Chaque voie ouvre
  // son Chrome ; la machine a 7,2 Go et l'écluse d'origine existait justement
  // parce qu'au-delà le worker manque de mémoire et rend « vert » ce qu'il n'a
  // pas joué. Les profils écrivent chacun son domaine, donc rien ne les oblige
  // à se suivre : ce plafond est une affaire de mémoire, pas de dépendance.
  // 11.09.2026 — LAUF 2, jours 6 et 7 : le Statistiker affecte les Kfz-Kosten que le
  // Fuhrpark pose LE MÊME JOUR (« Vorschlag offen ») ; joué dans le même paquet, il
  // lisait un écran vide (huit BLOCKED le 30.09). Il ferme donc la marche : dernier
  // du dernier paquet, après le Fuhrpark quel que soit le nombre de voies (≤ 6).
  const PROFILE_C = ["gf", "lohn", "verwaltung", "material", "kraftstoff", "fuhrpark", "lnb", "master", "teamleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "statistiker"];
  const PLAFOND = Number(process.env.JOSAN_V10_VOIES || 3);
  const c = [];
  for (let i = 0; i < PROFILE_C.length; i += PLAFOND) {
    const paquet = await Promise.all(PROFILE_C.slice(i, i + PLAFOND).map((p) => voie(tag, p)));
    for (const r of paquet) { c.push(r); console.log(`C  ${r.profil.padEnd(16)} : exit ${r.code} (${r.s} s)`); }
  }
  const bl = bilan(tag);
  console.log(`bilan ${tag} : ${JSON.stringify(bl.compte || {})} sur ${bl.total} pas, en ${Math.round((Date.now() - t0) / 60000)} min`);
  for (const r of (bl.rouges || []).slice(0, 40)) console.log(`   ${r.statut.padEnd(7)} ${r.id}  ${String(r.text).slice(0, 60)}  — ${String(r.grund).slice(0, 120)}`);
}
