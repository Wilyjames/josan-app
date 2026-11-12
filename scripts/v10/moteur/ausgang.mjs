// ============================================================
//  V10 · LES BOITES DE SORTIE DES COULOIRS (KONZEPT-MOTEUR 2.1bis).
//
//  Les couloirs A/B/C n'ECRIVENT JAMAIS dans les registres : deux
//  ecrivains paralleles referaient la collision d'ids apprise deux
//  fois. Chaque couloir APPEND dans sa propre boite (un fichier JSONL
//  par couloir, un seul ecrivain par fichier — c'est ce qui rend le
//  parallele sur), et le Greffier, SEUL ecrivain des registres, ingere
//  en serie au couloir D : lire la boite, verser au registre des
//  constats (dedouble par schluessel), vider la boite.
//  Depuis le 02.09 (« ce qui s'ouvre au rouge se ferme au vert »), un
//  couloir LIT le registre — offeneEintraege, jamais une ecriture —
//  pour ne deposer une cloture que sur une clef encore ouverte.
//
//  L'ingestion est un geste du couloir D : l'appelant detient
//  SCHLEUSE_D quand il l'appelle. La bibliotheque ne verrouille pas
//  elle-meme (une decision par couche), elle le DIT.
//
//  Depuis le 02.09 (adaptation du soir) : RIEN NE SE PERD, RIEN NE
//  BLOQUE. L'ingestion renommait la boite en `.arbeit`, versait, puis
//  effacait ; si elle mourait en route (registre verrouille par un
//  autre ecrivain, ligne refusee et rejetee jusqu'a l'appelant — le
//  couloir D de la ronde n'a pas de catch, il mourait avec), le
//  `.arbeit` restait au sol et le tour SUIVANT l'ECRASAIT par un nouveau
//  rename : des constats perdus sans une ligne de journal. Desormais un
//  `.arbeit` orphelin se lit D'ABORD (nachgeholt) ; un registre
//  verrouille remet la boite au tour suivant (vertagt) sans rien
//  effacer ; une ligne que le registre refuse pour elle-meme part a
//  l'ecart dans `<couloir>.abgelehnt.jsonl` avec son motif (abgelehnt)
//  et les autres lignes passent — Wortlaut 186 : le moteur ne bloque
//  plus. Chaque compte est dans le resultat ET sur stderr.
//
//  Adaptation du 03.09 (nuit des 32 mesureurs + 45 reparateurs, registre
//  K-1452..K-1542) : l'ordre des branches du catch avait un trou. Une
//  CLOTURE refusee parce que le registre etait VERROUILLE tombait dans la
//  branche « une cloture qui ne trouve plus rien d'ouvert est un doublon »
//  — posee AVANT le test du verrou — donc comptee `doppelt`, puis effacee
//  avec le `.arbeit` si aucune ligne suivante ne rencontrait le verrou a
//  son tour (un lot de clotures pures, exactement ce que produit une ronde
//  toute verte apres une nuit de reparations). Le verrou se lit desormais
//  EN PREMIER, et la tolerance de la cloture ne couvre plus que le motif
//  qu'elle vise (« Rien a clore ») : tout autre refus repart a l'ecart avec
//  sa cause, jamais dans un compte muet.
//  Et le meme soir : `lege` promettait « sinon c'est un constat, et il le
//  porte ecrit » par un simple defaut d'etalement — qu'un appelant nommant
//  `art` avec du vide (`art: e.art` d'une entree qui n'en avait pas)
//  ecrasait sans un mot. La promesse se tient maintenant sur la VALEUR.
// ============================================================

