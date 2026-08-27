// ============================================================
//  V10 · LES BOITES DE SORTIE DES COULOIRS (KONZEPT-MOTEUR 2.1bis).
//
//  Les couloirs A/B/C ne touchent JAMAIS les registres : deux
//  ecrivains paralleles referaient la collision d'ids apprise deux
//  fois. Chaque couloir APPEND dans sa propre boite (un fichier JSONL
//  par couloir, un seul ecrivain par fichier — c'est ce qui rend le
//  parallele sur), et le Greffier, SEUL ecrivain des registres, ingere
//  en serie au couloir D : lire la boite, verser au registre des
//  constats (dedouble par schluessel), vider la boite.
//
//  L'ingestion est un geste du couloir D : l'appelant detient
//  SCHLEUSE_D quand il l'appelle. La bibliotheque ne verrouille pas
//  elle-meme (une decision par couche), elle le DIT.
// ============================================================

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, renameSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { schreibeEintrag } from "../greffier/register.mjs";

const MAISON = process.env.JOSAN_V10_AUSGANG_DIR
  || join(homedir(), "JosanV10", "ausgang");

export const COULOIRS = ["A", "B", "C"];

const boite = (couloir) => {
  if (!COULOIRS.includes(couloir)) throw new Error(`Couloir inconnu : ${couloir}`);
  return join(MAISON, `${couloir}.jsonl`);
};

/** Un couloir depose un constat : append, une ligne, jamais de lecture
 *  du registre — le couloir ne sait meme pas ou vit le registre. */
export function lege(couloir, konstat = {}) {
  if (!konstat || !konstat.schluessel) throw new Error("Un constat porte un schluessel — sans clef, pas de dedoublonnage possible.");
  mkdirSync(MAISON, { recursive: true });
  appendFileSync(boite(couloir), JSON.stringify({ couloir, am: new Date().toISOString(), ...konstat }) + "\n", "utf8");
}

/** L'ingestion, couloir D, Greffier seul : chaque boite est d'abord
 *  RENOMMEE (le couloir continue d'ecrire dans une boite neuve, rien
 *  ne se perd), puis versee au registre des constats. Un schluessel
 *  deja OUVERT au registre est ignore sans bruit (§39) : la ronde
 *  revoit le meme ecart a chaque tour tant qu'il n'est pas juge. */
export function einlesen() {
  const resultat = { gelesen: 0, versetzt: 0, doppelt: 0 };
  if (!existsSync(MAISON)) return resultat;
  for (const couloir of COULOIRS) {
    const p = boite(couloir);
    if (!existsSync(p)) continue;
    const arbeit = p + ".arbeit";
    try { renameSync(p, arbeit); } catch { continue; /* boite en cours d'ecriture : au prochain tour */ }
    for (const ligne of readFileSync(arbeit, "utf8").split("\n").filter(Boolean)) {
      resultat.gelesen += 1;
      let k;
      try { k = JSON.parse(ligne); } catch { continue; }
      try {
        schreibeEintrag("konstate", k);
        resultat.versetzt += 1;
      } catch (e) {
        if (/Deja au registre/.test(String(e))) resultat.doppelt += 1;
        else throw e;
      }
    }
    rmSync(arbeit, { force: true });
  }
  return resultat;
}
