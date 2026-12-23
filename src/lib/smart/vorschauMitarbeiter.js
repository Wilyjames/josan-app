// ============================================================
//  LA VORSCHAU DU MITARBEITER — ses pièces, ses vacations, et rien d'autre
//  (SMART, concept V2 §4.2 dernier tableau et §5 ligne 1).
//
//  07.10.2026. La Vorschau de la maison (`lib/vorschauAblauf.js`) regarde
//  TOUTE l'entreprise : qui a une pièce qui expire, sur quelles vacations.
//  Le Mitarbeiter, lui, n'a droit qu'à LUI — ni les pièces des collègues, ni
//  leurs vacations. Ce fichier ne refait donc pas la Vorschau : il l'appelle,
//  et il RESTREINT ce qu'elle a rendu à la personne qui regarde.
//
//  POURQUOI RESTREINDRE ICI, ET PAS DANS L'ÉCRAN. Parce qu'un écran qui filtre
//  a déjà reçu les données des autres : il suffit d'un rendu oublié, d'un
//  journal, d'une capture, et le Mitarbeiter voit ce qui ne le regarde pas. Le
//  filtre vit donc avant l'écran, dans une fonction pure qu'un banc mesure.
//
//  LES TROIS ÉTATS, ENCORE. `null` veut dire « la Vorschau n'a pas pu être
//  lue », jamais « tu n'as rien qui expire » ; et quand elle a été lue mais
//  qu'une SOURCE est muette, le fait est gardé à part (`stummeQuellen`) pour
//  que l'écran puisse dire laquelle, au lieu de montrer une liste vide.
// ============================================================
import { clean } from "../format.js";
import { ablaufVorschau } from "../vorschauAblauf.js"; import { UNGELESENE_LISTE } from "../../modules/verwaltung/leseFehlerUrteil.js";

const txt = (v) => clean(v == null ? "" : String(v));
const nk = (v) => txt(v).toLowerCase();

/** La personne, telle qu'on la reçoit : un objet du personnel, ou un nom. */
const personTeile = (person) => {
  const p = person && typeof person === "object" ? person : null;
  return { name: txt(p ? p.name : person), maId: txt(p ? (p.id || p.maId) : "") };
};

/** Ce dossier est-il celui de cette personne ? L'identifiant d'abord, le nom
 *  à défaut : deux homonymes ne partagent pas leurs pièces (doctrine U0.1). */
export function gehoertZu(dossier, person) {
  const { name, maId } = personTeile(person);
  const d = dossier && dossier.person ? dossier.person : null;
  if (!d) return false;
  if (maId && txt(d.maId)) return txt(d.maId) === maId;
  return !!name && nk(d.name) === nk(name);
}

/**
 *  LA VORSCHAU D'UNE PERSONNE.
 *
 *  @param p.maDokumente   les documents du dossier personnel (`null` = pas lu)
 *  @param p.dokumentTypen les types de pièces (`null` = pas lu)
 *  @param p.weeks         le plan (`null` = pas lu)
 *  @param p.person        la personne qui regarde
 *  @param p.jetzt         l'instant de l'hôte
 *  @param p.sd            les Stammdaten, pour rattacher une vacation à un id
 *  @param p.qualis        les Nachweise, quand l'hôte les a
 *  @returns `{ dossiers, stand, horizont, stummeQuellen }` dans la forme que
 *           `lageMitarbeiter` attend, ou `null` si la Vorschau n'a pas pu être
 *           lue. `null` n'est pas « rien ne va expirer ».
 */
export function vorschauFuerPerson({
  maDokumente = null, dokumentTypen = null, weeks = null, person = null,
  jetzt = null, sd = null, qualis = null, dokumente = null, pflichten = null,
  horizontTage = null, maFunktionen = null,
} = {}) {
  const { name, maId } = personTeile(person);
  if (!name && !maId) return null;

  const v = ablaufVorschau({
    weeks, sd, maDokumente: maDokumente === UNGELESENE_LISTE ? null : maDokumente /* 24.12 : useVerwaltung() rend cette liste tant que rien n'est lu ; « pas lu » n'est pas « lu et vide » */, dokumentTypen, qualis, dokumente, pflichten, jetzt, horizontTage, maFunktionen,
  });
  if (!v || !Array.isArray(v.dossiers)) return null;

  //  Les dossiers d'une SOURCE muette ne portent pas de personne (leur sujet
  //  est la source). Ils ne sont donc pas « à lui », mais ils expliquent
  //  pourquoi sa liste est courte : on les garde à part au lieu de les jeter.
  const meine = [], stumme = [];
  for (const d of v.dossiers) {
    if (!d || !d.person) continue;
    if (!txt(d.person.name) && !txt(d.person.maId)) { stumme.push(d); continue; }
    if (gehoertZu(d, person)) meine.push(d);
  }

  return {
    dossiers: meine,
    stand: v.stand,
    horizont: v.horizont,
    stummeQuellen: stumme,
    person: { name, maId: maId || null },
  };
}

/** Les sources qui n'ont pas répondu, nommées, pour que l'écran dise POURQUOI
 *  il ne montre rien. `null` quand la lecture n'a même pas eu lieu. */
export function vorschauQuellenFehlen(vorschau) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !v.stand) return null;
  return Array.isArray(v.stand.fehlendeQuellen) ? v.stand.fehlendeQuellen : null;
}