import { readFileSync, appendFileSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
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
  // 03.09 (adaptation du soir) : LE DEFAUT DE 29.08 REVENAIT PAR LA PORTE DE
  // DERRIERE. Le defaut par etalement ne tient que si l'appelant ne NOMME pas
  // `art` — un couloir qui relaie ce qu'il a lu (`art: e.art`, `art: undefined`,
  // `art: ""`) ecrasait « konstat » par du vide, et le fait repartait sans art,
  // exactement comme les 23 du 29.08. On ne juge donc plus sur la presence de
  // la clef mais sur sa VALEUR : un art vide n'est pas un art.
  if (typeof avecArt.art !== "string" || !avecArt.art.trim()) avecArt.art = "konstat";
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
  // 03.09 : un motif porte avec le drapeau `g` (ou `y`) garde son lastIndex
  // d'un `.test()` a l'autre — il aurait ferme UNE clef sur DEUX, en silence,
  // et la moitie des clefs porte|<date> seraient restees ouvertes a couter un
  // tick de jugement chacune. Le motif est relu sans etat avant le filtre.
  const m = muster instanceof RegExp ? new RegExp(muster.source, muster.flags.replace(/[gy]/g, "")) : new RegExp(muster);
  const ziele = offeneEintraege("konstate").filter((e) => m.test(e.schluessel || ""));
  for (const e of ziele) lege(couloir, { art: "clot", schluessel: e.schluessel, was: typeof was === "function" ? was(e) : was });
  return ziele.map((e) => e.schluessel);
}

// 02.09 (soir) : une ligne que le registre refuse POUR ELLE-MEME (sans
// schluessel valable, id pose par le couloir, JSON casse...) ne doit ni
// bloquer les lignes suivantes ni disparaitre : elle part a l'ecart, avec
// son motif, dans une boite que personne n'ingere et que le propriétaire peut lire.
function beiseiteLegen(couloir, k, fehler, resultat) {
  resultat.abgelehnt += 1;
  const motif = String(fehler || "").split("\n")[0].slice(0, 300);
  const ligne = JSON.stringify({ ...(k && typeof k === "object" ? k : { roh: k }), abgelehnt_am: new Date().toISOString(), fehler: motif });
  // 03.09 : la mise a l'ecart elle-meme pouvait mourir (dossier disparu sous
  // les pieds, disque plein) et emporter avec elle l'ingestion des DEUX
  // couloirs suivants. Elle recree son dossier, et si le sol se derobe quand
  // meme, la ligne part au JOURNAL en entier plutot que nulle part.
  try {
    mkdirSync(MAISON, { recursive: true });
    appendFileSync(join(MAISON, `${couloir}.abgelehnt.jsonl`), ligne + "\n", "utf8");
  } catch (e) {
    console.error(`ausgang: couloir ${couloir} — IMPOSSIBLE d'ecrire la mise a l'ecart (${e && e.message || e}) ; la ligne refusee est recopiee ici : ${ligne}`);
    return;
  }
  console.error(`ausgang: couloir ${couloir} — une ligne refusee par le registre est mise a l'ecart (${couloir}.abgelehnt.jsonl) : ${motif}`);
}

// Le registre est verrouille par un autre ecrivain (mitSchloss, > 30 s) :
// transitoire, la boite se relit au tour suivant, rien ne s'efface.
const REGISTER_BESETZT = /est verrouille depuis/;

/** Verse un fichier de travail au registre. Rend true si le fichier a ete
 *  entierement traite (et efface), false s'il reste au sol pour le tour
 *  suivant (registre verrouille : vertagt). */
// Le registre refuse la cloture d'une clef qui n'est plus dans la file :
// c'est son message a lui, et c'est le SEUL que la cloture a le droit de
// traverser en silence (voir register.mjs, « Rien a clore »).
const NICHTS_ZU_SCHLIESSEN = /Rien a clore/;

