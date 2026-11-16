// ============================================================
//  24.10.2026 · LOT T10 (gate sweep ⑩, groupe ②) — LE FIL PRIVÉ N'AVAIT
//  AUCUN DESTINATAIRE.
//
//  CE QUI A ÉTÉ MESURÉ. `BEWEIS-BANC-2026-12-02.jsonl:40` : Camille Perrin
//  (M03) écrit à Lukas Brandt (M05) sur le fil privé
//  `d_s__b2_t2_camille-perrin__lukas-brandt`. Le message est écrit, la ligne
//  `nachricht_gesendet` entre au Verlauf — et `avis: []`. PERSONNE n'est
//  prévenu. M05 n'apprend le message qu'en ouvrant l'onglet, par hasard.
//
//  POURQUOI LA SOURCE AVAIT L'AIR D'AVOIR RAISON. `senden` sort du chemin de
//  la cloche sur `if (!istBaustellenFaden(konvId)) return r;`, et son
//  commentaire dit « un fil privé ne sonne pas au bureau » (règle ③ de
//  l'en-tête du 04.09, repository.js:874). C'est VRAI, et ce n'est pas la
//  question : le destinataire d'un mot entre deux collègues n'est pas le
//  bureau, c'est L'AUTRE COLLÈGUE. La règle écartait le mauvais destinataire
//  et en oubliait le bon.
//
//  POURQUOI CE FICHIER EST À PART, ET PUR. La maison ne met pas deux
//  fabriques sur le même fait (n°268/269), et la cloche du chat se fabrique
//  déjà en UN endroit (`chatNachrichtNotifs`). Ce qui manquait n'est pas un
//  payload : c'est la LECTURE de « qui est en face », et elle se teste sans
//  magasin ni React. Elle vit donc ici, et la porte l'appelle.
//
//  LE NOM SE RELIT DANS L'IDENTIFIANT DU FIL, et c'est l'idiome de la maison :
//  `konvArchiviert` (logic.js:753) lit déjà l'âge d'un fil « dans son propre
//  id, sans base ni data ». `direktKonvId` (logic.js:43) compose
//  `d_<basis>_<slug(A)>__<slug(B)>`, les deux slugs TRIÉS — donc symétrique,
//  donc les deux participants calculent le même id.
//
//  LE PIÈGE DE L'IDENTIFIANT RÉEL, mesuré sur la preuve. Le fil du banc porte
//  `d_s__b2_t2_…` : son `weekTag` est vide, et la base contient donc elle-même
//  un `__`. Découper naïvement sur `__` rendrait trois morceaux et le mauvais
//  nom. On prend donc le DERNIER morceau pour le second slug, et le dernier
//  segment `_` de tout ce qui précède pour le premier. Les deux formes — celle
//  du cahier et celle du banc — tombent juste.
//
//  CE QU'IL NE FAIT PAS : deviner. `slug()` ne garde ni la casse ni les
//  accents ; on ne REMONTE donc pas d'un slug à un nom, on confronte le slug
//  de chaque Mitarbeiter connu à celui du fil. Un slug qui ne nomme personne
//  au registre sort dans `unbekannt` : la porte saura qu'elle n'a prévenu
//  personne au lieu de le croire (doctrine n°102 : « le silence ne doit pas
//  passer pour un envoi »).
// ============================================================
import { slug, clean } from "../../lib/format.js";

/** Un fil PRIVÉ, et lui seul : `d_…`. Les fils de Schicht (`s_`), de
 *  Baustelle (`b_`), d'Abteilung (`a_`) et de fait (`f_`) ont chacun leur
 *  propre chemin de cloche dans la porte. */
export const istPrivatFaden = (konvId) => String(konvId || "").startsWith("d_");

/** Les deux slugs de noms que l'identifiant d'un fil privé porte, triés comme
 *  `direktKonvId` les a écrits — ou `null` quand l'id n'est pas un fil privé
 *  en deux noms (fil de banc, id serveur, uuid). On ne rend que ce qu'on SAIT
 *  lire. */
export function privatSlugs(konvId) {
  if (!istPrivatFaden(konvId)) return null;
  const stuecke = String(konvId).split("__");
  if (stuecke.length < 2) return null;
  const zweiter = stuecke[stuecke.length - 1].trim();
  const davor = stuecke.slice(0, -1).join("__");
  const erster = davor.slice(davor.lastIndexOf("_") + 1).trim();
  if (!erster || !zweiter || erster === zweiter) return null;
  return [erster, zweiter].sort();
}

/**
 *  QUI DOIT LIRE CE MESSAGE : le ou les participants du fil qui ne sont pas
 *  l'émetteur, sous leur identifiant de compte (`maId`) — la seule adresse
 *  que `chatNachrichtNotifs` sait servir (`ma:<id>`), et la seule que la
 *  clause 436 permet (jamais le NOM).
 *
 *  @param konvId   l'identifiant du fil privé.
 *  @param von      l'émetteur : `{ maId, name }` tel que le message le porte.
 *  @param mitarbeiter  le registre des Mitarbeiter (`stammdaten.mitarbeiter`).
 *  @returns `{ maIds, unbekannt }` — les comptes à prévenir, et les slugs du
 *    fil qu'aucun compte ne porte. Les deux listes sont vides quand l'id n'est
 *    pas un fil privé lisible : il n'y a alors rien à dire, et rien à taire.
 */
export function privatEmpfaenger(konvId, von = {}, mitarbeiter = []) {
  const slugs = privatSlugs(konvId);
  if (!slugs) return { maIds: [], unbekannt: [] };
  const vonId = clean(von && von.maId);
  const vonSlug = slug(clean(von && von.name));
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const maIds = [];
  const unbekannt = [];
  for (const s of slugs) {
    if (s === vonSlug) continue;                 // jamais à l'émetteur
    const m = liste.find((x) => x && x.id && slug(clean(x.name)) === s);
    const id = m ? clean(m.id) : "";
    if (!id) { unbekannt.push(s); continue; }
    if (id === vonId) continue;                  // l'émetteur, nommé autrement
    if (!maIds.includes(id)) maIds.push(id);
  }
  return { maIds, unbekannt };
}
