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
import { schreibeEintrag, offeneEintraege } from "../greffier/register.mjs";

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
  // UN FAIT SANS `art` EST UN FAIT QU'AUCUN COMPTE NE VOIT (29.08). Les
  // couloirs deposaient sans nommer la nature de ce qu'ils deposaient :
  // 23 faits sont ainsi entres au registre sans art. Le moteur les traitait
  // bien comme des faits neufs (tout ce qui n'est pas clot/zurueckgestellt/
  // wiederaufnahme/eingeordnet en est un), donc rien n'etait perdu -- mais
  // tout compte qui trie par art les rangeait a cote : une sonde ROUGE de
  // la ronde se comptait parmi les rapports, c'est-a-dire parmi les tests
  // qui passent. Le defaut n'etait pas dans le moteur, il etait dans ce
  // qu'on pouvait LIRE du moteur. Un couloir qui veut deposer autre chose
  // qu'un constat le dit ; sinon c'est un constat, et il le porte ecrit.
  const avecArt = { couloir, am: new Date().toISOString(), art: "konstat", ...konstat };
  appendFileSync(boite(couloir), JSON.stringify(avecArt) + "\n", "utf8");
}

// ---- CE QUI S'OUVRE AU ROUGE SE FERME AU VERT (02.09) ----
//  La ronde deposait un constat a chaque sonde, outil ou Porte ROUGE, et
//  ne fermait JAMAIS au retour du vert. Mesure : quatre sondes « rouges »
//  du 01.09 (panne DNS, ERR_NAME_NOT_RESOLVED) etaient vertes le lendemain
//  a 10:14Z — et restaient ouvertes, chacune coutant un tick de jugement
//  Opus a chaque passage ; six clefs porte|<date> pour la meme Porte rouge.
//  La ronde ferme donc elle-meme, sur SA mesure, ce qu'elle a ouvert. Une
//  cloture ne part que si la clef est OUVERTE au registre (sinon la garde
//  du registre la refuserait, a juste titre) ; elle passe par la meme boite
//  que les constats, et l'ingestion la verse sous le meme verrou.
export function schliesse(couloir, { schluessel, was } = {}) {
  if (!schluessel) throw new Error("Une cloture porte un schluessel.");
  const offen = offeneEintraege("konstate").some((e) => e.schluessel === schluessel);
  if (!offen) return false;
  lege(couloir, { art: "clot", schluessel, was });
  return true;
}

/** Ferme TOUTES les clefs ouvertes dont le schluessel repond au motif ;
 *  rend la liste. `was` peut etre une fonction de l'entree fermee. */
export function schliesseAlle(couloir, muster, was) {
  const ziele = offeneEintraege("konstate").filter((e) => muster.test(e.schluessel || ""));
  for (const e of ziele) lege(couloir, { art: "clot", schluessel: e.schluessel, was: typeof was === "function" ? was(e) : was });
  return ziele.map((e) => e.schluessel);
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
        // 02.09 : une cloture qui ne trouve plus rien d'ouvert (deux tours
        // verts avant l'ingestion) est un doublon, pas une panne de la ronde.
        else if (k.art === "clot") resultat.doppelt += 1;
        else throw e;
      }
    }
    rmSync(arbeit, { force: true });
  }
  return resultat;
}