function verse(couloir, arbeit, resultat) {
  // 03.09 : la boite de travail peut disparaitre entre l'existsSync et la
  // lecture (nettoyage concurrent, tour precedent mort tard). Avant, l'erreur
  // remontait nue et tuait l'ingestion des couloirs suivants.
  let inhalt;
  try { inhalt = readFileSync(arbeit, "utf8"); }
  catch (e) {
    if (e && e.code === "ENOENT") return true;              // deja versee ailleurs : rien au sol
    resultat.vertagt.push(couloir);
    console.error(`ausgang: couloir ${couloir} — boite de travail illisible (${e && e.code || e}), relue au tour suivant`);
    return false;
  }
  for (const ligne of inhalt.split("\n").filter(Boolean)) {
    resultat.gelesen += 1;
    let k;
    try { k = JSON.parse(ligne); }
    catch (e) { beiseiteLegen(couloir, ligne, `ligne illisible : ${e.message}`, resultat); continue; }
    try {
      schreibeEintrag("konstate", k);
      resultat.versetzt += 1;
    } catch (e) {
      const motif = String(e && e.message || e);
      // 03.09 — L'ORDRE DES BRANCHES EST LUI-MEME UNE GARDE. Le verrou se
      // lit AVANT tout le reste : un registre occupe est transitoire et ne
      // dit RIEN de la ligne. Pose apres la tolerance des clotures, il
      // transformait une cloture parfaitement valable en « doublon », et un
      // lot de clotures pures (une ronde toute verte) partait a la benne au
      // rmSync final, sans une ligne de journal.
      if (REGISTER_BESETZT.test(motif)) {
        resultat.vertagt.push(couloir);
        console.error(`ausgang: couloir ${couloir} — registre verrouille, la boite ${couloir}.jsonl.arbeit reste au sol pour le tour suivant (${motif.slice(0, 120)})`);
        return false;
      }
      if (/Deja au registre/.test(motif)) resultat.doppelt += 1;
      // 02.09 : une cloture qui ne trouve plus rien d'ouvert (deux tours
      // verts avant l'ingestion) est un doublon, pas une panne de la ronde.
      // 03.09 : et SEULEMENT celle-la. Le test portait sur `k.art === "clot"`
      // — il avalait donc aussi bien un id pose par le couloir, une entree
      // vide ou un disque plein, tous comptes « doppelt » et perdus sans
      // motif. Une cloture refusee pour une autre raison part a l'ecart.
      else if (k && k.art === "clot" && NICHTS_ZU_SCHLIESSEN.test(motif)) resultat.doppelt += 1;
      else beiseiteLegen(couloir, k, motif, resultat);
    }
  }
  rmSync(arbeit, { force: true });
  return true;
}

/** L'ingestion, couloir D, Greffier seul : chaque boite est d'abord
 *  RENOMMEE (le couloir continue d'ecrire dans une boite neuve, rien
 *  ne se perd), puis versee au registre des constats. Un schluessel
 *  deja OUVERT au registre est ignore sans bruit (§39) : la ronde
 *  revoit le meme ecart a chaque tour tant qu'il n'est pas juge.
 *  Resultat : { gelesen, versetzt, doppelt, abgelehnt, nachgeholt, vertagt }. */
export function einlesen() {
  const resultat = { gelesen: 0, versetzt: 0, doppelt: 0, abgelehnt: 0, nachgeholt: 0, vertagt: [] };
  if (!existsSync(MAISON)) return resultat;
  for (const couloir of COULOIRS) {
    // 03.09 (Wortlaut 186, « le moteur ne bloque plus ») : un accident sur
    // la boite A ne doit pas emporter B et C avec lui. Chaque couloir est
    // ingere pour lui-meme ; ce qui casse est DIT, compte en vertagt, et
    // laisse au sol pour le tour suivant — jamais efface sur une panne.
    try { einCouloir(couloir, resultat); }
    catch (e) {
      resultat.vertagt.push(couloir);
      console.error(`ausgang: couloir ${couloir} — ingestion interrompue (${e && e.message || e}) ; la boite reste au sol, les autres couloirs continuent`);
    }
  }
  return resultat;
}

/** L'ingestion d'UNE boite (voir einlesen). Elle rend la main — jamais un
 *  `continue` : c'est l'appelant qui tient la boucle des couloirs. */
function einCouloir(couloir, resultat) {
  const p = boite(couloir);
  const arbeit = p + ".arbeit";
  // 02.09 (soir) : un .arbeit laisse par une ingestion morte en route se
  // lit D'ABORD — avant, le rename ci-dessous l'ecrasait sans un mot. S'il
  // reste au sol (registre verrouille), la boite neuve attend avec lui :
  // la renommer maintenant serait l'ecraser a nouveau.
  if (existsSync(arbeit)) {
    resultat.nachgeholt += 1;
    if (!verse(couloir, arbeit, resultat)) return;
  }
  if (!existsSync(p)) return;
  try { renameSync(p, arbeit); }
  catch (e) {
    // Boite en cours d'ecriture par son couloir (Windows refuse le rename
    // d'un fichier ouvert) : au prochain tour — dit, et compte.
    resultat.vertagt.push(couloir);
    console.error(`ausgang: couloir ${couloir} — boite occupee (${e && e.code || e}), relue au tour suivant`);
    return;
  }
  verse(couloir, arbeit, resultat);
}
