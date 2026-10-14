// ============================================================
//  LAUF 4 · D-IDEM · LE SOCLE DES TREIZE BANCS D'IDEMPOTENCE.
//
//  Ce fichier n'est pas un banc : c'est le monde minimal que les treize
//  bancs de D-IDEM partagent, et rien d'autre. Chaque banc nomme SA porte,
//  son `fichier:ligne`, le montant ou la quantité que le second geste
//  double, et le geste qui les double.
//
//  À BLANC, comme tout le banc du LAUF 4 : MEM (`src/lib/storage.js`), mode
//  démo, aucun réseau, aucune base, aucun navigateur. Le monde est VIDE au
//  départ — on ne sème que ce que la porte jugée réclame, pour que le chiffre
//  doublé soit lisible sans soustraction.
//
//  CE QUE CES BANCS NE FONT PAS : ils ne posent AUCUNE forme d'idempotence.
//  La forme du correctif (clef d'appelant `clientRequestId`, fenêtre de
//  dédoublonnage, ou règle métier par porte) est à la main de Wilfrid
//  (LANCEMENT-CLOUD-LAUF-4.md §6 point 2). Tant que sa décision n'est pas
//  arrivée, D-IDEM mesure et ne corrige rien.
// ============================================================
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { torZeile } from "../../../scripts/v10/lauf4/banc/tore.mjs";

/** Le monde à blanc, et l'acteur de la session. Un banc l'appelle en
 *  `beforeEach` : deux bancs ne se parlent jamais par le magasin. */
export async function monde(akteur = { name: "Wilfrid", rolle: "Administrator" }) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(akteur);
}

/** CE QUE LE REGISTRE DIT DE LA PORTE. Les treize portes y sont déclarées
 *  VERTES sur DOUBLE CLICK et sur IDEMPOTENCE : c'est le fait que ces bancs
 *  contredisent, et il se lit au registre lui-même, jamais de mémoire. */
export function registreDitVert(nom) {
  const z = torZeile(nom);
  const k = (z && z.kontrollen) || {};
  return {
    datei: z && z.datei, zeile: z && z.zeile,
    doubleClick: k["DOUBLE CLICK"] && k["DOUBLE CLICK"].stand,
    idempotence: k.IDEMPOTENCE && k.IDEMPOTENCE.stand,
  };
}

/** Les lignes du Verlauf d'un domaine pour une action — relues par le VRAI
 *  lecteur du journal, jamais recomptées ici. */
export async function journal(domaene, aktion) {
  return (await verlaufListe(domaene)).filter((e) => e.aktion === aktion);
}

/** Les lignes du Verlauf d'une action, TOUS domaines confondus — pour les
 *  portes dont la trace ne nomme pas son domaine à l'appel. */
export async function journalTous(aktion) {
  return (await verlaufListe(null)).filter((e) => e.aktion === aktion);
}

/** La somme d'un champ sur une table — le chiffre que la maison lit. */
export const somme = (liste, champ) =>
  (liste || []).reduce((s, x) => s + (+(x && x[champ]) || 0), 0);

/** LE GESTE QUI DOUBLE : le même envoi, deux fois, rien d'autre ne change.
 *  C'est le double clic du pouce qui glisse, le F5 pendant l'envoi, et le
 *  rejeu de la file hors-ligne à la reconnexion — du point de vue de la
 *  porte, ces trois gestes sont le MÊME. Les arguments sont recopiés à
 *  chaque appel : la porte ne reçoit jamais l'objet qu'elle a déjà vu. */
export async function deuxFois(porte, args) {
  const un = await porte({ ...args });
  const deux = await porte({ ...args });
  return { un, deux };
}
