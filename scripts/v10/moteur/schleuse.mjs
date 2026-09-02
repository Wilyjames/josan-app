// ============================================================
//  V10 · L'ECLUSE (couloir D) ET LA FENETRE DE MESURE — les verrous.
//
//  Deux verrous fichiers, deux durees (logik.mjs porte les verdicts
//  purs ; ici vivent les fichiers et l'attente) :
//   · D    : la voie unique du changement, detenue tout un tick ;
//   · MESS : la fenetre build/deploy, detenue quelques minutes — les
//     couloirs de mesure ne se suspendent que pendant elle.
//  Un verrou orphelin (verwaist) se REPREND en le disant : un moteur
//  qui meurt ne condamne pas la maison a l'arret, c'est la regle
//  meme du 24h/24.
// ============================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import process from "node:process";
import { schleuseVerdikt, SCHLEUSE_D_MAX_MIN, SCHLEUSE_MESS_MAX_MIN, SCHLEUSE_CHROME_MAX_MIN } from "./logik.mjs";

// USERPROFILE, jamais AppData : la virtualisation MSIX (27.08) — un
// verrou ecrit depuis l'app Claude n'atterrissait pas dans le monde
// que la serie reelle lit.
const MAISON = process.env.JOSAN_V10_SCHLEUSE_DIR
  || join(homedir(), "JosanV10", "schleuse");

const REGELN = {
  D: { datei: "D.lock", maxMin: SCHLEUSE_D_MAX_MIN },
  MESS: { datei: "MESS.lock", maxMin: SCHLEUSE_MESS_MAX_MIN },
  CHROME: { datei: "CHROME.lock", maxMin: SCHLEUSE_CHROME_MAX_MIN },
};

const chemin = (art) => {
  const r = REGELN[art];
  if (!r) throw new Error(`Ecluse inconnue : ${art}`);
  return join(MAISON, r.datei);
};

function liesLock(art) {
  const p = chemin(art);
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return { seit: "illisible" }; }
}

/** LE PORTEUR VIT-IL ENCORE ? (n°433) `kill(pid, 0)` ne tue rien : il
 *  demande. ESRCH = plus personne. EPERM = quelqu'un, hors de portee,
 *  donc VIVANT. Toute autre reponse est un « je ne sais pas » — et un
 *  doute ne libere jamais un verrou (voir schleuseVerdikt). */
export function lebtProzess(pid) {
  if (!Number.isFinite(pid) || pid <= 0) return null;
  if (pid === process.pid) return true;
  try { process.kill(pid, 0); return true; }
  catch (e) {
    if (e && e.code === "ESRCH") return false;
    if (e && e.code === "EPERM") return true;
    return null;
  }
}

/** Le verdict, a l'instant : { frei, verwaist?, wer?, alterMin? }. */
export function pruefe(art, jetztMs = Date.now(), lebtPid = lebtProzess) {
  return schleuseVerdikt(liesLock(art), jetztMs, REGELN[art].maxMin, lebtPid);
}

/** Prendre l'ecluse. Rend true si prise (ou reprise d'un verrou
 *  orphelin, en le journalisant chez l'appelant via le retour). */
export function nimm(art, wer, pid = process.pid) {
  const v = pruefe(art);
  if (!v.frei) return { genommen: false, ...v };
  mkdirSync(MAISON, { recursive: true });
  // 02.09 : le pid ecrit est celui du PORTEUR (la serie), pas du node
  // ephemere qui pose le verrou pour elle — sans quoi lebtProzess rendait
  // ESRCH des la pose et le verdict disait « orphelin » a tort.
  const traeger = Number.isFinite(+pid) && +pid > 0 ? +pid : process.pid;
  writeFileSync(chemin(art), JSON.stringify({ wer, pid: traeger, seit: new Date().toISOString() }), "utf8");
  return { genommen: true, verwaist: v.verwaist || false, grund: v.grund };
}

/** Rendre l'ecluse. Seul celui qui la tient PAR SON NOM la rend — le
 *  PID n'est qu'un diagnostic, jamais une preuve de propriete (deux
 *  roles du meme processus ne se volent pas le verrou : attrape par le
 *  banc ⑧ a la naissance). Le vol de verrou est un defaut. */
export function gib(art, wer) {
  const inhalt = liesLock(art);
  if (!inhalt) return true;
  if (inhalt.wer !== wer) return false;
  rmSync(chemin(art), { force: true });
  return true;
}

/** Attendre que l'ecluse soit libre, puis la prendre. Poll doux. */
export async function nimmWennFrei(art, wer, { pollMs = 5000, maxWartenMs = 30 * 60000 } = {}) {
  const bis = Date.now() + maxWartenMs;
  for (; ;) {
    const r = nimm(art, wer);
    if (r.genommen) return r;
    if (Date.now() > bis) return { genommen: false, aufgegeben: true, ...r };
    await new Promise((res) => setTimeout(res, pollMs));
  }
}
