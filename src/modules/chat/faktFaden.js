// ============================================================
//  07.10.2026 · Q5 — LE FIL ATTACHÉ AU FAIT DÉLÉGUÉ.
//
//  ORDRE DE LE PROPRIÉTAIRE, ses mots : « quand il delegue une tache par rapport a
//  ce quil voit au niveau de entscheidungen il doit pouvoir avoir un chat
//  avec le gerant du profil concerné ».
//
//  POURQUOI UN FIL DE PLUS, ET PAS UN MESSAGE. La maison sait déjà écrire à
//  un profil : `dispoKanal(drole)` adresse une cloche, et le fil d'Abteilung
//  relie un homme à un service. Ce qui manquait est AUTRE CHOSE : un fil qui
//  NAÎT AVEC UN FAIT et qui meurt avec lui. Un message perdu dans une boîte
//  ne dit pas de quoi il parle ; un fil nommé par le fait se rouvre depuis
//  l'écran du fait, et il part dans le paquet de preuves AVEC lui. Un
//  auditeur qui demande « comment avez-vous suivi cet écart » lit le fil.
//
//  CE QU'IL N'AJOUTE PAS, et c'est la borne de la clause 287 (« il propose,
//  il n'ordonne pas ») : AUCUN DROIT. Le Qualitätsmanager n'ordonne pas
//  davantage parce qu'il écrit — il demande, il propose, il relance. Le
//  destinataire répond ou décide. Rien ici ne touche `darfSchreiben`.
//
//  IL EST ADRESSÉ À UN PROFIL, JAMAIS À UNE PERSONNE. Le gérant d'un profil
//  change, part en congé, est remplacé : un fil adressé à `einsatzleiter`
//  trouve toujours quelqu'un, un fil adressé à un nom trouve une absence.
//  Les deux profils vivent DANS l'identifiant, triés, exactement comme
//  `direktKonvId` fait vivre les deux noms d'une conversation privée : les
//  deux bouts calculent le même fil sans rien consulter.
//
//  CE FICHIER EST PUR. Il ne lit aucun magasin, ne rend aucun écran, et ne
//  connaît ni React ni la base. C'est ce qui permet au banc de le jouer sans
//  DOM, et à la porte d'écriture de poser la même question que l'écran.
// ============================================================
import { slug, clean } from "../../lib/format.js";
import { istProfil } from "../../lib/roles.js";

/** Le préfixe des fils de fait. Un seul endroit le connaît. */
export const FAKT_FADEN_PRAEFIX = "f_";

/** Les deux profils d'un fil, triés : l'ordre de la délégation ne doit pas
 *  produire deux fils pour une seule conversation. */
const paar = (a, b) => [slug(a), slug(b)].sort();

/** L'identifiant du fil d'un fait, entre deux profils.
 *
 *  `null` quand il manque quelque chose — un fait sans identité, ou un
 *  profil que la matrice ne connaît pas. On ne fabrique pas un fil sur un
 *  inconnu : il n'aurait pas de second bout.
 */
export function faktKonvId(faktId, rolleA, rolleB) {
  const f = slug(clean(faktId));
  if (!f) return null;
  const a = clean(rolleA), b = clean(rolleB);
  if (!istProfil(a) || !istProfil(b) || a === b) return null;
  return `${FAKT_FADEN_PRAEFIX}${f}__${paar(a, b).join("__")}`;
}

/** Est-ce un fil de fait ? */
export const istFaktFaden = (konvId) =>
  String(konvId || "").startsWith(FAKT_FADEN_PRAEFIX);

/** Les deux profils d'un fil de fait, ou `null`.
 *
 *  LE FAIT NE SE RELIT PAS DE L'IDENTIFIANT, et c'est volontaire : un slug
 *  perd les deux-points et la casse d'un identifiant de décision
 *  (`ln_fehlt:3`), et deux faits voisins pourraient en partager un. L'id du
 *  fait voyage donc à part, dans le premier message du fil, exactement comme
 *  le NOM voyage à part pour les fils d'Abteilung.
 */
export function faktFadenRollen(konvId) {
  if (!istFaktFaden(konvId)) return null;
  const stuecke = String(konvId).slice(FAKT_FADEN_PRAEFIX.length).split("__");
  if (stuecke.length < 3) return null;
  const [a, b] = stuecke.slice(-2);
  if (!istProfil(a) || !istProfil(b) || a === b) return null;
  return { rollen: [a, b].sort() };
}

/** CE profil peut-il écrire sur CE fil ?
 *
 *  Deux bouts, et personne d'autre. Ce n'est pas la matrice qui tranche :
 *  elle dit qui planifie et qui documente, pas qui participe à une
 *  conversation. C'est la même doctrine que `darfAbteilungChat` — celui qui
 *  reçoit peut répondre, et personne d'autre ne s'invite.
 *
 *  Un profil vide passe à FAUX : une session qui ne se nomme pas n'écrit
 *  nulle part. C'est l'inverse de la porte de LECTURE du Datencenter, et
 *  c'est voulu : lire sans se nommer est une absence de question, écrire
 *  sans se nommer est une signature manquante.
 */
export function darfFaktFadenSchreiben(konvId, drole) {
  const t = faktFadenRollen(konvId);
  const r = clean(drole);
  if (!t || !r) return false;
  return t.rollen.includes(r);
}

/** Le premier message du fil, celui que la délégation pose.
 *
 *  Il porte le fait ENTIER — son identifiant, sa règle, son écran — parce
 *  que c'est lui qui rattache le fil à ce qu'il suit. Le texte reste une
 *  CLÉ de dictionnaire : la phrase se traduit, le nom du fait non.
 */
export function faktFadenEroeffnung(fakt, { vonRolle, anRolle, vonName = "", jetzt = null } = {}) {
  const f = fakt || {};
  const id = clean(f.id);
  const konvId = faktKonvId(id, vonRolle, anRolle);
  if (!konvId) return null;
  return {
    konvId,
    msg: {
      text: "Dieser Fakt wurde zur Bearbeitung übergeben. Hier wird dazu gesprochen.",
      vonName: clean(vonName),
      vonRolle: clean(vonRolle),
      anRolle: clean(anRolle),
      ts: jetzt || new Date().toISOString(),
      // Le rattachement, et c'est lui qui fait tout : le fil se rouvre
      // depuis l'écran du fait, et il part dans le paquet de preuves avec
      // lui. Sans ces trois champs, le fil serait un message de plus.
      fakt: { id, regel: clean(f.regel) || null, ziel: clean(f.ziel) || null },
    },
  };
}
