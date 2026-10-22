// ============================================================
//  LE NACHFASSEN DU QM — pointer, sans ordonner.
//
//  LA LOI. Wortlaut 287 fixe la limite du profil : « il propose, il
//  n'ordonne pas ». §0 bis l.280 (22.10.2026, 21 h 05 heure réelle), Wilfrid,
//  réponse à la question (1) d'O6 : « nn il ne decident rien mais il dois
//  lire pour pouvoir voir ce qui n a pas ete vite repondu et pointer cela
//  pour que ca soit rapidemnt fait ». Le Nachfassen EST cette limite rendue
//  concrète : il relance celui qui doit décider, il s'écrit au Verlauf, et il
//  ne touche PAS à l'état de la demande.
//
//  POURQUOI CE FICHIER EST PUR, ET LE MAGASIN À CÔTÉ. La maison l'écrit dans
//  le Waechter du Kraftstoff : « le dépôt n'a ni jsdom ni testing-library,
//  aucun banc ne peut monter ce composant, et une copie qui dérive rend un
//  PASS qui commente le désastre ». Une règle de relance se mesure donc sans
//  monter d'écran : elle vit ici.
//
//  JAMAIS UNE SECONDE LISTE DE RÔLES — ET UNE DETTE QUI EN DÉCOULE.
//  À qui part la relance ? On ne l'écrit pas : on le DEMANDE à la matrice
//  (`SCHREIB_BEREICHE[...].standard`), seule autorité des droits.
//    · Tankanfrage → le domaine `kraftstoff`. C'est exact : le module
//      Kraftstoff ne porte aucune liste en dur, ses décideurs SONT les
//      porteurs du domaine.
//    · Antrag → le domaine `antraege`. C'est un SUR-ENSEMBLE des décideurs
//      réels, et je le dis : l'autorité qui tranche « qui décide un Antrag »
//      est `darfEntscheiden`, et elle vit DANS `src/legacy/App.jsx` (l.13202-
//      13206), donc hors de tout import. La recopier ici en ferait une
//      seconde liste de rôles — précisément ce que la maison interdit. Pour
//      une RELANCE, prévenir tous ceux qui peuvent agir sur les Anträge est
//      juste et n'invente rien. La dette (« sortir `darfEntscheiden` dans une
//      lib importable ») part à O1 par ROUTAGE.jsonl : c'est la même dette
//      que `monatsSperrSatz`, routée par O6 le 22.10.
//
//  L'IDENTITÉ DE LA CLOCHE NE PORTE PAS LE COMPTE QUI CHANGE (n°453).
//  `qm-nachfass:<art>:<refId>` — l'identifiant nomme la DEMANDE, pas son âge.
//  Deux relances sur la même demande remplacent la même cloche au lieu d'en
//  empiler une par matin, et `meldungUnveraendert` n'a plus de raison de
//  réécrire toute la liste `state:notifv2` au premier chargement du jour.
// ============================================================
import { SCHREIB_BEREICHE } from "../../lib/roles.js";
import { antwortStufe } from "../../lib/antwortzeit.js";

/** Le domaine de la matrice qui répond pour une file. */
export const NACHFASS_DOMAENE = Object.freeze({
  tankanfrage: "kraftstoff",
  antrag: "antraege",
});

/** À QUI part la relance — DEMANDÉ à la matrice, jamais écrit ici.
 *  Le QM est retiré : on ne se relance pas soi-même. Une file inconnue n'a
 *  pas de destinataire — et surtout pas un repli sur « tout le monde ». */
export function nachfassEmpfaenger(art) {
  const domaene = NACHFASS_DOMAENE[String(art || "")];
  const bereich = domaene && SCHREIB_BEREICHE[domaene];
  return ohneQm((bereich && bereich.standard) || []);
}

/** « On ne se relance pas soi-même » — EXPORTÉ pour être mesuré.
 *  Aucun des deux domaines actuels ne porte `qm`, donc une clause qui se
 *  contenterait de vérifier l'absence du QM dans le résultat passerait À VIDE
 *  et ne prouverait rien. Mesuré : une sonde qui retirait ce filtre laissait
 *  le banc tout vert. La règle vit donc ici, et le banc l'éprouve sur une
 *  liste qui contient vraiment le QM. */
export const ohneQm = (liste) => (liste || []).filter((r) => r !== "qm");

/** L'identifiant déterministe de la cloche d'une relance.
 *  Il nomme la FILE et la DEMANDE — jamais l'âge. Deux relances sur la même
 *  demande portent donc le même identifiant, et la seconde REMPLACE la
 *  première au lieu d'empiler une cloche par matin (n°453). */
export function nachfassId(art, refId) {
  const a = String(art || "").trim();
  const r = String(refId || "").trim();
  return a && r ? `qm-nachfass:${a}:${r}` : "";
}

/** La cloche d'une relance, prête pour `notificationsRepository.sendeAlle`.
 *
 *  ELLE NE PORTE AUCUN STATUT. C'est la limite de Wortlaut 287 écrite dans la
 *  forme même de l'objet : un champ `status` ici finirait, un jour, par être
 *  recopié dans la demande par un appelant pressé. La cloche RAPPELLE, elle
 *  ne tranche pas — et son texte évite jusqu'au vocabulaire de la décision.
 *
 *  Rend `null` quand il n'y a rien à pointer : on ne relance pas le vide. */
export function nachfassMeldung(eingabe) {
  const e = eingabe || {};
  const art = String(e.art || "").trim();
  const refId = String(e.refId || "").trim();
  const id = nachfassId(art, refId);
  if (!id) return null;
  const rollen = nachfassEmpfaenger(art);
  if (!rollen.length) return null;
  const stufe = antwortStufe(e.werkstunden);
  return {
    id,
    typ: "qm_nachfass",
    rollen,
    prioritaet: (stufe && stufe.prioritaet) || "normal",
    // Le TITRE prend celui de l'étage quand un étage est franchi : l'étage est
    // un palier, pas un compte — il ne change pas chaque matin.
    titel: (stufe && stufe.titel) || "Nachfassen: Anfrage wartet auf Antwort",
    text: "Das Qualit\u00e4tsmanagement erinnert an diese offene Anfrage.",
    autor: String(e.autor || "").trim(),
    ts: e.ts || "",
    ref: { art, refId },
  };
}
